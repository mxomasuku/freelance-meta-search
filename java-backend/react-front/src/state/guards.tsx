import { Navigate, useLocation } from "react-router-dom";
import { getAppRoleFromRoles } from "./AuthContext";

export function RequireAuth({ children }: { children: React.JSX.Element }) {
  const token = localStorage.getItem("token");
  const loc = useLocation();
  if (!token) return <Navigate to="/login" replace state={{ from: loc }} />;
  return children;
}

export function RequireRole({
  role,
  children,
}: {
  role: "client" | "talent";
  children: React.JSX.Element;
}) {
  const raw = localStorage.getItem("user");
  const user = raw ? JSON.parse(raw) : null;

  if (!user) return <Navigate to="/login" replace />;

  const appRole = getAppRoleFromRoles(user.roles || []);
  if (appRole !== role) return <Navigate to="/login" replace />;

  return children;
}