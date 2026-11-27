import { Navigate } from "react-router-dom";
import { useAuth } from "../features/auth/useAuth";


export default function PortalRedirect() {
  const { portal } = useAuth();

  switch (portal) {
    case "PLATFORM":
      return (
        <Navigate
          to="/platform"
          replace
        />
      );

    case "TEACHER":
      return (
        <Navigate
          to="/teacher"
          replace
        />
      );

    case "STUDENT":
      return (
        <Navigate
          to="/student"
          replace
        />
      );

    case "PARENT":
      return (
        <Navigate
          to="/parent"
          replace
        />
      );

    case "SCHOOL":
    default:
      return (
        <Navigate
          to="/dashboard"
          replace
        />
      );
  }
}