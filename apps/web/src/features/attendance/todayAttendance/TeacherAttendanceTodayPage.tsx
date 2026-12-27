import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Clock3,
  GraduationCap,
  RefreshCw,
  Users,
} from "lucide-react";

import {
  useOpenTodayAttendanceSection,
  useTodayAttendanceSections,
} from "../hooks/attendance.today.hooks";
import type {
  TodayAttendanceSection,
  TodayAttendanceStatus,
} from "../types/attendance.today.types";

const cardClass =
  "rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm";

function formatDate(value: string) {
  const [year, month, day] = value.slice(0, 10).split("-").map(Number);
  if (!year || !month || !day) return value;

  return new Intl.DateTimeFormat("en-NG", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

function statusLabel(status: TodayAttendanceStatus) {
  if (status === "CLOSED") return "Completed";
  if (status === "OPEN") return "In progress";
  return "Not taken";
}

function statusClass(status: TodayAttendanceStatus) {
  if (status === "CLOSED") {
    return "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300";
  }
  if (status === "OPEN") {
    return "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-300";
  }
  return "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)]";
}

function SectionCard({
  item,
  pending,
  onOpen,
}: {
  item: TodayAttendanceSection;
  pending: boolean;
  onOpen: () => void;
}) {
  const { attendance } = item;
  const actionLabel = attendance.status === "NOT_TAKEN"
    ? "Take today's attendance"
    : attendance.status === "OPEN"
      ? "Continue attendance"
      : "View register";

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`${cardClass} flex min-w-0 flex-col p-4 sm:p-5`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
            <GraduationCap className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-base font-bold text-[var(--color-text)]">
              {item.section
                ? `${item.class.name} · ${item.section.name}`
                : item.class.name}
            </h2>
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              {item.section
                ? `Class ${item.class.code} · Section ${item.section.code}`
                : `Class ${item.class.code}`}
            </p>
          </div>
        </div>
        <span className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${statusClass(attendance.status)}`}>
          {statusLabel(attendance.status)}
        </span>
      </div>

      {item.subjects.length > 0 ? (
        <p className="mt-3 line-clamp-2 text-xs leading-5 text-[var(--color-text-muted)]">
          Assigned subjects: {item.subjects.join(", ")}
        </p>
      ) : null}

      <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-[var(--color-surface-secondary,var(--color-surface))] p-3 sm:grid-cols-4">
        <div>
          <p className="text-[11px] text-[var(--color-text-muted)]">Students</p>
          <p className="mt-1 text-lg font-bold tabular-nums text-[var(--color-text)]">
            {attendance.counts.total}
          </p>
        </div>
        <div>
          <p className="text-[11px] text-[var(--color-text-muted)]">Present</p>
          <p className="mt-1 text-lg font-bold tabular-nums text-[var(--color-text)]">
            {attendance.counts.present}
          </p>
        </div>
        <div>
          <p className="text-[11px] text-[var(--color-text-muted)]">Absent</p>
          <p className="mt-1 text-lg font-bold tabular-nums text-[var(--color-text)]">
            {attendance.counts.absent}
          </p>
        </div>
        <div>
          <p className="text-[11px] text-[var(--color-text-muted)]">Completed</p>
          <p className="mt-1 text-lg font-bold tabular-nums text-[var(--color-text)]">
            {attendance.counts.completionPercentage}%
          </p>
        </div>
      </div>

      {attendance.sessionId ? (
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[var(--color-border)]">
          <div
            className="h-full rounded-full bg-[var(--color-primary)] transition-[width]"
            style={{ width: `${attendance.counts.completionPercentage}%` }}
          />
        </div>
      ) : null}

      <button
        type="button"
        onClick={onOpen}
        disabled={pending}
        className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? (
          <RefreshCw className="h-4 w-4 animate-spin" />
        ) : attendance.status === "CLOSED" ? (
          <CheckCircle2 className="h-4 w-4" />
        ) : (
          <ClipboardCheck className="h-4 w-4" />
        )}
        {pending ? "Opening register…" : actionLabel}
        {!pending ? <ChevronRight className="h-4 w-4" /> : null}
      </button>
    </motion.article>
  );
}

export default function TeacherAttendanceTodayPage() {
  const navigate = useNavigate();
  const todayQuery = useTodayAttendanceSections();
  const openMutation = useOpenTodayAttendanceSection();
  const [openingTargetId, setOpeningTargetId] = useState<string | null>(null);

  const sections = todayQuery.data?.sections ?? [];
  const summary = useMemo(() => ({
    total: sections.length,
    notTaken: sections.filter((item) => item.attendance.status === "NOT_TAKEN").length,
    inProgress: sections.filter((item) => item.attendance.status === "OPEN").length,
    completed: sections.filter((item) => item.attendance.status === "CLOSED").length,
  }), [sections]);

  function handleOpen(item: TodayAttendanceSection) {
    if (item.attendance.sessionId) {
      navigate(`/academic/attendance/sessions/${item.attendance.sessionId}`);
      return;
    }

    // Section-based registers use the daily section endpoint. A sectionless
    // class must use the class attendance workspace; it must never send an
    // undefined section ID to the section-only mutation.
    if (!item.section) {
      navigate(`/classes/${item.class.id}/attendance`);
      return;
    }

    setOpeningTargetId(item.section.id);
    openMutation.mutate(item.section.id, {
      onSuccess: (response) => {
        navigate(`/academic/attendance/sessions/${response.data.session.id}`);
      },
      onSettled: () => setOpeningTargetId(null),
    });
  }

  return (
    <motion.main
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="mx-auto w-full max-w-[1440px] space-y-5 px-3 py-4 sm:space-y-6 sm:px-6 sm:py-6 lg:px-8"
    >
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-primary)]">
            <CalendarDays className="h-4 w-4" /> Daily register
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
            Today's attendance
          </h1>
          <p className="mt-1 text-sm leading-6 text-[var(--color-text-muted)]">
            Your assigned classes and their attendance progress for today. Section details appear only for schools that use class sections.
          </p>
          {todayQuery.data ? (
            <p className="mt-2 text-sm font-medium text-[var(--color-text)]">
              {formatDate(todayQuery.data.attendanceDate)}
              <span className="ml-2 text-xs font-normal text-[var(--color-text-muted)]">
                {todayQuery.data.academicSession.name}
                {todayQuery.data.term ? ` · ${todayQuery.data.term.name}` : " · Session-wide"}
              </span>
            </p>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => void todayQuery.refetch()}
          disabled={todayQuery.isFetching}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-semibold text-[var(--color-text)] transition hover:bg-[var(--color-primary-soft)] disabled:opacity-50 sm:w-auto"
        >
          <RefreshCw className={`h-4 w-4 ${todayQuery.isFetching ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </header>

      {todayQuery.isLoading ? (
        <div className={`${cardClass} flex min-h-40 items-center justify-center p-6 text-sm text-[var(--color-text-muted)]`}>
          <RefreshCw className="mr-2 h-4 w-4 animate-spin" /> Loading your assigned classes…
        </div>
      ) : todayQuery.isError ? (
        <div className={`${cardClass} p-5`}>
          <p className="font-semibold text-[var(--color-text)]">Unable to load today's attendance</p>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            {todayQuery.error instanceof Error ? todayQuery.error.message : "Please try again."}
          </p>
          <button
            type="button"
            onClick={() => void todayQuery.refetch()}
            className="mt-4 min-h-10 rounded-xl bg-[var(--color-primary)] px-4 text-sm font-semibold text-white"
          >
            Try again
          </button>
        </div>
      ) : (
        <>
          <section className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Today's attendance summary">
            {[
              { label: "Assigned classes / sections", value: summary.total, icon: Users },
              { label: "Not taken", value: summary.notTaken, icon: ClipboardCheck },
              { label: "In progress", value: summary.inProgress, icon: Clock3 },
              { label: "Completed", value: summary.completed, icon: CheckCircle2 },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className={`${cardClass} flex min-w-0 items-center gap-3 p-3.5 sm:p-4`}>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-medium text-[var(--color-text-muted)] sm:text-xs">{label}</p>
                  <p className="mt-0.5 text-xl font-bold tabular-nums text-[var(--color-text)]">{value}</p>
                </div>
              </div>
            ))}
          </section>

          {sections.length === 0 ? (
            <div className={`${cardClass} px-5 py-12 text-center`}>
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                <GraduationCap className="h-6 w-6" />
              </span>
              <h2 className="mt-4 font-semibold text-[var(--color-text)]">No assigned classes found</h2>
              <p className="mx-auto mt-1 max-w-lg text-sm leading-6 text-[var(--color-text-muted)]">
                No active classes are linked to your teaching assignments. Ask a school administrator to review your Class–Subject assignments.
              </p>
            </div>
          ) : (
            <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
              {sections.map((item) => (
                <SectionCard
                  key={item.section?.id ?? item.class.id}
                  item={item}
                  pending={Boolean(item.section) && openMutation.isPending && openingTargetId === item.section?.id}
                  onOpen={() => handleOpen(item)}
                />
              ))}
            </section>
          )}
        </>
      )}
    </motion.main>
  );
}
