import { useMemo, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Filter,
  Plus,
  RefreshCw,
  Users,
} from "lucide-react";

import {
  AttendanceLoadingState,
  AttendanceEmptyState,
  AttendanceErrorState,
} from "../../components/attendance/AttendancePageStates";
import { AttendancePagination } from "../../components/attendance/AttendancePagination";
import { AttendanceModal } from "../../components/attendance/AttendanceModal";
import type {
  AcademicSessionOption,
  AttendanceSession,
  AttendanceSessionListQuery,
} from "../../types/attendance.types";
import {
  useAcademicSessionOptions,
  useAttendanceSessions,
  useOpenAttendanceSession,
} from "../../hooks/attendance.hooks";
import {
  useAcademicClasses,
  useSections,
  useTerms,
} from "../../../academics/hooks/useAcademicPlacementOptions";
import { AttendanceStatusBadge } from "../../components/attendance/AttendanceStatusBadge";

const PAGE_SIZE = 10;
const inputClass =
  "h-11 w-full min-w-0 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)] outline-none transition placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/20 disabled:cursor-not-allowed disabled:opacity-50";
const labelClass =
  "mb-1.5 block text-xs font-semibold text-[var(--color-text-muted)] sm:text-sm";

function localDateValue() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function formatDateOnly(value: string) {
  const date = value.slice(0, 10).split("-").map(Number);
  if (date.length !== 3 || date.some(Number.isNaN)) return value;
  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(date[0], date[1] - 1, date[2])));
}

function SessionMeta({ session }: { session: AttendanceSession }) {
  return (
    <div className="min-w-0">
      <p className="truncate font-semibold text-[var(--color-text)]">
        {session.class.name}{" "}
        {session.section ? (
          <span className="font-normal text-[var(--color-text-muted)]">
            · {session.section.name}
          </span>
        ) : null}
      </p>
      <p className="mt-1 truncate text-xs text-[var(--color-text-muted)]">
        {session.academicSession.name}
        {session.term ? ` · ${session.term.name}` : " · Session-wide"}
      </p>
    </div>
  );
}

function OpenSessionDialog({
  open,
  onClose,
  onOpen,
  isPending,
}: {
  open: boolean;
  onClose: () => void;
  onOpen: (input: {
    academicSessionId: string;
    termId?: string | null;
    classId: string;
    sectionId?: string | null;
    attendanceDate: string;
  }) => void;
  isPending: boolean;
}) {
  const [academicSessionId, setAcademicSessionId] = useState("");
  const [termId, setTermId] = useState("");
  const [classId, setClassId] = useState("");
  const [sectionId, setSectionId] = useState("");
  const [attendanceDate, setAttendanceDate] = useState(localDateValue());
  const [formError, setFormError] = useState("");

  const sessionsQuery = useAcademicSessionOptions();
  const classesQuery = useAcademicClasses();
  const sectionsQuery = useSections(classId || undefined);
  const termsQuery = useTerms(academicSessionId);

  const sessions = (sessionsQuery.data ?? []) as AcademicSessionOption[];
  const terms = termsQuery.data ?? [];
  const classes = classesQuery.data ?? [];
  const sections = sectionsQuery.data ?? [];
  const activeSections = sections.filter(
    (item: { isActive?: boolean }) => item.isActive !== false,
  );
  const hasActiveSections = activeSections.length > 0;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    if (!academicSessionId || !classId || !attendanceDate) {
      setFormError(
        "Select an academic session, class and attendance date.",
      );
      return;
    }

    if (sectionsQuery.isLoading) {
      setFormError("Please wait while the class sections finish loading.");
      return;
    }

    if (sectionsQuery.isError) {
      setFormError("Unable to load class sections. Please try again.");
      return;
    }

    if (hasActiveSections && !sectionId) {
      setFormError("Select a section for this class.");
      return;
    }

    onOpen({
      academicSessionId,
      termId: termId || null,
      classId,
      ...(hasActiveSections && sectionId ? { sectionId } : {}),
      attendanceDate,
    });
  }

  return (
    <AttendanceModal
      open={open}
      title="Open attendance"
      description="Create an attendance register for an academic session and class, with a section when the class uses sections."
      onClose={onClose}
      onSubmit={handleSubmit}
      submitLabel="Open register"
      isPending={isPending}
    >
      {formError ? (
        <p
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
        >
          {formError}
        </p>
      ) : null}
      <div>
        <label className={labelClass} htmlFor="attendance-session">
          Academic session *
        </label>
        <select
          id="attendance-session"
          className={inputClass}
          value={academicSessionId}
          onChange={(event) => {
            setAcademicSessionId(event.target.value);
            setTermId("");
          }}
          required
        >
          <option value="">Select academic session</option>
          {sessions.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
              {item.isCurrent ? " · Current" : ""}
            </option>
          ))}
        </select>
        {sessionsQuery.isLoading ? (
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">
            Loading sessions…
          </p>
        ) : null}
      </div>
      <div>
        <label className={labelClass} htmlFor="attendance-term">
          Term (optional)
        </label>
        <select
          id="attendance-term"
          className={inputClass}
          value={termId}
          disabled={
            !academicSessionId || termsQuery.isLoading || termsQuery.isError
          }
          onChange={(event) => setTermId(event.target.value)}
        >
          <option value="">Session-wide / no specific term</option>
          {terms.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
        {termsQuery.isLoading ? (
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">
            Loading terms…
          </p>
        ) : null}
        {termsQuery.isError ? (
          <p role="alert" className="mt-1 text-xs text-rose-600">
            Unable to load terms for this academic session. Check the academic
            terms API and try again.
          </p>
        ) : null}
        {!termsQuery.isLoading &&
        !termsQuery.isError &&
        academicSessionId &&
        terms.length === 0 ? (
          <p className="mt-1 text-xs text-amber-700">
            No terms are configured for this academic session.
          </p>
        ) : null}
        <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">
          Choose a term when enrollment is term-specific. Leave blank only when
          you want a session-wide register.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="attendance-class">
            Class *
          </label>
          <select
            id="attendance-class"
            className={inputClass}
            value={classId}
            onChange={(event) => {
              setClassId(event.target.value);
              setSectionId("");
            }}
            required
          >
            <option value="">Select class</option>
            {classes
              .filter((item: { isActive?: boolean }) => item.isActive !== false)
              .map((item: { id: string; name: string; code?: string }) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                  {item.code ? ` (${item.code})` : ""}
                </option>
              ))}
          </select>
          {classesQuery.isLoading ? (
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              Loading classes…
            </p>
          ) : null}
        </div>
        <div>
          {classId && sectionsQuery.isLoading ? (
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              Checking class sections…
            </p>
          ) : null}

          {classId && sectionsQuery.isError ? (
            <p role="alert" className="mt-1 text-xs text-rose-600">
              Unable to load sections for this class. Please try again.
            </p>
          ) : null}

          {classId && !sectionsQuery.isLoading && !sectionsQuery.isError && hasActiveSections ? (
            <>
              <label className={labelClass} htmlFor="attendance-section">
                Section *
              </label>
              <select
                id="attendance-section"
                className={inputClass}
                value={sectionId}
                onChange={(event) => setSectionId(event.target.value)}
                required
              >
                <option value="">Select section</option>
                {activeSections.map(
                  (item: {
                    id: string;
                    name: string;
                    code?: string;
                  }) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                      {item.code ? ` (${item.code})` : ""}
                    </option>
                  ),
                )}
              </select>
            </>
          ) : null}

          {classId && !sectionsQuery.isLoading && !sectionsQuery.isError && !hasActiveSections ? (
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              No sections are configured for this class. Attendance will be
              opened for the whole class.
            </p>
          ) : null}
        </div>
      </div>
      <div>
        <label className={labelClass} htmlFor="attendance-date">
          Attendance date *
        </label>
        <input
          id="attendance-date"
          className={inputClass}
          type="date"
          value={attendanceDate}
          max={localDateValue()}
          onChange={(event) => setAttendanceDate(event.target.value)}
          required
        />
      </div>
    </AttendanceModal>
  );
}

export default function AttendanceSessionsPage() {
  const navigate = useNavigate();
  const [status, setStatus] = useState<"ALL" | "OPEN" | "CLOSED">("ALL");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [page, setPage] = useState(1);
  const [openDialog, setOpenDialog] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const query = useMemo<AttendanceSessionListQuery>(
    () => ({
      status: status === "ALL" ? undefined : status,
      fromDate: fromDate || undefined,
      toDate: toDate || undefined,
      page,
      limit: PAGE_SIZE,
    }),
    [status, fromDate, toDate, page],
  );

  const sessionsQuery = useAttendanceSessions(query);
  const openMutation = useOpenAttendanceSession();
  const sessions = sessionsQuery.data?.items ?? [];
  const pagination = sessionsQuery.data?.pagination ?? {
    page,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 0,
  };
  const openCount = sessions.filter(
    (session) => session.status === "OPEN",
  ).length;
  const closedCount = sessions.filter(
    (session) => session.status === "CLOSED",
  ).length;
  const rosterCount = sessions.reduce(
    (total, session) => total + (session._count?.records ?? 0),
    0,
  );

  function resetFilters() {
    setStatus("ALL");
    setFromDate("");
    setToDate("");
    setPage(1);
  }

  return (
    <motion.main
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className="mx-auto w-full max-w-[1440px] space-y-5 px-3 py-4 sm:space-y-6 sm:px-6 sm:py-6 lg:px-8"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-primary)]">
            <ClipboardCheck className="h-4 w-4" /> Academic operations
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
            Attendance
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-[var(--color-text-muted)] sm:text-base">
            Take attendance, monitor completion and keep an accurate daily
            record for every class.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpenDialog(true)}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2 sm:w-auto"
        >
          <Plus className="h-4 w-4" /> Open attendance
        </button>
      </div>

      <section
        className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4"
        aria-label="Attendance overview"
      >
        {[
          {
            label: "Open on this page",
            value: openCount,
            icon: ClipboardCheck,
            tone: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300",
          },
          {
            label: "Closed on this page",
            value: closedCount,
            icon: CheckCircle2,
            tone: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200",
          },
          {
            label: "Roster entries on this page",
            value: rosterCount,
            icon: Users,
            tone: "bg-[var(--color-primary-soft)] text-[var(--color-primary)]",
          },
        ].map(({ label, value, icon: Icon, tone }) => (
          <div
            key={label}
            className="flex min-w-0 items-center gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:p-5"
          >
            <span
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${tone}`}
            >
              <Icon className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-medium text-[var(--color-text-muted)] sm:text-sm">
                {label}
              </p>
              <p className="mt-0.5 text-2xl font-bold tracking-tight text-[var(--color-text)]">
                {value.toLocaleString()}
              </p>
            </div>
          </div>
        ))}
      </section>

      <section className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
        <div className="border-b border-[var(--color-border)] p-3 sm:p-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="font-semibold text-[var(--color-text)]">
                Attendance registers
              </h2>
              <p className="mt-0.5 text-xs text-[var(--color-text-muted)] sm:text-sm">
                Browse recent class attendance sessions.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowFilters((value) => !value)}
                aria-expanded={showFilters}
                className={`inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] px-3 text-sm font-semibold text-[var(--color-text)] hover:bg-[var(--color-primary-soft)] sm:flex-none ${showFilters ? "bg-[var(--color-primary-soft)]" : ""}`}
              >
                <Filter className="h-4 w-4" /> Filters
              </button>
              <button
                type="button"
                onClick={() => void sessionsQuery.refetch()}
                disabled={sessionsQuery.isFetching}
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] px-3 text-sm font-semibold text-[var(--color-text)] hover:bg-[var(--color-primary-soft)] disabled:opacity-50"
              >
                <RefreshCw
                  className={`h-4 w-4 ${sessionsQuery.isFetching ? "animate-spin" : ""}`}
                />
                <span className="hidden sm:inline">Refresh</span>
              </button>
            </div>
          </div>
          {showFilters ? (
            <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl bg-[var(--color-surface)] sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label
                  htmlFor="attendance-status-filter"
                  className={labelClass}
                >
                  Status
                </label>
                <select
                  id="attendance-status-filter"
                  className={inputClass}
                  value={status}
                  onChange={(event) => {
                    setStatus(event.target.value as typeof status);
                    setPage(1);
                  }}
                >
                  <option value="ALL">All registers</option>
                  <option value="OPEN">Open</option>
                  <option value="CLOSED">Closed</option>
                </select>
              </div>
              <div>
                <label htmlFor="attendance-from" className={labelClass}>
                  From date
                </label>
                <input
                  id="attendance-from"
                  className={inputClass}
                  type="date"
                  value={fromDate}
                  max={toDate || undefined}
                  onChange={(event) => {
                    setFromDate(event.target.value);
                    setPage(1);
                  }}
                />
              </div>
              <div>
                <label htmlFor="attendance-to" className={labelClass}>
                  To date
                </label>
                <input
                  id="attendance-to"
                  className={inputClass}
                  type="date"
                  value={toDate}
                  min={fromDate || undefined}
                  onChange={(event) => {
                    setToDate(event.target.value);
                    setPage(1);
                  }}
                />
              </div>
              <div className="flex items-end">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="min-h-11 w-full rounded-xl border border-[var(--color-border)] px-3 text-sm font-semibold text-[var(--color-text)] hover:bg-[var(--color-primary-soft)]"
                >
                  Clear filters
                </button>
              </div>
            </div>
          ) : null}
        </div>

        <div className="p-3 sm:p-4">
          {sessionsQuery.isLoading ? (
            <AttendanceLoadingState label="Loading attendance registers…" />
          ) : sessionsQuery.isError ? (
            <AttendanceErrorState
              message={
                sessionsQuery.error instanceof Error
                  ? sessionsQuery.error.message
                  : undefined
              }
              onRetry={() => void sessionsQuery.refetch()}
            />
          ) : sessions.length === 0 ? (
            <AttendanceEmptyState
              title="No attendance registers yet"
              description="Open a register for a class and date. The eligible student roster will be created automatically."
              action={
                <button
                  onClick={() => setOpenDialog(true)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 text-sm font-semibold text-white"
                >
                  <Plus className="h-4 w-4" /> Open attendance
                </button>
              }
            />
          ) : (
            <>
              <div className="space-y-3 md:hidden">
                {sessions.map((session) => (
                  <button
                    type="button"
                    key={session.id}
                    onClick={() =>
                      navigate(`/academic/attendance/sessions/${session.id}`)
                    }
                    className="group w-full rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-left transition hover:border-[var(--color-primary)]/40 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <SessionMeta session={session} />
                      <AttendanceStatusBadge status={session.status} compact />
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[var(--color-text-muted)]">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="h-3.5 w-3.5" />
                        {formatDateOnly(session.attendanceDate)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5" />
                        {session._count?.records ?? 0} students
                      </span>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-[var(--color-border)] pt-3">
                      <span className="text-xs font-semibold text-[var(--color-primary)]">
                        View register
                      </span>
                      <ChevronRight className="h-4 w-4 text-[var(--color-text-muted)] transition group-hover:translate-x-0.5 group-hover:text-[var(--color-primary)]" />
                    </div>
                  </button>
                ))}
              </div>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[760px] border-separate border-spacing-0 text-left">
                  <thead>
                    <tr className="text-xs uppercase tracking-wide text-[var(--color-text-muted)]">
                      <th className="border-b border-[var(--color-border)] px-3 py-3 font-semibold">
                        Class / section
                      </th>
                      <th className="border-b border-[var(--color-border)] px-3 py-3 font-semibold">
                        Date
                      </th>
                      <th className="border-b border-[var(--color-border)] px-3 py-3 font-semibold">
                        Academic period
                      </th>
                      <th className="border-b border-[var(--color-border)] px-3 py-3 font-semibold">
                        Students
                      </th>
                      <th className="border-b border-[var(--color-border)] px-3 py-3 font-semibold">
                        Status
                      </th>
                      <th className="border-b border-[var(--color-border)] px-3 py-3 text-right font-semibold">
                        {" "}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {sessions.map((session) => (
                      <tr
                        key={session.id}
                        onClick={() =>
                          navigate(
                            `/academic/attendance/sessions/${session.id}`,
                          )
                        }
                        className="cursor-pointer transition hover:bg-[var(--color-primary-soft)]/40"
                      >
                        <td className="border-b border-[var(--color-border)] px-3 py-4">
                          <SessionMeta session={session} />
                        </td>
                        <td className="border-b border-[var(--color-border)] px-3 py-4 text-sm text-[var(--color-text)]">
                          {formatDateOnly(session.attendanceDate)}
                        </td>
                        <td className="border-b border-[var(--color-border)] px-3 py-4 text-sm text-[var(--color-text-muted)]">
                          {session.academicSession.name}
                          {session.term ? ` · ${session.term.name}` : ""}
                        </td>
                        <td className="border-b border-[var(--color-border)] px-3 py-4 text-sm font-medium text-[var(--color-text)]">
                          {session._count?.records ?? 0}
                        </td>
                        <td className="border-b border-[var(--color-border)] px-3 py-4">
                          <AttendanceStatusBadge status={session.status} />
                        </td>
                        <td className="border-b border-[var(--color-border)] px-3 py-4 text-right">
                          <ChevronRight className="ml-auto h-4 w-4 text-[var(--color-text-muted)]" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <AttendancePagination
                pagination={pagination}
                onPageChange={setPage}
                noun="registers"
              />
            </>
          )}
        </div>
      </section>
      {openDialog ? (
        <OpenSessionDialog
          open
          onClose={() => setOpenDialog(false)}
          isPending={openMutation.isPending}
          onOpen={(input) =>
            openMutation.mutate(input, {
              onSuccess: () => {
                setOpenDialog(false);
                setPage(1);
              },
            })
          }
        />
      ) : null}
    </motion.main>
  );
}
