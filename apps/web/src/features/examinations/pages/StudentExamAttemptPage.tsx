import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useSaveStudentAnswer, useStudentAttempt, useSubmitStudentExam } from "../hooks/student-exams.hooks";
import type { StudentAnswerInput, StudentQuestion } from "../types/student-exams.types";

type LocalAnswer = { selectedOption: "A" | "B" | "C" | "D" | "E" | null; answerText: string | null };
type SaveState = "idle" | "saving" | "saved" | "error";

const cardStyle = { backgroundColor: "var(--color-surface, #ffffff)", borderColor: "var(--color-border, #e2e8f0)" } as const;
const textStyle = { color: "var(--color-text, #0f172a)" } as const;
const mutedStyle = { color: "var(--color-text-muted, #64748b)" } as const;
const primaryButton = "inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--color-primary,#2563eb)] px-5 py-2.5 text-sm font-semibold text-[var(--color-primary-foreground,#fff)] shadow-sm transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50";
const secondaryButton = "inline-flex min-h-11 items-center justify-center rounded-xl border px-4 py-2.5 text-sm font-semibold transition hover:bg-slate-500/5 disabled:cursor-not-allowed disabled:opacity-50";
const inputClass = "w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:border-[var(--color-primary,#2563eb)] focus:ring-4 focus:ring-[var(--color-primary-soft,#dbeafe)]";
const inputStyle = { backgroundColor: "var(--color-surface, #ffffff)", borderColor: "var(--color-border, #cbd5e1)", color: "var(--color-text, #0f172a)" } as const;

function formatClock(totalSeconds: number | null) {
  if (totalSeconds === null) return "Untimed";
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return hours > 0
    ? `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
    : `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function SaveLabel({ state }: { state: SaveState }) {
  if (state === "saving") return <span className="text-amber-600 dark:text-amber-300">Saving answer…</span>;
  if (state === "saved") return <span className="text-emerald-600 dark:text-emerald-300">Saved</span>;
  if (state === "error") return <span className="text-rose-600 dark:text-rose-300">Not saved · retry</span>;
  return <span style={mutedStyle}>Autosave is on</span>;
}

export default function StudentExamAttemptPage() {
  const { attemptId = "" } = useParams();
  const navigate = useNavigate();
  const attemptQuery = useStudentAttempt(attemptId);
  const saveMutation = useSaveStudentAnswer(attemptId);
  const submitMutation = useSubmitStudentExam(attemptId);
  const data = attemptQuery.data;
  const questions = data?.questions ?? [];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, LocalAnswer>>({});
  const [saveStates, setSaveStates] = useState<Record<string, SaveState>>({});
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
  const pendingAnswers = useRef(new Map<string, StudentAnswerInput>());
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  const answersRef = useRef(answers);
  const initializedAttemptRef = useRef("");
  const autoSubmitStartedRef = useRef(false);

  useEffect(() => { answersRef.current = answers; }, [answers]);

  useEffect(() => {
    if (!data || initializedAttemptRef.current === data.attempt.id) return;
    initializedAttemptRef.current = data.attempt.id;
    const initial: Record<string, LocalAnswer> = {};
    for (const [questionId, answer] of Object.entries(data.answers)) {
      initial[questionId] = {
        selectedOption: answer.selectedOption,
        answerText: answer.answerText,
      };
    }
    setAnswers(initial);
    answersRef.current = initial;
  }, [data]);

  useEffect(() => {
    if (!data) return;
    setRemainingSeconds(data.attempt.remainingSeconds);
  }, [data?.attempt.serverTime, data?.attempt.remainingSeconds]);

  useEffect(() => {
    if (remainingSeconds === null || data?.attempt.isSubmitted) return;
    const interval = window.setInterval(() => {
      setRemainingSeconds((current) => current === null ? null : Math.max(0, current - 1));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [remainingSeconds === null, data?.attempt.isSubmitted]);

  useEffect(() => {
    const beforeUnload = (event: BeforeUnloadEvent) => {
      if (pendingAnswers.current.size > 0) {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", beforeUnload);
    return () => window.removeEventListener("beforeunload", beforeUnload);
  }, []);

  useEffect(() => () => {
    for (const timer of timers.current.values()) window.clearTimeout(timer);
    timers.current.clear();
  }, []);

  const persistAnswer = useCallback(async (questionId: string, input: StudentAnswerInput) => {
    setSaveStates((current) => ({ ...current, [questionId]: "saving" }));
    try {
      await saveMutation.mutateAsync({ questionId, input });
      pendingAnswers.current.delete(questionId);
      setSaveStates((current) => ({ ...current, [questionId]: "saved" }));
      return true;
    } catch {
      setSaveStates((current) => ({ ...current, [questionId]: "error" }));
      return false;
    }
  }, [saveMutation]);

  const queueAnswerSave = useCallback((questionId: string, input: StudentAnswerInput, delay = 0) => {
    pendingAnswers.current.set(questionId, input);
    setSaveStates((current) => ({ ...current, [questionId]: "saving" }));
    const existingTimer = timers.current.get(questionId);
    if (existingTimer) window.clearTimeout(existingTimer);
    const timer = window.setTimeout(() => {
      timers.current.delete(questionId);
      const latest = pendingAnswers.current.get(questionId);
      if (latest) void persistAnswer(questionId, latest);
    }, delay);
    timers.current.set(questionId, timer);
  }, [persistAnswer]);

  const flushPendingAnswers = useCallback(async () => {
    const pending = [...pendingAnswers.current.entries()];
    for (const timer of timers.current.values()) window.clearTimeout(timer);
    timers.current.clear();
    if (!pending.length) return true;
    const results = await Promise.all(pending.map(([questionId, input]) => persistAnswer(questionId, input)));
    return results.every(Boolean);
  }, [persistAnswer]);

  const updateOption = (question: StudentQuestion, option: LocalAnswer["selectedOption"]) => {
    const next: LocalAnswer = { selectedOption: option, answerText: null };
    setAnswers((current) => {
      const updated = { ...current, [question.id]: next };
      answersRef.current = updated;
      return updated;
    });
    queueAnswerSave(question.id, next, 0);
  };

  const updateText = (question: StudentQuestion, answerText: string) => {
    const next: LocalAnswer = { selectedOption: null, answerText };
    setAnswers((current) => {
      const updated = { ...current, [question.id]: next };
      answersRef.current = updated;
      return updated;
    });
    queueAnswerSave(question.id, next, 650);
  };

  const retryCurrentAnswer = () => {
    const question = questions[currentIndex];
    if (!question) return;
    const current = answersRef.current[question.id] ?? { selectedOption: null, answerText: null };
    queueAnswerSave(question.id, current, 0);
  };

  const submit = useCallback(async (automatic = false) => {
    if (!data || data.attempt.isSubmitted || submitMutation.isPending) return;
    const flushed = await flushPendingAnswers();
    if (!flushed && !automatic) {
      window.alert("One or more answers have not been saved. Please retry the failed save before submitting.");
      return;
    }
    try {
      await submitMutation.mutateAsync();
      autoSubmitStartedRef.current = true;
    } catch {
      if (automatic) autoSubmitStartedRef.current = false;
    }
  }, [data, flushPendingAnswers, submitMutation]);

  useEffect(() => {
    if (remainingSeconds === 0 && data && !data.attempt.isSubmitted && !autoSubmitStartedRef.current) {
      autoSubmitStartedRef.current = true;
      void submit(true);
    }
  }, [remainingSeconds, data, submit]);

  const currentQuestion = questions[currentIndex];
  const currentAnswer = currentQuestion
    ? answers[currentQuestion.id] ?? { selectedOption: null, answerText: null }
    : null;
  const answeredCount = useMemo(() => questions.filter((question) => {
    const answer = answers[question.id];
    return Boolean(answer?.selectedOption || answer?.answerText?.trim());
  }).length, [answers, questions]);
  const progress = questions.length ? Math.round((answeredCount / questions.length) * 100) : 0;
  const currentSaveState = currentQuestion ? saveStates[currentQuestion.id] ?? "idle" : "idle";
  const submitted = Boolean(data?.attempt.isSubmitted);

  if (attemptQuery.isLoading) {
    return <main className="mx-auto max-w-5xl px-4 py-12 text-center text-sm" style={mutedStyle}>Loading your examination paper…</main>;
  }

  if (attemptQuery.isError || !data) {
    return <main className="mx-auto max-w-2xl px-4 py-12" style={textStyle}><div className="rounded-2xl border p-6" style={cardStyle}><h1 className="text-xl font-bold">Unable to open this examination</h1><p className="mt-2 text-sm" style={mutedStyle}>The attempt may have expired or may not belong to your student account.</p><div className="mt-5 flex flex-wrap gap-2"><button className={primaryButton} onClick={() => void attemptQuery.refetch()}>Try again</button><button className={secondaryButton} onClick={() => navigate("/student/exams")}>Back to examinations</button></div></div></main>;
  }

  if (submitted) {
    return (
      <main className="mx-auto flex min-h-[70vh] max-w-2xl items-center px-4 py-12" style={textStyle}>
        <section className="w-full rounded-3xl border p-7 text-center shadow-sm sm:p-10" style={cardStyle}>
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-2xl text-emerald-600">✓</div>
          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em]" style={{ color: "var(--color-primary, #2563eb)" }}>Submission recorded</p>
          <h1 className="mt-2 text-2xl font-bold">Your examination has been submitted</h1>
          <p className="mt-2 text-sm" style={mutedStyle}>{data.attempt.examName} · {data.attempt.subjectName}</p>
          <div className="mx-auto mt-6 max-w-md rounded-2xl p-4 text-left text-sm" style={{ backgroundColor: "var(--color-surface-muted, rgba(148,163,184,.08))" }}>
            <p className="font-semibold">{data.attempt.hasPendingManualReview ? "Awaiting teacher review" : "Submission complete"}</p>
            <p className="mt-1" style={mutedStyle}>{data.attempt.hasPendingManualReview ? "Your written responses will be reviewed by your teacher. Results will appear when your school publishes them." : "Your objective responses have been marked automatically. Results will appear when your school publishes them."}</p>
          </div>
          <button className={`${primaryButton} mt-7 w-full sm:w-auto`} onClick={() => navigate("/student/exams")}>Return to my examinations</button>
        </section>
      </main>
    );
  }

  const clockWarning = remainingSeconds !== null && remainingSeconds <= 300;

  return (
    <main className="mx-auto w-full max-w-7xl space-y-4 px-3 py-4 sm:px-6 sm:py-6" style={textStyle}>
      <header className="flex flex-col gap-4 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5" style={cardStyle}>
        <div className="min-w-0"><p className="text-xs font-semibold uppercase tracking-[0.15em]" style={{ color: "var(--color-primary, #2563eb)" }}>Examination in progress</p><h1 className="mt-1 break-words text-xl font-bold sm:text-2xl">{data.attempt.examName}</h1><p className="mt-1 text-sm" style={mutedStyle}>{data.attempt.subjectName} · {data.attempt.totalMarks} marks · {questions.length} questions</p></div>
        <div className={`flex min-w-[150px] items-center justify-between gap-3 rounded-xl border px-4 py-3 ${clockWarning ? "border-rose-500/30 bg-rose-500/5" : ""}`} style={clockWarning ? undefined : cardStyle}>
          <div><p className="text-[11px] font-semibold uppercase tracking-wide" style={mutedStyle}>Time remaining</p><p className={`mt-1 font-mono text-xl font-bold tabular-nums ${clockWarning ? "text-rose-600 dark:text-rose-300" : ""}`}>{formatClock(remainingSeconds)}</p></div>
          <span className="text-xl" aria-hidden="true">◷</span>
        </div>
      </header>

      <section className="rounded-2xl border p-4 sm:p-5" style={cardStyle}>
        <div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-sm font-semibold">Your progress</p><p className="mt-0.5 text-xs" style={mutedStyle}>{answeredCount} of {questions.length} answered</p></div><p className="text-sm font-bold" style={{ color: "var(--color-primary, #2563eb)" }}>{progress}%</p></div>
        <div className="mt-3 h-2 overflow-hidden rounded-full" style={{ backgroundColor: "var(--color-surface-muted, rgba(148,163,184,.18))" }}><div className="h-full rounded-full bg-[var(--color-primary,#2563eb)] transition-all" style={{ width: `${progress}%` }} /></div>
      </section>

      <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
        <section className="min-w-0 rounded-2xl border p-4 sm:p-6" style={cardStyle}>
          {currentQuestion ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-4" style={{ borderColor: "var(--color-border, #e2e8f0)" }}>
                <div><p className="text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--color-primary, #2563eb)" }}>Question {currentIndex + 1} of {questions.length}</p><p className="mt-1 text-xs" style={mutedStyle}>{currentQuestion.marks} marks · {currentQuestion.questionType === "MULTIPLE_CHOICE" ? "Multiple choice" : currentQuestion.questionType === "TRUE_FALSE" ? "True or false" : currentQuestion.questionType === "SHORT_ANSWER" ? "Short answer" : "Theory / essay"}</p></div>
                <SaveLabel state={currentSaveState} />
              </div>

              <div className="py-6">
                <h2 className="whitespace-pre-wrap break-words text-base font-semibold leading-7 sm:text-lg">{currentQuestion.questionText}</h2>
                {currentQuestion.imageUrl && <img src={currentQuestion.imageUrl} alt={currentQuestion.imageAltText || "Question illustration"} className="mt-5 max-h-[420px] max-w-full rounded-xl border object-contain" style={{ borderColor: "var(--color-border, #e2e8f0)" }} />}

                {(currentQuestion.questionType === "MULTIPLE_CHOICE" || currentQuestion.questionType === "TRUE_FALSE") ? (
                  <div className="mt-6 space-y-3" role="radiogroup" aria-label="Answer options">
                    {currentQuestion.options.map((option) => {
                      const selected = currentAnswer?.selectedOption === option.option;
                      return (
                        <button key={option.id} type="button" role="radio" aria-checked={selected} onClick={() => updateOption(currentQuestion, option.option)} className={`flex w-full min-w-0 items-start gap-3 rounded-xl border p-4 text-left transition focus:outline-none focus:ring-4 focus:ring-[var(--color-primary-soft,#dbeafe)] ${selected ? "border-[var(--color-primary,#2563eb)] bg-[var(--color-primary-soft,#dbeafe)]/50" : "hover:border-[var(--color-primary,#2563eb)]/50"}`} style={selected ? undefined : cardStyle}>
                          <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${selected ? "border-[var(--color-primary,#2563eb)] bg-[var(--color-primary,#2563eb)] text-white" : ""}`} style={selected ? undefined : { borderColor: "var(--color-border, #94a3b8)", color: "var(--color-text-muted, #64748b)" }}>{option.option}</span>
                          <span className="min-w-0 whitespace-pre-wrap break-words text-sm leading-6">{option.text}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="mt-6"><label htmlFor={`answer-${currentQuestion.id}`} className="mb-2 block text-sm font-semibold">Your answer</label><textarea id={`answer-${currentQuestion.id}`} value={currentAnswer?.answerText ?? ""} onChange={(event) => updateText(currentQuestion, event.target.value)} onBlur={() => { const latest = answersRef.current[currentQuestion.id]; if (latest) queueAnswerSave(currentQuestion.id, latest, 0); }} rows={currentQuestion.questionType === "ESSAY" ? 10 : 5} maxLength={20000} placeholder="Write your answer here…" className={`${inputClass} resize-y leading-6`} style={inputStyle} /><p className="mt-2 text-right text-xs" style={mutedStyle}>{(currentAnswer?.answerText ?? "").length} / 20,000</p></div>
                )}
              </div>

              <div className="flex flex-col-reverse gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between" style={{ borderColor: "var(--color-border, #e2e8f0)" }}>
                <div className="flex flex-wrap gap-2"><button type="button" className={secondaryButton} disabled={currentIndex === 0} onClick={() => setCurrentIndex((index) => Math.max(0, index - 1))}>Previous</button><button type="button" className={secondaryButton} disabled={currentIndex >= questions.length - 1} onClick={() => setCurrentIndex((index) => Math.min(questions.length - 1, index + 1))}>Next question</button></div>
                {currentSaveState === "error" && <button type="button" className="text-sm font-semibold text-rose-600 dark:text-rose-300" onClick={retryCurrentAnswer}>Retry saving this answer</button>}
              </div>
            </>
          ) : <p className="py-10 text-center text-sm" style={mutedStyle}>No questions are available in this paper.</p>}
        </section>

        <aside className="min-w-0 space-y-4">
          <section className="rounded-2xl border p-4" style={cardStyle}>
            <h2 className="text-sm font-bold">Question navigator</h2>
            <p className="mt-1 text-xs" style={mutedStyle}>Select a number to move between questions.</p>
            <div className="mt-4 grid grid-cols-5 gap-2">
              {questions.map((question, index) => {
                const answer = answers[question.id];
                const isAnswered = Boolean(answer?.selectedOption || answer?.answerText?.trim());
                const isCurrent = currentIndex === index;
                return <button key={question.id} type="button" onClick={() => setCurrentIndex(index)} aria-label={`Go to question ${index + 1}`} aria-current={isCurrent ? "step" : undefined} className={`flex aspect-square items-center justify-center rounded-lg border text-xs font-bold transition ${isCurrent ? "border-[var(--color-primary,#2563eb)] bg-[var(--color-primary,#2563eb)] text-[var(--color-primary-foreground,#fff)]" : isAnswered ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "hover:border-[var(--color-primary,#2563eb)]"}`} style={isCurrent ? undefined : isAnswered ? undefined : { ...cardStyle, ...mutedStyle }}>{index + 1}</button>;
              })}
            </div>
            <div className="mt-4 flex flex-wrap gap-x-3 gap-y-2 text-[11px]" style={mutedStyle}><span>● Current</span><span className="text-emerald-600">● Answered</span><span>○ Unanswered</span></div>
          </section>

          <section className="rounded-2xl border p-4" style={cardStyle}>
            <h2 className="text-sm font-bold">Before you submit</h2>
            <ul className="mt-3 space-y-2 text-xs leading-5" style={mutedStyle}><li>• Your answers are saved automatically.</li><li>• You can move between questions before submitting.</li><li>• When the timer reaches zero, your paper is submitted automatically.</li><li>• Written responses may require teacher marking.</li></ul>
            <button type="button" onClick={() => { if (window.confirm("Submit your examination now? You will not be able to change your answers afterwards.")) void submit(false); }} disabled={submitMutation.isPending || questions.length === 0} className={`${primaryButton} mt-5 w-full`}>{submitMutation.isPending ? "Submitting…" : "Submit examination"}</button>
            {submitMutation.isError && <p className="mt-2 text-xs text-rose-600 dark:text-rose-300">Submission failed. Check your connection and try again.</p>}
            <p className="mt-3 text-center text-[11px]" style={mutedStyle}>Do not close this page until submission is confirmed.</p>
          </section>
        </aside>
      </div>
    </main>
  );
}
