import { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { isAuthenticated, getRole, UserRole } from "./auth";

interface Props {
  children: ReactNode;
}

const RequireAuth = ({ children }: Props) => {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

export default RequireAuth;

export const RequireRole = ({ children, role }: { children: ReactNode; role: UserRole }) => {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }
  const currentRole = getRole();
  if (currentRole !== role) {
    // redirect to a sensible default based on current role
    return <Navigate to={currentRole === "superadmin" || currentRole === "admin" ? "/super-admin" : "/student-dashboard"} replace />;
  }
  return <>{children}</>;
};

export const RequireRoles = ({ children, roles }: { children: ReactNode; roles: UserRole[] }) => {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }
  const currentRole = getRole();
  if (!currentRole || !roles.includes(currentRole)) {
    return <Navigate to={currentRole === "student" ? "/student-dashboard" : "/login"} replace />;
  }
  return <>{children}</>;
};
