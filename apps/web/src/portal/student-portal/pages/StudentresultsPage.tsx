import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  Award,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  FileText,
  Printer,
  RefreshCw,
  Search,
  Trophy,
} from "lucide-react";
import type { StudentResultsSubject } from "../types/Student-results.types";
import { useMyStudentResults } from "../hooks/student-results.hook";


function formatDate(value: string | null): string {
  if (!value) return "Not available";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not available";
  return new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatScore(value: number): string {
  return `${new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 }).format(value)}%`;
}

function gradeTone(_grade: string): string {
  // Grade labels are school-configurable across curricula, so the UI does not
  // assume that a particular letter/label always means pass or fail.
  return "bg-[var(--color-primary-soft)] text-[var(--color-primary)]";
}

function PageLoading() {
  return (
    <div className="mx-auto max-w-7xl animate-pulse space-y-5">
      <div className="h-32 rounded-3xl bg-[var(--color-surface-muted)]" />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-28 rounded-2xl bg-[var(--color-surface-muted)]" />
        ))}
      </div>
      <div className="h-72 rounded-2xl bg-[var(--color-surface-muted)]" />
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
    <section className="rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-12 text-center">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]">
        <FileText size={25} />
      </span>
      <h2 className="mt-4 text-base font-semibold text-[var(--color-text)]">{title}</h2>
      <p className="mx-auto mt-1 max-w-lg text-sm leading-6 text-[var(--color-text-muted)]">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--color-primary-foreground)]"
        >
          <RefreshCw size={15} /> Try again
        </button>
      )}
    </section>
  );
}

function StatCard({
  label,
  value,
  detail,
  icon,
}: {
  label: string;
  value: string;
  detail: string;
  icon: ReactNode;
}) {
  return (
    <article className="min-w-0 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-medium text-[var(--color-text-muted)] sm:text-sm">{label}</p>
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
          {icon}
        </span>
      </div>
      <p className="mt-3 text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">{value}</p>
      <p className="mt-1 text-xs text-[var(--color-text-muted)]">{detail}</p>
    </article>
  );
}

function SubjectPerformance({ subjects }: { subjects: StudentResultsSubject[] }) {
  if (subjects.length === 0) {
    return (
      <div className="rounded-xl bg-[var(--color-surface-muted)] p-4 text-sm text-[var(--color-text-muted)]">
        Subject-by-subject results have not been released for this period yet.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {subjects.map((subject) => {
        const width = Math.min(100, Math.max(0, subject.finalPercentage));
        return (
          <article key={subject.id} className="space-y-2">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="break-words text-sm font-semibold text-[var(--color-text)]">{subject.subject.name}</p>
                <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">{subject.subject.code}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <span className="text-sm font-bold tabular-nums text-[var(--color-text)]">{formatScore(subject.finalPercentage)}</span>
                <span className={`rounded-lg px-2 py-1 text-xs font-bold ${gradeTone(subject.grade)}`}>{subject.grade}</span>
              </div>
            </div>
            <div
              className="h-2.5 overflow-hidden rounded-full bg-[var(--color-surface-muted)]"
              role="progressbar"
              aria-label={`${subject.subject.name} final score`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(width)}
            >
              <div
                className="h-full rounded-full bg-[var(--color-primary)] transition-[width] duration-500"
                style={{ width: `${width}%` }}
              />
            </div>
            <p className="text-xs leading-5 text-[var(--color-text-muted)]">{subject.remark}</p>
          </article>
        );
      })}
    </div>
  );
}

function SubjectTable({ subjects }: { subjects: StudentResultsSubject[] }) {
  return (
    <div className="hidden overflow-x-auto lg:block">
      <table className="w-full min-w-[760px] text-left">
        <thead>
          <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface-muted)] text-xs text-[var(--color-text-muted)]">
            <th className="px-4 py-3 font-semibold">Subject</th>
            <th className="px-4 py-3 font-semibold">Assessment</th>
            <th className="px-4 py-3 font-semibold">Examination</th>
            <th className="px-4 py-3 font-semibold">Final score</th>
            <th className="px-4 py-3 font-semibold">Grade</th>
            <th className="px-4 py-3 font-semibold">Position</th>
          </tr>
        </thead>
        <tbody>
          {subjects.map((subject) => (
            <tr key={subject.id} className="border-b border-[var(--color-border)] last:border-b-0">
              <td className="px-4 py-4">
                <p className="text-sm font-semibold text-[var(--color-text)]">{subject.subject.name}</p>
                <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">{subject.subject.code}</p>
              </td>
              <td className="px-4 py-4 text-sm tabular-nums text-[var(--color-text)]">{formatScore(subject.assessmentPercentage)}</td>
              <td className="px-4 py-4 text-sm tabular-nums text-[var(--color-text)]">{formatScore(subject.examPercentage)}</td>
              <td className="px-4 py-4 text-sm font-bold tabular-nums text-[var(--color-text)]">{formatScore(subject.finalPercentage)}</td>
              <td className="px-4 py-4"><span className={`rounded-lg px-2.5 py-1 text-xs font-bold ${gradeTone(subject.grade)}`}>{subject.grade}</span></td>
              <td className="px-4 py-4 text-sm text-[var(--color-text)]">{subject.position ? `#${subject.position}` : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function StudentResultsPage() {
  const query = useMyStudentResults();
  const data = query.data;
  const [selectedPeriodId, setSelectedPeriodId] = useState("");
  const [search, setSearch] = useState("");

  const activePeriod = useMemo(() => {
    if (!data?.periods.length) return null;
    return data.periods.find((period) => period.id === selectedPeriodId)
      ?? data.periods.find((period) => period.isCurrent)
      ?? data.periods[0];
  }, [data?.periods, selectedPeriodId]);

  const visibleSubjects = useMemo(() => {
    if (!activePeriod) return [];
    const term = search.trim().toLowerCase();
    if (!term) return activePeriod.subjects;
    return activePeriod.subjects.filter((item) =>
      `${item.subject.name} ${item.subject.code}`.toLowerCase().includes(term),
    );
  }, [activePeriod, search]);

  if (query.isLoading) return <PageLoading />;

  if (!data) {
    return (
      <div className="mx-auto max-w-3xl">
        <EmptyState
          title="Results unavailable"
          message={query.error instanceof Error ? query.error.message : "We could not retrieve your academic results. Please try again."}
          onRetry={() => void query.refetch()}
        />
      </div>
    );
  }

  if (!activePeriod) {
    return (
      <div className="mx-auto max-w-7xl space-y-5 pb-8">
        <PageHeading studentName={data.student.fullName} admissionNumber={data.student.admissionNumber} />
        <EmptyState
          title="Your results have not been released yet"
          message="When your school publishes your subject or term results, they will appear here. Draft and unapproved results are never shown in the student portal."
          onRetry={() => void query.refetch()}
        />
      </div>
    );
  }

  const termResult = activePeriod.termResult;
  const publishedAt = activePeriod.latestPublishedAt;
  const subjectCount = activePeriod.subjects.length;

  return (
    <div className="mx-auto max-w-7xl space-y-5 pb-8">
      <PageHeading studentName={data.student.fullName} admissionNumber={data.student.admissionNumber} />

      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:flex sm:items-center sm:justify-between sm:gap-4 sm:p-5">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-primary)]">Academic period</p>
          <p className="mt-1 text-lg font-bold text-[var(--color-text)]">{activePeriod.academicSession.name} · {activePeriod.term.name}</p>
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">{termResult?.class.name ?? activePeriod.subjects[0]?.class.name ?? "Student results"}{termResult?.section ? ` · ${termResult.section.name}` : ""}</p>
        </div>
        <div className="mt-4 flex flex-col gap-2 sm:mt-0 sm:w-72">
          <label htmlFor="student-result-period" className="text-xs font-medium text-[var(--color-text-muted)]">View another term</label>
          <select
            id="student-result-period"
            value={activePeriod.id}
            onChange={(event) => setSelectedPeriodId(event.target.value)}
            className="min-h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm font-medium text-[var(--color-text)] outline-none focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/15"
          >
            {data.periods.map((period) => (
              <option key={period.id} value={period.id}>{period.academicSession.name} · {period.term.name}{period.isCurrent ? " (Current)" : ""}</option>
            ))}
          </select>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Term average"
          value={termResult ? formatScore(termResult.averageScore) : "—"}
          detail={termResult ? termResult.remark : "Term summary not yet published"}
          icon={<Award size={18} />}
        />
        <StatCard
          label="Overall grade"
          value={termResult?.grade ?? "—"}
          detail={termResult ? "Published term grade" : "Awaiting term result"}
          icon={<Trophy size={18} />}
        />
        <StatCard
          label="Subjects released"
          value={String(subjectCount)}
          detail="Published subject results"
          icon={<BookOpen size={18} />}
        />
        <StatCard
          label="Class position"
          value={termResult?.position ? `#${termResult.position}` : "—"}
          detail={termResult ? `${termResult.totalSubjects} subjects included` : "Position not released"}
          icon={<CheckCircle2 size={18} />}
        />
      </section>

      {!termResult && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-500/25 bg-amber-500/5 p-4">
          <CircleAlert className="mt-0.5 shrink-0 text-amber-600" size={19} />
          <div>
            <p className="text-sm font-semibold text-[var(--color-text)]">Term summary not released</p>
            <p className="mt-1 text-sm leading-6 text-[var(--color-text-muted)]">Your published subject results are available below. The overall term result will appear when your school publishes it separately.</p>
          </div>
        </div>
      )}

      {termResult && (
        <section className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
            <p className="text-xs text-[var(--color-text-muted)]">Subjects passed</p>
            <p className="mt-2 text-2xl font-bold text-emerald-600">{termResult.passedSubjects}</p>
          </div>
          <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
            <p className="text-xs text-[var(--color-text-muted)]">Subjects failed</p>
            <p className="mt-2 text-2xl font-bold text-rose-600">{termResult.failedSubjects}</p>
          </div>
          <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
            <p className="text-xs text-[var(--color-text-muted)]">Total score</p>
            <p className="mt-2 text-2xl font-bold text-[var(--color-text)]">{new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 }).format(termResult.totalScore)}</p>
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">Across {termResult.totalSubjects} subjects</p>
          </div>
        </section>
      )}

      <section className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
        <div className="flex flex-col gap-3 border-b border-[var(--color-border)] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <h2 className="text-base font-bold text-[var(--color-text)]">Subject results</h2>
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">Only results officially released by your school are displayed.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="relative min-w-0 flex-1 sm:w-56 sm:flex-none">
              <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search subjects"
                className="min-h-10 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] pl-9 pr-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)]"
              />
            </label>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)]/50"
            >
              <Printer size={15} /> <span className="hidden sm:inline">Print</span>
            </button>
          </div>
        </div>

        {visibleSubjects.length === 0 ? (
          <div className="p-6 text-center text-sm text-[var(--color-text-muted)]">
            {subjectCount === 0 ? "Subject-by-subject results have not been published for this term." : "No subjects match your search."}
          </div>
        ) : (
          <>
            <SubjectTable subjects={visibleSubjects} />
            <div className="space-y-3 p-4 lg:hidden">
              {visibleSubjects.map((subject) => (
                <article key={subject.id} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="break-words text-sm font-semibold text-[var(--color-text)]">{subject.subject.name}</p>
                      <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">{subject.subject.code}</p>
                    </div>
                    <span className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-bold ${gradeTone(subject.grade)}`}>{subject.grade}</span>
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-2">
                    <div className="rounded-lg bg-[var(--color-surface-muted)] p-2">
                      <p className="text-[10px] text-[var(--color-text-muted)]">Assessment</p>
                      <p className="mt-1 text-sm font-semibold tabular-nums text-[var(--color-text)]">{formatScore(subject.assessmentPercentage)}</p>
                    </div>
                    <div className="rounded-lg bg-[var(--color-surface-muted)] p-2">
                      <p className="text-[10px] text-[var(--color-text-muted)]">Exam</p>
                      <p className="mt-1 text-sm font-semibold tabular-nums text-[var(--color-text)]">{formatScore(subject.examPercentage)}</p>
                    </div>
                    <div className="rounded-lg bg-[var(--color-primary-soft)] p-2">
                      <p className="text-[10px] text-[var(--color-text-muted)]">Final</p>
                      <p className="mt-1 text-sm font-bold tabular-nums text-[var(--color-primary)]">{formatScore(subject.finalPercentage)}</p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <p className="text-xs text-[var(--color-text-muted)]">{subject.remark}</p>
                    <p className="shrink-0 text-xs font-medium text-[var(--color-text-muted)]">{subject.position ? `Position #${subject.position}` : "No position"}</p>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </section>

      {subjectCount > 0 && (
        <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:p-5">
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]"><CalendarDays size={17} /></span>
            <div>
              <h2 className="text-base font-bold text-[var(--color-text)]">Performance overview</h2>
              <p className="text-xs text-[var(--color-text-muted)]">Your published subject scores for this term</p>
            </div>
          </div>
          <div className="mt-5">
            <SubjectPerformance subjects={visibleSubjects} />
          </div>
        </section>
      )}

      <p className="text-center text-xs text-[var(--color-text-muted)]">Latest publication: {formatDate(publishedAt)}</p>
    </div>
  );
}

function PageHeading({ studentName, admissionNumber }: { studentName: string; admissionNumber: string }) {
  return (
    <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)]">Student workspace</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">My results</h1>
        <p className="mt-1 text-sm text-[var(--color-text-muted)]">Review your published academic performance, grades and term summaries.</p>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[var(--color-text-muted)]">
          <span>{studentName}</span>
          <span aria-hidden="true">·</span>
          <span>Admission no. {admissionNumber}</span>
        </div>
      </div>
    </section>
  );
}
