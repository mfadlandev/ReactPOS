import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function RoleRoute({ allowedRoles }) {
  const { user } = useAuth();

  const roleName = user?.role?.name ?? user?.role;

  if (!allowedRoles.includes(roleName)) {
    return <Navigate to="/admin" replace />;
  }

  return <Outlet />;
}
