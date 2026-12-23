import { useEffect, useState } from "react";
import { adminApi } from "../services/adminApi";

export default function InsightsPanel() {
  const [sortBy, setSortBy] = useState("favorites");
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    adminApi.getInsights(sortBy)
      .then((res) => { if (active) { setItems(res.data); setError(""); } })
      .catch(() => { if (active) setError("Failed to load insights."); });
    return () => { active = false; };
  }, [sortBy]);

  return (
    <section className="card shadow-sm p-3 my-3">
      <h3 className="h5 text-dark">Property Insights</h3>
      <select className="form-select mb-3" value={sortBy}
        onChange={(e) => setSortBy(e.target.value)}>
        <option value="favorites">Most favorited</option>
        <option value="requests">Most requested</option>
        <option value="rating">Best rated</option>
      </select>
      {error && <div className="alert alert-danger">{error}</div>}
      <div className="table-responsive">
        <table className="table">
          <thead>
            <tr><th>Property</th><th>Favorites</th><th>Requests</th><th>Rating</th></tr>
          </thead>
          <tbody>
            {items.map((p) => (
              <tr key={p.propertyId}>
                <td>{p.title}</td>
                <td>{p.favorites}</td>
                <td>{p.requests}</td>
                <td>{p.averageRating.toFixed(1)} ({p.reviews})</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}