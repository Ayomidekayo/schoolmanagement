import type { AttendanceStatus, AttendanceSessionStatus, AttendanceCorrectionStatus } from "../../types/attendance.types";

type BadgeStatus = AttendanceStatus | AttendanceSessionStatus | AttendanceCorrectionStatus;

const styles: Record<BadgeStatus, string> = {
  UNMARKED: "border-[var(--color-border)] bg-[var(--color-surface-muted,var(--color-background))] text-[var(--color-text-muted)]",
  PRESENT: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300",
  ABSENT: "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300",
  LATE: "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300",
  EXCUSED: "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900 dark:bg-sky-950/50 dark:text-sky-300",
  OPEN: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300",
  CLOSED: "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)]",
  PENDING: "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300",
  APPROVED: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300",
  REJECTED: "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300",
};

const labels: Record<BadgeStatus, string> = {
  UNMARKED: "Not marked", PRESENT: "Present", ABSENT: "Absent", LATE: "Late", EXCUSED: "Excused",
  OPEN: "Open", CLOSED: "Closed", PENDING: "Pending review", APPROVED: "Approved", REJECTED: "Rejected",
};

export function AttendanceStatusBadge({ status, compact = false }: { status: BadgeStatus; compact?: boolean }) {
  return <span className={`inline-flex max-w-full items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold ${compact ? "px-2 py-0.5 text-[11px]" : ""} ${styles[status]}`}>
    <span aria-hidden="true" className={`h-1.5 w-1.5 shrink-0 rounded-full ${status === "PRESENT" || status === "OPEN" || status === "APPROVED" ? "bg-emerald-500" : status === "ABSENT" || status === "REJECTED" ? "bg-rose-500" : status === "LATE" || status === "PENDING" ? "bg-amber-500" : status === "EXCUSED" ? "bg-sky-500" : "bg-slate-400"}`} />
    {labels[status]}
  </span>;
}
