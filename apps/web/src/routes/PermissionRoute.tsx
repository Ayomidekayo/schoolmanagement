import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../features/auth/useAuth";

interface PermissionRouteProps {
  permission: string;
  children: ReactNode;
}

export default function PermissionRoute({
  permission,
  children,
}: PermissionRouteProps) {
  const { permissions } = useAuth();

  if (!permissions.includes(permission)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}