import type { StudentPortalAttendanceWeek } from "../types/student-portal.types";

type Props = {
  weeks: StudentPortalAttendanceWeek[];
  compact?: boolean;
};

export default function StudentAttendanceTrend({ weeks, compact = false }: Props) {
  const hasData = weeks.some((week) => week.total > 0);

  return (
    <div className={compact ? "mt-4" : "mt-5"}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-[var(--color-text)]">
            Weekly attendance trend
          </h3>
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">
            Attendance rate across the last {weeks.length || 8} weeks of this term
          </p>
        </div>
        <span className="rounded-full bg-[var(--color-surface-muted)] px-3 py-1 text-[11px] font-medium text-[var(--color-text-muted)]">
          Current term
        </span>
      </div>

      {!hasData ? (
        <div className="flex min-h-36 items-center justify-center rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface-muted)]/50 px-4 text-center">
          <p className="max-w-sm text-sm leading-6 text-[var(--color-text-muted)]">
            Your weekly chart will appear after your school submits attendance registers for this term.
          </p>
        </div>
      ) : (
        <div
          className="grid grid-cols-4 gap-3 sm:grid-cols-8 sm:gap-2"
          role="img"
          aria-label="Weekly attendance rate bar chart"
        >
          {weeks.map((week) => {
            const rate = week.attendanceRate;
            const height = rate === null ? 0 : Math.max(4, Math.min(100, rate));
            return (
              <div key={week.weekStart} className="min-w-0 text-center" title={`${week.weekLabel}: ${rate === null ? "No records" : `${rate}% attendance`}`}>
                <div className="flex h-28 items-end justify-center rounded-lg bg-[var(--color-surface-muted)] px-1.5 py-1.5 sm:h-32">
                  {rate === null ? (
                    <div className="mb-1 h-1.5 w-full rounded-full bg-[var(--color-border)]" />
                  ) : (
                    <div
                      className="w-full rounded-t-md bg-[var(--color-primary)] transition-[height] duration-500"
                      style={{ height: `${height}%` }}
                    />
                  )}
                </div>
                <p className="mt-2 truncate text-[10px] font-medium text-[var(--color-text-muted)] sm:text-[11px]">
                  {week.weekLabel}
                </p>
                <p className="mt-0.5 text-[11px] font-semibold text-[var(--color-text)]">
                  {rate === null ? "—" : `${Math.round(rate)}%`}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
