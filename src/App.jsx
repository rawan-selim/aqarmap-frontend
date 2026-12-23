import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { Navbar } from "./components/Navbar";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { Login } from "./pages/Login";
import { Register } from "./pages/Register";
import { Favorites } from "./pages/Favorites";
import Catalog from "./pages/Catalog";
import PropertyDetails from "./pages/PropertyDetails";
import MyAppointments from "./pages/MyAppointments";
// [Member 3] Import AdminDashboard page
import { AdminDashboard } from "./pages/AdminDashboard";
import "./theme.css";
import AboutUs from './components/AboutUs';

function HomePlaceholder() {
  return (
    <div className="container my-4 text-center">
      <h2 className="text-dark">Welcome to Aqarmap</h2>
      <p>
        Browse <Link to="/catalog">Properties</Link> or open your{" "}
        <Link to="/favorites">Favorites</Link> list.
      </p>
      <AboutUs />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<HomePlaceholder />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/catalog" element={<Catalog />} />
          <Route path="/properties/:id" element={<PropertyDetails />} />
          <Route
            path="/my-appointments"
            element={
              <ProtectedRoute>
                <MyAppointments />
              </ProtectedRoute>
            }
          />
          <Route
            path="/favorites"
            element={
              <ProtectedRoute>
                <Favorites />
              </ProtectedRoute>
            }
          />
          {/* [Member 3] Protected /admin route restricted to Admin role */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute requireAdmin>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}