import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import AppointmentForm from '../components/AppointmentForm';
import ReviewSection from '../components/ReviewSection';
import { fetchPropertyById } from '../services/propertiesApi';
import { resolveImageUrl } from '../services/api';

function PropertyDetails() {
  const { id } = useParams();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadDetails(isActive = () => true, silent = false) {
    try {
      if (!silent) setLoading(true);
      setError('');
      const res = await fetchPropertyById(id);
      if (isActive()) setProperty(res);
    } catch (err) {
      if (isActive()) setError(err.message);
    } finally {
      if (isActive()) setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    loadDetails(() => active);
    return () => { active = false; };
  }, [id]);

  if (loading) return <p>Loading property details...</p>;
  if (error) return <p className="error-text">{error}</p>;
  if (!property) return <p>Property not found.</p>;

  const priceText = Number.isFinite(Number(property.price))
    ? Number(property.price).toLocaleString()
    : 'N/A';

  return (
    <div className="property-details-page details-page container py-4">
      <h1 className="text-center mb-3">{property.title}</h1>

      <img
        className="details-img img-fluid rounded d-block mx-auto mb-3 w-100"
        src={resolveImageUrl(property.imageUrl) || '/favicon.svg'}
        alt={property.title}
      />

      <p>{property.description}</p>
      <p><strong>City:</strong> {property.city}</p>
      <p><strong>Neighborhood:</strong> {property.neighborhood}</p>
      <p><strong>Monthly Rent:</strong> {priceText} EGP / month</p>
      <p>
        <strong>Specs:</strong> {property.bedrooms} Beds | {property.bathrooms} Baths | {property.area} m²
      </p>

      <AppointmentForm
        propertyId={property.id ?? id}
        isAvailable={property.status === 1 || property.status === 'Available'}
      />

      <ReviewSection
        propertyId={property.id ?? id}
        reviews={Array.isArray(property.reviews) ? property.reviews : []}
        onReviewAdded={() => loadDetails(() => true, true)}
      />
    </div>
  );
}

export default PropertyDetails;
