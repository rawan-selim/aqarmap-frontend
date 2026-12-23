// [Member 3] Admin Dashboard: stats, property CRUD + FormData image upload, appointments
import { useEffect, useState } from "react";
import { adminApi } from "../services/adminApi";
import { resolveImageUrl } from "../services/api";
import ReportsPanel from "../components/ReportsPanel";
import InsightsPanel from "../components/InsightsPanel";

const PROPERTY_STATUS = {
  Available: 1,
  Rented: 2,
};

const APPOINTMENT_STATUS = {
  Pending: 1,
  Confirmed: 2,
  Cancelled: 3,
};

const initialFormState = {
  title: "",
  description: "",
  price: "",
 city: "",
neighborhood: "",
  area: "",
  bedrooms: "1",
  bathrooms: "1",
  status: PROPERTY_STATUS.Available,
  imageFile: null,
};

export function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [properties, setProperties] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [form, setForm] = useState(initialFormState);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [statsRes, propsRes, apptRes] = await Promise.all([
        adminApi.getStats(),
        adminApi.getProperties(),
        adminApi.getAppointments(),
      ]);
      setStats(statsRes.data);
      setProperties(propsRes.data);
      setAppointments(apptRes.data);
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err.response?.data?.message ||
          "Failed to load admin dashboard data. Check Admin login.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    setForm((prev) => ({ ...prev, imageFile: file }));
  };

  const resetForm = () => {
    setForm(initialFormState);
    setEditingId(null);
  };

  const handleStartEdit = (property) => {
    setEditingId(property.id);
    setForm({
      title: property.title || "",
      description: property.description || "",
      price: String(property.price ?? ""),
     city: property.city || "",
neighborhood: property.neighborhood || "",
      area: String(property.area ?? ""),
      bedrooms: String(property.bedrooms ?? "1"),
      bathrooms: String(property.bathrooms ?? "1"),
      status: property.status ?? PROPERTY_STATUS.Available,
      imageFile: null,
    });
    setFeedback({ type: "", message: "" });
  };

  const handleSubmitProperty = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback({ type: "", message: "" });

    try {
      const formData = new FormData();
      formData.append("Title", form.title);
      formData.append("Description", form.description);
      formData.append("Price", form.price);
      formData.append("City", form.city);
formData.append("Neighborhood", form.neighborhood);
      formData.append("Area", form.area);
      formData.append("Bedrooms", form.bedrooms);
      formData.append("Bathrooms", form.bathrooms);
      formData.append("Status", String(form.status));
      if (form.imageFile) {
        formData.append("Image", form.imageFile);
      }

      if (editingId !== null) {
        await adminApi.updateProperty(editingId, formData);
        setFeedback({ type: "success", message: "Property updated." });
      } else {
        await adminApi.createProperty(formData);
        setFeedback({ type: "success", message: "Property created." });
      }

      resetForm();
      await loadDashboardData();
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.response?.data?.message || "Failed to save property.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handlePropertyStatusChange = async (id, nextStatus) => {
    try {
      await adminApi.updatePropertyStatus(id, Number(nextStatus));
      await loadDashboardData();
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err.response?.data?.message || "Failed to update property status.",
      });
    }
  };

  const handleDeleteProperty = async (id) => {
    try {
      await adminApi.deleteProperty(id);
      setFeedback({ type: "success", message: "Property deleted." });
      if (editingId === id) resetForm();
      await loadDashboardData();
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.response?.data?.message || "Failed to delete property.",
      });
    }
  };

  const handleAppointmentStatus = async (id, nextStatus) => {
    try {
      await adminApi.updateAppointmentStatus(id, nextStatus);
      await loadDashboardData();
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err.response?.data?.message || "Failed to update appointment status.",
      });
    }
  };

  const renderAppointmentStatusLabel = (status) => {
    if (status === APPOINTMENT_STATUS.Confirmed || status === "Confirmed") {
      return "Confirmed";
    }
    if (status === APPOINTMENT_STATUS.Cancelled || status === "Cancelled") {
      return "Cancelled";
    }
    return "Pending";
  };

  return (
    <div className="admin-page">
      <h2>Admin Dashboard</h2>

      {feedback.message && (
        <div
          className={`admin-alert ${
            feedback.type === "error"
              ? "admin-alert--error"
              : "admin-alert--success"
          }`}
        >
          {feedback.message}
        </div>
      )}

      {loading ? (
        <p>Loading dashboard...</p>
      ) : (
        <>
          {stats && (
            <section className="admin-stats-grid">
              <StatCard label="Total Properties" value={stats.totalProperties} />
              <StatCard label="Available" value={stats.availableProperties} />
              <StatCard label="Rented" value={stats.rentedProperties} />
              <StatCard
                label="Pending Appointments"
                value={stats.pendingAppointments}
              />
              <StatCard
                label="Rented Monthly Value"
                value={Number(stats.rentedMonthlyValue || 0).toLocaleString()}
              />
              <StatCard
                label="Total Portfolio Value"
                value={Number(
                  stats.totalPortfolioMonthlyValue || 0,
                ).toLocaleString()}
              />
            </section>
          )}

<ReportsPanel stats={stats} appointments={appointments} />
<InsightsPanel />
          <section className="admin-section">
            <h3>
              {editingId !== null
                ? `Edit Property #${editingId}`
                : "Add New Property"}
            </h3>
            <form onSubmit={handleSubmitProperty} className="admin-form-grid">
              <input
                type="text"
                name="title"
                placeholder="Title"
                value={form.title}
                onChange={handleInputChange}
                required
              />
              <input 
              type="text" 
              name="city" 
              placeholder="City"
              value={form.city} 
              onChange={handleInputChange} 
              required 
               />
            <input 
            type="text"
            name="neighborhood" 
            placeholder="Neighborhood"
            value={form.neighborhood}
            onChange={handleInputChange}
            required 
              />
              <input
                type="number"
                step="0.01"
                name="price"
                placeholder="Monthly Price"
                value={form.price}
                onChange={handleInputChange}
                required
              />
              <input
                type="number"
                step="0.1"
                name="area"
                placeholder="Area (sqm)"
                value={form.area}
                onChange={handleInputChange}
                required
              />
              <input
                type="number"
                name="bedrooms"
                placeholder="Bedrooms"
                value={form.bedrooms}
                onChange={handleInputChange}
                required
              />
              <input
                type="number"
                name="bathrooms"
                placeholder="Bathrooms"
                value={form.bathrooms}
                onChange={handleInputChange}
                required
              />
              <select
                name="status"
                value={form.status}
                onChange={handleInputChange}
              >
                <option value={PROPERTY_STATUS.Available}>Available</option>
                <option value={PROPERTY_STATUS.Rented}>Rented</option>
              </select>
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp,image/*"
                onChange={handleFileChange}
              />
              <textarea
                name="description"
                placeholder="Description"
                value={form.description}
                onChange={handleInputChange}
                rows={3}
                className="admin-form-span-full"
                required
              />
              <div className="admin-actions admin-form-span-full">
                <button type="submit" className="admin-btn" disabled={submitting}>
                  {submitting
                    ? "Saving..."
                    : editingId !== null
                      ? "Update Property"
                      : "Create Property"}
                </button>
                {editingId !== null && (
                  <button
                    type="button"
                    className="admin-btn admin-btn--secondary"
                    onClick={resetForm}
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </section>

          <section className="admin-section">
            <h3>Properties ({properties.length})</h3>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Image</th>
                    <th>Title</th>
                    <th>Location</th>
                    <th>Price</th>
                    <th>Area</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {properties.map((prop) => (
                    <tr key={prop.id}>
                      <td>
                        {prop.imageUrl ? (
                          <img
                            src={resolveImageUrl(prop.imageUrl)}
                            alt={prop.title}
                            className="admin-thumb"
                          />
                        ) : (
                          "—"
                        )}
                      </td>
                      <td>{prop.title}</td>
                    <td>{prop.neighborhood}, {prop.city}</td>
                      <td>{Number(prop.price).toLocaleString()}</td>
                      <td>{prop.area} m²</td>
                      <td>
                        <select
                          value={prop.status}
                          onChange={(e) =>
                            handlePropertyStatusChange(prop.id, e.target.value)
                          }
                        >
                          <option value={PROPERTY_STATUS.Available}>
                            Available
                          </option>
                          <option value={PROPERTY_STATUS.Rented}>Rented</option>
                        </select>
                      </td>
                      <td>
                        <div className="admin-actions">
                          <button
                            type="button"
                            className="admin-btn admin-btn--secondary"
                            onClick={() => handleStartEdit(prop)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="admin-btn admin-btn--secondary"
                            onClick={() => handleDeleteProperty(prop.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {properties.length === 0 && (
                    <tr>
                      <td colSpan="7" align="center">
                        No properties found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section className="admin-section">
            <h3>Viewing Appointments ({appointments.length})</h3>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Client</th>
                    <th>Property</th>
                    <th>Appointment Date</th>
                    <th>Notes</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((appt) => (
                    <tr key={appt.id}>
                      <td>
                        <div>{appt.clientName}</div>
                        <small>{appt.clientEmail}</small>
                      </td>
                      <td>
                        <div>{appt.propertyTitle}</div>
                        <small>{appt.propertyLocation}</small>
                      </td>
                    <td>{appt.preferredDate} | {appt.timeSlot}</td>
                      <td>{appt.notes || "—"}</td>
                      <td>
                        <strong>
                          {renderAppointmentStatusLabel(appt.status)}
                        </strong>
                      </td>
                      <td>
                        <div className="admin-actions">
                          <button
                            type="button"
                            className="admin-btn"
                            onClick={() =>
                              handleAppointmentStatus(
                                appt.id,
                                APPOINTMENT_STATUS.Confirmed,
                              )
                            }
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            className="admin-btn admin-btn--secondary"
                            onClick={() =>
                              handleAppointmentStatus(
                                appt.id,
                                APPOINTMENT_STATUS.Cancelled,
                              )
                            }
                          >
                            Cancel
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {appointments.length === 0 && (
                    <tr>
                      <td colSpan="6" align="center">
                        No viewing appointments found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="admin-stat-card">
      <div className="admin-stat-label">{label}</div>
      <div className="admin-stat-value">{value}</div>
    </div>
  );
}