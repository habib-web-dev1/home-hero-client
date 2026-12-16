import { useContext } from "react";

import { Navigate, useLocation } from "react-router";
import { AuthContext } from "../context/AuthContext";


const PrivateRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);
  const location = useLocation();
  if (loading) return <p className="hh-wrap py-12" role="status">Checking your account…</p>;
  if (user && user?.email) {
    return children;
  }
  return <Navigate to="/login" state={{ from: location.pathname }} replace />;
};

export default PrivateRoute;
