import { useEffect, useState } from "react";
import api from "../services/api";

export function Favorites() {
  const [favorites, setFavorites] = useState([]);
  const [propertyIdInput, setPropertyIdInput] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [removingId, setRemovingId] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  const fetchFavorites = async () => {
    setErrorMessage("");
    setIsLoading(true);

    try {
      const response = await api.get("/favorites");
      setFavorites(response.data);
    } catch (err) {
      const msg =
        err.response?.data?.message || "Failed to load your favorites.";
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFavorites();
  }, []);

  const handleAddFavorite = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setStatusMessage("");

    const parsedId = Number(propertyIdInput);
    if (!Number.isInteger(parsedId) || parsedId <= 0) {
      setErrorMessage("Please enter a valid positive Property ID.");
      return;
    }

    setIsAdding(true);
    try {
      await api.post(`/favorites/${parsedId}`);
      setPropertyIdInput("");
      setStatusMessage("Property added to favorites.");
      await fetchFavorites();
    } catch (err) {
      const msg =
        err.response?.data?.message || "Could not add property to favorites.";
      setErrorMessage(msg);
    } finally {
      setIsAdding(false);
    }
  };

  const handleRemoveFavorite = async (propertyId) => {
    setErrorMessage("");
    setStatusMessage("");
    setRemovingId(propertyId);

    try {
      await api.delete(`/favorites/${propertyId}`);
      setFavorites((prev) =>
        prev.filter((item) => item.propertyId !== propertyId),
      );
      setStatusMessage("Property removed from favorites.");
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        "Could not remove property from favorites.";
      setErrorMessage(msg);
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div style={{ maxWidth: "800px", margin: "32px auto", padding: "0 16px" }}>
      <h2>My Favorites</h2>

      <form
        onSubmit={handleAddFavorite}
        style={{ display: "flex", gap: "8px", marginBottom: "20px" }}
      >
        <input
          type="number"
          min="1"
          placeholder="Enter Property ID (e.g., 1)"
          value={propertyIdInput}
          onChange={(e) => setPropertyIdInput(e.target.value)}
          style={{ padding: "8px", flex: 1 }}
        />
        <button
          type="submit"
          disabled={isAdding}
          style={{ padding: "8px 16px" }}
        >
          {isAdding ? "Adding..." : "Add to Favorites"}
        </button>
      </form>

      {statusMessage && (
        <p style={{ color: "green", marginBottom: "12px" }}>{statusMessage}</p>
      )}
      {errorMessage && (
        <p style={{ color: "crimson", marginBottom: "12px" }}>{errorMessage}</p>
      )}

      {isLoading ? (
        <p>Loading favorites...</p>
      ) : favorites.length === 0 ? (
        <p>No favorite properties yet.</p>
      ) : (
        <div style={{ display: "grid", gap: "16px" }}>
          {favorites.map((item) => (
            <div
              key={item.propertyId}
              style={{
                border: "1px solid #ddd",
                padding: "16px",
                borderRadius: "6px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "16px",
              }}
            >
              <div>
                <h3 style={{ margin: "0 0 6px 0" }}>{item.title}</h3>
                <p style={{ margin: "0 0 4px 0" }}>
                  <strong>Price:</strong> {item.price} |{" "}
                  <strong>Location:</strong> {item.neighborhood}, {item.city}
                </p>
                <p style={{ margin: 0 }}>
                  <strong>Area:</strong> {item.area} m² |{" "}
                  <strong>Rooms:</strong> {item.bedrooms} Bed / {item.bathrooms}{" "}
                  Bath | <strong>Status:</strong> {item.status}
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleRemoveFavorite(item.propertyId)}
                disabled={removingId === item.propertyId}
                style={{ padding: "8px 12px" }}
              >
                {removingId === item.propertyId ? "Removing..." : "Remove"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
