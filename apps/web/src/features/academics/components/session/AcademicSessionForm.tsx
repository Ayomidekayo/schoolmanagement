import {
  CalendarDays,
  Check,
  CircleHelp,
  Loader2,
  Power,
} from "lucide-react";

import {
  useEffect,
  useState,
  type FormEvent,
} from "react";

import type {
  AcademicSession,
  CreateAcademicSessionInput,
  UpdateAcademicSessionInput,
} from "../../types/academic.types";

interface Props {
  session?: AcademicSession;
  loading?: boolean;
  onSubmit: (
    values:
      | CreateAcademicSessionInput
      | UpdateAcademicSessionInput,
  ) => void;
  onCancel: () => void;
}

function toInputDate(
  value: string | null | undefined,
): string {
  if (!value) return "";

  return value.slice(0, 10);
}

export function AcademicSessionForm({
  session,
  loading = false,
  onSubmit,
  onCancel,
}: Props) {
  const [name, setName] = useState(
    session?.name ?? "",
  );

  const [startDate, setStartDate] = useState(
    toInputDate(session?.startDate),
  );

  const [endDate, setEndDate] = useState(
    toInputDate(session?.endDate),
  );

  const [isCurrent, setIsCurrent] = useState(
    session?.isCurrent ?? false,
  );

  const [isActive, setIsActive] = useState(
    session?.isActive ?? true,
  );

  useEffect(() => {
    if (!session) return;

    setName(session.name);
    setStartDate(
      toInputDate(session.startDate),
    );
    setEndDate(
      toInputDate(session.endDate),
    );
    setIsCurrent(session.isCurrent);
    setIsActive(session.isActive);
  }, [session]);

  function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (!name.trim()) return;

    onSubmit({
      name: name.trim(),
      startDate:
        startDate || undefined,
      endDate:
        endDate || undefined,
      isCurrent,
      isActive,
    });
  }

  const hasInvalidDateRange =
    Boolean(startDate) &&
    Boolean(endDate) &&
    endDate < startDate;

  const canSubmit =
    !loading &&
    Boolean(name.trim()) &&
    !hasInvalidDateRange;

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6"
      noValidate
    >
      {/* =========================================================
          SESSION INFORMATION
      ========================================================== */}
      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]">
        {/* Section header */}
        <div className="border-b border-[var(--color-border)] px-5 py-5 sm:px-6">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)]">
              <CalendarDays className="h-5 w-5 text-[var(--color-primary)]" />
            </div>

            <div className="min-w-0">
              <h2 className="text-base font-bold text-[var(--color-text)]">
                Session information
              </h2>

              <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)] sm:text-sm">
                Define the academic year and the period in
                which it will operate.
              </p>
            </div>
          </div>
        </div>

        {/* Fields */}
        <div className="p-5 sm:p-6">
          <div className="space-y-5">
            {/* Session name */}
            <div>
              <label
                htmlFor="academic-session-name"
                className="mb-2 block text-sm font-semibold text-[var(--color-text)]"
              >
                Academic session name
                <span
                  className="ml-1 text-red-500"
                  aria-hidden="true"
                >
                  *
                </span>
              </label>

              <input
                id="academic-session-name"
                type="text"
                value={name}
                onChange={(event) =>
                  setName(event.target.value)
                }
                placeholder="e.g. 2026/2027"
                autoComplete="off"
                disabled={loading}
                required
                maxLength={100}
                className="h-11 w-full rounded-xl border border-[var(--color-border)] bg-transparent px-3.5 text-sm text-[var(--color-text)] outline-none transition placeholder:text-[var(--color-text-muted)] hover:border-[var(--color-primary)]/30 focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[var(--color-primary-soft)] disabled:cursor-not-allowed disabled:opacity-60"
              />

              <div className="mt-1.5 flex items-center justify-between gap-3">
                <p className="text-xs text-[var(--color-text-muted)]">
                  Use the naming convention your school follows,
                  such as 2026/2027.
                </p>

                <span className="hidden shrink-0 text-[11px] text-[var(--color-text-muted)] sm:block">
                  {name.length}/100
                </span>
              </div>
            </div>

            {/* Dates */}
            <div className="grid gap-5 sm:grid-cols-2">
              {/* Start date */}
              <div>
                <label
                  htmlFor="academic-session-start-date"
                  className="mb-2 block text-sm font-semibold text-[var(--color-text)]"
                >
                  Start date
                </label>

                <div className="relative">
                  <CalendarDays className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />

                  <input
                    id="academic-session-start-date"
                    type="date"
                    value={startDate}
                    onChange={(event) => {
                      const nextStartDate =
                        event.target.value;

                      setStartDate(
                        nextStartDate,
                      );

                      if (
                        endDate &&
                        nextStartDate &&
                        endDate < nextStartDate
                      ) {
                        setEndDate("");
                      }
                    }}
                    disabled={loading}
                    className="h-11 w-full rounded-xl border border-[var(--color-border)] bg-transparent pl-10 pr-3.5 text-sm text-[var(--color-text)] outline-none transition hover:border-[var(--color-primary)]/30 focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[var(--color-primary-soft)] disabled:cursor-not-allowed disabled:opacity-60"
                  />
                </div>

                <p className="mt-1.5 text-xs text-[var(--color-text-muted)]">
                  When the academic session begins.
                </p>
              </div>

              {/* End date */}
              <div>
                <label
                  htmlFor="academic-session-end-date"
                  className="mb-2 block text-sm font-semibold text-[var(--color-text)]"
                >
                  End date
                </label>

                <div className="relative">
                  <CalendarDays className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />

                  <input
                    id="academic-session-end-date"
                    type="date"
                    value={endDate}
                    min={
                      startDate ||
                      undefined
                    }
                    onChange={(event) =>
                      setEndDate(
                        event.target.value,
                      )
                    }
                    disabled={loading}
                    aria-invalid={
                      hasInvalidDateRange
                    }
                    className={[
                      "h-11 w-full rounded-xl border bg-transparent pl-10 pr-3.5 text-sm text-[var(--color-text)] outline-none transition",
                      "disabled:cursor-not-allowed disabled:opacity-60",
                      hasInvalidDateRange
                        ? "border-red-500 focus:border-red-500 focus:ring-4 focus:ring-red-500/10"
                        : "border-[var(--color-border)] hover:border-[var(--color-primary)]/30 focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[var(--color-primary-soft)]",
                    ].join(" ")}
                  />
                </div>

                {hasInvalidDateRange ? (
                  <p className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                    End date cannot be earlier than the start
                    date.
                  </p>
                ) : (
                  <p className="mt-1.5 text-xs text-[var(--color-text-muted)]">
                    When the academic session ends.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          SESSION STATUS
      ========================================================== */}
      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]">
        <div className="border-b border-[var(--color-border)] px-5 py-5 sm:px-6">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)]">
              <Power className="h-5 w-5 text-[var(--color-primary)]" />
            </div>

            <div>
              <h2 className="text-base font-bold text-[var(--color-text)]">
                Session status
              </h2>

              <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)] sm:text-sm">
                Control how this academic session behaves across
                the school.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-3 p-5 sm:p-6">
          {/* Current session */}
          <button
            type="button"
            role="switch"
            aria-checked={isCurrent}
            disabled={loading}
            onClick={() =>
              setIsCurrent((current) => !current)
            }
            className="flex w-full items-start gap-4 rounded-2xl border border-[var(--color-border)] p-4 text-left transition hover:border-[var(--color-primary)]/30 hover:bg-[var(--color-primary-soft)]/30 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <div
              className={[
                "mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition",
                isCurrent
                  ? "bg-[var(--color-primary)] text-white"
                  : "bg-[var(--color-primary-soft)] text-[var(--color-primary)]",
              ].join(" ")}
            >
              <Check className="h-4.5 w-4.5" />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-[var(--color-text)]">
                    Current academic session
                  </p>

                  <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">
                    Make this the school's current academic
                    session for active academic workflows.
                  </p>
                </div>

                {/* Switch */}
                <span
                  className={[
                    "relative inline-flex h-6 w-11 shrink-0 rounded-full transition",
                    isCurrent
                      ? "bg-[var(--color-primary)]"
                      : "bg-slate-300 dark:bg-slate-700",
                  ].join(" ")}
                >
                  <span
                    className={[
                      "absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform",
                      isCurrent
                        ? "translate-x-6"
                        : "translate-x-1",
                    ].join(" ")}
                  />
                </span>
              </div>

              {isCurrent && (
                <div className="mt-3 rounded-xl bg-[var(--color-primary-soft)] px-3 py-2.5">
                  <p className="text-xs font-medium leading-5 text-[var(--color-primary)]">
                    This session will be treated as the current
                    academic period for your school.
                  </p>
                </div>
              )}
            </div>
          </button>

          {/* Active session */}
          <button
            type="button"
            role="switch"
            aria-checked={isActive}
            disabled={loading}
            onClick={() =>
              setIsActive((active) => !active)
            }
            className="flex w-full items-start gap-4 rounded-2xl border border-[var(--color-border)] p-4 text-left transition hover:border-[var(--color-primary)]/30 hover:bg-[var(--color-primary-soft)]/30 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <div
              className={[
                "mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition",
                isActive
                  ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                  : "bg-slate-500/10 text-[var(--color-text-muted)]",
              ].join(" ")}
            >
              <Power className="h-4 w-4" />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-[var(--color-text)]">
                    Session is active
                  </p>

                  <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">
                    Keep this session available for normal
                    academic workflows.
                  </p>
                </div>

                {/* Switch */}
                <span
                  className={[
                    "relative inline-flex h-6 w-11 shrink-0 rounded-full transition",
                    isActive
                      ? "bg-emerald-500"
                      : "bg-slate-300 dark:bg-slate-700",
                  ].join(" ")}
                >
                  <span
                    className={[
                      "absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform",
                      isActive
                        ? "translate-x-6"
                        : "translate-x-1",
                    ].join(" ")}
                  />
                </span>
              </div>

              {!isActive && (
                <div className="mt-3 rounded-xl bg-slate-500/10 px-3 py-2.5">
                  <p className="text-xs font-medium leading-5 text-[var(--color-text-muted)]">
                    Inactive sessions will be excluded from normal
                    active academic workflows.
                  </p>
                </div>
              )}
            </div>
          </button>
        </div>
      </section>

      {/* =========================================================
          FORM ACTIONS
      ========================================================== */}
      <div className="sticky bottom-0 z-10 -mx-4 border-t border-[var(--color-border)] bg-[var(--color-surface)]/95 px-4 py-4 backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:px-0 sm:py-0 sm:backdrop-blur-none">
        <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-5 text-sm font-semibold text-[var(--color-text)] transition hover:bg-[var(--color-primary-soft)] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={!canSubmit}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {loading && (
              <Loader2 className="h-4 w-4 animate-spin" />
            )}

            {session
              ? loading
                ? "Saving changes..."
                : "Save changes"
              : loading
                ? "Creating session..."
                : "Create session"}
          </button>
        </div>
      </div>

      {/* Helper */}
      <div className="flex items-start gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-primary-soft)]/40 p-4">
        <CircleHelp className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" />

        <p className="text-xs leading-5 text-[var(--color-text-muted)]">
          You can add and manage academic terms after creating
          the session. Only one academic session should normally
          be treated as the current session.
        </p>
      </div>
    </form>
  );
}