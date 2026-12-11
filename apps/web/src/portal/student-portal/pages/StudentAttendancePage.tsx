import {
  Activity,
  CalendarCheck,
  CheckCircle2,
  CircleAlert,
  Clock3,
  FileCheck2,
  RefreshCw,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";

import { useMyStudentAttendance } from "../hooks/student-portal.hooks";
import StudentAttendanceTrend from "../components/StudentAttendanceTrend";
import type { StudentPortalAttendanceRecord } from "../types/student-portal.types";

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat("en-NG", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function statusLabel(status: string): string {
  return status.charAt(0) + status.slice(1).toLowerCase();
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    PRESENT: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    LATE: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
    ABSENT: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
    EXCUSED: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
  };

  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${styles[status] ?? "bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]"}`}>
      {statusLabel(status)}
    </span>
  );
}

function SummaryCard({
  icon: Icon,
  label,
  value,
  detail,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[var(--color-text-muted)] sm:text-sm">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">{value}</p>
          <p className="mt-1 text-[11px] leading-5 text-[var(--color-text-muted)]">{detail}</p>
        </div>
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)] sm:h-11 sm:w-11">
          <Icon size={19} />
        </span>
      </div>
    </div>
  );
}

function AttendanceRecordCard({ record }: { record: StudentPortalAttendanceRecord }) {
  return (
    <article className="flex items-center justify-between gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3.5 sm:p-4">
      <div className="flex min-w-0 items-center gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]">
          <CalendarCheck size={18} />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-[var(--color-text)]">{formatDate(record.attendanceDate)}</p>
          <p className="mt-1 text-[11px] text-[var(--color-text-muted)]">{record.checkInTime ? `Checked in ${new Intl.DateTimeFormat("en-NG", { hour: "numeric", minute: "2-digit" }).format(new Date(record.checkInTime))}` : `Recorded by ${record.method.replaceAll("_", " ").toLowerCase()}`}</p>
        </div>
      </div>
      <StatusBadge status={record.status} />
    </article>
  );
}

function LoadingState() {
  return (
    <div className="mx-auto max-w-7xl animate-pulse space-y-5 pb-8">
      <div className="h-28 rounded-2xl bg-[var(--color-surface-muted)]" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{[1, 2, 3, 4].map((item) => <div key={item} className="h-28 rounded-2xl bg-[var(--color-surface-muted)]" />)}</div>
      <div className="h-72 rounded-2xl bg-[var(--color-surface-muted)]" />
      <div className="h-64 rounded-2xl bg-[var(--color-surface-muted)]" />
    </div>
  );
}

export default function StudentAttendancePage() {
  const query = useMyStudentAttendance();
  const data = query.data;

  if (query.isLoading) return <LoadingState />;

  if (!data) {
    const message = query.error instanceof Error
      ? query.error.message
      : "We could not load your attendance record.";
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-7 text-center shadow-sm sm:p-9">
        <CircleAlert className="mx-auto text-rose-600" size={25} />
        <h1 className="mt-4 text-lg font-bold text-[var(--color-text)]">Attendance unavailable</h1>
        <p className="mt-2 text-sm leading-6 text-[var(--color-text-muted)]">{message}</p>
        <button onClick={() => void query.refetch()} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--color-primary-foreground)]">
          <RefreshCw size={15} /> Try again
        </button>
      </div>
    );
  }

  const attendance = data.attendance;

  return (
    <div className="mx-auto max-w-7xl space-y-5 pb-8">
      <section className="rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)]">My learning record</p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">My attendance</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--color-text-muted)]">Review your confirmed attendance for your current academic placement.</p>
          </div>
          <Link to="/dashboard/student" className="inline-flex min-h-10 items-center rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)]/40">Back to dashboard</Link>
        </div>
        {data.currentEnrollment && (
          <div className="mt-5 flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-[var(--color-primary-soft)] px-3 py-1.5 font-semibold text-[var(--color-primary)]">{data.currentEnrollment.class.name} · {data.currentEnrollment.section.name}</span>
            <span className="rounded-full bg-[var(--color-surface-muted)] px-3 py-1.5 font-medium text-[var(--color-text-muted)]">{data.currentEnrollment.academicSession.name}{data.currentEnrollment.term ? ` · ${data.currentEnrollment.term.name}` : ""}</span>
          </div>
        )}
      </section>

      {data.contextRequired ? (
        <section className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <CircleAlert className="mt-0.5 shrink-0 text-amber-600" size={20} />
            <div>
              <h2 className="font-semibold text-[var(--color-text)]">Your placement needs confirmation</h2>
              <p className="mt-1 text-sm leading-6 text-[var(--color-text-muted)]">{data.contextMessage}</p>
            </div>
          </div>
        </section>
      ) : !attendance ? (
        <section className="rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center">
          <CalendarCheck className="mx-auto text-[var(--color-text-muted)]" size={25} />
          <h2 className="mt-3 font-semibold text-[var(--color-text)]">No current placement found</h2>
          <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-[var(--color-text-muted)]">{data.contextMessage ?? "Your attendance will appear here after your school links an active academic placement to your student profile."}</p>
        </section>
      ) : (
        <>
          <section className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            <SummaryCard icon={Activity} label="Attendance rate" value={attendance.summary.attendanceRate === null ? "—" : `${Math.round(attendance.summary.attendanceRate)}%`} detail="Present + late, excluding excused" />
            <SummaryCard icon={CheckCircle2} label="Present" value={String(attendance.summary.present)} detail="Confirmed present records" />
            <SummaryCard icon={Clock3} label="Late" value={String(attendance.summary.late)} detail="Confirmed late records" />
            <SummaryCard icon={FileCheck2} label="Absent" value={String(attendance.summary.absent)} detail={`${attendance.summary.excused} excused records`} />
          </section>

          <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-primary)]">Your progress</p>
                <h2 className="mt-1 text-lg font-bold text-[var(--color-text)]">Attendance trend</h2>
                <p className="mt-1 text-sm text-[var(--color-text-muted)]">A week-by-week view of your attendance rate.</p>
              </div>
              <span className="rounded-xl bg-[var(--color-primary-soft)] px-3 py-2 text-right">
                <span className="block text-[10px] font-medium uppercase tracking-wide text-[var(--color-text-muted)]">This term</span>
                <span className="mt-0.5 block text-xl font-bold text-[var(--color-primary)]">{attendance.summary.attendanceRate === null ? "—" : `${Math.round(attendance.summary.attendanceRate)}%`}</span>
              </span>
            </div>
            <StudentAttendanceTrend weeks={attendance.weeklyTrend} />
            <p className="mt-4 border-t border-[var(--color-border)] pt-3 text-xs leading-5 text-[var(--color-text-muted)]">{attendance.calculationNote}</p>
          </section>

          <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-primary)]">Confirmed registers</p>
                <h2 className="mt-1 text-lg font-bold text-[var(--color-text)]">Recent attendance</h2>
                <p className="mt-1 text-sm text-[var(--color-text-muted)]">Your latest finalized attendance entries.</p>
              </div>
              <span className="text-xs font-medium text-[var(--color-text-muted)]">{attendance.summary.totalRecordedSessions} records this term</span>
            </div>
            {attendance.recentRecords.length ? (
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {attendance.recentRecords.map((record) => <AttendanceRecordCard key={record.id} record={record} />)}
              </div>
            ) : (
              <div className="mt-4 rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface-muted)]/50 px-4 py-8 text-center">
                <p className="text-sm font-semibold text-[var(--color-text)]">No finalized attendance yet</p>
                <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">When your school submits an attendance register, it will appear here.</p>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
