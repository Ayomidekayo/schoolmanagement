import {
  createRoutesFromElements,
  Navigate,
  Route,
  useRoutes,
  type RouteObject,
} from "react-router-dom";

import AuthLayout from "../layouts/AuthLayout";

import LoginPage from "../pages/auth/LoginPage";
import RegisterPage from "../features/auth/pages/RegisterPage";
import CompleteProfilePage from "../features/auth/pages/CompleteProfilePage";
import CompleteSchoolProfilePage from "../features/schools/CompleteSchoolProfilePage";
import AcceptInvitationPage from "../features/auth/pages/AcceptInvitationPage";

// Platform
import PlatformLoginPage from "../features/platform/pages/PlatformLoginPage";
import PlatformDashboardPage from "../features/platform/pages/PlatformDashboardPage";
import PlatformSchoolsPage from "../features/platform/pages/PlatformSchoolsPage";
import PlatformUsersPage from "../features/platform/pages/PlatformUsersPage";
import PlatformPlansPage from "../features/platform/pages/PlatformPlansPage";
import PlatformTemplatesPage from "../features/platform/pages/academic-template/PlatformTemplatesPage";

import {
  PlatformProtectedRoute,
} from "../features/platform/components/PlatformProtectedRoute";

import {
  PlatformShell,
} from "../features/platform/components/PlatformShell";

// School application routes
import {
  schoolApplicationRoutes,
} from "./SchoolApplicationRoutes";

// -------------------------------------------------------
// UNAUTHORIZED PAGE
// -------------------------------------------------------

function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 dark:bg-slate-950">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">

        <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400">
          <span className="text-2xl font-bold">!</span>
        </div>

        <h1 className="mt-5 text-2xl font-bold">
          Access denied
        </h1>

        <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
          Your account does not currently have the
          required permissions to access this page.
          Please contact your school administrator
          for assistance.
        </p>

      </div>
    </div>
  );
}

// -------------------------------------------------------
// NOT FOUND PAGE
// -------------------------------------------------------

function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="text-center">
        <h1 className="text-5xl font-bold">
          404
        </h1>

        <p className="mt-3 text-slate-500">
          The page you are looking for does not exist.
        </p>

        <a
          href="/"
          className="mt-6 inline-flex rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white dark:bg-white dark:text-slate-950"
        >
          Return to home
        </a>
      </div>
    </div>
  );
}

// -------------------------------------------------------
// PUBLIC AND PLATFORM ROUTES
// Defined outside AppRoutes to keep route objects stable.
// -------------------------------------------------------

const publicRoutes = createRoutesFromElements(
  <>

    {/* UNAUTHORIZED */}
    <Route
      path="/unauthorized"
      element={<UnauthorizedPage />}
    />

    {/* PLATFORM LOGIN */}
    <Route
      path="/platform/login"
      element={<PlatformLoginPage />}
    />

    {/* PLATFORM SHORT URL */}
    <Route
      path="/platform"
      element={
        <Navigate
          to="/platform/dashboard"
          replace
        />
      }
    />

    {/* PLATFORM APPLICATION */}
    <Route element={<PlatformProtectedRoute />}>
      <Route element={<PlatformShell />}>

        <Route
          path="/platform/dashboard"
          element={<PlatformDashboardPage />}
        />

        <Route
          path="/platform/schools"
          element={<PlatformSchoolsPage />}
        />

        <Route
          path="/platform/templates"
          element={<PlatformTemplatesPage />}
        />

        <Route
          path="/platform/users"
          element={<PlatformUsersPage />}
        />

        <Route
          path="/platform/plans"
          element={<PlatformPlansPage />}
        />

      </Route>
    </Route>

    {/* SCHOOL AUTHENTICATION */}
    <Route element={<AuthLayout />}>

      <Route
        path="/login"
        element={<LoginPage />}
      />

      <Route
        path="/register"
        element={<RegisterPage />}
      />

      <Route
        path="/complete-profile"
        element={<CompleteProfilePage />}
      />

      <Route
        path="/complete-school-profile"
        element={<CompleteSchoolProfilePage />}
      />

      <Route
        path="/accept-invitation"
        element={<AcceptInvitationPage />}
      />

    </Route>

  </>
);

// -------------------------------------------------------
// DEFAULT ROUTES
// -------------------------------------------------------

const defaultRoutes = createRoutesFromElements(
  <>

    <Route
      path="/"
      element={
        <Navigate
          to="/dashboard"
          replace
        />
      }
    />

    {/* Unknown routes must not redirect repeatedly to dashboard. */}
    <Route
      path="*"
      element={<NotFoundPage />}
    />

  </>
);

// -------------------------------------------------------
// COMPLETE APPLICATION ROUTES
// -------------------------------------------------------

const appRoutes: RouteObject[] = [
  ...publicRoutes,
  ...schoolApplicationRoutes,
  ...defaultRoutes,
];

// -------------------------------------------------------
// APP ROUTES
// -------------------------------------------------------

export default function AppRoutes() {
  return useRoutes(appRoutes);
}