import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../../features/auth/useAuth";
import { useSchoolConfiguration } from "../../features/students/hooks/useSchoolConfiguration";

/**
 * Shared loading state for role-based dashboard redirects.
 * Uses the active SchoolOS theme variables so the indicator follows
 * the current light/dark and school branding configuration.
 */
function RedirectLoading() {
  return (
    <div
      className="flex min-h-[60vh] items-center justify-center"
      role="status"
      aria-label="Loading your dashboard"
    >
      <div
        aria-hidden="true"
        className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--color-border)] border-t-[var(--color-primary)]"
      />
    </div>
  );
}

function SchoolOwnerRedirect() {
  const configurationQuery = useSchoolConfiguration();

  if (configurationQuery.isLoading) {
    return <RedirectLoading />;
  }

  if (configurationQuery.isError) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-5 text-center">
        <h1 className="text-lg font-semibold text-[var(--color-text)]">
          Unable to check your school setup
        </h1>
        <p className="mt-2 text-sm leading-6 text-[var(--color-text-muted)]">
          SchoolOS could not retrieve your school configuration. Please retry
          before continuing so we can direct you to the correct workspace.
        </p>
        <button
          type="button"
          onClick={() => void configurationQuery.refetch()}
          className="mt-4 inline-flex min-h-10 items-center justify-center rounded-xl bg-[var(--color-primary)] px-4 text-sm font-semibold text-white transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]/30 focus-visible:ring-offset-2"
        >
          Retry
        </button>
        <Link
          to="/login"
          className="mt-3 text-xs font-medium text-[var(--color-text-muted)] underline underline-offset-4 transition hover:text-[var(--color-primary)]"
        >
          Return to sign in
        </Link>
      </div>
    );
  }

  const configuration = configurationQuery.data as
    | (NonNullable<typeof configurationQuery.data> & {
        onboardingCompleted?: boolean;
      })
    | undefined;

  if (configuration?.onboardingCompleted !== true) {
    return <Navigate to="/onboarding" replace />;
  }

  return <Navigate to="/dashboard/admin" replace />;
}

export default function DashboardRedirect() {
  const { roles, isLoading } = useAuth();

  if (isLoading) {
    return <RedirectLoading />;
  }

  // Platform administration
  if (
    roles.includes("PLATFORM_ADMIN") ||
    roles.includes("PLATFORM_SUPPORT")
  ) {
    return <Navigate to="/platform/dashboard" replace />;
  }

  // School owners complete the persisted onboarding flow on first entry.
  if (roles.includes("SCHOOL_OWNER")) {
    return <SchoolOwnerRedirect />;
  }

  // School admins enter the admin dashboard directly.
  if (roles.includes("SCHOOL_ADMIN")) {
    return <Navigate to="/dashboard/admin" replace />;
  }

  // Academic administrators land on the academic workspace overview.
  // The full school administration dashboard remains restricted to
  // SCHOOL_OWNER and SCHOOL_ADMIN.
  if (roles.includes("ACADEMIC_ADMIN")) {
    return <Navigate to="/academics/overview" replace />;
  }

  // Teacher
  if (roles.includes("TEACHER")) {
    return <Navigate to="/dashboard/teacher" replace />;
  }

  // Student
  if (roles.includes("STUDENT")) {
    return <Navigate to="/dashboard/student" replace />;
  }

  // Parent
  if (roles.includes("PARENT")) {
    return <Navigate to="/dashboard/parent" replace />;
  }

  // Finance
  if (
    roles.includes("BURSAR") ||
    roles.includes("FINANCE_OFFICER")
  ) {
    return <Navigate to="/dashboard/staff/finance" replace />;
  }

  // Information
  if (roles.includes("INFORMATION_OFFICER")) {
    return <Navigate to="/dashboard/staff/information" replace />;
  }

  // Administration
  if (roles.includes("ADMINISTRATIVE_OFFICER")) {
    return <Navigate to="/dashboard/staff/administration" replace />;
  }

  // Library
  if (roles.includes("LIBRARIAN")) {
    return <Navigate to="/dashboard/staff/library" replace />;
  }

  // General staff
  if (roles.includes("STAFF")) {
    return <Navigate to="/dashboard/staff" replace />;
  }

  return <Navigate to="/unauthorized" replace />;
}
