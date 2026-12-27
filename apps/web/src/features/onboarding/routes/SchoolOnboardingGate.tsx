import { Navigate, Outlet } from "react-router-dom";
import { useSchoolConfiguration } from "../../students/hooks/useSchoolConfiguration";


/**
 * Place around the authenticated SchoolOS workspace routes only.
 * Keep platform routes and /onboarding outside this gate.
 *
 * This protects direct URL entry and browser refreshes, not just the
 * post-login /dashboard redirect.
 */
export default function SchoolOnboardingGate() {
  const configurationQuery = useSchoolConfiguration();

  if (configurationQuery.isLoading) {
    return (
      <div
        className="flex min-h-[60vh] items-center justify-center px-4"
        role="status"
        aria-label="Checking school setup"
      >
        <div className="flex items-center gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-4 text-sm text-[var(--color-text-muted)] shadow-sm">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-[var(--color-border)] border-t-[var(--color-primary)]" />
          Checking your school setup…
        </div>
      </div>
    );
  }

  if (configurationQuery.isError) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-5 text-center">
        <h1 className="text-lg font-semibold text-[var(--color-text)]">
          Unable to check your school setup
        </h1>
        <p className="mt-2 text-sm leading-6 text-[var(--color-text-muted)]">
          SchoolOS could not retrieve your school configuration. Please retry
          before opening the school workspace.
        </p>
        <button
          type="button"
          onClick={() => void configurationQuery.refetch()}
          className="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--color-primary)] px-5 text-sm font-semibold text-white transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]/30 focus-visible:ring-offset-2"
        >
          Retry
        </button>
      </div>
    );
  }

  if (configurationQuery.data?.onboardingCompleted !== true) {
    return <Navigate to="/onboarding" replace />;
  }

  return <Outlet />;
}
