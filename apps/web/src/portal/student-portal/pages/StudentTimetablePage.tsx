import { Fragment, useMemo, useState } from "react";
import {
  CalendarDays,
  Clock3,
  MapPin,
  RefreshCw,
  School,
  UserRound,
  CircleAlert,
  CalendarClock,
} from "lucide-react";
import type { StudentTimetableDay, StudentTimetableEntry } from "../types/student-portal.types";
import { useMyStudentTimetable } from "../hooks/student-portal.hooks";

const DAY_LABELS: Record<StudentTimetableDay, string> = {
  MONDAY: "Monday",
  TUESDAY: "Tuesday",
  WEDNESDAY: "Wednesday",
  THURSDAY: "Thursday",
  FRIDAY: "Friday",
  SATURDAY: "Saturday",
};

function todayKey(): StudentTimetableDay | null {
  const dayIndex = new Date().getDay();
  if (dayIndex === 0) return null;

  const days: StudentTimetableDay[] = [
    "MONDAY",
    "TUESDAY",
    "WEDNESDAY",
    "THURSDAY",
    "FRIDAY",
    "SATURDAY",
  ];
  return days[dayIndex - 1] ?? null;
}

function formatTime(value: string): string {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value);
  if (!match) return value;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function formatScope(scope: string): string {
  if (scope === "SCHOOL") return "School-wide";
  if (scope === "SECTION") return "Section timetable";
  return "Class timetable";
}

function EntryCard({ entry }: { entry: StudentTimetableEntry }) {
  const isActivity = entry.activityType === "ACTIVITY";

  return (
    <article className="min-w-0 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 shadow-sm transition hover:border-[var(--color-primary)]/40">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="break-words text-sm font-semibold text-[var(--color-text)]">
            {entry.title}
          </p>
          {entry.subjectCode && (
            <p className="mt-0.5 text-[11px] font-medium uppercase tracking-wide text-[var(--color-text-muted)]">
              {entry.subjectCode}
            </p>
          )}
        </div>
        <span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold ${
          isActivity
            ? "bg-violet-500/10 text-violet-700 dark:text-violet-300"
            : "bg-[var(--color-primary-soft)] text-[var(--color-primary)]"
        }`}>
          {isActivity ? "Activity" : "Lesson"}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap gap-x-3 gap-y-2 text-xs text-[var(--color-text-muted)]">
        <span className="inline-flex items-center gap-1.5">
          <Clock3 size={13} />
          {formatTime(entry.period.startTime)} – {formatTime(entry.period.endTime)}
        </span>
        {entry.teacher && (
          <span className="inline-flex items-center gap-1.5">
            <UserRound size={13} />
            {entry.teacher.fullName}
          </span>
        )}
        {entry.room && (
          <span className="inline-flex items-center gap-1.5">
            <MapPin size={13} />
            {entry.room.name}
          </span>
        )}
      </div>
    </article>
  );
}

function LoadingState() {
  return (
    <div className="mx-auto max-w-7xl animate-pulse space-y-5">
      <div className="h-28 rounded-3xl bg-[var(--color-surface-muted)]" />
      <div className="h-16 rounded-2xl bg-[var(--color-surface-muted)]" />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="h-36 rounded-2xl bg-[var(--color-surface-muted)]" />
        ))}
      </div>
    </div>
  );
}

function EmptyState({
  title,
  message,
  onRetry,
}: {
  title: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-10 text-center">
      <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]">
        <CalendarClock size={22} />
      </span>
      <h2 className="mt-4 text-base font-semibold text-[var(--color-text)]">{title}</h2>
      <p className="mx-auto mt-1 max-w-lg text-sm leading-6 text-[var(--color-text-muted)]">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--color-primary-foreground)] hover:bg-[var(--color-primary-hover)]"
        >
          <RefreshCw size={15} /> Refresh timetable
        </button>
      )}
    </div>
  );
}

export default function StudentTimetablePage() {
  const query = useMyStudentTimetable();
  const data = query.data;

  const workingDays = data?.configuration?.workingDays ?? [];
  const [selectedDay, setSelectedDay] = useState<StudentTimetableDay>(
    () => todayKey() ?? "MONDAY",
  );

  const activeDay = workingDays.includes(selectedDay)
    ? selectedDay
    : (workingDays[0] ?? "MONDAY");

  const dayEntries = useMemo(
    () => (data?.entries ?? []).filter((entry) => entry.dayOfWeek === activeDay),
    [data?.entries, activeDay],
  );

  if (query.isLoading) return <LoadingState />;

  if (!data) {
    return (
      <div className="mx-auto max-w-3xl">
        <EmptyState
          title="Timetable unavailable"
          message={query.error instanceof Error
            ? query.error.message
            : "We could not retrieve your timetable. Please try again."}
          onRetry={() => void query.refetch()}
        />
      </div>
    );
  }

  if (data.contextRequired) {
    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <PageHeading />
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-5">
          <div className="flex items-start gap-3">
            <CircleAlert className="mt-0.5 shrink-0 text-amber-600" size={20} />
            <div>
              <h2 className="font-semibold text-[var(--color-text)]">Confirm your academic placement</h2>
              <p className="mt-1 text-sm leading-6 text-[var(--color-text-muted)]">
                {data.contextMessage ?? "Your school needs to confirm which academic placement applies to you."}
              </p>
            </div>
          </div>
          {data.currentAcademicOptions.length > 0 && (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {data.currentAcademicOptions.map((option) => (
                <div key={option.id} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 text-sm">
                  <p className="font-semibold text-[var(--color-text)]">{option.class} · {option.section}</p>
                  <p className="mt-1 text-xs text-[var(--color-text-muted)]">{option.academicSession}{option.term ? ` · ${option.term}` : ""}</p>
                  {option.campus && <p className="mt-1 text-xs text-[var(--color-text-muted)]">{option.campus}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  const context = data.context;
  const configuration = data.configuration;

  // Keep the null check outside the timetable rendering callbacks. TypeScript
  // can then safely narrow configuration for both the mobile and desktop views.
  if (!data.hasPublishedTimetable || !configuration) {
    return (
      <div className="mx-auto max-w-7xl space-y-5 pb-8">
        <PageHeading />
        {context && (
          <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:p-5">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-text)]">
                <School size={16} className="text-[var(--color-primary)]" />
                {context.class.name} · {context.section.name}
              </span>
              <span className="text-xs text-[var(--color-text-muted)]">{context.academicSession.name}</span>
              {context.term && <span className="text-xs text-[var(--color-text-muted)]">{context.term.name}</span>}
              {context.program && <span className="text-xs text-[var(--color-text-muted)]">{context.program.name}</span>}
            </div>
          </section>
        )}
        <EmptyState
          title="No published timetable yet"
          message={data.message ?? "Your school has not published a timetable for your current class and section."}
          onRetry={() => void query.refetch()}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-5 pb-8">
      <PageHeading />
      {context && (
        <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:p-5">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-text)]">
              <School size={16} className="text-[var(--color-primary)]" />
              {context.class.name} · {context.section.name}
            </span>
            <span className="text-xs text-[var(--color-text-muted)]">{context.academicSession.name}</span>
            {context.term && <span className="text-xs text-[var(--color-text-muted)]">{context.term.name}</span>}
            {context.program && <span className="text-xs text-[var(--color-text-muted)]">{context.program.name}</span>}
          </div>
        </section>
      )}

      <section className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-[var(--color-text)]">{configuration.name}</p>
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">
            {data.schedules.map((schedule) => formatScope(schedule.scope)).join(" + ")}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void query.refetch()}
          disabled={query.isFetching}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-xs font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)]/50 disabled:opacity-50"
        >
          <RefreshCw size={14} className={query.isFetching ? "animate-spin" : ""} />
          Refresh
        </button>
      </section>

      {/* Mobile and tablet: choose a day, then view touch-friendly lesson cards. */}
      <section className="space-y-4 lg:hidden">
        <div role="tablist" aria-label="Timetable days" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {workingDays.map((day) => {
            const count = data.entries.filter((entry) => entry.dayOfWeek === day).length;
            const active = activeDay === day;
            return (
              <button
                key={day}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedDay(day)}
                className={`min-h-11 shrink-0 rounded-xl border px-3.5 text-sm font-semibold transition ${
                  active
                    ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-[var(--color-primary-foreground)] shadow-sm"
                    : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] hover:border-[var(--color-primary)]/50"
                }`}
              >
                <span>{DAY_LABELS[day]}</span>
                <span className={`ml-2 rounded-full px-1.5 py-0.5 text-[10px] ${active ? "bg-white/15" : "bg-[var(--color-surface-muted)]"}`}>{count}</span>
              </button>
            );
          })}
        </div>

        <div className="space-y-3">
          {dayEntries.length === 0 ? (
            <EmptyState
              title="No lessons scheduled"
              message={`There are no published lessons or activities for ${DAY_LABELS[activeDay] ?? "this day"}.`}
            />
          ) : (
            configuration.periods.map((period) => {
              const entries = dayEntries.filter((entry) => entry.period.id === period.id);
              const breaks = configuration.breaks.filter((item) => item.afterPeriod === period.sequence);
              return (
                <Fragment key={period.id}>
                  {entries.map((entry) => <EntryCard key={entry.id} entry={entry} />)}
                  {breaks.map((item) => (
                    <div key={item.id} className="flex items-center gap-3 rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface-muted)] px-3 py-3">
                      <span className="grid h-9 w-9 place-items-center rounded-lg bg-[var(--color-surface)] text-[var(--color-text-muted)]">
                        <CalendarDays size={16} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-[var(--color-text)]">{item.name}</p>
                        <p className="text-[11px] text-[var(--color-text-muted)]">{item.durationMinutes} minutes · Break</p>
                      </div>
                    </div>
                  ))}
                </Fragment>
              );
            })
          )}
        </div>
      </section>

      {/* Desktop: weekly timetable grid. */}
      <section className="hidden overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm lg:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] border-collapse text-left">
            <thead>
              <tr className="bg-[var(--color-surface-muted)]">
                <th className="sticky left-0 z-10 min-w-28 border-b border-r border-[var(--color-border)] bg-[var(--color-surface-muted)] p-3 text-xs font-semibold text-[var(--color-text-muted)]">Period</th>
                {workingDays.map((day) => (
                  <th key={day} className="min-w-32 border-b border-[var(--color-border)] p-3 text-xs font-semibold text-[var(--color-text)]">
                    {DAY_LABELS[day]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {configuration.periods.map((period) => (
                <Fragment key={period.id}>
                  <tr>
                    <th className="sticky left-0 z-10 border-b border-r border-[var(--color-border)] bg-[var(--color-surface)] p-3 align-top">
                      <p className="text-xs font-semibold text-[var(--color-text)]">{period.name}</p>
                      <p className="mt-1 whitespace-nowrap text-[10px] text-[var(--color-text-muted)]">
                        {formatTime(period.startTime)} – {formatTime(period.endTime)}
                      </p>
                    </th>
                    {workingDays.map((day) => {
                      const entries = data.entries.filter(
                        (entry) => entry.dayOfWeek === day && entry.period.id === period.id,
                      );
                      return (
                        <td key={day} className="min-w-32 border-b border-[var(--color-border)] p-2 align-top">
                          <div className="space-y-2">
                            {entries.length
                              ? entries.map((entry) => <EntryCard key={entry.id} entry={entry} />)
                              : <span className="block py-2 text-center text-[10px] text-[var(--color-text-muted)]">—</span>}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                  {configuration.breaks
                    .filter((item) => item.afterPeriod === period.sequence)
                    .map((item) => (
                      <tr key={item.id}>
                        <td colSpan={workingDays.length + 1} className="border-b border-[var(--color-border)] bg-[var(--color-surface-muted)] px-4 py-2 text-center text-xs font-semibold text-[var(--color-text-muted)]">
                          {item.name} · {item.durationMinutes} minutes
                        </td>
                      </tr>
                    ))}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function PageHeading() {
  return (
    <section>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)]">Student workspace</p>
      <div className="mt-1 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">My timetable</h1>
        <span className="rounded-full bg-[var(--color-primary-soft)] px-2.5 py-1 text-[10px] font-semibold text-[var(--color-primary)]">Published schedule</span>
      </div>
      <p className="mt-1 text-sm text-[var(--color-text-muted)]">
        Your weekly lessons and school activities, based on your current class and section.
      </p>
    </section>
  );
}
