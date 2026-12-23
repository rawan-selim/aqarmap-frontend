import { Link } from "react-router-dom";
import { resolveImageUrl } from "../services/api";

function PropertyCard({ property }) {
  const statusLabel =
    property.status === 1 || property.status === "Available"
      ? "Available"
      : property.status === 2 || property.status === "Rented"
      ? "Rented"
      : "Unknown";

  return (
    <div className="property-card card h-100 shadow-sm">
      <img
        className="card-img-top property-img"
        src={resolveImageUrl(property.imageUrl) || "/favicon.svg"}
        alt={property.title}
      />
      <div className="card-body">
        <h3 className="card-title h5">{property.title}</h3>
        <p className="text-muted mb-1">{property.neighborhood}, {property.city}</p>
        <p className="mb-1">
          <strong>{Number(property.price).toLocaleString()} EGP / month</strong>
        </p>
        <p className="mb-1">Status: {statusLabel}</p>
        <p>
          Rating: {property.averageRating ?? 0} ({property.reviewsCount ?? 0} reviews)
        </p>
        <div className="text-center mt-3">
          <Link className="btn btn-primary rounded-pill px-4" to={`/properties/${property.id}`}>
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
}

export default PropertyCard;