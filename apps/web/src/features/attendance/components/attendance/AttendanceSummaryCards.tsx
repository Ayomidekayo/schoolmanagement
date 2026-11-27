import { CheckCircle2, Clock3, UserMinus, Users, UserX } from "lucide-react";
import type { AttendanceSummary } from "../../types/attendance.types";

export function AttendanceSummaryCards({ summary }: { summary: AttendanceSummary }) {
  const items = [
    { label: "Present", value: summary.present, icon: CheckCircle2, tone: "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40" },
    { label: "Absent", value: summary.absent, icon: UserX, tone: "text-rose-600 bg-rose-50 dark:bg-rose-950/40" },
    { label: "Late", value: summary.late, icon: Clock3, tone: "text-amber-600 bg-amber-50 dark:bg-amber-950/40" },
    { label: "Excused", value: summary.excused, icon: UserMinus, tone: "text-sky-600 bg-sky-50 dark:bg-sky-950/40" },
    { label: "Not marked", value: summary.unmarked, icon: Users, tone: "text-[var(--color-text-muted)] bg-[var(--color-surface)]" },
  ];
  return <section aria-label="Attendance summary" className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
    {items.map(({ label, value, icon: Icon, tone }) => <div key={label} className="min-w-0 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 shadow-sm sm:p-4">
      <div className="flex items-center justify-between gap-2"><span className="truncate text-xs font-medium text-[var(--color-text-muted)] sm:text-sm">{label}</span><span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${tone}`}><Icon className="h-4 w-4" /></span></div>
      <p className="mt-2 text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">{value.toLocaleString()}</p>
    </div>)}
  </section>;
}
