import { useState } from "react";
import { addReview } from "../services/propertiesApi";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function formatReviewDate(dateValue) {
  if (!dateValue) return "";
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString();
}

function ReviewSection({ propertyId, reviews = [], onReviewAdded }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const { isAuthenticated } = useAuth();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    const trimmedComment = comment.trim();
    if (!trimmedComment) {
      setError("Please write a comment before submitting.");
      return;
    }

    try {
      setSubmitting(true);
      await addReview({
        propertyId,
        rating: Number(rating),
        comment: trimmedComment,
      });
      setComment("");
      setRating(5);
      setSuccess("Review added successfully!");
      if (onReviewAdded) await onReviewAdded();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="review-section">
      <h3>Reviews ({reviews.length})</h3>

      {!isAuthenticated ? (
        <div className="alert alert-info">
          Please <Link to="/login">log in</Link> to add a review.
        </div>
      ) : (
      <form className="review-form mb-3" onSubmit={handleSubmit}>
        {error && <div className="alert alert-danger">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}
        <div>
          <label htmlFor="rating">Rating</label>
          <select
            id="rating"
            className="form-select mb-2"
            value={rating}
            onChange={(e) => setRating(e.target.value)}
          >
            <option value={5}>5 - Excellent</option>
            <option value={4}>4 - Very Good</option>
            <option value={3}>3 - Good</option>
            <option value={2}>2 - Fair</option>
            <option value={1}>1 - Poor</option>
          </select>
        </div>

        <div>
          <label htmlFor="comment">Comment</label>
          <textarea
            id="comment"
            className="form-control mb-2"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your experience..."
            required
          />
        </div>

        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? "Submitting..." : "Submit Review"}
        </button>
      </form>
      )}

      {reviews.length === 0 ? (
        <p className="empty-reviews">No reviews yet.</p>
      ) : (
        <ul className="reviews-list">
          {reviews.map((rev, index) => {
            const formattedDate = formatReviewDate(rev.createdAt);
            return (
              <li key={rev.id ?? index}>
                <strong>{rev.reviewerName}</strong> — {rev.rating}/5
                <p>{rev.comment}</p>
                {formattedDate && <small>{formattedDate}</small>}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default ReviewSection;
