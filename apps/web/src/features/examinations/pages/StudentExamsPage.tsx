import { useNavigate } from "react-router-dom";
import { useStudentExams, useStartStudentExam } from "../hooks/student-exams.hooks";
import type { StudentExamListItem } from "../types/student-exams.types";

const cardStyle = { backgroundColor: "var(--color-surface, #ffffff)", borderColor: "var(--color-border, #e2e8f0)" } as const;
const textStyle = { color: "var(--color-text, #0f172a)" } as const;
const mutedStyle = { color: "var(--color-text-muted, #64748b)" } as const;
const primaryButton = "inline-flex min-h-10 items-center justify-center rounded-xl bg-[var(--color-primary,#2563eb)] px-4 py-2.5 text-sm font-semibold text-[var(--color-primary-foreground,#fff)] shadow-sm transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50";
const secondaryButton = "inline-flex min-h-10 items-center justify-center rounded-xl border px-4 py-2.5 text-sm font-semibold transition hover:bg-slate-500/5 disabled:cursor-not-allowed disabled:opacity-50";

function formatDate(value: string | null) {
  if (!value) return "Not specified";
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

function statusLabel(item: StudentExamListItem) {
  if (item.attempt?.status === "IN_PROGRESS") return "In progress";
  if (item.attempt) return "Submitted";
  if (item.examStatus === "SCHEDULED") return "Scheduled";
  return "Open";
}

export default function StudentExamsPage() {
  const navigate = useNavigate();
  const examsQuery = useStudentExams();
  const startMutation = useStartStudentExam();
  const data = examsQuery.data;
  const items = data?.items ?? [];
  const activeCount = items.filter((item) => item.attempt?.status === "IN_PROGRESS").length;
  const submittedCount = items.filter((item) => item.attempt && item.attempt.status !== "IN_PROGRESS").length;

  async function openExam(item: StudentExamListItem) {
    if (item.attempt?.status === "IN_PROGRESS") {
      navigate(`/student/exams/attempts/${item.attempt.id}`);
      return;
    }
    try {
      const result = await startMutation.mutateAsync({ examId: item.examId, examSubjectId: item.id });
      navigate(`/student/exams/attempts/${result.attempt.id}`);
    } catch {
      // The shared API client reports server messages through the rejected mutation.
    }
  }

  return (
    <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8" style={textStyle}>
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.16em]" style={{ color: "var(--color-primary, #2563eb)" }}>Student portal</p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">My examinations</h1>
          <p className="mt-2 max-w-2xl text-sm" style={mutedStyle}>View your examination papers, continue an unfinished attempt or enter an examination when it opens.</p>
        </div>
        <div className="rounded-2xl border px-4 py-3 text-sm" style={cardStyle}>
          <p className="font-semibold">{data?.student ? `${data.student.firstName} ${data.student.lastName}` : "Student account"}</p>
          <p className="mt-0.5 text-xs" style={mutedStyle}>{data?.student?.admissionNumber ?? "Your active student profile"}</p>
        </div>
      </header>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border p-4" style={cardStyle}><p className="text-xs font-medium" style={mutedStyle}>Assigned papers</p><p className="mt-2 text-2xl font-bold">{items.length}</p></div>
        <div className="rounded-2xl border p-4" style={cardStyle}><p className="text-xs font-medium" style={mutedStyle}>In progress</p><p className="mt-2 text-2xl font-bold">{activeCount}</p></div>
        <div className="rounded-2xl border p-4" style={cardStyle}><p className="text-xs font-medium" style={mutedStyle}>Submitted</p><p className="mt-2 text-2xl font-bold">{submittedCount}</p></div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div><h2 className="text-lg font-bold">Your papers</h2><p className="mt-1 text-sm" style={mutedStyle}>Only papers assigned to your active class enrolment are shown.</p></div>
          <button type="button" onClick={() => void examsQuery.refetch()} className={`${secondaryButton} text-xs`} disabled={examsQuery.isFetching}>Refresh</button>
        </div>

        {examsQuery.isLoading ? (
          <div className="rounded-2xl border p-8 text-center text-sm" style={{ ...cardStyle, ...mutedStyle }}>Loading your examinations…</div>
        ) : examsQuery.isError ? (
          <div className="rounded-2xl border p-6" style={cardStyle}><p className="font-semibold">Unable to load examinations</p><p className="mt-1 text-sm" style={mutedStyle}>Check your connection and try again.</p><button onClick={() => void examsQuery.refetch()} className={`${primaryButton} mt-4`}>Try again</button></div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-dashed p-10 text-center" style={cardStyle}><div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-primary-soft,#dbeafe)] text-[var(--color-primary,#2563eb)]">▤</div><h3 className="mt-4 font-semibold">No examinations assigned yet</h3><p className="mx-auto mt-1 max-w-md text-sm" style={mutedStyle}>When your school opens an examination for your enrolled class, it will appear here.</p></div>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {items.map((item) => {
              const inProgress = item.attempt?.status === "IN_PROGRESS";
              const submitted = Boolean(item.attempt && !inProgress);
              const actionLabel = inProgress ? "Continue examination" : submitted ? "Submitted" : item.canStart ? "Start examination" : "Not available";
              return (
                <article key={item.id} className="min-w-0 rounded-2xl border p-5 shadow-sm" style={cardStyle}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0"><p className="text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--color-primary, #2563eb)" }}>{item.subject.code || "Subject"}</p><h3 className="mt-1 break-words text-lg font-bold">{item.subject.name}</h3><p className="mt-1 text-sm" style={mutedStyle}>{item.examName}</p></div>
                    <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${inProgress ? "bg-amber-500/10 text-amber-700 dark:text-amber-300" : submitted ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "bg-[var(--color-primary-soft,#dbeafe)] text-[var(--color-primary,#2563eb)]"}`}>{statusLabel(item)}</span>
                  </div>
                  <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl p-3 sm:grid-cols-4" style={{ backgroundColor: "var(--color-surface-muted, rgba(148,163,184,.08))" }}>
                    <div><p className="text-[11px]" style={mutedStyle}>Class</p><p className="mt-1 truncate text-xs font-semibold">{item.className}{item.sectionName ? ` · ${item.sectionName}` : ""}</p></div>
                    <div><p className="text-[11px]" style={mutedStyle}>Questions</p><p className="mt-1 text-xs font-semibold">{item.questionCount}</p></div>
                    <div><p className="text-[11px]" style={mutedStyle}>Total marks</p><p className="mt-1 text-xs font-semibold">{item.totalMarks}</p></div>
                    <div><p className="text-[11px]" style={mutedStyle}>Duration</p><p className="mt-1 text-xs font-semibold">{item.durationMinutes ? `${item.durationMinutes} min` : "No timer"}</p></div>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs" style={mutedStyle}>
                    <span>{item.termName ? `${item.termName} · ` : ""}{item.academicSessionName}</span>
                    <span>{item.startDate ? `Opens ${formatDate(item.startDate)}` : "Opening time not specified"}</span>
                  </div>
                  <div className="mt-5 flex flex-col gap-2 border-t pt-4 sm:flex-row sm:items-center sm:justify-between" style={{ borderColor: "var(--color-border, #e2e8f0)" }}>
                    <p className="min-w-0 text-xs" style={mutedStyle}>{inProgress ? "Your answers are saved as you work." : submitted ? "Your submission has been recorded." : item.availabilityMessage}</p>
                    <button type="button" onClick={() => void openExam(item)} disabled={submitted || (!item.canStart && !inProgress) || startMutation.isPending} className={primaryButton}>
                      {startMutation.isPending ? "Opening…" : actionLabel}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
