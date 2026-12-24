
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Eye,
  Layers3,
  LoaderCircle,
  Plus,
  RefreshCw,
  Settings2,
  SlidersHorizontal,
} from "lucide-react";

import AcademicContextSelector from "../../../academic-context/components/AcademicContextSelector";
import { useAcademicContext } from "../../../academic-context/AcademicContextProvider";
import type { GradingConfigurationStatus } from "../types/grading-configurations.types";
import { useGradingConfigurations } from "../../hooks/useResults";




/*
 * ============================================================
 * CONSTANTS
 * ============================================================
 */

const PAGE_SIZE = 10;

type StatusFilter =
  | "ALL"
  | GradingConfigurationStatus;

const STATUS_OPTIONS: {
  label: string;
  value: StatusFilter;
}[] = [
  { label: "All configurations", value: "ALL" },
  { label: "Draft", value: "DRAFT" },
  { label: "Active", value: "ACTIVE" },
  { label: "Archived", value: "ARCHIVED" },
];

/*
 * ============================================================
 * FORMATTERS
 * ============================================================
 */

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatEntryMode(
  mode: string,
): string {
  switch (mode) {
    case "AUTOMATIC":
      return "Automatic";

    case "MANUAL":
      return "Manual";

    case "HYBRID":
      return "Hybrid";

    default:
      return mode;
  }
}

function getStatusStyles(
  status: GradingConfigurationStatus,
): string {
  switch (status) {
    case "ACTIVE":
      return "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400";

    case "DRAFT":
      return "bg-amber-500/10 text-amber-700 dark:text-amber-400";

    case "ARCHIVED":
      return "bg-slate-500/10 text-slate-600 dark:text-slate-400";

    default:
      return "bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]";
  }
}

/*
 * ============================================================
 * STATUS BADGE
 * ============================================================
 */

function StatusBadge({
  status,
}: {
  status: GradingConfigurationStatus;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${getStatusStyles(status)}`}
    >
      <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

/*
 * ============================================================
 * SUMMARY CARD
 * ============================================================
 */

function SummaryCard({
  label,
  value,
  description,
  icon: Icon,
}: {
  label: string;
  value: number;
  description: string;
  icon: typeof Layers3;
}) {
  return (
    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
          <Icon size={19} />
        </div>
      </div>

      <p className="mt-5 text-3xl font-bold tracking-tight text-[var(--color-text)] tabular-nums">
        {value}
      </p>

      <p className="mt-1 text-sm font-semibold text-[var(--color-text)]">
        {label}
      </p>

      <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">
        {description}
      </p>
    </div>
  );
}

/*
 * ============================================================
 * LOADING STATE
 * ============================================================
 */

function LoadingState() {
  return (
    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-16 text-center">
      <LoaderCircle
        size={28}
        className="mx-auto animate-spin text-[var(--color-primary)]"
      />

      <p className="mt-4 text-sm font-semibold text-[var(--color-text)]">
        Loading grading configurations
      </p>

      <p className="mt-1 text-xs text-[var(--color-text-muted)]">
        Retrieving configurations for the selected academic session.
      </p>
    </div>
  );
}

/*
 * ============================================================
 * ERROR STATE
 * ============================================================
 */

function ErrorState({
  message,
  onRetry,
  isRetrying,
}: {
  message: string;
  onRetry: () => void;
  isRetrying: boolean;
}) {
  return (
    <div className="rounded-2xl border border-red-500/20 bg-red-500/5 px-5 py-12 text-center">
      <div className="mx-auto grid h-11 w-11 place-items-center rounded-xl bg-red-500/10 text-red-600 dark:text-red-400">
        <AlertCircle size={21} />
      </div>

      <h3 className="mt-4 text-sm font-bold text-[var(--color-text)]">
        Unable to load configurations
      </h3>

      <p className="mx-auto mt-2 max-w-lg text-xs leading-5 text-[var(--color-text-muted)]">
        {message}
      </p>

      <button
        type="button"
        onClick={onRetry}
        disabled={isRetrying}
        className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
      >
        <RefreshCw
          size={14}
          className={isRetrying ? "animate-spin" : ""}
        />
        Try again
      </button>
    </div>
  );
}

/*
 * ============================================================
 * EMPTY STATE
 * ============================================================
 */

function EmptyState({
  hasFilter,
  sessionName,
}: {
  hasFilter: boolean;
  sessionName: string;
}) {
  return (
    <div className="px-5 py-16 text-center">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]">
        <Settings2 size={25} />
      </div>

      <h3 className="mt-5 text-sm font-bold text-[var(--color-text)]">
        {hasFilter
          ? "No matching configurations"
          : "No grading configurations yet"}
      </h3>

      <p className="mx-auto mt-2 max-w-md text-xs leading-6 text-[var(--color-text-muted)]">
        {hasFilter
          ? "There are no grading configurations matching the selected filter."
          : `No grading configurations have been created for ${sessionName}. Create your first configuration to define how student results will be calculated.`}
      </p>

      {!hasFilter && (
        <Link
          to="/results/grading-configurations/new"
          className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 text-xs font-semibold text-white transition hover:opacity-90"
        >
          <Plus size={15} />
          Create configuration
        </Link>
      )}
    </div>
  );
}

/*
 * ============================================================
 * MAIN PAGE
 * ============================================================
 */

export default function GradingConfigurationsPage() {
  const {
    academicSessionId,
    selectedSession,
  } = useAcademicContext();

  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("ALL");

  const [page, setPage] = useState(1);

  /*
   * Reset pagination whenever the academic session
   * or status filter changes.
   */

  useEffect(() => {
    setPage(1);
  }, [academicSessionId, statusFilter]);

  /*
   * Load all configurations for the selected session.
   *
   * We intentionally do not pass termId here.
   * This allows the list to show both session-wide
   * and term-specific grading configurations.
   */

  const configurationsQuery = useGradingConfigurations(
    {
      academicSessionId,
      status:
        statusFilter === "ALL"
          ? undefined
          : statusFilter,
      page,
      pageSize: PAGE_SIZE,
    },
    Boolean(academicSessionId),
  );

  const configurations =
    configurationsQuery.data?.items ?? [];

  const pagination =
    configurationsQuery.data?.pagination;

  const totalItems =
    pagination?.totalItems ?? 0;

  const totalPages =
    Math.max(1, pagination?.totalPages ?? 1);

  /*
   * Counts below describe the currently loaded
   * filtered page, not school-wide totals.
   */

  const draftCount = configurations.filter(
    (configuration) =>
      configuration.status === "DRAFT",
  ).length;

  const activeCount = configurations.filter(
    (configuration) =>
      configuration.status === "ACTIVE",
  ).length;

  const archivedCount = configurations.filter(
    (configuration) =>
      configuration.status === "ARCHIVED",
  ).length;

  const hasStatusFilter = statusFilter !== "ALL";

  /*
   * ========================================================
   * RENDER
   * ========================================================
   */

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-7 pb-8">

      {/* PAGE HEADER */}
      <section>
        <Link
          to="/results"
          className="mb-5 inline-flex items-center gap-2 text-xs font-semibold text-[var(--color-text-muted)] transition hover:text-[var(--color-primary)]"
        >
          <ArrowLeft size={15} />
          Back to Results
        </Link>

        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <div className="mb-3 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--color-primary)]">
              <Settings2 size={14} />
              Results Management
              <span className="text-[var(--color-text-subtle)]">
                /
              </span>
              Grading Configuration
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
              Grading Configurations
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--color-text-muted)]">
              Configure assessment components, score weights,
              grade boundaries and result calculation policies
              for your school's academic periods.
            </p>
          </div>

          <Link
            to="/results/grading-configurations/new"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90"
          >
            <Plus size={17} />
            New configuration
          </Link>
        </div>
      </section>

      {/* ACADEMIC CONTEXT */}
      <AcademicContextSelector />

      {/* NO SESSION SELECTED */}
      {!academicSessionId && (
        <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-5">
          <div className="flex items-start gap-3">
            <CalendarDays
              size={19}
              className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400"
            />

            <div>
              <h2 className="text-sm font-bold text-[var(--color-text)]">
                Select an academic session
              </h2>

              <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">
                Choose an academic session above to view
                its grading configurations.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* CONFIGURATION CONTENT */}
      {academicSessionId && (
        <>
          {/* SUMMARY */}
          <section>
            <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[var(--color-text)]">
                  Configuration overview
                </h2>

                <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                  Configurations for{" "}
                  <span className="font-semibold text-[var(--color-text)]">
                    {selectedSession?.name ?? "Selected session"}
                  </span>
                  .
                </p>
              </div>

              <span className="text-[10px] text-[var(--color-text-subtle)]">
                {configurationsQuery.isFetching
                  ? "Refreshing..."
                  : `${totalItems} total configurations`}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <SummaryCard
                label="Total configurations"
                value={totalItems}
                description="Matching configurations across this session"
                icon={Layers3}
              />

              <SummaryCard
                label="Drafts"
                value={draftCount}
                description="Drafts on the current page"
                icon={Settings2}
              />

              <SummaryCard
                label="Active"
                value={activeCount}
                description="Active configurations on this page"
                icon={BookOpen}
              />

              <SummaryCard
                label="Archived"
                value={archivedCount}
                description="Archived configurations on this page"
                icon={CalendarDays}
              />
            </div>
          </section>

          {/* CONFIGURATION LIST */}
          <section className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]">

            {/* TABLE HEADER */}
            <div className="flex flex-col gap-4 border-b border-[var(--color-border)] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div>
                <h2 className="text-sm font-bold text-[var(--color-text)]">
                  All configurations
                </h2>

                <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                  Session-wide and term-specific grading policies.
                </p>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="relative">
                  <SlidersHorizontal
                    size={14}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
                  />

                  <select
                    value={statusFilter}
                    onChange={(event) =>
                      setStatusFilter(
                        event.target.value as StatusFilter,
                      )
                    }
                    aria-label="Filter by configuration status"
                    className="h-10 w-full appearance-none rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] pl-9 pr-4 text-xs font-semibold text-[var(--color-text)] outline-none focus:border-[var(--color-primary)] sm:w-48"
                  >
                    {STATUS_OPTIONS.map((option) => (
                      <option
                        key={option.value}
                        value={option.value}
                      >
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    configurationsQuery.refetch()
                  }
                  disabled={configurationsQuery.isFetching}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] px-3 text-xs font-semibold text-[var(--color-text-muted)] transition hover:bg-[var(--color-surface-muted)] disabled:opacity-50"
                >
                  <RefreshCw
                    size={14}
                    className={
                      configurationsQuery.isFetching
                        ? "animate-spin"
                        : ""
                    }
                  />
                  Refresh
                </button>
              </div>
            </div>

            {/* LOADING */}
            {configurationsQuery.isLoading && (
              <LoadingState />
            )}

            {/* ERROR */}
            {configurationsQuery.isError && (
              <div className="p-5 sm:p-6">
                <ErrorState
                  message={
                    configurationsQuery.error instanceof Error
                      ? configurationsQuery.error.message
                      : "An unexpected error occurred."
                  }
                  onRetry={() =>
                    configurationsQuery.refetch()
                  }
                  isRetrying={configurationsQuery.isFetching}
                />
              </div>
            )}

            {/* EMPTY */}
            {!configurationsQuery.isLoading &&
              !configurationsQuery.isError &&
              configurations.length === 0 && (
                <EmptyState
                  hasFilter={hasStatusFilter}
                  sessionName={
                    selectedSession?.name ??
                    "the selected academic session"
                  }
                />
              )}

            {/* TABLE */}
            {!configurationsQuery.isLoading &&
              !configurationsQuery.isError &&
              configurations.length > 0 && (
                <>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[1000px] border-collapse text-left">
                      <thead>
                        <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface-muted)]/60">
                          <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-[var(--color-text-subtle)]">
                            Configuration
                          </th>

                          <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-wider text-[var(--color-text-subtle)]">
                            Academic scope
                          </th>

                          <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-wider text-[var(--color-text-subtle)]">
                            Entry mode
                          </th>

                          <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-wider text-[var(--color-text-subtle)]">
                            Ranking policies
                          </th>

                          <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-wider text-[var(--color-text-subtle)]">
                            Components
                          </th>

                          <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-wider text-[var(--color-text-subtle)]">
                            Status
                          </th>

                          <th className="px-6 py-4 text-right text-[10px] font-bold uppercase tracking-wider text-[var(--color-text-subtle)]">
                            Action
                          </th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-[var(--color-border)]">
                        {configurations.map((configuration) => (
                          <tr
                            key={configuration.id}
                            className="transition hover:bg-[var(--color-surface-muted)]/40"
                          >
                            <td className="px-6 py-4">
                              <div className="min-w-[190px]">
                                <p className="text-xs font-bold text-[var(--color-text)]">
                                  {configuration.name}
                                </p>

                                <p className="mt-1 text-[10px] text-[var(--color-text-subtle)]">
                                  Updated{" "}
                                  {formatDate(configuration.updatedAt)}
                                </p>
                              </div>
                            </td>

                            <td className="px-5 py-4">
                              <div className="flex items-center gap-2">
                                <CalendarDays
                                  size={14}
                                  className="shrink-0 text-[var(--color-text-subtle)]"
                                />

                                <div>
                                  <p className="text-xs font-medium text-[var(--color-text)]">
                                    {configuration.academicSession.name}
                                  </p>

                                  <p className="mt-1 text-[10px] text-[var(--color-text-muted)]">
                                    {configuration.term?.name ??
                                      "Entire academic session"}
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td className="px-5 py-4">
                              <span className="inline-flex rounded-lg border border-[var(--color-border)] px-2.5 py-1 text-[10px] font-semibold text-[var(--color-text-muted)]">
                                {formatEntryMode(
                                  configuration.entryMode,
                                )}
                              </span>
                            </td>

                            <td className="px-5 py-4">
                              <div className="space-y-1.5">
                                <span className="block text-[10px] font-semibold text-[var(--color-text-muted)]">
                                  Overall: {configuration.rankingScope === "SECTION"
                                    ? "Within each section"
                                    : "Across all sections"}
                                </span>
                                <span className="block text-[10px] font-semibold text-[var(--color-text-muted)]">
                                  Subjects: {configuration.subjectRankingScope === "SECTION"
                                    ? "Within each section"
                                    : "Across all sections"}
                                </span>
                              </div>
                            </td>

                            <td className="px-5 py-4">
                              <div className="flex items-center gap-2">
                                <Layers3
                                  size={14}
                                  className="text-[var(--color-text-subtle)]"
                                />

                               <span className="text-xs font-medium text-[var(--color-text)]">
  {Array.isArray(configuration.components)
    ? configuration.components.length
    : "—"}
</span>

<span className="text-[10px] text-[var(--color-text-muted)]">
  components
</span>

                              </div>

                             <p className="mt-1 text-[10px] text-[var(--color-text-muted)]">
  {Array.isArray(configuration.gradeBands)
    ? `${configuration.gradeBands.length} grade bands`
    : "— grade bands"}
</p>
                            </td>

                            <td className="px-5 py-4">
                              <StatusBadge
                                status={configuration.status}
                              />
                            </td>

                            <td className="px-6 py-4">
                              <div className="flex justify-end">
                                <Link
                                  to={`/results/grading-configurations/${configuration.id}`}
                                  className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--color-border)] px-3 text-xs font-semibold text-[var(--color-text-muted)] transition hover:border-[var(--color-primary)]/40 hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary)]"
                                >
                                  <Eye size={14} />

                                  View

                                  <ArrowRight size={13} />
                                </Link>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* PAGINATION */}
                  <div className="flex flex-col gap-3 border-t border-[var(--color-border)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                    <p className="text-xs text-[var(--color-text-muted)]">
                      Showing{" "}
                      <span className="font-semibold text-[var(--color-text)]">
                        {(page - 1) * PAGE_SIZE + 1}
                      </span>{" "}
                      to{" "}
                      <span className="font-semibold text-[var(--color-text)]">
                        {Math.min(
                          page * PAGE_SIZE,
                          totalItems,
                        )}
                      </span>{" "}
                      of{" "}
                      <span className="font-semibold text-[var(--color-text)]">
                        {totalItems}
                      </span>{" "}
                      configurations
                    </p>

                    <div className="flex items-center justify-between gap-3 sm:justify-end">
                      <span className="text-[10px] font-medium text-[var(--color-text-muted)]">
                        Page {page} of {totalPages}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setPage((current) =>
                              Math.max(1, current - 1),
                            )
                          }
                          disabled={
                            page <= 1 ||
                            configurationsQuery.isFetching
                          }
                          aria-label="Previous page"
                          className="grid h-9 w-9 place-items-center rounded-lg border border-[var(--color-border)] text-[var(--color-text-muted)] transition hover:bg-[var(--color-surface-muted)] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <ChevronLeft size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setPage((current) =>
                              Math.min(
                                totalPages,
                                current + 1,
                              ),
                            )
                          }
                          disabled={
                            page >= totalPages ||
                            configurationsQuery.isFetching
                          }
                          aria-label="Next page"
                          className="grid h-9 w-9 place-items-center rounded-lg border border-[var(--color-border)] text-[var(--color-text-muted)] transition hover:bg-[var(--color-surface-muted)] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <ChevronRight size={17} />
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              )}
          </section>

          {/* INFORMATION */}
          <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                <BookOpen size={19} />
              </div>

              <div>
                <h3 className="text-sm font-bold text-[var(--color-text)]">
                  Understanding configuration status
                </h3>

                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <StatusBadge status="DRAFT" />

                    <p className="mt-2 text-xs leading-5 text-[var(--color-text-muted)]">
                      Can be edited and validated before activation.
                    </p>
                  </div>

                  <div>
                    <StatusBadge status="ACTIVE" />

                    <p className="mt-2 text-xs leading-5 text-[var(--color-text-muted)]">
                      Used as the applicable grading policy. It is immutable.
                    </p>
                  </div>

                  <div>
                    <StatusBadge status="ARCHIVED" />

                    <p className="mt-2 text-xs leading-5 text-[var(--color-text-muted)]">
                      Retained for historical reference and audit purposes.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
