import { Navigate, Outlet, useLocation } from "react-router-dom";

export function PlatformProtectedRoute() {
  const location = useLocation();
  const token = localStorage.getItem("schoolos_platform_token");

  if (!token) {
    return (
      <Navigate
        to="/platform/login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  return <Outlet />;
}
