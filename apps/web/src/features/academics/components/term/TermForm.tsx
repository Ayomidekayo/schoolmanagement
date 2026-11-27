import {
  CalendarDays,
  Check,
  CircleHelp,
  Hash,
  Loader2,
  Power,
} from "lucide-react";

import {
  useEffect,
  useState,
  type FormEvent,
} from "react";

import type {
  AcademicTerm,
  TermFormValues,
} from "../../types/academic.types";

interface Props {
  term?: AcademicTerm;
  nextSequence?: number;
  loading?: boolean;
  onSubmit: (values: TermFormValues) => void;
  onCancel: () => void;
}

function toInputDate(
  value: string | null | undefined,
): string {
  if (!value) return "";

  return value.slice(0, 10);
}

export function TermForm({
  term,
  nextSequence = 1,
  loading = false,
  onSubmit,
  onCancel,
}: Props) {
  const [name, setName] = useState(
    term?.name ?? "",
  );

  const [sequence, setSequence] = useState(
    String(term?.sequence ?? nextSequence),
  );

  const [startDate, setStartDate] = useState(
    toInputDate(term?.startDate),
  );

  const [endDate, setEndDate] = useState(
    toInputDate(term?.endDate),
  );

  const [isCurrent, setIsCurrent] = useState(
    term?.isCurrent ?? false,
  );

  const [isActive, setIsActive] = useState(
    term?.isActive ?? true,
  );

  useEffect(() => {
    if (!term) {
      setName("");
      setSequence(String(nextSequence));
      setStartDate("");
      setEndDate("");
      setIsCurrent(false);
      setIsActive(true);

      return;
    }

    setName(term.name);
    setSequence(String(term.sequence));
    setStartDate(toInputDate(term.startDate));
    setEndDate(toInputDate(term.endDate));
    setIsCurrent(term.isCurrent);
    setIsActive(term.isActive);
  }, [term, nextSequence]);

  const numericSequence = Number(sequence);

  const hasInvalidSequence =
    !Number.isInteger(numericSequence) ||
    numericSequence < 1;

  const hasInvalidDateRange =
    Boolean(startDate) &&
    Boolean(endDate) &&
    endDate < startDate;

  const canSubmit =
    !loading &&
    Boolean(name.trim()) &&
    !hasInvalidSequence &&
    !hasInvalidDateRange;

  function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (!canSubmit) return;

    const values: TermFormValues = {
      name: name.trim(),
      sequence: numericSequence,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      isCurrent,
      isActive,
    };

    onSubmit(values);
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-6"
    >
      {/* =====================================================
          TERM INFORMATION
      ====================================================== */}

      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]">
        {/* Header */}
        <div className="border-b border-[var(--color-border)] px-5 py-5 sm:px-6">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)]">
              <CalendarDays className="h-5 w-5 text-[var(--color-primary)]" />
            </div>

            <div className="min-w-0">
              <h2 className="text-base font-bold text-[var(--color-text)]">
                Term information
              </h2>

              <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)] sm:text-sm">
                Define the name, order and operating dates for
                this academic term.
              </p>
            </div>
          </div>
        </div>

        {/* Fields */}
        <div className="space-y-5 p-5 sm:p-6">
          {/* Name */}
          <div>
            <label
              htmlFor="academic-term-name"
              className="mb-2 block text-sm font-semibold text-[var(--color-text)]"
            >
              Term name
              <span
                className="ml-1 text-red-500"
                aria-hidden="true"
              >
                *
              </span>
            </label>

            <input
              id="academic-term-name"
              type="text"
              value={name}
              onChange={(event) =>
                setName(event.target.value)
              }
              placeholder="e.g. First Term"
              autoComplete="off"
              maxLength={100}
              required
              disabled={loading}
              className="h-11 w-full rounded-xl border border-[var(--color-border)] bg-transparent px-3.5 text-sm text-[var(--color-text)] outline-none transition placeholder:text-[var(--color-text-muted)] hover:border-[var(--color-primary)]/30 focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[var(--color-primary-soft)] disabled:cursor-not-allowed disabled:opacity-60"
            />

            <div className="mt-1.5 flex items-center justify-between gap-3">
              <p className="text-xs text-[var(--color-text-muted)]">
                Use a clear name such as First Term, Second Term
                or Third Term.
              </p>

              <span className="hidden shrink-0 text-[11px] text-[var(--color-text-muted)] sm:block">
                {name.length}/100
              </span>
            </div>
          </div>

          {/* Sequence */}
          <div>
            <label
              htmlFor="academic-term-sequence"
              className="mb-2 block text-sm font-semibold text-[var(--color-text)]"
            >
              Term sequence
              <span
                className="ml-1 text-red-500"
                aria-hidden="true"
              >
                *
              </span>
            </label>

            <div className="relative">
              <Hash className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />

              <input
                id="academic-term-sequence"
                type="number"
                min={1}
                step={1}
                value={sequence}
                onChange={(event) =>
                  setSequence(event.target.value)
                }
                required
                disabled={loading}
                aria-invalid={hasInvalidSequence}
                className={[
                  "h-11 w-full rounded-xl border bg-transparent pl-10 pr-3.5 text-sm text-[var(--color-text)] outline-none transition",
                  "disabled:cursor-not-allowed disabled:opacity-60",
                  hasInvalidSequence
                    ? "border-red-500 focus:border-red-500 focus:ring-4 focus:ring-red-500/10"
                    : "border-[var(--color-border)] hover:border-[var(--color-primary)]/30 focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[var(--color-primary-soft)]",
                ].join(" ")}
              />
            </div>

            {hasInvalidSequence ? (
              <p className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                Sequence must be a whole number greater than
                or equal to 1.
              </p>
            ) : (
              <p className="mt-1.5 text-xs text-[var(--color-text-muted)]">
                Determines the order of this term within the
                academic session.
              </p>
            )}
          </div>

          {/* Dates */}
          <div className="grid gap-5 sm:grid-cols-2">
            {/* Start */}
            <div>
              <label
                htmlFor="academic-term-start-date"
                className="mb-2 block text-sm font-semibold text-[var(--color-text)]"
              >
                Start date
              </label>

              <div className="relative">
                <CalendarDays className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />

                <input
                  id="academic-term-start-date"
                  type="date"
                  value={startDate}
                  onChange={(event) => {
                    const nextStart = event.target.value;

                    setStartDate(nextStart);

                    if (
                      endDate &&
                      nextStart &&
                      endDate < nextStart
                    ) {
                      setEndDate("");
                    }
                  }}
                  disabled={loading}
                  className="h-11 w-full rounded-xl border border-[var(--color-border)] bg-transparent pl-10 pr-3.5 text-sm text-[var(--color-text)] outline-none transition hover:border-[var(--color-primary)]/30 focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[var(--color-primary-soft)] disabled:cursor-not-allowed disabled:opacity-60"
                />
              </div>

              <p className="mt-1.5 text-xs text-[var(--color-text-muted)]">
                When the term begins.
              </p>
            </div>

            {/* End */}
            <div>
              <label
                htmlFor="academic-term-end-date"
                className="mb-2 block text-sm font-semibold text-[var(--color-text)]"
              >
                End date
              </label>

              <div className="relative">
                <CalendarDays className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />

                <input
                  id="academic-term-end-date"
                  type="date"
                  min={startDate || undefined}
                  value={endDate}
                  onChange={(event) =>
                    setEndDate(event.target.value)
                  }
                  disabled={loading}
                  aria-invalid={hasInvalidDateRange}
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
                  When the term ends.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          TERM STATUS
      ====================================================== */}

      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]">
        {/* Header */}
        <div className="border-b border-[var(--color-border)] px-5 py-5 sm:px-6">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)]">
              <Power className="h-5 w-5 text-[var(--color-primary)]" />
            </div>

            <div>
              <h2 className="text-base font-bold text-[var(--color-text)]">
                Term status
              </h2>

              <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)] sm:text-sm">
                Control the term&apos;s availability and current
                academic status.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-3 p-5 sm:p-6">
          {/* Current */}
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
              <Check className="h-4 w-4" />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-[var(--color-text)]">
                    Current term
                  </p>

                  <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">
                    Mark this as the currently active term for
                    the academic session.
                  </p>
                </div>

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
                    This term will be treated as the current
                    academic period.
                  </p>
                </div>
              )}
            </div>
          </button>

          {/* Active */}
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
                    Term is active
                  </p>

                  <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">
                    Keep this term available for academic
                    operations.
                  </p>
                </div>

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
                    Inactive terms will not be available in
                    normal academic operations.
                  </p>
                </div>
              )}
            </div>
          </button>
        </div>
      </section>

      {/* =====================================================
          ACTIONS
      ====================================================== */}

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
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading && (
              <Loader2 className="h-4 w-4 animate-spin" />
            )}

            {term
              ? loading
                ? "Saving term..."
                : "Save term"
              : loading
                ? "Adding term..."
                : "Add term"}
          </button>
        </div>
      </div>

      {/* =====================================================
          HELPER
      ====================================================== */}

      <div className="flex items-start gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-primary-soft)]/40 p-4">
        <CircleHelp className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" />

        <p className="text-xs leading-5 text-[var(--color-text-muted)]">
          The sequence determines the order in which terms appear
          within this academic session. Dates should fall within
          the overall academic session period.
        </p>
      </div>
    </form>
  );
}