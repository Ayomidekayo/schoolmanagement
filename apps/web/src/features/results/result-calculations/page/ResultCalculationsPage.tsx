import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  ChevronRight,
  CircleAlert,
  GraduationCap,
  Info,
  Layers3,
  LoaderCircle,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

import AcademicContextSelector from "../../../academic-context/components/AcademicContextSelector";
import { useAcademicContext } from "../../../academic-context/AcademicContextProvider";
import { useClassSubjects } from "../../../academics/hooks/class-subject.hooks";
import {
  useAcademicClasses,
  useAcademicClassById,
} from "../../../academics/hooks/academic-class.hooks";
import { useAcademicSections } from "../../../academics/hooks/academic-section.hooks";
import { api } from "../../../../lib/api";
import type {
  ApiResponse,
  ClassSubjectOption,
} from "../../result-entry/types/result-entry.types";

interface IncompleteStudent {
  studentId: string;
  admissionNumber: string;
  studentName: string;
  missingComponents?: string[];
  missingSubjects?: string[];
}

interface SubjectCalculationResult {
  academicSession: { id: string; name: string };
  term: { id: string; name: string; sequence: number };
  class: { id: string; name: string };
  subject: { id: string; name: string; code: string };
  gradingConfiguration: { id: string; name: string };
  rankingScope: "CLASS_SUBJECT";
  rankingMethod: "COMPETITION";
  calculatedCount: number;
  incompleteCount: number;
  incompleteStudents: IncompleteStudent[];
  results: Array<{
    studentId: string;
    admissionNumber: string;
    studentName: string;
    subjectResultId: string;
    total: number;
    assessmentPercentage: number;
    assessmentContribution: number;
    examPercentage: number;
    examContribution: number;
    finalPercentage: number;
    grade: string;
    remark: string;
    position: number | null;
  }>;
}

interface TermCalculationResult {
  academicSession: { id: string; name: string };
  term: { id: string; name: string; sequence: number };
  class: { id: string; name: string };
  gradingConfiguration: { id: string; name: string };
  rankingScope: "CLASS_AND_PROGRAM_ACROSS_SECTIONS";
  rankingMethod: "COMPETITION";
  calculatedCount: number;
  incompleteCount: number;
  incompleteStudents: IncompleteStudent[];
  results: Array<{
    studentId: string;
    admissionNumber: string;
    studentName: string;
    termResultId: string;
    totalScore: number;
    averageScore: number;
    totalSubjects: number;
    passedSubjects: number;
    failedSubjects: number;
    grade: string;
    remark: string;
    position: number | null;
    programId: string | null;
    sectionId: string;
  }>;
}

type CalculationMode = "SUBJECT" | "TERM";
type CalculationResult = SubjectCalculationResult | TermCalculationResult;

const PAGE_SIZE = 10;

const cardStyle = {
  backgroundColor: "var(--color-surface, #ffffff)",
  borderColor: "var(--color-border, #e2e8f0)",
} as const;

const inputClass =
  "mt-1 w-full min-w-0 rounded-xl border px-3 py-2.5 text-sm outline-none transition focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[var(--color-primary-soft)] disabled:cursor-not-allowed disabled:opacity-60";

const inputStyle = {
  backgroundColor: "var(--color-surface, #fff)",
  borderColor: "var(--color-border, #cbd5e1)",
  color: "var(--color-text, #0f172a)",
} as const;

const primaryButton =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50";

const secondaryButton =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition hover:bg-slate-500/5 disabled:cursor-not-allowed disabled:opacity-50";

function formatNumber(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "—";
  }
  return value.toFixed(2);
}

function IncompleteStudents({ students }: { students: IncompleteStudent[] }) {
  if (students.length === 0) return null;

  return (
    <section className="border-b border-amber-500/20 bg-amber-500/5 p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <CircleAlert size={18} className="mt-0.5 shrink-0 text-amber-700 dark:text-amber-300" />
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-bold text-amber-800 dark:text-amber-200">
            {students.length} student(s) need attention
          </h3>
          <p className="mt-1 text-xs leading-5 text-amber-800/90 dark:text-amber-200/90">
            These students were not included in the calculation because required score components or compulsory subject results are missing. Complete the missing records in Result Entry, then calculate again.
          </p>
          <div className="mt-3 divide-y divide-amber-500/15 rounded-xl border border-amber-500/20 bg-[var(--color-surface)]">
            {students.map((student) => {
              const missing = [
                ...(student.missingComponents ?? []),
                ...(student.missingSubjects ?? []),
              ];
              return (
                <div
                  key={student.studentId}
                  className="flex flex-col gap-1 px-3 py-2.5 sm:flex-row sm:items-start sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="break-words text-xs font-semibold text-[var(--color-text)]">
                      {student.studentName}
                    </p>
                    <p className="mt-0.5 text-[10px] text-[var(--color-text-muted)]">
                      {student.admissionNumber}
                    </p>
                  </div>
                  {missing.length > 0 && (
                    <p className="text-[10px] leading-5 text-amber-800 dark:text-amber-200 sm:max-w-[55%] sm:text-right">
                      Missing: {missing.join(", ")}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
          <Link
            to="/results/entry"
            className="mt-3 inline-flex min-h-8 items-center gap-1.5 text-xs font-semibold text-[var(--color-primary)] hover:underline"
          >
            Return to score entry <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    </section>
  );
}

function CalculationResultView({ result }: { result: CalculationResult }) {
  const isSubjectResult = "subject" in result;

  return (
    <section className="overflow-hidden rounded-2xl border" style={cardStyle}>
      <div className="border-b border-[var(--color-border)] p-4 sm:p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 size={17} />
              <span className="text-xs font-bold">Calculation completed</span>
            </div>
            <h2 className="mt-2 break-words text-lg font-bold text-[var(--color-text)]">
              {isSubjectResult
                ? `${result.subject.name} results`
                : `${result.class.name} term results`}
            </h2>
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              {result.academicSession.name} · {result.term.name} · {result.gradingConfiguration.name}
            </p>
            <p className="mt-1 text-[10px] text-[var(--color-text-muted)]">
              {isSubjectResult
                ? "Subject ranking is calculated across the selected class-subject cohort."
                : "Term ranking follows each programme cohort across the class sections."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="rounded-lg bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              {result.calculatedCount} calculated
            </span>
            <span className="rounded-lg bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-700 dark:text-amber-300">
              {result.incompleteCount} incomplete
            </span>
          </div>
        </div>
      </div>

      <IncompleteStudents students={result.incompleteStudents} />

      <div className="overflow-x-auto">
        {isSubjectResult ? (
          <table className="w-full min-w-[900px] text-left text-xs">
            <thead className="bg-[var(--color-surface-muted)] text-[10px] uppercase tracking-wide text-[var(--color-text-muted)]">
              <tr>
                <th className="w-14 px-4 py-3">S/N</th>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">CA contribution</th>
                <th className="px-4 py-3">Exam contribution</th>
                <th className="px-4 py-3">Final score</th>
                <th className="px-4 py-3">Grade</th>
                <th className="px-4 py-3">Remark</th>
                <th className="px-4 py-3">Position</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {result.results.map((row, index) => (
                <tr key={row.studentId}>
                  <td className="px-4 py-3 tabular-nums text-[var(--color-text-muted)]">{index + 1}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[var(--color-text)]">{row.studentName}</p>
                    <p className="mt-0.5 text-[10px] text-[var(--color-text-muted)]">{row.admissionNumber}</p>
                  </td>
                  <td className="px-4 py-3 tabular-nums">{formatNumber(row.assessmentContribution)}</td>
                  <td className="px-4 py-3 tabular-nums">{formatNumber(row.examContribution)}</td>
                  <td className="px-4 py-3 font-semibold tabular-nums">{formatNumber(row.finalPercentage)}%</td>
                  <td className="px-4 py-3 font-bold">{row.grade}</td>
                  <td className="px-4 py-3">{row.remark}</td>
                  <td className="px-4 py-3 font-semibold tabular-nums">{row.position ?? "—"}</td>
                </tr>
              ))}
              {result.results.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-xs text-[var(--color-text-muted)]">
                    No complete subject results were available to calculate.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        ) : (
          <table className="w-full min-w-[980px] text-left text-xs">
            <thead className="bg-[var(--color-surface-muted)] text-[10px] uppercase tracking-wide text-[var(--color-text-muted)]">
              <tr>
                <th className="w-14 px-4 py-3">S/N</th>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Total score</th>
                <th className="px-4 py-3">Average</th>
                <th className="px-4 py-3">Subjects</th>
                <th className="px-4 py-3">Passed</th>
                <th className="px-4 py-3">Failed</th>
                <th className="px-4 py-3">Grade</th>
                <th className="px-4 py-3">Remark</th>
                <th className="px-4 py-3">Position</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {result.results.map((row, index) => (
                <tr key={row.studentId}>
                  <td className="px-4 py-3 tabular-nums text-[var(--color-text-muted)]">{index + 1}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[var(--color-text)]">{row.studentName}</p>
                    <p className="mt-0.5 text-[10px] text-[var(--color-text-muted)]">{row.admissionNumber}</p>
                  </td>
                  <td className="px-4 py-3 font-semibold tabular-nums">{formatNumber(row.totalScore)}</td>
                  <td className="px-4 py-3 font-semibold tabular-nums">{formatNumber(row.averageScore)}%</td>
                  <td className="px-4 py-3 tabular-nums">{row.totalSubjects}</td>
                  <td className="px-4 py-3 tabular-nums text-emerald-700 dark:text-emerald-300">{row.passedSubjects}</td>
                  <td className="px-4 py-3 tabular-nums text-rose-700 dark:text-rose-300">{row.failedSubjects}</td>
                  <td className="px-4 py-3 font-bold">{row.grade}</td>
                  <td className="px-4 py-3">{row.remark}</td>
                  <td className="px-4 py-3 font-semibold tabular-nums">{row.position ?? "—"}</td>
                </tr>
              ))}
              {result.results.length === 0 && (
                <tr>
                  <td colSpan={10} className="px-4 py-10 text-center text-xs text-[var(--color-text-muted)]">
                    No complete term results were available to calculate.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      <div className="flex flex-col gap-3 border-t border-[var(--color-border)] p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[11px] leading-5 text-[var(--color-text-muted)]">
          Calculated records are saved as drafts. Review them before submitting for approval and publication.
        </p>
        <Link to="/results/publication" className={`${primaryButton} shrink-0`}>
          Continue to review & publication <ArrowRight size={14} />
        </Link>
      </div>
    </section>
  );
}

export default function ResultCalculationsPage() {
  const { academicSessionId, selectedSession, selectedTerm } = useAcademicContext();
  const sessionId = selectedSession?.id ?? academicSessionId ?? "";
  const termId = selectedTerm?.id ?? "";

  const [classSearch, setClassSearch] = useState("");
  const [classPage, setClassPage] = useState(1);
  const [selectedClassId, setSelectedClassId] = useState("");
  const [selectedSectionId, setSelectedSectionId] = useState("");
  const [subjectSearch, setSubjectSearch] = useState("");
  const [subjectPage, setSubjectPage] = useState(1);
  const [classSubjectId, setClassSubjectId] = useState("");
  const [mode, setMode] = useState<CalculationMode>("SUBJECT");
  const [result, setResult] = useState<CalculationResult | null>(null);

  const classesQuery = useAcademicClasses({
    search: classSearch.trim() || undefined,
    isActive: true,
    page: classPage,
    limit: PAGE_SIZE,
  });
  const classOptions = classesQuery.data?.items ?? [];
  const classPagination = classesQuery.data?.pagination;
  const classPageCount = Math.max(1, classPagination?.totalPages ?? 1);
  const selectedClassQuery = useAcademicClassById(selectedClassId);
  const selectedClass =
    selectedClassQuery.data ?? classOptions.find((item) => item.id === selectedClassId);

  const sectionsQuery = useAcademicSections({
    classId: selectedClassId || undefined,
    isActive: true,
    page: 1,
    limit: 100,
  });
  const sectionOptions = sectionsQuery.data?.items ?? [];
  const selectedSection = sectionOptions.find((item) => item.id === selectedSectionId);

  const classSubjectsQuery = useClassSubjects({
    classId: selectedClassId || undefined,
    search: subjectSearch.trim() || undefined,
    isActive: true,
    page: subjectPage,
    limit: PAGE_SIZE,
  });
  const classSubjects = (classSubjectsQuery.data?.items ?? []) as ClassSubjectOption[];
  const subjectPagination = classSubjectsQuery.data?.pagination;
  const subjectPageCount = Math.max(1, subjectPagination?.totalPages ?? 1);
  const selectedClassSubject = classSubjects.find((item) => item.id === classSubjectId);

  const calculationMutation = useMutation({
    mutationFn: async () => {
      if (!sessionId || !termId) {
        throw new Error("Select an academic session and term first.");
      }
      if (!selectedClass || !selectedSection) {
        throw new Error("Select a class and section before calculating results.");
      }

      if (mode === "SUBJECT") {
        if (!selectedClassSubject) {
          throw new Error("Select a subject assigned to the selected class.");
        }
        const response = await api<ApiResponse<SubjectCalculationResult>>(
          "/results/calculations/subjects/calculate",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              classSubjectId: selectedClassSubject.id,
              academicSessionId: sessionId,
              termId,
            }),
          },
        );
        return response.data;
      }

      const response = await api<ApiResponse<TermCalculationResult>>(
        "/results/calculations/terms/calculate",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            classId: selectedClass.id,
            academicSessionId: sessionId,
            termId,
          }),
        },
      );
      return response.data;
    },
    onSuccess: (data) => {
      setResult(data);
      toast.success("Result calculations completed.");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Unable to calculate results.");
    },
  });

  useEffect(() => {
    setResult(null);
  }, [sessionId, termId]);

  const sectionContextReady = Boolean(selectedClassId && selectedSectionId && selectedSection);
  const canCalculate = Boolean(sessionId && termId && sectionContextReady) &&
    (mode === "TERM" || Boolean(selectedClassSubject)) &&
    !calculationMutation.isPending;

  function handleClassChange(classId: string) {
    setSelectedClassId(classId);
    setSelectedSectionId("");
    setClassSubjectId("");
    setSubjectSearch("");
    setSubjectPage(1);
    setResult(null);
    calculationMutation.reset();
  }

  function handleSectionChange(sectionId: string) {
    setSelectedSectionId(sectionId);
    setClassSubjectId("");
    setSubjectSearch("");
    setSubjectPage(1);
    setResult(null);
    calculationMutation.reset();
  }

  function handleModeChange(nextMode: CalculationMode) {
    setMode(nextMode);
    setResult(null);
    calculationMutation.reset();
  }

  function handleSubjectChange(subjectId: string) {
    setClassSubjectId(subjectId);
    setResult(null);
    calculationMutation.reset();
  }

  return (
    <main className="mx-auto w-full max-w-[1600px] space-y-6 px-3 pb-10 sm:px-6 lg:px-8">
      <div>
        <Link to="/results" className="inline-flex min-h-9 items-center gap-2 text-xs font-semibold text-[var(--color-text-muted)] transition hover:text-[var(--color-primary)]">
          <ArrowLeft size={15} /> Back to Results
        </Link>
        <div className="mt-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--color-primary)]">Results Management / Calculation</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">Result Calculations</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--color-text-muted)]">
              Follow the class, section and subject structure to calculate subject grades, rankings and overall term performance.
            </p>
          </div>
          <Link to="/results/entry" className={`${secondaryButton} shrink-0`}>
            <BookOpen size={15} /> Back to score entry
          </Link>
        </div>
      </div>

      <section className="rounded-2xl border p-4 sm:p-5" style={cardStyle}>
        <div className="mb-3">
          <h2 className="text-sm font-bold text-[var(--color-text)]">Academic period</h2>
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">Choose the session and term before selecting a class group.</p>
        </div>
        <AcademicContextSelector />
      </section>

      {!sessionId || !termId ? (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm text-amber-800 dark:text-amber-300">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold">Select an academic session and term</p>
            <p className="mt-1 text-xs leading-5">Result calculations require a specific academic period. Choose both above before selecting a class.</p>
          </div>
        </div>
      ) : null}

      <section className="rounded-2xl border p-4 sm:p-5" style={cardStyle}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-primary)]">Step 1 of 3</p>
            <h2 className="mt-1 text-base font-bold text-[var(--color-text)]">Select a class</h2>
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">Start with the academic class level, such as JSS 1, JSS 2 or SS 1.</p>
          </div>
          <div className="relative w-full sm:max-w-xs">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
            <input
              value={classSearch}
              onChange={(event) => { setClassSearch(event.target.value); setClassPage(1); }}
              placeholder="Find a class..."
              className={`${inputClass} pl-9`}
              style={inputStyle}
              aria-label="Search classes"
            />
          </div>
        </div>

        {classesQuery.isLoading ? (
          <div className="flex items-center justify-center gap-2 py-10 text-sm text-[var(--color-text-muted)]"><LoaderCircle size={18} className="animate-spin" /> Loading classes…</div>
        ) : classesQuery.isError ? (
          <div className="mt-4 rounded-xl border border-rose-500/20 bg-rose-500/5 p-4 text-xs text-rose-700 dark:text-rose-300">
            Unable to load academic classes. {classesQuery.error instanceof Error ? classesQuery.error.message : "Please refresh and try again."}
          </div>
        ) : classOptions.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed p-8 text-center text-xs text-[var(--color-text-muted)]">No active classes match your search.</div>
        ) : (
          <>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {classOptions.map((academicClass) => {
                const active = selectedClassId === academicClass.id;
                return (
                  <button
                    key={academicClass.id}
                    type="button"
                    disabled={calculationMutation.isPending}
                    onClick={() => handleClassChange(academicClass.id)}
                    aria-pressed={active}
                    className={`flex min-h-[104px] items-start justify-between gap-3 rounded-xl border p-4 text-left transition disabled:cursor-not-allowed disabled:opacity-60 ${active ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)] ring-2 ring-[var(--color-primary)]/10" : "border-[var(--color-border)] hover:border-[var(--color-primary)]/50 hover:bg-[var(--color-surface-muted)]"}`}
                  >
                    <span className="flex min-w-0 items-start gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-surface-muted)] text-[var(--color-primary)]"><GraduationCap size={20} /></span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-bold text-[var(--color-text)]">{academicClass.name}</span>
                        <span className="mt-1 block text-[10px] text-[var(--color-text-muted)]">{academicClass.code}</span>
                      </span>
                    </span>
                    {active ? <CheckCircle2 size={18} className="shrink-0 text-[var(--color-primary)]" /> : <ChevronRight size={18} className="shrink-0 text-[var(--color-text-muted)]" />}
                  </button>
                );
              })}
            </div>
            <div className="mt-4 flex items-center justify-between gap-3 border-t border-[var(--color-border)] pt-3">
              <p className="text-[11px] text-[var(--color-text-muted)]">{classPagination?.total ?? classOptions.length} active class(es)</p>
              <div className="flex items-center gap-2">
                <button type="button" className={`${secondaryButton} min-h-8 px-3 py-1.5 text-xs`} disabled={classPage <= 1 || classesQuery.isFetching} onClick={() => setClassPage((current) => Math.max(1, current - 1))}>Previous</button>
                <span className="text-[11px] text-[var(--color-text-muted)]">{classPage} / {classPageCount}</span>
                <button type="button" className={`${secondaryButton} min-h-8 px-3 py-1.5 text-xs`} disabled={classPage >= classPageCount || classesQuery.isFetching} onClick={() => setClassPage((current) => Math.min(classPageCount, current + 1))}>Next</button>
              </div>
            </div>
          </>
        )}
      </section>

      {selectedClass && (
        <section className="rounded-2xl border p-4 sm:p-5" style={cardStyle}>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-primary)]">Step 2 of 3</p>
              <h2 className="mt-1 text-base font-bold text-[var(--color-text)]">Choose a section / arm</h2>
              <p className="mt-1 text-xs text-[var(--color-text-muted)]">{selectedClass.name} · Choose the arm you are working with.</p>
            </div>
            <button type="button" disabled={calculationMutation.isPending} onClick={() => handleClassChange("")} className={`${secondaryButton} shrink-0`}>
              Change class
            </button>
          </div>

          {sectionsQuery.isLoading ? (
            <div className="flex items-center justify-center gap-2 py-8 text-sm text-[var(--color-text-muted)]"><LoaderCircle size={18} className="animate-spin" /> Loading sections…</div>
          ) : sectionsQuery.isError ? (
            <div className="mt-4 rounded-xl border border-rose-500/20 bg-rose-500/5 p-4 text-xs text-rose-700 dark:text-rose-300">
              Unable to load sections for this class. {sectionsQuery.error instanceof Error ? sectionsQuery.error.message : "Please retry."}
            </div>
          ) : sectionOptions.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed p-6 text-center">
              <Layers3 size={24} className="mx-auto text-[var(--color-text-muted)]" />
              <p className="mt-2 text-sm font-semibold text-[var(--color-text)]">No active sections found</p>
              <p className="mt-1 text-xs text-[var(--color-text-muted)]">Create or activate the class arms before calculating results for this class.</p>
              <Link to={`/classes/sections?classId=${encodeURIComponent(selectedClass.id)}`} className="mt-3 inline-flex text-xs font-semibold text-[var(--color-primary)]">Manage class sections <ArrowRight size={13} className="ml-1" /></Link>
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {sectionOptions.map((section) => {
                const active = selectedSectionId === section.id;
                return (
                  <button
                    key={section.id}
                    type="button"
                    disabled={calculationMutation.isPending}
                    onClick={() => handleSectionChange(section.id)}
                    aria-pressed={active}
                    className={`flex min-h-[96px] items-start justify-between gap-3 rounded-xl border p-4 text-left transition disabled:cursor-not-allowed disabled:opacity-60 ${active ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)] ring-2 ring-[var(--color-primary)]/10" : "border-[var(--color-border)] hover:border-[var(--color-primary)]/50 hover:bg-[var(--color-surface-muted)]"}`}
                  >
                    <span className="flex min-w-0 items-start gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-surface-muted)] text-[var(--color-primary)]"><Users size={19} /></span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-bold text-[var(--color-text)]">{selectedClass.name} {section.name}</span>
                        <span className="mt-1 block text-[10px] text-[var(--color-text-muted)]">Arm {section.code || section.name}</span>
                      </span>
                    </span>
                    {active ? <CheckCircle2 size={18} className="shrink-0 text-[var(--color-primary)]" /> : <ChevronRight size={18} className="shrink-0 text-[var(--color-text-muted)]" />}
                  </button>
                );
              })}
            </div>
          )}
        </section>
      )}

      {sectionContextReady && selectedClass && selectedSection && (
        <section className="rounded-2xl border p-4 sm:p-5" style={cardStyle}>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-primary)]">Step 3 of 3</p>
              <h2 className="mt-1 text-base font-bold text-[var(--color-text)]">Choose what to calculate</h2>
              <p className="mt-1 text-xs text-[var(--color-text-muted)]">{selectedClass.name} · {selectedSection.name} · Select a calculation type below.</p>
            </div>
            <button type="button" disabled={calculationMutation.isPending} onClick={() => handleSectionChange("")} className={`${secondaryButton} shrink-0`}>
              Change arm
            </button>
          </div>

          <div className="mt-4 flex items-start gap-3 rounded-xl border border-sky-500/20 bg-sky-500/5 p-3">
            <Info size={16} className="mt-0.5 shrink-0 text-sky-700 dark:text-sky-300" />
            <p className="text-xs leading-5 text-[var(--color-text-muted)]">
              <strong className="text-[var(--color-text)]">Calculation scope:</strong> The class and arm selection follows the Result Entry workflow. The current calculation API still processes the selected class-subject cohort across its applicable sections, and overall term results across the class. The selected arm does not narrow the records calculated.
            </p>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            <button
              type="button"
              disabled={calculationMutation.isPending}
              onClick={() => handleModeChange("SUBJECT")}
              aria-pressed={mode === "SUBJECT"}
              className={`rounded-xl border p-4 text-left transition disabled:cursor-not-allowed disabled:opacity-60 ${mode === "SUBJECT" ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)] ring-2 ring-[var(--color-primary)]/10" : "border-[var(--color-border)] hover:border-[var(--color-primary)]/50 hover:bg-[var(--color-surface-muted)]"}`}
            >
              <span className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-sm font-semibold text-[var(--color-text)]"><BookOpen size={17} /> Subject calculation</span>
                {mode === "SUBJECT" ? <CheckCircle2 size={18} className="text-[var(--color-primary)]" /> : <ChevronRight size={17} className="text-[var(--color-text-muted)]" />}
              </span>
              <span className="mt-2 block text-xs leading-5 text-[var(--color-text-muted)]">Calculate component contributions, final subject scores, grades, remarks and positions for one subject.</span>
            </button>
            <button
              type="button"
              disabled={calculationMutation.isPending}
              onClick={() => handleModeChange("TERM")}
              aria-pressed={mode === "TERM"}
              className={`rounded-xl border p-4 text-left transition disabled:cursor-not-allowed disabled:opacity-60 ${mode === "TERM" ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)] ring-2 ring-[var(--color-primary)]/10" : "border-[var(--color-border)] hover:border-[var(--color-primary)]/50 hover:bg-[var(--color-surface-muted)]"}`}
            >
              <span className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-sm font-semibold text-[var(--color-text)]"><Layers3 size={17} /> Overall term calculation</span>
                {mode === "TERM" ? <CheckCircle2 size={18} className="text-[var(--color-primary)]" /> : <ChevronRight size={17} className="text-[var(--color-text-muted)]" />}
              </span>
              <span className="mt-2 block text-xs leading-5 text-[var(--color-text-muted)]">Combine completed subject results to calculate each student's total, average, overall grade and term position.</span>
            </button>
          </div>

          {mode === "SUBJECT" ? (
            <>
              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h3 className="text-sm font-bold text-[var(--color-text)]">Select a subject</h3>
                  <p className="mt-1 text-xs text-[var(--color-text-muted)]">Choose an active subject assigned to {selectedClass.name}.</p>
                </div>
                <div className="relative w-full sm:max-w-xs">
                  <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
                  <input
                    value={subjectSearch}
                    onChange={(event) => { setSubjectSearch(event.target.value); setSubjectPage(1); setClassSubjectId(""); setResult(null); calculationMutation.reset(); }}
                    placeholder="Search subjects in this class..."
                    className={`${inputClass} pl-9`}
                    style={inputStyle}
                    aria-label="Search class subjects"
                  />
                </div>
              </div>

              {classSubjectsQuery.isLoading ? (
                <div className="flex items-center justify-center gap-2 py-8 text-sm text-[var(--color-text-muted)]"><LoaderCircle size={18} className="animate-spin" /> Loading class subjects…</div>
              ) : classSubjectsQuery.isError ? (
                <div className="mt-4 rounded-xl border border-rose-500/20 bg-rose-500/5 p-4 text-xs text-rose-700 dark:text-rose-300">
                  Unable to load subjects. {classSubjectsQuery.error instanceof Error ? classSubjectsQuery.error.message : "Please retry."}
                </div>
              ) : classSubjects.length === 0 ? (
                <div className="mt-4 rounded-xl border border-dashed p-8 text-center text-xs text-[var(--color-text-muted)]">No active subjects are assigned to {selectedClass.name}.</div>
              ) : (
                <>
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {classSubjects.map((item) => {
                      const active = classSubjectId === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          disabled={calculationMutation.isPending}
                          onClick={() => handleSubjectChange(item.id)}
                          aria-pressed={active}
                          className={`flex min-h-[100px] items-start justify-between gap-3 rounded-xl border p-4 text-left transition disabled:cursor-not-allowed disabled:opacity-60 ${active ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)] ring-2 ring-[var(--color-primary)]/10" : "border-[var(--color-border)] hover:border-[var(--color-primary)]/50 hover:bg-[var(--color-surface-muted)]"}`}
                        >
                          <span className="flex min-w-0 items-start gap-3">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-surface-muted)] text-[var(--color-primary)]"><BookOpen size={19} /></span>
                            <span className="min-w-0">
                              <span className="block truncate text-sm font-bold text-[var(--color-text)]">{item.subject?.name ?? "Subject"}</span>
                              <span className="mt-1 block text-[10px] text-[var(--color-text-muted)]">{item.subject?.code ?? "No subject code"}</span>
                              {item.isCompulsory !== undefined && <span className="mt-1 block text-[10px] text-[var(--color-text-muted)]">{item.isCompulsory ? "Compulsory subject" : "Elective subject"}</span>}
                            </span>
                          </span>
                          {active ? <CheckCircle2 size={18} className="shrink-0 text-[var(--color-primary)]" /> : <ChevronRight size={18} className="shrink-0 text-[var(--color-text-muted)]" />}
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-[var(--color-border)] pt-3">
                    <p className="text-[11px] text-[var(--color-text-muted)]">{subjectPagination?.total ?? classSubjects.length} subject assignment(s)</p>
                    <div className="flex items-center gap-2">
                      <button type="button" className={`${secondaryButton} min-h-8 px-3 py-1.5 text-xs`} disabled={subjectPage <= 1 || classSubjectsQuery.isFetching} onClick={() => setSubjectPage((current) => Math.max(1, current - 1))}>Previous</button>
                      <span className="text-[11px] text-[var(--color-text-muted)]">{subjectPage} / {subjectPageCount}</span>
                      <button type="button" className={`${secondaryButton} min-h-8 px-3 py-1.5 text-xs`} disabled={subjectPage >= subjectPageCount || classSubjectsQuery.isFetching} onClick={() => setSubjectPage((current) => Math.min(subjectPageCount, current + 1))}>Next</button>
                    </div>
                  </div>
                </>
              )}
            </>
          ) : (
            <div className="mt-5 rounded-xl border border-[var(--color-primary)]/20 bg-[var(--color-primary-soft)] p-4">
              <div className="flex items-start gap-3">
                <Layers3 size={18} className="mt-0.5 shrink-0 text-[var(--color-primary)]" />
                <div>
                  <p className="text-sm font-semibold text-[var(--color-text)]">Overall term results for {selectedClass.name}</p>
                  <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">This calculation uses the class's subject records and includes all applicable sections. Students with missing compulsory subject results are listed as incomplete and are not ranked.</p>
                </div>
              </div>
            </div>
          )}

          <div className="mt-5 flex flex-col-reverse gap-3 border-t border-[var(--color-border)] pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-5 text-[var(--color-text-muted)]">
              {mode === "SUBJECT"
                ? "Calculate only after the applicable students' component scores have been saved or synchronized."
                : "Calculate after all compulsory subject results for the class have been generated."}
            </p>
            <button
              type="button"
              onClick={() => calculationMutation.mutate()}
              disabled={!canCalculate}
              className={`${primaryButton} shrink-0`}
            >
              {calculationMutation.isPending ? <LoaderCircle size={16} className="animate-spin" /> : <Calculator size={16} />}
              {calculationMutation.isPending ? "Calculating…" : mode === "SUBJECT" ? "Calculate subject results" : "Calculate term results"}
            </button>
          </div>
          {calculationMutation.isError && (
            <div role="alert" className="mt-3 rounded-xl border border-rose-500/20 bg-rose-500/5 p-3 text-xs text-rose-700 dark:text-rose-300">
              {calculationMutation.error instanceof Error ? calculationMutation.error.message : "Unable to calculate results."}
            </div>
          )}
        </section>
      )}

      {result && <CalculationResultView result={result} />}

      <section className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <Link to="/results/entry" className="group flex items-start gap-3 rounded-2xl border p-4 transition hover:border-[var(--color-primary)]" style={cardStyle}>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]"><BookOpen size={17} /></span>
          <span className="min-w-0"><span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--color-text-muted)]">Previous stage</span><span className="mt-1 block text-sm font-semibold text-[var(--color-text)]">Score capture</span><span className="mt-1 block text-xs leading-5 text-[var(--color-text-muted)]">Enter or synchronize component scores by class, section and subject.</span></span>
          <ArrowRight size={15} className="ml-auto mt-1 shrink-0 text-[var(--color-text-muted)] transition group-hover:translate-x-0.5" />
        </Link>
        <div className="flex items-start gap-3 rounded-2xl border p-4 ring-1 ring-[var(--color-primary)]/20" style={cardStyle} aria-current="step">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]"><Calculator size={17} /></span>
          <span className="min-w-0"><span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--color-primary)]">Current stage</span><span className="mt-1 block text-sm font-semibold text-[var(--color-text)]">Result calculations</span><span className="mt-1 block text-xs leading-5 text-[var(--color-text-muted)]">Generate subject results, grades and term rankings.</span></span>
        </div>
        <Link to="/results/publication" className="group flex items-start gap-3 rounded-2xl border p-4 transition hover:border-[var(--color-primary)]" style={cardStyle}>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]"><ShieldCheck size={17} /></span>
          <span className="min-w-0"><span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--color-text-muted)]">Next stage</span><span className="mt-1 block text-sm font-semibold text-[var(--color-text)]">Review & publication</span><span className="mt-1 block text-xs leading-5 text-[var(--color-text-muted)]">Submit draft results for independent review, approval and publication.</span></span>
          <ArrowRight size={15} className="ml-auto mt-1 shrink-0 text-[var(--color-text-muted)] transition group-hover:translate-x-0.5" />
        </Link>
      </section>
    </main>
  );
}
