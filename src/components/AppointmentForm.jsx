import { useState } from "react";
import { createAppointment } from "../services/propertiesApi";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const TIME_SLOTS = ["10:00 - 11:00", "12:00 - 13:00", "14:00 - 15:00", "16:00 - 17:00", "18:00 - 19:00"];

function getToday() {
  const date = new Date();
  return date.toLocaleDateString("en-CA"); // YYYY-MM-DD
}

function AppointmentForm({ propertyId, isAvailable }) {
  const [preferredDate, setPreferredDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const { isAuthenticated } = useAuth();

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!preferredDate || !timeSlot) {
      setError("Please select a date and a time slot.");
      return;
    }

    try {
      setSubmitting(true);
      await createAppointment({
        propertyId,
        preferredDate,
        timeSlot,
        notes: notes.trim() || null,
      });
      setMessage("Appointment booked successfully!");
      setPreferredDate("");
      setTimeSlot("");
      setNotes("");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (!isAvailable) {
    return <p>This property is currently rented and unavailable for viewing.</p>;
  }

  if (!isAuthenticated) {
    return (
      <div className="alert alert-info">
        Please <Link to="/login">log in</Link> to book a viewing.
      </div>
    );
  }

  return (
    <form className="appointment-form" onSubmit={handleSubmit}>
      <h3>Book a Viewing Appointment</h3>
      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <div>
        <label htmlFor="preferredDate">Preferred Date</label>
        <input
          id="preferredDate"
          className="form-control mb-2"
          type="date"
          min={getToday()}
          value={preferredDate}
          onChange={(e) => setPreferredDate(e.target.value)}
          required
        />
      </div>

      <div>
        <label htmlFor="timeSlot">Time Slot</label>
        <select
          id="timeSlot"
          className="form-select mb-2"
          value={timeSlot}
          onChange={(e) => setTimeSlot(e.target.value)}
          required
        >
          <option value="">Select a time</option>
          {TIME_SLOTS.map((slot) => (
            <option key={slot} value={slot}>{slot}</option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="appointmentNotes">Notes (optional)</label>
        <textarea
          id="appointmentNotes"
          className="form-control mb-2"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Any preferences or questions..."
        />
      </div>

      <button type="submit" className="btn btn-primary" disabled={submitting}>
        {submitting ? "Booking..." : "Book Appointment"}
      </button>
    </form>
  );
}

export default AppointmentForm;