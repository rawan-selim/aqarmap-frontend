import { useEffect, useState } from 'react';
import PropertyCard from '../components/PropertyCard';
import { fetchProperties } from '../services/propertiesApi';

function Catalog() {
  const [data, setData] = useState({ items: [], pageNumber: 1, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [city, setCity] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [status, setStatus] = useState('');
  const [bedrooms, setBedrooms] = useState('');
  const [pageNumber, setPageNumber] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
//next bloxk added by member3
    const resetFilters = () => {
    setSearch('');
    setCity('');
    setNeighborhood('');
    setMinPrice('');
    setMaxPrice('');
    setStatus('');
    setBedrooms('');
    setPageNumber(1);
  };

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        setError('');
        const result = await fetchProperties({
          search: search.trim(),
          city: city.trim(),
          neighborhood: neighborhood.trim(),
          minPrice: minPrice.trim(),
          maxPrice: maxPrice.trim(),
          status,
          bedrooms,
          pageNumber,
          pageSize: 8,
        });
        if (active) {
          setData({
            items: Array.isArray(result?.items) ? result.items : [],
            pageNumber: result?.pageNumber ?? pageNumber,
            totalPages: Math.max(Number(result?.totalPages) || 1, 1),
          });
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }, 250);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, city, neighborhood, minPrice, maxPrice, status, bedrooms, pageNumber]);

  const items = data.items || [];
  const totalPages = Math.max(data.totalPages || 1, 1);

  return (
    <div className="catalog-page container py-3">
      <h1>Properties Catalog</h1>

      <div className="filters-bar row g-2 mb-4">
        <div className="col-12 col-md">
          <input
            className="form-control"
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPageNumber(1); }}
            placeholder="Search..."
          />
        </div>
        <div className="col-12 col-md">
          <input
            className="form-control"
            type="text"
            value={city}
            onChange={(e) => { setCity(e.target.value); setPageNumber(1); }}
            placeholder="City"
          />
        </div>
        <div className="col-12 col-md">
          <input
            className="form-control"
            type="text"
            value={neighborhood}
            onChange={(e) => { setNeighborhood(e.target.value); setPageNumber(1); }}
            placeholder="Neighborhood"
          />
        </div>
        <div className="col-12 col-md">
          <input
            className="form-control"
            type="number"
            min="0"
            value={minPrice}
            onChange={(e) => { setMinPrice(e.target.value); setPageNumber(1); }}
            placeholder="Min price"
          />
        </div>
        <div className="col-12 col-md">
          <input
            className="form-control"
            type="number"
            min="0"
            value={maxPrice}
            onChange={(e) => { setMaxPrice(e.target.value); setPageNumber(1); }}
            placeholder="Max price"
          />
        </div>
        <div className="col-12 col-md">
          <input
            className="form-control"
            type="number"
            min="0"
            value={bedrooms}
            onChange={(e) => { setBedrooms(e.target.value); setPageNumber(1); }}
            placeholder="Bedrooms"
          />
        </div>
        <div className="col-12 col-md">
          <select
            className="form-select"
            value={status}
            onChange={(e) => { setStatus(e.target.value); setPageNumber(1); }}
          >
            <option value="">All Statuses</option>
            <option value="Available">Available</option>
            <option value="Rented">Rented</option>
          </select>
        </div>
         <div className="col-12 col-md-auto">
          <button type="button" className="btn btn-outline-secondary" onClick={resetFilters}>
            Reset
          </button>
        </div>
      </div>
             

      {loading && <p>Loading properties...</p>}
      {error && <div className="alert alert-danger">{error}</div>}
      {!loading && !error && items.length === 0 && <div className="alert alert-info">No properties found.</div>}

      <div className="row g-4">
        {items.map((property) => (
          <div className="col-12 col-md-6 col-lg-4" key={property.id}>
            <PropertyCard property={property} />
          </div>
        ))}
      </div>

      <div className="d-flex justify-content-center align-items-center gap-3 mt-4 pagination">
        <button
          className="btn btn-outline-primary"
          disabled={pageNumber <= 1 || loading}
          onClick={() => setPageNumber((prev) => prev - 1)}
        >
          Previous
        </button>
        <span>Page {data.pageNumber} of {totalPages}</span>
        <button
          className="btn btn-outline-primary"
          disabled={pageNumber >= totalPages || loading}
          onClick={() => setPageNumber((prev) => prev + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}

export default Catalog;