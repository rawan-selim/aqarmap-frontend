import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  fetchMyAppointments,
  cancelAppointment,
} from "../services/propertiesApi";
import "./MyAppointments.css";

const STATUS_MAP = {
  1: { label: "Pending", badge: "badge-pending", card: "is-pending" },
  2: { label: "Confirmed", badge: "badge-confirmed", card: "is-confirmed" },
  3: { label: "Cancelled", badge: "badge-cancelled", card: "is-cancelled" },
};

const HIDDEN_STORAGE_KEY = "aqarmap_hidden_appointments";

function getHiddenIds() {
  try {
    const raw = localStorage.getItem(HIDDEN_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function addHiddenId(id) {
  const current = new Set(getHiddenIds());
  current.add(String(id));
  localStorage.setItem(HIDDEN_STORAGE_KEY, JSON.stringify([...current]));
}

function parseApiDate(value) {
  if (!value) return null;
  if (typeof value === "string") {
    const hasTz = /([zZ]|[+-]\d{2}:?\d{2})$/.test(value);
    const parsed = new Date(hasTz ? value : `${value}Z`);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  const fallback = new Date(value);
  return Number.isNaN(fallback.getTime()) ? null : fallback;
}

export default function MyAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [hiddenIds, setHiddenIds] = useState(() => getHiddenIds());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionId, setActionId] = useState(null);
  const [success, setSuccess] = useState("");

  async function loadAppointments() {
    try {
      setLoading(true);
      setError("");
      const data = await fetchMyAppointments();
      setAppointments(Array.isArray(data) ? data : data?.items || []);
    } catch (err) {
      setError(err.message || "Failed to load appointments.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAppointments();
  }, []);

  async function handleCancel(id) {
    try {
      setActionId(id);
      setSuccess("");
      await cancelAppointment(id);
      setSuccess("Appointment cancelled successfully.");
      await loadAppointments();
    } catch (err) {
      setError(err.message || "Failed to cancel appointment.");
    } finally {
      setActionId(null);
    }
  }

  function handleDismiss(id) {
    const confirmed = window.confirm(
      "Remove this cancelled appointment from your list?"
    );
    if (!confirmed) return;

    addHiddenId(id);
    setHiddenIds(getHiddenIds());
  }

  const hiddenSet = new Set(hiddenIds.map(String));

  const visibleAppointments = appointments.filter((appt) => {
    const id = appt.id ?? appt.appointmentId;
    return id == null || !hiddenSet.has(String(id));
  });

  const sortedAppointments = [...visibleAppointments].sort((a, b) => {
    const dateA =
      parseApiDate(a.preferredDate)?.getTime() ??
      Number.MAX_SAFE_INTEGER;
    const dateB =
      parseApiDate(b.preferredDate)?.getTime() ??
      Number.MAX_SAFE_INTEGER;

    if (dateA !== dateB) return dateA - dateB;
    return (a.id ?? a.appointmentId ?? 0) - (b.id ?? b.appointmentId ?? 0);
  });

  return (
    <section className="appt-page">
      <div className="appt-container">
        <header className="appt-header">
          <div>
            <h1 className="appt-title">My Appointments</h1>
            <p className="appt-subtitle">
              Track your upcoming property tours, notes, and booking status.
            </p>
          </div>
        </header>

        {error && <div className="alert alert-danger">{error}</div>}
        {success && (
          <div className="alert alert-success alert-dismissible">
            {success}
            <button type="button" className="btn-close" aria-label="Close" onClick={() => setSuccess("")} />
          </div>
        )}

        {loading ? (
          <div className="appt-state-card">Loading appointments...</div>
        ) : sortedAppointments.length === 0 ? (
          <div className="appt-state-card">
            <p className="mt-0 mb-3">
              You don’t have any viewing appointments yet.
            </p>
            <Link to="/catalog" className="appt-secondary-btn">
              Explore Available Properties
            </Link>
          </div>
        ) : (
          <div className="appt-grid">
            {sortedAppointments.map((appt) => {
              const id = appt.id ?? appt.appointmentId;
              const propertyId = appt.propertyId ?? appt.property?.id;
              const title =
                appt.propertyTitle ??
                appt.property?.title ??
                `Property #${propertyId ?? ""}`;
              const location = appt.propertyLocation ?? "";
              const rawStatus = appt.status;
              const statusInfo = STATUS_MAP[rawStatus] ?? {
                label: String(rawStatus ?? "Unknown"),
                badge: "badge-pending",
                card: "is-pending",
              };
              const isCancelled =
                rawStatus === 3 ||
                String(rawStatus).toLowerCase() === "cancelled";

              return (
                <article key={id} className={`appt-card ${statusInfo.card}`}>
                  <div className="appt-card-top">
                    <div>
                      {propertyId ? (
                        <Link
                          to={`/properties/${propertyId}`}
                          className="appt-property-link"
                        >
                          {title}
                        </Link>
                      ) : (
                        <h2 className="appt-property-link">{title}</h2>
                      )}
                      {location && <p className="appt-location">{location}</p>}
                    </div>

                    <span className={`appt-badge ${statusInfo.badge}`}>
                      {statusInfo.label}
                    </span>
                  </div>

                  <div className="appt-details">
                    <div className="appt-detail-box">
                      <span className="appt-detail-label">Date &amp; Time Slot</span>
                      <span className="appt-detail-value">
                        {appt.preferredDate} | {appt.timeSlot}
                      </span>
                    </div>

                    <div className="appt-detail-box">
                      <span className="appt-detail-label">Notes</span>
                      <span className="appt-detail-value">
                        {appt.notes?.trim() || "No notes added"}
                      </span>
                    </div>
                  </div>

                  <div className="appt-actions">
                    {propertyId && (
                      <Link
                        to={`/properties/${propertyId}`}
                        className="appt-secondary-btn"
                      >
                        View Property
                      </Link>
                    )}

                    {!isCancelled && id != null && (
                      <button
                        type="button"
                        className="appt-cancel-btn"
                        disabled={actionId === id}
                        onClick={() => handleCancel(id)}
                      >
                        {actionId === id
                          ? "Cancelling..."
                          : "Cancel Appointment"}
                      </button>
                    )}

                    {isCancelled && id != null && (
                      <button
                        type="button"
                        className="appt-delete-btn"
                        disabled={actionId === id}
                        onClick={() => handleDismiss(id)}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
