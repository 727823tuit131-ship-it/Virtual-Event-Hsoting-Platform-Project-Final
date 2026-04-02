import { Navigate, useLocation } from "react-router-dom";
import { getStoredUser } from "../api";

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const user = getStoredUser();
  const location = useLocation();

  if (!user?.email) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    const fallbackRoute = user.role === "ADMIN" ? "/admin" : user.role === "HOST" ? "/dashboard" : "/events";
    return <Navigate to={fallbackRoute} replace />;
  }

  return children;
};

export default ProtectedRoute;
