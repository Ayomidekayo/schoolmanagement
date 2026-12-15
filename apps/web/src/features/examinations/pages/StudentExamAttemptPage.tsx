import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useSaveStudentAnswer, useStudentAttempt, useSubmitStudentExam } from "../hooks/student-exams.hooks";
import type { StudentQuestion } from "../types/student-exams.types";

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
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [isPreparingSubmission, setIsPreparingSubmission] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const submissionInProgressRef = useRef(false);
  // Keep unsaved values until the server confirms them. Each question has its own version.
  const pendingAnswers = useRef(new Map<string, LocalAnswer>());
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  const savePromisesRef = useRef(new Map<string, Promise<boolean>>());
  const answerVersionsRef = useRef<Record<string, number>>({});
  const answersRef = useRef(answers);
  const initializedAttemptRef = useRef("");
  const autoSubmitStartedRef = useRef(false);

  useEffect(() => { answersRef.current = answers; }, [answers]);

  useEffect(() => {
    if (!data || initializedAttemptRef.current === data.attempt.id) return;
    initializedAttemptRef.current = data.attempt.id;
    const initial: Record<string, LocalAnswer> = {};
    const versions: Record<string, number> = {};
    for (const [questionId, answer] of Object.entries(data.answers)) {
      initial[questionId] = {
        selectedOption: answer.selectedOption,
        answerText: answer.answerText,
      };
      versions[questionId] = answer.version;
    }
    answerVersionsRef.current = versions;
    setAnswers(initial);
    answersRef.current = initial;
  }, [data]);

  useEffect(() => {
    if (!data) return;
    setRemainingSeconds(data.attempt.remainingSeconds);
  }, [data?.attempt.serverTime, data?.attempt.remainingSeconds]);

  useEffect(() => {
    if (remainingSeconds === null || data?.attempt.isSubmitted) return;
    const interval = setInterval(() => {
      setRemainingSeconds((current) => current === null ? null : Math.max(0, current - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [remainingSeconds === null, data?.attempt.isSubmitted]);

  useEffect(() => () => {
    for (const timer of timers.current.values()) clearTimeout(timer);
    timers.current.clear();
  }, []);

  /**
   * Persist one question at a time. If the student edits the same answer while a
   * request is in flight, the newest value remains queued and is sent only after
   * the previous response supplies the next server version.
   */
  const persistAnswer = useCallback((questionId: string): Promise<boolean> => {
    const existingSave = savePromisesRef.current.get(questionId);
    if (existingSave) return existingSave;

    const run = async (): Promise<boolean> => {
      while (pendingAnswers.current.has(questionId)) {
        const answerToSave = pendingAnswers.current.get(questionId);
        if (!answerToSave) break;

        setSaveStates((current) => ({ ...current, [questionId]: "saving" }));

        try {
          const result = await saveMutation.mutateAsync({
            questionId,
            input: {
              selectedOption: answerToSave.selectedOption,
              answerText: answerToSave.answerText,
              expectedVersion: answerVersionsRef.current[questionId] ?? 0,
            },
          });

          // The next PATCH must use the version returned by this successful save.
          answerVersionsRef.current[questionId] = result.answer.version;

          // Do not delete a newer edit that arrived while this request was running.
          if (pendingAnswers.current.get(questionId) === answerToSave) {
            pendingAnswers.current.delete(questionId);
          }
        } catch {
          // Keep the unsaved value so Retry and Submit can attempt it again.
          setSaveStates((current) => ({ ...current, [questionId]: "error" }));
          return false;
        }
      }

      setSaveStates((current) => ({ ...current, [questionId]: "saved" }));
      return true;
    };

    let savePromise: Promise<boolean>;
    savePromise = run().finally(() => {
      if (savePromisesRef.current.get(questionId) === savePromise) {
        savePromisesRef.current.delete(questionId);
      }
    });
    savePromisesRef.current.set(questionId, savePromise);
    return savePromise;
  }, [saveMutation.mutateAsync]);

  const queueAnswerSave = useCallback((questionId: string, answer: LocalAnswer, delay = 0) => {
    pendingAnswers.current.set(questionId, answer);
    setSaveStates((current) => ({ ...current, [questionId]: "saving" }));

    const existingTimer = timers.current.get(questionId);
    if (existingTimer) clearTimeout(existingTimer);

    const timer = setTimeout(() => {
      timers.current.delete(questionId);
      void persistAnswer(questionId);
    }, delay);

    timers.current.set(questionId, timer);
  }, [persistAnswer]);

  const flushPendingAnswers = useCallback(async () => {
    for (const timer of timers.current.values()) clearTimeout(timer);
    timers.current.clear();

    // Include in-flight saves as well as queued answers, then await one worker per question.
    const questionIds = new Set([
      ...pendingAnswers.current.keys(),
      ...savePromisesRef.current.keys(),
    ]);
    if (questionIds.size === 0) return true;

    const results = await Promise.all(
      [...questionIds].map((questionId) => persistAnswer(questionId)),
    );

    return results.every(Boolean) && pendingAnswers.current.size === 0;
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
    if (
      !data ||
      data.attempt.isSubmitted ||
      submitMutation.isPending ||
      submissionInProgressRef.current
    ) return;

    submissionInProgressRef.current = true;
    setIsPreparingSubmission(true);
    setSubmissionError(null);

    try {
      const flushed = await flushPendingAnswers();
      if (!flushed && !automatic) {
        setSubmissionError(
          "Some answers could not be saved. Your examination has not been submitted. Check your connection and retry."
        );
        return;
      }

      await submitMutation.mutateAsync();
      autoSubmitStartedRef.current = true;
      setIsSubmitModalOpen(false);
    } catch {
      setSubmissionError(
        automatic
          ? "The timer has ended, but the server did not confirm your submission. Please retry now."
          : "We could not submit your examination. Your attempt is still open. Please check your connection and retry."
      );
      // Stop automatic repeat attempts. The student can retry from the in-app card.
      if (automatic) {
        autoSubmitStartedRef.current = true;
        setIsSubmitModalOpen(true);
      }
    } finally {
      submissionInProgressRef.current = false;
      setIsPreparingSubmission(false);
    }
  }, [data, flushPendingAnswers, submitMutation]);

  const openSubmitModal = () => {
    setSubmissionError(null);
    setIsSubmitModalOpen(true);
  };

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
            <button
              type="button"
              onClick={openSubmitModal}
              disabled={submitMutation.isPending || isPreparingSubmission || questions.length === 0}
              className={`${primaryButton} mt-5 w-full`}
            >
              Submit examination
            </button>
            {submissionError && !isSubmitModalOpen && (
              <div role="alert" className="mt-3 rounded-xl border border-rose-500/25 bg-rose-500/5 p-3 text-xs leading-5 text-rose-700 dark:text-rose-300">
                <p>{submissionError}</p>
                <button type="button" onClick={openSubmitModal} className="mt-2 font-semibold underline underline-offset-2">
                  Review and retry submission
                </button>
              </div>
            )}
            <p className="mt-3 text-center text-[11px]" style={mutedStyle}>Do not leave this page until submission is confirmed.</p>
          </section>
        </aside>
      </div>

      {isSubmitModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center overflow-y-auto bg-slate-950/60 p-0 backdrop-blur-[2px] sm:items-center sm:p-5">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="student-exam-submit-title"
            aria-describedby="student-exam-submit-description"
            className="my-auto max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-t-3xl border p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-2xl sm:max-h-[min(90dvh,760px)] sm:rounded-3xl sm:p-7"
            style={cardStyle}
          >
            <div className="flex items-start gap-3 sm:gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-300">
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 4.75h8a2 2 0 0 1 2 2v12.5a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V6.75a2 2 0 0 1 2-2Z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 4.75V3.9h6v.85M9 10h6M9 14h6M9 17.5h3" />
                </svg>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-[0.14em]" style={{ color: "var(--color-primary, #2563eb)" }}>
                  Final review
                </p>
                <h2 id="student-exam-submit-title" className="mt-1 text-xl font-bold tracking-tight sm:text-2xl">
                  Submit your examination?
                </h2>
                <p id="student-exam-submit-description" className="mt-2 text-sm leading-6" style={mutedStyle}>
                  Please review your progress before submitting. You will not be able to change your answers after the submission is recorded.
                </p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-3">
              <div className="min-w-0 rounded-2xl p-3 sm:p-4" style={{ backgroundColor: "var(--color-surface-muted, rgba(148,163,184,.08))" }}>
                <p className="text-[10px] font-medium sm:text-xs" style={mutedStyle}>Total</p>
                <p className="mt-1 text-xl font-bold tabular-nums sm:text-2xl">{questions.length}</p>
                <p className="text-[10px] sm:text-xs" style={mutedStyle}>Questions</p>
              </div>
              <div className="min-w-0 rounded-2xl p-3 sm:p-4" style={{ backgroundColor: "rgba(16,185,129,.08)" }}>
                <p className="text-[10px] font-medium text-emerald-700 dark:text-emerald-300 sm:text-xs">Answered</p>
                <p className="mt-1 text-xl font-bold tabular-nums text-emerald-700 dark:text-emerald-300 sm:text-2xl">{answeredCount}</p>
                <p className="text-[10px] text-emerald-700/80 dark:text-emerald-300/80 sm:text-xs">Completed</p>
              </div>
              <div className="min-w-0 rounded-2xl p-3 sm:p-4" style={{ backgroundColor: "rgba(245,158,11,.09)" }}>
                <p className="text-[10px] font-medium text-amber-700 dark:text-amber-300 sm:text-xs">Remaining</p>
                <p className="mt-1 text-xl font-bold tabular-nums text-amber-700 dark:text-amber-300 sm:text-2xl">{Math.max(0, questions.length - answeredCount)}</p>
                <p className="text-[10px] text-amber-700/80 dark:text-amber-300/80 sm:text-xs">Unanswered</p>
              </div>
            </div>

            <div className="mt-4 rounded-2xl border p-3 sm:p-4" style={{ borderColor: "var(--color-border, #e2e8f0)" }}>
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 text-base" aria-hidden="true">ℹ</span>
                <p className="text-xs leading-5 sm:text-sm" style={mutedStyle}>
                  Your latest answers will be saved before we submit your paper. The submission will proceed only after those saves are confirmed.
                </p>
              </div>
            </div>

            {submissionError && (
              <div role="alert" className="mt-4 rounded-2xl border border-rose-500/25 bg-rose-500/5 p-3 sm:p-4">
                <p className="text-sm font-semibold text-rose-700 dark:text-rose-300">Submission needs attention</p>
                <p className="mt-1 text-xs leading-5 text-rose-700 dark:text-rose-300 sm:text-sm">{submissionError}</p>
              </div>
            )}

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-3">
              <button
                type="button"
                onClick={() => setIsSubmitModalOpen(false)}
                disabled={isPreparingSubmission || submitMutation.isPending}
                className={`${secondaryButton} w-full sm:w-auto`}
              >
                Continue examination
              </button>
              <button
                type="button"
                onClick={() => void submit(false)}
                disabled={isPreparingSubmission || submitMutation.isPending || questions.length === 0}
                className={`${primaryButton} w-full sm:w-auto`}
              >
                {isPreparingSubmission || submitMutation.isPending
                  ? "Saving and submitting…"
                  : submissionError
                    ? "Retry submission"
                    : "Confirm submission"}
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
