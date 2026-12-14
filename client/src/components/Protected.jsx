import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../lib/auth";

export function Protected({ children, roles }) {
  const { user, loading } = useAuth();
  const loc = useLocation();
  if (loading) return <div className="container-page py-20 text-center text-tgrey">Loading...</div>;
  if (!user) return <Navigate to="/login" state={{ from: loc.pathname }} replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/unauthorized" replace />;
  return children;
}

export function roleHome(role) {
  if (role === "ADMIN") return "/admin/dashboard";
  if (role === "WORKER") return "/worker/dashboard";
  return "/citizen/dashboard";
}
