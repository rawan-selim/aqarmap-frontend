import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// [Member 3] Added optional requireAdmin check (supports numeric 1 or string "Admin" roles)
export function ProtectedRoute({ children, requireAdmin = false }) {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin) {
    const role = user?.role;
    const isAdmin =
      role === 1 ||
      role === "1" ||
      (typeof role === "string" && role.toLowerCase() === "admin");

    if (!isAdmin) {
      return <Navigate to="/catalog" replace />;
    }
  }

  return children;
}