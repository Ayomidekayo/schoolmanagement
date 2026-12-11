
import {
  CalendarDays,
  History,
  AlertCircle,
  ChevronDown,
} from "lucide-react";

import { Link } from "react-router-dom";

import {
  useAcademicContext,
} from "../AcademicContextProvider";

export default function AcademicContextSelector() {
  const {
    sessions,
    terms,

    academicSessionId,
    termId,

    setAcademicSessionId,
    setTermId,

    isLoadingSessions,
    isLoadingTerms,

    sessionsError,
    termsError,

    isHistorical,
  } = useAcademicContext();

  return (
    <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-6">

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
            <CalendarDays size={20} />
          </div>

          <div>
            <h2 className="text-sm font-bold text-[var(--color-text)]">
              Academic context
            </h2>

            <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">
              Select the academic session and term
              whose records you want to manage.
            </p>
          </div>
        </div>

        {isHistorical && (
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-1.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
            <History size={13} />
            Historical period
          </span>
        )}
      </div>

      {sessionsError && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/5 p-3 text-xs text-red-600 dark:text-red-400">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <span>{sessionsError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

        {/* ACADEMIC SESSION */}
        <div>
          <label
            htmlFor="academic-session"
            className="mb-2 block text-xs font-semibold text-[var(--color-text)]"
          >
            Academic session
          </label>

          <div className="relative">
            <select
              id="academic-session"
              value={academicSessionId}
              onChange={(event) =>
                setAcademicSessionId(event.target.value)
              }
              disabled={
                isLoadingSessions ||
                sessions.length === 0
              }
              className="h-12 w-full appearance-none rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-4 pr-10 text-sm text-[var(--color-text)] outline-none transition focus:border-[var(--color-primary)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <option value="">
                {isLoadingSessions
                  ? "Loading sessions..."
                  : "Select academic session"}
              </option>

              {sessions.map((session) => (
                <option
                  key={session.id}
                  value={session.id}
                >
                  {session.name}
                  {session.isCurrent
                    ? " — Current"
                    : session.isActive === false
                      ? " — Historical"
                      : ""}
                </option>
              ))}
            </select>

            <ChevronDown
              size={16}
              className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
            />
          </div>

          {sessions.length === 0 &&
            !isLoadingSessions &&
            !sessionsError && (
              <p className="mt-2 text-xs text-[var(--color-text-muted)]">
                No academic sessions are available.
                <Link
                  to="/academics/sessions"
                  className="ml-1 font-semibold text-[var(--color-primary)] hover:underline"
                >
                  View sessions
                </Link>
              </p>
            )}
        </div>

        {/* ACADEMIC TERM */}
        <div>
          <label
            htmlFor="academic-term"
            className="mb-2 block text-xs font-semibold text-[var(--color-text)]"
          >
            Academic term
          </label>

          <div className="relative">
            <select
              id="academic-term"
              value={termId}
              onChange={(event) =>
                setTermId(event.target.value)
              }
              disabled={
                !academicSessionId ||
                isLoadingTerms ||
                terms.length === 0
              }
              className="h-12 w-full appearance-none rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-4 pr-10 text-sm text-[var(--color-text)] outline-none transition focus:border-[var(--color-primary)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <option value="">
                {!academicSessionId
                  ? "Select a session first"
                  : isLoadingTerms
                    ? "Loading terms..."
                    : "Select academic term"}
              </option>

              {terms.map((term) => (
                <option
                  key={term.id}
                  value={term.id}
                >
                  {term.name}
                  {term.isCurrent
                    ? " — Current"
                    : term.isActive === false
                      ? " — Historical"
                      : ""}
                </option>
              ))}
            </select>

            <ChevronDown
              size={16}
              className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
            />
          </div>

          {termsError && (
            <p className="mt-2 text-xs text-red-500">
              {termsError}
            </p>
          )}

          {academicSessionId &&
            !isLoadingTerms &&
            terms.length === 0 &&
            !termsError && (
              <p className="mt-2 text-xs text-[var(--color-text-muted)]">
                No terms have been configured for this session.
              </p>
            )}
        </div>

      </div>

      {isHistorical && (
        <div className="mt-4 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3">
          <p className="text-xs leading-5 text-[var(--color-text-muted)]">
            You are viewing a historical academic period.
            Any changes or result amendments must follow
            the school's historical-record and approval policies.
          </p>
        </div>
      )}
    </section>
  );
}
