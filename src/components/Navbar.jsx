import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  // [Member 3] Check role from AuthContext user payload for Admin link visibility
  const isAdmin =
    user?.role === 1 ||
    user?.role === "1" ||
    (typeof user?.role === "string" && user.role.toLowerCase() === "admin");

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav
      style={{
        display: "flex",
        justifyContent: "space-between",
        padding: "12px 24px",
        borderBottom: "1px solid #ddd",
      }}
    >
      <Link to="/" style={{ fontWeight: "bold", textDecoration: "none" }}>
        Aqarmap
      </Link>

      <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
        <Link to="/catalog">Properties</Link>

        {isAuthenticated ? (
          <>
            <Link to="/favorites">Favorites</Link>
            <Link to="/my-appointments">My Appointments</Link>
            {/* [Member 3] Show Admin Dashboard link only for admin accounts */}
            {isAdmin && <Link to="/admin">Admin</Link>}
            <span>Hi, {user?.fullName}</span>
            <button type="button" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}