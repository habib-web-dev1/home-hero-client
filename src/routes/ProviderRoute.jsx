import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { Navigate, useLocation } from "react-router";

const ProviderRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);
  const location = useLocation();

  // 1. Handle the Loading state
  // This is crucial because if the page is refreshed, Firebase and
  // MongoDB take a second to tell us who the user is.
  if (loading) return <p className="hh-wrap py-12" role="status">Checking your account…</p>;

  // 2. Check if the user exists and has the correct role
  // We allow 'provider' OR 'admin' to access these routes.
  if (user && !user.readOnly && (user.role === "provider" || user.role === "admin")) {
    return children;
  }

  // 3. If they are logged in but NOT a provider, send them back to Dashboard
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  // 4. If they are not logged in at all, send them to Login
  return <Navigate to="/login" state={{ from: location }} replace />;
};

export default ProviderRoute;
