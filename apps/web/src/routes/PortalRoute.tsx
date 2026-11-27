import { Navigate, Outlet } from "react-router-dom";

import { useAuth } from "../features/auth/useAuth";
import type { Portal } from "../components/navigation/navigation.types";

interface PortalRouteProps {
  allowedPortals: Portal[];
}

function getPortalHome(portal: Portal): string {
  switch (portal) {
    case "TEACHER":
      return "/teacher";

    case "STUDENT":
      return "/student";

    case "PARENT":
      return "/parent";

    case "PLATFORM":
      return "/platform";

    case "SCHOOL":
    default:
      return "/dashboard";
  }
}

export default function PortalRoute({
  allowedPortals,
}: PortalRouteProps) {
  const { portal, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--color-border)] border-t-[var(--color-primary)]" />
      </div>
    );
  }

  if (!allowedPortals.includes(portal)) {
    return (
      <Navigate
        to={getPortalHome(portal)}
        replace
      />
    );
  }

  return <Outlet />;
}