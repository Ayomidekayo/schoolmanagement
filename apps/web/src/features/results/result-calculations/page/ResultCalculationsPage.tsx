// import { useEffect, useState } from "react";
// import { useMutation, useQueryClient } from "@tanstack/react-query";
// import {
//   ArrowLeft,
//   ArrowRight,
//   BookOpen,
//   Calculator,
//   CheckCircle2,
//   CircleAlert,
//   GraduationCap,
//   Layers3,
//   LoaderCircle,
//   Search,
//   ShieldCheck,
//   Users,
// } from "lucide-react";
// import { Link } from "react-router-dom";
// import { toast } from "sonner";

// import AcademicContextSelector from "../../../academic-context/components/AcademicContextSelector";
// import { useAcademicContext } from "../../../academic-context/AcademicContextProvider";
// import { useClassSubjects } from "../../../academics/hooks/class-subject.hooks";
// import {
//   useAcademicClasses,
//   useAcademicClassById,
// } from "../../../academics/hooks/academic-class.hooks";
// import { useAcademicSections } from "../../../academics/hooks/academic-section.hooks";
// import { api } from "../../../../lib/api";
// import type {
//   ApiResponse,
//   ClassSubjectOption,
// } from "../../result-entry/types/result-entry.types";

// interface IncompleteStudent {
//   studentId: string;
//   admissionNumber: string;
//   studentName: string;
//   missingComponents?: string[];
//   missingSubjects?: string[];
// }

// interface SubjectCalculationResult {
//   academicSession: { id: string; name: string };
//   term: { id: string; name: string };
//   class: { id: string; name: string };
//   subject: { id: string; name: string; code: string };
//   gradingConfiguration: { id: string; name: string };
//   calculatedCount: number;
//   incompleteCount: number;
//   incompleteStudents: IncompleteStudent[];
//   results: Array<{
//     studentId: string;
//     admissionNumber: string;
//     studentName: string;
//     subjectResultId: string;
//     total: number;
//     assessmentPercentage: number;
//     assessmentContribution: number;
//     examPercentage: number;
//     examContribution: number;
//     finalPercentage: number;
//     grade: string;
//     remark: string;
//     position: number | null;
//   }>;
// }

// interface TermCalculationResult {
//   academicSession: { id: string; name: string };
//   term: { id: string; name: string };
//   class: { id: string; name: string };
//   gradingConfiguration: { id: string; name: string };
//   rankingScope: "CLASS" | "SECTION";
//   calculatedCount: number;
//   incompleteCount: number;
//   incompleteStudents: IncompleteStudent[];
//   results: Array<{
//     studentId: string;
//     admissionNumber: string;
//     studentName: string;
//     termResultId: string;
//     totalScore: number;
//     averageScore: number;
//     totalSubjects: number;
//     passedSubjects: number;
//     failedSubjects: number;
//     grade: string;
//     remark: string;
//     position: number | null;
//     programId: string | null;
//     sectionId: string;
//   }>;
// }

// type CalculationMode = "SUBJECT" | "TERM";

// interface GradingConfigurationMigrationPreview {
//   academicSession: { id: string; name: string };
//   term: { id: string; name: string; sequence: number };
//   class: { id: string; name: string };
//   activeGradingConfiguration: {
//     id: string;
//     name: string;
//     entryMode: "MANUAL" | "AUTOMATIC" | "HYBRID";
//     termId: string | null;
//   };
//   needsMigration: boolean;
//   canMigrate: boolean;
//   summary: {
//     classSubjects: number;
//     affectedSubjects: number;
//     subjectResultsToRecalculate: number;
//     componentScoresToMigrate: number;
//     assessmentSourcesToRemap: number;
//     examSourcesToRemap: number;
//     draftTermResultsToRefresh: number;
//     previousConfigurations: number;
//   };
//   subjects: Array<{
//     classSubjectId: string;
//     subjectName: string;
//     needsMigration: boolean;
//     previousConfigurations: Array<{ id: string; name: string }>;
//     affectedResultCount: number;
//     componentScoresToMigrate: number;
//     assessmentSourcesToRemap: number;
//     examSourcesToRemap: number;
//     componentMappings: Array<{
//       fromComponentId: string;
//       fromName: string;
//       toComponentId: string;
//       toName: string;
//       type: "ASSESSMENT" | "EXAM";
//       sequence: number;
//       maximumMarks: number;
//       previousWeight: number;
//       activeWeight: number;
//     }>;
//     blockers: string[];
//     warnings: string[];
//   }>;
//   blockers: string[];
//   warnings: string[];
// }

// interface GradingConfigurationMigrationResult {
//   academicSession: { id: string; name: string };
//   term: { id: string; name: string; sequence: number };
//   class: { id: string; name: string };
//   activeGradingConfiguration: { id: string; name: string };
//   migratedComponentScores: number;
//   remappedAssessmentSources: number;
//   remappedExamSources: number;
//   recalculatedSubjects: Array<{
//     classSubjectId: string;
//     subjectName: string;
//     calculatedCount: number;
//     incompleteCount: number;
//   }>;
//   refreshedDraftTermResults: number;
//   incompleteStudents: Array<{
//     classSubjectId: string;
//     subjectName: string;
//     studentId: string;
//     admissionNumber: string;
//     studentName: string;
//     missingComponents: string[];
//   }>;
// }

// const PAGE_SIZE = 10;

// const cardStyle = {
//   backgroundColor: "var(--color-surface, #ffffff)",
//   borderColor: "var(--color-border, #e2e8f0)",
// } as const;

// const inputClass =
//   "mt-1 w-full min-w-0 rounded-xl border px-3 py-2.5 text-sm outline-none transition focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[var(--color-primary-soft)] disabled:cursor-not-allowed disabled:opacity-60";

// const inputStyle = {
//   backgroundColor: "var(--color-surface, #fff)",
//   borderColor: "var(--color-border, #cbd5e1)",
//   color: "var(--color-text, #0f172a)",
// } as const;

// const primaryButton =
//   "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50";

// const secondaryButton =
//   "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition hover:bg-slate-500/5 disabled:cursor-not-allowed disabled:opacity-50";

// function formatNumber(value: number | null | undefined): string {
//   if (value === null || value === undefined || !Number.isFinite(value)) {
//     return "—";
//   }

//   return value.toFixed(2);
// }

// function ResultWorkflow() {
//   return (
//     <section className="grid grid-cols-1 gap-3 md:grid-cols-3">
//       <Link
//         to="/results/entry"
//         className="group flex items-start gap-3 rounded-2xl border p-4 transition hover:border-[var(--color-primary)]"
//         style={cardStyle}
//       >
//         <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]">
//           <BookOpen size={17} />
//         </span>
//         <span className="min-w-0">
//           <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
//             Step 1
//           </span>
//           <span className="mt-1 block text-sm font-semibold text-[var(--color-text)]">
//             Score capture
//           </span>
//           <span className="mt-1 block text-xs leading-5 text-[var(--color-text-muted)]">
//             Enter or synchronize component scores by class, section and subject.
//           </span>
//         </span>
//         <ArrowRight size={15} className="ml-auto mt-1 shrink-0 text-[var(--color-text-muted)] transition group-hover:translate-x-0.5" />
//       </Link>

//       <div
//         className="flex items-start gap-3 rounded-2xl border p-4 ring-1 ring-[var(--color-primary)]/20"
//         style={cardStyle}
//         aria-current="step"
//       >
//         <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
//           <Calculator size={17} />
//         </span>
//         <span className="min-w-0">
//           <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--color-primary)]">
//             Step 2 · Current
//           </span>
//           <span className="mt-1 block text-sm font-semibold text-[var(--color-text)]">
//             Calculate results
//           </span>
//           <span className="mt-1 block text-xs leading-5 text-[var(--color-text-muted)]">
//             Generate subject results, grades and class rankings, then calculate term summaries.
//           </span>
//         </span>
//       </div>

//       <Link
//         to="/results/publication"
//         className="group flex items-start gap-3 rounded-2xl border p-4 transition hover:border-[var(--color-primary)]"
//         style={cardStyle}
//       >
//         <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]">
//           <ShieldCheck size={17} />
//         </span>
//         <span className="min-w-0">
//           <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
//             Step 3
//           </span>
//           <span className="mt-1 block text-sm font-semibold text-[var(--color-text)]">
//             Review & publication
//           </span>
//           <span className="mt-1 block text-xs leading-5 text-[var(--color-text-muted)]">
//             Submit draft results for independent review, approval and publication.
//           </span>
//         </span>
//         <ArrowRight size={15} className="ml-auto mt-1 shrink-0 text-[var(--color-text-muted)] transition group-hover:translate-x-0.5" />
//       </Link>
//     </section>
//   );
// }

// export default function ResultCalculationsPage() {
//   const queryClient = useQueryClient();
//   const { academicSessionId, selectedSession, selectedTerm } = useAcademicContext();
//   const sessionId = selectedSession?.id ?? academicSessionId ?? "";
//   const termId = selectedTerm?.id ?? "";

//   const [mode, setMode] = useState<CalculationMode>("SUBJECT");
//   const [classSearch, setClassSearch] = useState("");
//   const [classPage, setClassPage] = useState(1);
//   const [selectedClassId, setSelectedClassId] = useState("");
//   const [subjectSearch, setSubjectSearch] = useState("");
//   const [subjectPage, setSubjectPage] = useState(1);
//   const [selectedClassSubject, setSelectedClassSubject] =
//     useState<ClassSubjectOption | null>(null);
//   const [result, setResult] = useState<
//     SubjectCalculationResult | TermCalculationResult | null
//   >(null);
//   const [migrationPreview, setMigrationPreview] =
//     useState<GradingConfigurationMigrationPreview | null>(null);
//   const [migrationResult, setMigrationResult] =
//     useState<GradingConfigurationMigrationResult | null>(null);
//   const [migrationAcknowledged, setMigrationAcknowledged] = useState(false);

//   const classesQuery = useAcademicClasses({
//     search: classSearch.trim() || undefined,
//     isActive: true,
//     page: classPage,
//     limit: PAGE_SIZE,
//   });

//   const classOptions = classesQuery.data?.items ?? [];
//   const classPagination = classesQuery.data?.pagination;
//   const classPageCount = Math.max(1, classPagination?.totalPages ?? 1);

//   // Keep the selected class available even when it is not on the current page.
//   const selectedClassQuery = useAcademicClassById(selectedClassId);
//   const selectedClass =
//     selectedClassQuery.data ??
//     classOptions.find((item) => item.id === selectedClassId);

//   const sectionsQuery = useAcademicSections({
//     classId: selectedClassId || undefined,
//     isActive: true,
//     page: 1,
//     limit: 100,
//   });
//   const sectionOptions = sectionsQuery.data?.items ?? [];

//   const classSubjectsQuery = useClassSubjects({
//     classId: selectedClassId || undefined,
//     search: subjectSearch.trim() || undefined,
//     isActive: true,
//     page: subjectPage,
//     limit: PAGE_SIZE,
//   });

//   const classSubjects = (classSubjectsQuery.data?.items ?? []) as ClassSubjectOption[];
//   const subjectPagination = classSubjectsQuery.data?.pagination;
//   const subjectPageCount = Math.max(1, subjectPagination?.totalPages ?? 1);

//   const calculateMutation = useMutation({
//     mutationFn: async () => {
//       if (!sessionId || !termId) {
//         throw new Error("Select an academic session and term first.");
//       }

//       if (!selectedClassId) {
//         throw new Error("Select a class before calculating results.");
//       }

//       if (mode === "SUBJECT") {
//         if (!selectedClassSubject) {
//           throw new Error("Select a subject assigned to the selected class.");
//         }

//         const response = await api<ApiResponse<SubjectCalculationResult>>(
//           "/results/calculations/subjects/calculate",
//           {
//             method: "POST",
//             headers: { "Content-Type": "application/json" },
//             body: JSON.stringify({
//               classSubjectId: selectedClassSubject.id,
//               academicSessionId: sessionId,
//               termId,
//             }),
//           },
//         );

//         return response.data;
//       }

//       const response = await api<ApiResponse<TermCalculationResult>>(
//         "/results/calculations/terms/calculate",
//         {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify({
//             classId: selectedClassId,
//             academicSessionId: sessionId,
//             termId,
//           }),
//         },
//       );

//       return response.data;
//     },
//     onSuccess: (data) => {
//       setResult(data);
//       toast.success("Result calculations completed.");
//     },
//     onError: (error) => {
//       toast.error(
//         error instanceof Error ? error.message : "Unable to calculate results.",
//       );
//     },
//   });

//   const migrationPreviewMutation = useMutation({
//     mutationFn: async () => {
//       if (!sessionId || !termId || !selectedClassId) {
//         throw new Error("Select an active academic session, term and class first.");
//       }
//       const response = await api<ApiResponse<GradingConfigurationMigrationPreview>>(
//         "/results/calculations/configuration-migration/preview",
//         {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify({
//             classId: selectedClassId,
//             academicSessionId: sessionId,
//             termId,
//           }),
//         },
//       );
//       return response.data;
//     },
//     onSuccess: (data) => {
//       setMigrationPreview(data);
//       setMigrationResult(null);
//       setMigrationAcknowledged(false);
//       toast.success(data.needsMigration
//         ? "Migration preview is ready. Review the mappings and safety checks."
//         : "No grading-configuration migration is required for this class and term.");
//     },
//     onError: (error) => {
//       toast.error(error instanceof Error ? error.message : "Unable to preview the grading migration.");
//     },
//   });

//   const migrationExecuteMutation = useMutation({
//     mutationFn: async () => {
//       if (!sessionId || !termId || !selectedClassId) {
//         throw new Error("Select an active academic session, term and class first.");
//       }
//       if (!migrationPreview?.canMigrate) {
//         throw new Error("Run a migration preview and resolve all blockers before continuing.");
//       }
//       if (!migrationAcknowledged) {
//         throw new Error("Confirm that you understand the draft-result migration before continuing.");
//       }
//       const response = await api<ApiResponse<GradingConfigurationMigrationResult>>(
//         "/results/calculations/configuration-migration/execute",
//         {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify({
//             classId: selectedClassId,
//             academicSessionId: sessionId,
//             termId,
//           }),
//         },
//       );
//       return response.data;
//     },
//     onSuccess: (data) => {
//       setMigrationResult(data);
//       setMigrationPreview(null);
//       setMigrationAcknowledged(false);
//       setResult(null);
//       calculateMutation.reset();
//       void queryClient.invalidateQueries();
//       toast.success("Existing scores were migrated and eligible subject results were recalculated.");
//     },
//     onError: (error) => {
//       toast.error(error instanceof Error ? error.message : "Unable to migrate the grading configuration.");
//     },
//   });

//   useEffect(() => {
//     setResult(null);
//     setMigrationPreview(null);
//     setMigrationResult(null);
//     setMigrationAcknowledged(false);
//     calculateMutation.reset();
//     migrationPreviewMutation.reset();
//     migrationExecuteMutation.reset();
//   }, [sessionId, termId]);

//   const isSubjectResult = result !== null && "subject" in result;
//   const canCalculate =
//     Boolean(sessionId && termId && selectedClassId) &&
//     (mode === "TERM" || Boolean(selectedClassSubject)) &&
//     !calculateMutation.isPending;

//   const handleClassChange = (classId: string) => {
//     setSelectedClassId(classId);
//     setSelectedClassSubject(null);
//     setSubjectSearch("");
//     setSubjectPage(1);
//     setResult(null);
//     setMigrationPreview(null);
//     setMigrationResult(null);
//     setMigrationAcknowledged(false);
//     calculateMutation.reset();
//     migrationPreviewMutation.reset();
//     migrationExecuteMutation.reset();
//   };

//   const handleModeChange = (nextMode: CalculationMode) => {
//     setMode(nextMode);
//     setResult(null);
//     calculateMutation.reset();
//   };

//   const handleSubjectChange = (subjectId: string) => {
//     const nextSubject =
//       classSubjects.find((item) => item.id === subjectId) ?? null;

//     setSelectedClassSubject(nextSubject);
//     setResult(null);
//     calculateMutation.reset();
//   };

//   const visibleClassOptions =
//     selectedClass && !classOptions.some((item) => item.id === selectedClass.id)
//       ? [selectedClass, ...classOptions]
//       : classOptions;

//   const visibleSubjectOptions =
//     selectedClassSubject &&
//     !classSubjects.some((item) => item.id === selectedClassSubject.id)
//       ? [selectedClassSubject, ...classSubjects]
//       : classSubjects;

//   return (
//     <main className="mx-auto w-full max-w-[1600px] space-y-6 px-3 pb-10 sm:px-6 lg:px-8">
//       <header>
//         <Link
//           to="/results"
//           className="inline-flex min-h-9 items-center gap-2 text-xs font-semibold text-[var(--color-text-muted)] transition hover:text-[var(--color-primary)]"
//         >
//           <ArrowLeft size={15} />
//           Back to Results
//         </Link>

//         <div className="mt-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
//           <div>
//             <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--color-primary)]">
//               Results Management / Processing
//             </p>
//             <h1 className="mt-1 text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
//               Result Calculations
//             </h1>
//             <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--color-text-muted)]">
//               Generate subject results, grades and rankings, then calculate each
//               student&apos;s overall term performance.
//             </p>
//           </div>

//           <Link to="/results/entry" className={`${secondaryButton} shrink-0`}>
//             <BookOpen size={15} />
//             Return to score entry
//           </Link>
//         </div>
//       </header>

//       <ResultWorkflow />

//       <section className="rounded-2xl border p-4 sm:p-5" style={cardStyle}>
//         <div className="mb-3 flex items-center gap-2">
//           <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
//             <GraduationCap size={16} />
//           </span>
//           <div>
//             <h2 className="text-sm font-bold text-[var(--color-text)]">
//               Academic context
//             </h2>
//             <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
//               Calculations are restricted to the selected academic session and term.
//             </p>
//           </div>
//         </div>
//         <AcademicContextSelector />
//       </section>

//       <section className="overflow-hidden rounded-2xl border" style={cardStyle}>
//         <div className="border-b border-[var(--color-border)] p-4 sm:p-5">
//           <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
//             <div>
//               <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-primary)]">
//                 Calculation setup
//               </p>
//               <h2 className="mt-1 text-base font-bold text-[var(--color-text)]">
//                 Choose the calculation scope
//               </h2>
//               <p className="mt-1 max-w-2xl text-xs leading-5 text-[var(--color-text-muted)]">
//                 Select a class first. Choose a subject for subject-level results,
//                 or calculate the overall term results for the entire class.
//               </p>
//             </div>
//             <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[var(--color-surface-muted)] px-3 py-1.5 text-[10px] font-semibold text-[var(--color-text-muted)]">
//               <Users size={13} />
//               Class-based processing
//             </span>
//           </div>
//         </div>

//         <div className="space-y-5 p-4 sm:p-5">
//           <div>
//             <p className="mb-2 text-xs font-bold text-[var(--color-text)]">
//               1. Calculation type
//             </p>
//             <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
//               <button
//                 type="button"
//                 onClick={() => handleModeChange("SUBJECT")}
//                 aria-pressed={mode === "SUBJECT"}
//                 className={`rounded-xl border p-4 text-left transition ${
//                   mode === "SUBJECT"
//                     ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)] ring-1 ring-[var(--color-primary)]/20"
//                     : "border-[var(--color-border)] hover:border-[var(--color-primary)]/50"
//                 }`}
//               >
//                 <span className="flex items-center justify-between gap-3">
//                   <span className="flex items-center gap-2 text-sm font-semibold text-[var(--color-text)]">
//                     <BookOpen size={16} />
//                     Subject calculation
//                   </span>
//                   {mode === "SUBJECT" && (
//                     <CheckCircle2 size={17} className="text-[var(--color-primary)]" />
//                   )}
//                 </span>
//                 <span className="mt-2 block text-xs leading-5 text-[var(--color-text-muted)]">
//                   Calculate component contributions, final subject percentages,
//                   grades and subject positions for one class subject.
//                 </span>
//               </button>

//               <button
//                 type="button"
//                 onClick={() => handleModeChange("TERM")}
//                 aria-pressed={mode === "TERM"}
//                 className={`rounded-xl border p-4 text-left transition ${
//                   mode === "TERM"
//                     ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)] ring-1 ring-[var(--color-primary)]/20"
//                     : "border-[var(--color-border)] hover:border-[var(--color-primary)]/50"
//                 }`}
//               >
//                 <span className="flex items-center justify-between gap-3">
//                   <span className="flex items-center gap-2 text-sm font-semibold text-[var(--color-text)]">
//                     <Layers3 size={16} />
//                     Overall term calculation
//                   </span>
//                   {mode === "TERM" && (
//                     <CheckCircle2 size={17} className="text-[var(--color-primary)]" />
//                   )}
//                 </span>
//                 <span className="mt-2 block text-xs leading-5 text-[var(--color-text-muted)]">
//                   Aggregate eligible subject results, calculate averages,
//                   pass/fail totals, overall grades and term positions.
//                 </span>
//               </button>
//             </div>
//           </div>

//           <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
//             <div className="min-w-0">
//               <div className="flex items-center justify-between gap-2">
//                 <label
//                   htmlFor="calculation-class-search"
//                   className="text-xs font-bold text-[var(--color-text)]"
//                 >
//                   2. Find class
//                 </label>
//                 {classesQuery.isFetching && (
//                   <span className="inline-flex items-center gap-1 text-[10px] text-[var(--color-text-muted)]">
//                     <LoaderCircle size={12} className="animate-spin" />
//                     Updating
//                   </span>
//                 )}
//               </div>

//               <div className="relative mt-1">
//                 <Search
//                   size={15}
//                   className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
//                 />
//                 <input
//                   id="calculation-class-search"
//                   value={classSearch}
//                   onChange={(event) => {
//                     setClassSearch(event.target.value);
//                     setClassPage(1);
//                   }}
//                   placeholder="Search by class name"
//                   className={`${inputClass} pl-9`}
//                   style={inputStyle}
//                 />
//               </div>

//               <select
//                 value={selectedClassId}
//                 onChange={(event) => handleClassChange(event.target.value)}
//                 className={inputClass}
//                 style={inputStyle}
//                 disabled={classesQuery.isFetching || classesQuery.isError}
//                 aria-label="Select class"
//               >
//                 <option value="">Select a class</option>
//                 {visibleClassOptions.map((item) => (
//                   <option key={item.id} value={item.id}>
//                     {item.name}
//                   </option>
//                 ))}
//               </select>

//               {classesQuery.isError && (
//                 <p className="mt-2 text-xs text-rose-600">
//                   {classesQuery.error instanceof Error
//                     ? classesQuery.error.message
//                     : "Unable to load classes."}
//                 </p>
//               )}

//               {!classesQuery.isLoading &&
//                 !classesQuery.isError &&
//                 classOptions.length === 0 && (
//                   <p className="mt-2 text-xs text-[var(--color-text-muted)]">
//                     No active classes match this search.
//                   </p>
//                 )}

//               <div className="mt-2 flex items-center justify-between gap-2">
//                 <span className="text-[10px] text-[var(--color-text-muted)]">
//                   Page {classPage} of {classPageCount}
//                 </span>
//                 <div className="flex gap-2">
//                   <button
//                     type="button"
//                     onClick={() => setClassPage((current) => Math.max(1, current - 1))}
//                     disabled={classPage <= 1 || classesQuery.isFetching}
//                     className={`${secondaryButton} min-h-8 px-3 py-1.5 text-xs`}
//                   >
//                     Previous
//                   </button>
//                   <button
//                     type="button"
//                     onClick={() =>
//                       setClassPage((current) => Math.min(classPageCount, current + 1))
//                     }
//                     disabled={classPage >= classPageCount || classesQuery.isFetching}
//                     className={`${secondaryButton} min-h-8 px-3 py-1.5 text-xs`}
//                   >
//                     Next
//                   </button>
//                 </div>
//               </div>
//             </div>

//             {mode === "SUBJECT" ? (
//               <div className="min-w-0">
//                 <div className="flex items-center justify-between gap-2">
//                   <label
//                     htmlFor="calculation-subject-search"
//                     className="text-xs font-bold text-[var(--color-text)]"
//                   >
//                     3. Select class subject
//                   </label>
//                   {classSubjectsQuery.isFetching && (
//                     <span className="inline-flex items-center gap-1 text-[10px] text-[var(--color-text-muted)]">
//                       <LoaderCircle size={12} className="animate-spin" />
//                       Updating
//                     </span>
//                   )}
//                 </div>

//                 <div className="relative mt-1">
//                   <Search
//                     size={15}
//                     className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
//                   />
//                   <input
//                     id="calculation-subject-search"
//                     value={subjectSearch}
//                     onChange={(event) => {
//                       setSubjectSearch(event.target.value);
//                       setSubjectPage(1);
//                     }}
//                     placeholder="Search subject name or code"
//                     className={`${inputClass} pl-9`}
//                     style={inputStyle}
//                     disabled={!selectedClassId}
//                   />
//                 </div>

//                 <select
//                   value={selectedClassSubject?.id ?? ""}
//                   onChange={(event) => handleSubjectChange(event.target.value)}
//                   className={inputClass}
//                   style={inputStyle}
//                   disabled={!selectedClassId || classSubjectsQuery.isFetching || classSubjectsQuery.isError}
//                   aria-label="Select subject assigned to class"
//                 >
//                   <option value="">
//                     {selectedClassId ? "Select a subject" : "Select a class first"}
//                   </option>
//                   {visibleSubjectOptions.map((item) => (
//                     <option key={item.id} value={item.id}>
//                       {item.subject.name}
//                       {item.subject.code ? ` (${item.subject.code})` : ""}
//                       {item.programId ? " · Programme assignment" : " · Shared subject"}
//                     </option>
//                   ))}
//                 </select>

//                 {classSubjectsQuery.isError && (
//                   <p className="mt-2 text-xs text-rose-600">
//                     {classSubjectsQuery.error instanceof Error
//                       ? classSubjectsQuery.error.message
//                       : "Unable to load class subjects."}
//                   </p>
//                 )}

//                 {selectedClassId &&
//                   !classSubjectsQuery.isLoading &&
//                   !classSubjectsQuery.isError &&
//                   classSubjects.length === 0 && (
//                     <p className="mt-2 text-xs text-[var(--color-text-muted)]">
//                       No active subjects are assigned to this class.
//                     </p>
//                   )}

//                 <div className="mt-2 flex items-center justify-between gap-2">
//                   <span className="text-[10px] text-[var(--color-text-muted)]">
//                     Page {subjectPage} of {subjectPageCount}
//                   </span>
//                   <div className="flex gap-2">
//                     <button
//                       type="button"
//                       onClick={() => setSubjectPage((current) => Math.max(1, current - 1))}
//                       disabled={subjectPage <= 1 || classSubjectsQuery.isFetching}
//                       className={`${secondaryButton} min-h-8 px-3 py-1.5 text-xs`}
//                     >
//                       Previous
//                     </button>
//                     <button
//                       type="button"
//                       onClick={() =>
//                         setSubjectPage((current) => Math.min(subjectPageCount, current + 1))
//                       }
//                       disabled={subjectPage >= subjectPageCount || classSubjectsQuery.isFetching}
//                       className={`${secondaryButton} min-h-8 px-3 py-1.5 text-xs`}
//                     >
//                       Next
//                     </button>
//                   </div>
//                 </div>
//               </div>
//             ) : (
//               <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)]/50 p-4">
//                 <div className="flex items-center gap-2 text-sm font-semibold text-[var(--color-text)]">
//                   <Layers3 size={16} />
//                   Whole-class term scope
//                 </div>
//                 <p className="mt-2 text-xs leading-5 text-[var(--color-text-muted)]">
//                   Term calculation uses the selected class. It includes eligible
//                   students across its sections and ranks students within their
//                   applicable programme cohorts.
//                 </p>
//               </div>
//             )}
//           </div>

//           {selectedClassId && (
//             <div className="rounded-xl border border-[var(--color-border)] p-3 sm:p-4">
//               <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
//                 <div>
//                   <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
//                     Class cohort
//                   </p>
//                   <p className="mt-1 text-sm font-semibold text-[var(--color-text)]">
//                     {selectedClass?.name ?? "Selected class"}
//                   </p>
//                   <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">
//                     {mode === "SUBJECT"
//                       ? selectedClassSubject?.programId
//                         ? "This calculation follows the selected subject's programme cohort across the applicable sections of this class."
//                         : "This calculation follows the shared subject cohort across the applicable sections of this class."
//                       : "This calculation covers eligible students across the class sections. Overall positions are ranked within each applicable programme cohort."}
//                     {" "}The current calculation API is class or class-subject scoped; it does not calculate one section in isolation.
//                   </p>
//                 </div>
//                 <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[var(--color-surface-muted)] px-3 py-1.5 text-[10px] font-semibold text-[var(--color-text-muted)]">
//                   <Users size={13} />
//                   {sectionsQuery.isLoading
//                     ? "Loading sections"
//                     : sectionsQuery.isError
//                       ? "Sections unavailable"
//                       : `${sectionOptions.length} active section${sectionOptions.length === 1 ? "" : "s"}`}
//                 </span>
//               </div>

//               {sectionsQuery.isError && (
//                 <p className="mt-2 text-xs text-rose-600">
//                   {sectionsQuery.error instanceof Error
//                     ? sectionsQuery.error.message
//                     : "Unable to load the class sections."}
//                 </p>
//               )}

//               {sectionOptions.length > 0 && (
//                 <div className="mt-3 flex flex-wrap gap-2">
//                   {sectionOptions.map((section) => (
//                     <span
//                       key={section.id}
//                       className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-2.5 py-1 text-[10px] font-medium text-[var(--color-text-muted)]"
//                     >
//                       {section.name}
//                     </span>
//                   ))}
//                 </div>
//               )}
//             </div>
//           )}

//           {selectedClassId && (
//             <section className="overflow-hidden rounded-2xl border border-[var(--color-border)]">
//               <div className="flex flex-col gap-3 border-b border-[var(--color-border)] p-4 sm:flex-row sm:items-center sm:justify-between">
//                 <div className="flex min-w-0 items-start gap-3">
//                   <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]">
//                     <Layers3 size={17} />
//                   </span>
//                   <div className="min-w-0">
//                     <h3 className="text-sm font-bold text-[var(--color-text)]">
//                       Grading configuration migration
//                     </h3>
//                     <p className="mt-1 max-w-3xl text-xs leading-5 text-[var(--color-text-muted)]">
//                       Use this when a new grading configuration has replaced the one used for existing scores. It maps compatible component IDs, preserves saved marks, recalculates draft subject results and clears stale draft term summaries. It does not overwrite published results.
//                     </p>
//                   </div>
//                 </div>
//                 <button
//                   type="button"
//                   onClick={() => {
//                     migrationExecuteMutation.reset();
//                     migrationPreviewMutation.mutate();
//                   }}
//                   disabled={!sessionId || !termId || migrationPreviewMutation.isPending || migrationExecuteMutation.isPending}
//                   className={`${secondaryButton} w-full shrink-0 sm:w-auto`}
//                 >
//                   {migrationPreviewMutation.isPending ? (
//                     <LoaderCircle size={15} className="animate-spin" />
//                   ) : (
//                     <Search size={15} />
//                   )}
//                   {migrationPreviewMutation.isPending ? "Checking records…" : "Preview migration"}
//                 </button>
//               </div>

//               {migrationPreview && (
//                 <div className="space-y-4 p-4">
//                   <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
//                     <div>
//                       <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
//                         New active grading configuration
//                       </p>
//                       <p className="mt-1 text-sm font-semibold text-[var(--color-text)]">
//                         {migrationPreview.activeGradingConfiguration.name}
//                       </p>
//                       <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
//                         {migrationPreview.academicSession.name} · {migrationPreview.term.name} · {migrationPreview.activeGradingConfiguration.entryMode}
//                       </p>
//                     </div>
//                     <span className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-bold ${
//                       migrationPreview.blockers.length
//                         ? "bg-rose-500/10 text-rose-700 dark:text-rose-300"
//                         : migrationPreview.needsMigration
//                           ? "bg-amber-500/10 text-amber-700 dark:text-amber-300"
//                           : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
//                     }`}>
//                       {migrationPreview.blockers.length
//                         ? "Migration blocked"
//                         : migrationPreview.needsMigration
//                           ? migrationPreview.canMigrate ? "Ready to migrate" : "Review required"
//                           : "No migration needed"}
//                     </span>
//                   </div>

//                   <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
//                     {[
//                       ["Affected subjects", migrationPreview.summary.affectedSubjects],
//                       ["Score records", migrationPreview.summary.componentScoresToMigrate],
//                       ["Subject results", migrationPreview.summary.subjectResultsToRecalculate],
//                       ["Assessment links", migrationPreview.summary.assessmentSourcesToRemap],
//                       ["Exam links", migrationPreview.summary.examSourcesToRemap],
//                       ["Term summaries", migrationPreview.summary.draftTermResultsToRefresh],
//                       ["Old configurations", migrationPreview.summary.previousConfigurations],
//                     ].map(([label, value]) => (
//                       <div key={label} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)]/40 px-3 py-2.5">
//                         <p className="text-lg font-bold tabular-nums text-[var(--color-text)]">{value}</p>
//                         <p className="mt-0.5 text-[10px] leading-4 text-[var(--color-text-muted)]">{label}</p>
//                       </div>
//                     ))}
//                   </div>

//                   {migrationPreview.subjects.some((subject) => subject.needsMigration) && (
//                     <div className="overflow-hidden rounded-xl border border-[var(--color-border)]">
//                       <div className="border-b border-[var(--color-border)] bg-[var(--color-surface-muted)]/40 px-3 py-2.5">
//                         <p className="text-xs font-bold text-[var(--color-text)]">Subject component mappings</p>
//                         <p className="mt-0.5 text-[10px] text-[var(--color-text-muted)]">
//                           Components are paired by type and sequence. Maximum marks must remain the same; new weights are applied during recalculation.
//                         </p>
//                       </div>
//                       <div className="divide-y divide-[var(--color-border)]">
//                         {migrationPreview.subjects.filter((subject) => subject.needsMigration).map((subject) => (
//                           <div key={subject.classSubjectId} className="space-y-2.5 p-3">
//                             <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
//                               <p className="text-xs font-semibold text-[var(--color-text)]">{subject.subjectName}</p>
//                               <p className="text-[10px] text-[var(--color-text-muted)]">
//                                 {subject.componentScoresToMigrate} scores · {subject.affectedResultCount} result rows
//                               </p>
//                             </div>
//                             {subject.componentMappings.length > 0 ? (
//                               <div className="space-y-1.5">
//                                 {subject.componentMappings.map((mapping) => (
//                                   <div key={mapping.fromComponentId} className="flex flex-col gap-1 rounded-lg bg-[var(--color-surface-muted)]/50 px-3 py-2 text-[10px] sm:flex-row sm:items-center sm:justify-between">
//                                     <span className="min-w-0 text-[var(--color-text)]">
//                                       {mapping.fromName} <span className="text-[var(--color-text-muted)]">→</span> <strong>{mapping.toName}</strong>
//                                     </span>
//                                     <span className="shrink-0 text-[var(--color-text-muted)]">
//                                       Max {formatNumber(mapping.maximumMarks)} · Weight {formatNumber(mapping.previousWeight)}% → {formatNumber(mapping.activeWeight)}%
//                                     </span>
//                                   </div>
//                                 ))}
//                               </div>
//                             ) : (
//                               <p className="text-[10px] text-[var(--color-text-muted)]">No historical component mappings are required for this subject.</p>
//                             )}
//                             {subject.blockers.map((blocker, index) => (
//                               <p key={`block-${index}`} className="flex items-start gap-2 text-[10px] leading-4 text-rose-700 dark:text-rose-300">
//                                 <CircleAlert size={13} className="mt-0.5 shrink-0" />{blocker}
//                               </p>
//                             ))}
//                             {subject.warnings.map((warning, index) => (
//                               <p key={`warning-${index}`} className="flex items-start gap-2 text-[10px] leading-4 text-amber-700 dark:text-amber-300">
//                                 <CircleAlert size={13} className="mt-0.5 shrink-0" />{warning}
//                               </p>
//                             ))}
//                           </div>
//                         ))}
//                       </div>
//                     </div>
//                   )}

//                   {migrationPreview.blockers.length > 0 && (
//                     <div role="alert" className="space-y-2 rounded-xl border border-rose-500/20 bg-rose-500/5 p-3">
//                       <p className="flex items-center gap-2 text-xs font-bold text-rose-700 dark:text-rose-300">
//                         <CircleAlert size={15} /> Resolve these issues before migration
//                       </p>
//                       {migrationPreview.blockers.map((blocker, index) => (
//                         <p key={index} className="text-xs leading-5 text-rose-700 dark:text-rose-300">{blocker}</p>
//                       ))}
//                     </div>
//                   )}

//                   {migrationPreview.warnings.length > 0 && (
//                     <div className="space-y-2 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3">
//                       <p className="flex items-center gap-2 text-xs font-bold text-amber-700 dark:text-amber-300">
//                         <CircleAlert size={15} /> Warnings to review
//                       </p>
//                       {migrationPreview.warnings.map((warning, index) => (
//                         <p key={index} className="text-xs leading-5 text-amber-700 dark:text-amber-300">{warning}</p>
//                       ))}
//                     </div>
//                   )}

//                   {migrationPreview.needsMigration && migrationPreview.canMigrate && (
//                     <div className="space-y-3 rounded-xl border border-[var(--color-border)] p-3">
//                       <label className="flex items-start gap-2.5 text-xs leading-5 text-[var(--color-text)]">
//                         <input
//                           type="checkbox"
//                           checked={migrationAcknowledged}
//                           onChange={(event) => setMigrationAcknowledged(event.target.checked)}
//                           className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--color-primary)]"
//                         />
//                         <span>
//                           I understand that this migrates existing draft score records to the active component IDs, recalculates eligible draft subject results using the new grading rules, and invalidates draft term summaries so they can be recalculated. Published results are not changed.
//                         </span>
//                       </label>
//                       <button
//                         type="button"
//                         onClick={() => migrationExecuteMutation.mutate()}
//                         disabled={!migrationAcknowledged || migrationExecuteMutation.isPending || migrationPreviewMutation.isPending}
//                         className={`${primaryButton} w-full sm:w-auto`}
//                       >
//                         {migrationExecuteMutation.isPending ? (
//                           <LoaderCircle size={15} className="animate-spin" />
//                         ) : (
//                           <CheckCircle2 size={15} />
//                         )}
//                         {migrationExecuteMutation.isPending ? "Migrating draft records…" : "Confirm and migrate scores"}
//                       </button>
//                     </div>
//                   )}
//                 </div>
//               )}

//               {migrationPreviewMutation.isError && (
//                 <div role="alert" className="border-t border-rose-500/20 bg-rose-500/5 p-3 text-xs text-rose-700 dark:text-rose-300">
//                   {migrationPreviewMutation.error instanceof Error
//                     ? migrationPreviewMutation.error.message
//                     : "Unable to preview the grading migration."}
//                 </div>
//               )}
//               {migrationExecuteMutation.isError && (
//                 <div role="alert" className="border-t border-rose-500/20 bg-rose-500/5 p-3 text-xs text-rose-700 dark:text-rose-300">
//                   {migrationExecuteMutation.error instanceof Error
//                     ? migrationExecuteMutation.error.message
//                     : "Unable to execute the grading migration."}
//                 </div>
//               )}
//             </section>
//           )}

//           {migrationResult && (
//             <section className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4 sm:p-5">
//               <div className="flex items-start gap-3">
//                 <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-700 dark:text-emerald-300" />
//                 <div className="min-w-0 flex-1">
//                   <h3 className="text-sm font-bold text-emerald-800 dark:text-emerald-200">Migration completed</h3>
//                   <p className="mt-1 text-xs leading-5 text-emerald-800/90 dark:text-emerald-200/90">
//                     {migrationResult.migratedComponentScores} score records were migrated; {migrationResult.remappedAssessmentSources} assessment links and {migrationResult.remappedExamSources} examination links were remapped; {migrationResult.recalculatedSubjects.length} subjects were recalculated; {migrationResult.refreshedDraftTermResults} draft term summaries were invalidated for a fresh calculation.
//                   </p>
//                   {migrationResult.incompleteStudents.length > 0 && (
//                     <div className="mt-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3">
//                       <p className="text-xs font-bold text-amber-800 dark:text-amber-200">
//                         {migrationResult.incompleteStudents.length} student subject entry/entries remain incomplete
//                       </p>
//                       <p className="mt-1 text-[10px] leading-4 text-amber-800/90 dark:text-amber-200/90">
//                         Review the missing components in Result Entry. These students were not recalculated until their required marks are available.
//                       </p>
//                       <div className="mt-2 space-y-1">
//                         {migrationResult.incompleteStudents.slice(0, 8).map((student) => (
//                           <p key={`${student.classSubjectId}:${student.studentId}`} className="text-[10px] text-amber-800 dark:text-amber-200">
//                             {student.studentName} · {student.subjectName}: {student.missingComponents.join(", ") || "Missing score components"}
//                           </p>
//                         ))}
//                         {migrationResult.incompleteStudents.length > 8 && (
//                           <p className="text-[10px] text-amber-800 dark:text-amber-200">and {migrationResult.incompleteStudents.length - 8} more…</p>
//                         )}
//                       </div>
//                     </div>
//                   )}
//                   <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
//                     <button
//                       type="button"
//                       onClick={() => {
//                         setMode("TERM");
//                         setResult(null);
//                         calculateMutation.reset();
//                         setMigrationResult(null);
//                       }}
//                       className={`${primaryButton} w-full sm:w-auto`}
//                     >
//                       <Calculator size={15} />
//                       Continue to term calculation
//                     </button>
//                     <Link to="/results/entry" className={`${secondaryButton} w-full sm:w-auto`}>
//                       <BookOpen size={15} />
//                       Review score entry
//                     </Link>
//                   </div>
//                 </div>
//               </div>
//             </section>
//           )}

//           <div className="flex flex-col gap-3 border-t border-[var(--color-border)] pt-4 sm:flex-row sm:items-center sm:justify-between">
//             <div className="max-w-2xl">
//               <p className="text-xs font-semibold text-[var(--color-text)]">
//                 {mode === "SUBJECT"
//                   ? "Subject calculation creates draft subject results."
//                   : "Term calculation creates draft overall term results."}
//               </p>
//               <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">
//                 {mode === "SUBJECT"
//                   ? "Students with missing component scores are listed as incomplete and are not included in subject rankings."
//                   : "Students with missing compulsory subject results are listed as incomplete and are not included in term rankings."}
//               </p>
//             </div>

//             <button
//               type="button"
//               onClick={() => calculateMutation.mutate()}
//               disabled={!canCalculate}
//               className={`${primaryButton} w-full shrink-0 sm:w-auto`}
//             >
//               {calculateMutation.isPending ? (
//                 <LoaderCircle size={16} className="animate-spin" />
//               ) : (
//                 <Calculator size={16} />
//               )}
//               {calculateMutation.isPending
//                 ? "Calculating results…"
//                 : mode === "SUBJECT"
//                   ? "Calculate subject results"
//                   : "Calculate term results"}
//             </button>
//           </div>
//         </div>
//       </section>

//       {calculateMutation.isError && (
//         <div
//           role="alert"
//           className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-4 text-sm text-rose-700 dark:text-rose-300"
//         >
//           {calculateMutation.error instanceof Error
//             ? calculateMutation.error.message
//             : "Calculation failed. Please check the selected class and academic context."}
//         </div>
//       )}

//       {result && (
//         <section className="overflow-hidden rounded-2xl border" style={cardStyle}>
//           <div className="border-b border-[var(--color-border)] p-4 sm:p-5">
//             <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-start">
//               <div className="min-w-0">
//                 <div className="inline-flex items-center gap-2 text-emerald-700 dark:text-emerald-300">
//                   <CheckCircle2 size={17} />
//                   <span className="text-xs font-bold">Calculation completed</span>
//                 </div>
//                 <h2 className="mt-2 text-lg font-bold text-[var(--color-text)]">
//                   {isSubjectResult
//                     ? `${result.subject.name} · ${result.class.name}`
//                     : `${result.class.name} · Overall term results`}
//                 </h2>
//                 <p className="mt-1 text-xs text-[var(--color-text-muted)]">
//                   {result.academicSession.name} · {result.term.name} · {result.gradingConfiguration.name}
//                 </p>
//                 {!isSubjectResult && (
//                   <p className="mt-2 text-xs font-medium text-[var(--color-primary)]">
//                     Overall term ranking: {(result as TermCalculationResult).rankingScope === "SECTION"
//                       ? "Within each section, with programme cohorts kept separate."
//                       : "Across the entire class, with programme cohorts kept separate."}
//                   </p>
//                 )}
//               </div>

//               <div className="grid grid-cols-2 gap-2 sm:min-w-[260px]">
//                 <div className="rounded-xl bg-emerald-500/10 px-3 py-2.5">
//                   <p className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
//                     Calculated
//                   </p>
//                   <p className="mt-1 text-xl font-bold tabular-nums text-emerald-800 dark:text-emerald-200">
//                     {result.calculatedCount}
//                   </p>
//                 </div>
//                 <div className="rounded-xl bg-amber-500/10 px-3 py-2.5">
//                   <p className="text-[10px] font-semibold text-amber-700 dark:text-amber-300">
//                     Incomplete
//                   </p>
//                   <p className="mt-1 text-xl font-bold tabular-nums text-amber-800 dark:text-amber-200">
//                     {result.incompleteCount}
//                   </p>
//                 </div>
//               </div>
//             </div>
//           </div>

//           {result.incompleteStudents.length > 0 && (
//             <div className="border-b border-amber-500/20 bg-amber-500/5 p-4 sm:p-5">
//               <div className="flex items-start gap-2 text-amber-800 dark:text-amber-300">
//                 <CircleAlert size={17} className="mt-0.5 shrink-0" />
//                 <div className="min-w-0">
//                   <p className="text-sm font-bold">
//                     {result.incompleteCount} student{result.incompleteCount === 1 ? "" : "s"} need attention
//                   </p>
//                   <p className="mt-1 text-xs leading-5">
//                     Review the missing components or compulsory subjects, complete
//                     the score entry, then run the calculation again.
//                   </p>
//                 </div>
//               </div>

//               <div className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-3">
//                 {result.incompleteStudents.map((student) => {
//                   const missingItems = [
//                     ...(student.missingComponents ?? []),
//                     ...(student.missingSubjects ?? []),
//                   ];

//                   return (
//                     <div
//                       key={student.studentId}
//                       className="rounded-xl border border-amber-500/20 bg-[var(--color-surface)] p-3"
//                     >
//                       <p className="text-xs font-semibold text-[var(--color-text)]">
//                         {student.studentName}
//                       </p>
//                       <p className="mt-0.5 text-[10px] text-[var(--color-text-muted)]">
//                         {student.admissionNumber}
//                       </p>
//                       {missingItems.length > 0 && (
//                         <div className="mt-2 flex flex-wrap gap-1.5">
//                           {missingItems.map((item) => (
//                             <span
//                               key={`${student.studentId}-${item}`}
//                               className="rounded-md bg-amber-500/10 px-2 py-1 text-[10px] text-amber-800 dark:text-amber-300"
//                             >
//                               {item}
//                             </span>
//                           ))}
//                         </div>
//                       )}
//                     </div>
//                   );
//                 })}
//               </div>

//               <div className="mt-3">
//                 <Link
//                   to="/results/entry"
//                   className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-amber-500/30 px-3 py-2 text-xs font-semibold text-amber-800 transition hover:bg-amber-500/10 dark:text-amber-300"
//                 >
//                   Return to score entry
//                   <ArrowRight size={14} />
//                 </Link>
//               </div>
//             </div>
//           )}

//           <div className="overflow-x-auto">
//             <table className="w-full min-w-[900px] text-left text-xs">
//               <thead className="bg-[var(--color-surface-muted)] text-[10px] uppercase tracking-wide text-[var(--color-text-muted)]">
//                 <tr>
//                   <th className="px-4 py-3">S/N</th>
//                   <th className="px-4 py-3">Student</th>
//                   {isSubjectResult ? (
//                     <>
//                       <th className="px-4 py-3 text-right">Assessment</th>
//                       <th className="px-4 py-3 text-right">Examination</th>
//                       <th className="px-4 py-3 text-right">Final %</th>
//                     </>
//                   ) : (
//                     <>
//                       <th className="px-4 py-3">Section</th>
//                       <th className="px-4 py-3 text-right">Total score</th>
//                       <th className="px-4 py-3 text-right">Average</th>
//                       <th className="px-4 py-3 text-center">Subjects</th>
//                       <th className="px-4 py-3 text-center">Pass / Fail</th>
//                     </>
//                   )}
//                   <th className="px-4 py-3">Grade</th>
//                   <th className="px-4 py-3">Position</th>
//                   <th className="px-4 py-3">Remark</th>
//                 </tr>
//               </thead>

//               <tbody className="divide-y divide-[var(--color-border)]">
//                 {result.results.map((row, index) => (
//                   <tr key={row.studentId} className="transition hover:bg-[var(--color-surface-muted)]/60">
//                     <td className="px-4 py-3 text-[var(--color-text-muted)]">
//                       {index + 1}
//                     </td>
//                     <td className="px-4 py-3">
//                       <p className="font-semibold text-[var(--color-text)]">
//                         {row.studentName}
//                       </p>
//                       <p className="mt-0.5 text-[10px] text-[var(--color-text-muted)]">
//                         {row.admissionNumber}
//                       </p>
//                     </td>

//                     {isSubjectResult ? (
//                       <>
//                         <td className="px-4 py-3 text-right tabular-nums">
//                           {formatNumber(
//                             (row as SubjectCalculationResult["results"][number])
//                               .assessmentContribution,
//                           )}
//                           %
//                         </td>
//                         <td className="px-4 py-3 text-right tabular-nums">
//                           {formatNumber(
//                             (row as SubjectCalculationResult["results"][number])
//                               .examContribution,
//                           )}
//                           %
//                         </td>
//                         <td className="px-4 py-3 text-right font-semibold tabular-nums text-[var(--color-text)]">
//                           {formatNumber(
//                             (row as SubjectCalculationResult["results"][number])
//                               .finalPercentage,
//                           )}
//                           %
//                         </td>
//                       </>
//                     ) : (
//                       <>
//                         <td className="px-4 py-3 text-[var(--color-text-muted)]">
//                           {sectionOptions.find((section) => section.id === (row as TermCalculationResult["results"][number]).sectionId)?.name ?? "—"}
//                         </td>
//                         <td className="px-4 py-3 text-right tabular-nums">
//                           {formatNumber(
//                             (row as TermCalculationResult["results"][number]).totalScore,
//                           )}
//                         </td>
//                         <td className="px-4 py-3 text-right font-semibold tabular-nums text-[var(--color-text)]">
//                           {formatNumber(
//                             (row as TermCalculationResult["results"][number]).averageScore,
//                           )}
//                           %
//                         </td>
//                         <td className="px-4 py-3 text-center tabular-nums">
//                           {(row as TermCalculationResult["results"][number]).totalSubjects}
//                         </td>
//                         <td className="px-4 py-3 text-center tabular-nums">
//                           <span className="text-emerald-700 dark:text-emerald-300">
//                             {(row as TermCalculationResult["results"][number]).passedSubjects}
//                           </span>
//                           <span className="px-1 text-[var(--color-text-muted)]">/</span>
//                           <span className="text-rose-700 dark:text-rose-300">
//                             {(row as TermCalculationResult["results"][number]).failedSubjects}
//                           </span>
//                         </td>
//                       </>
//                     )}

//                     <td className="px-4 py-3 font-bold text-[var(--color-text)]">
//                       {row.grade}
//                     </td>
//                     <td className="px-4 py-3 tabular-nums">
//                       {row.position ?? "—"}
//                     </td>
//                     <td className="px-4 py-3 text-[var(--color-text-muted)]">
//                       {row.remark || "—"}
//                     </td>
//                   </tr>
//                 ))}

//                 {result.results.length === 0 && (
//                   <tr>
//                     <td
//                       colSpan={isSubjectResult ? 8 : 9}
//                       className="px-4 py-10 text-center text-xs text-[var(--color-text-muted)]"
//                     >
//                       No complete results were available to display for this calculation.
//                     </td>
//                   </tr>
//                 )}
//               </tbody>
//             </table>
//           </div>

//           <div className="flex flex-col gap-3 border-t border-[var(--color-border)] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
//             <p className="text-xs leading-5 text-[var(--color-text-muted)]">
//               These are draft calculations. Review the incomplete records before
//               submitting eligible results for approval.
//             </p>
//             <Link to="/results/publication" className={`${primaryButton} w-full sm:w-auto`}>
//               Continue to review & publication
//               <ArrowRight size={15} />
//             </Link>
//           </div>
//         </section>
//       )}
//     </main>
//   );
// }

import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  CircleAlert,
  GraduationCap,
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
  term: { id: string; name: string };
  class: { id: string; name: string };
  subject: { id: string; name: string; code: string };
  gradingConfiguration: { id: string; name: string };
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
  term: { id: string; name: string };
  class: { id: string; name: string };
  gradingConfiguration: { id: string; name: string };
  rankingScope?: "CLASS" | "SECTION";
  rankingMethod?: "COMPETITION";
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
  }>;
}

type CalculationMode = "SUBJECT" | "TERM";

interface GradingConfigurationMigrationPreview {
  academicSession: { id: string; name: string };
  term: { id: string; name: string; sequence: number };
  class: { id: string; name: string };
  activeGradingConfiguration: {
    id: string;
    name: string;
    entryMode: "MANUAL" | "AUTOMATIC" | "HYBRID";
    termId: string | null;
  };
  needsMigration: boolean;
  canMigrate: boolean;
  summary: {
    classSubjects: number;
    affectedSubjects: number;
    subjectResultsToRecalculate: number;
    componentScoresToMigrate: number;
    assessmentSourcesToRemap: number;
    examSourcesToRemap: number;
    draftTermResultsToRefresh: number;
    previousConfigurations: number;
  };
  subjects: Array<{
    classSubjectId: string;
    subjectName: string;
    needsMigration: boolean;
    previousConfigurations: Array<{ id: string; name: string }>;
    affectedResultCount: number;
    componentScoresToMigrate: number;
    assessmentSourcesToRemap: number;
    examSourcesToRemap: number;
    componentMappings: Array<{
      fromComponentId: string;
      fromName: string;
      toComponentId: string;
      toName: string;
      type: "ASSESSMENT" | "EXAM";
      sequence: number;
      maximumMarks: number;
      previousWeight: number;
      activeWeight: number;
    }>;
    blockers: string[];
    warnings: string[];
  }>;
  blockers: string[];
  warnings: string[];
}

interface GradingConfigurationMigrationResult {
  academicSession: { id: string; name: string };
  term: { id: string; name: string; sequence: number };
  class: { id: string; name: string };
  activeGradingConfiguration: { id: string; name: string };
  migratedComponentScores: number;
  remappedAssessmentSources: number;
  remappedExamSources: number;
  recalculatedSubjects: Array<{
    classSubjectId: string;
    subjectName: string;
    calculatedCount: number;
    incompleteCount: number;
  }>;
  refreshedDraftTermResults: number;
  incompleteStudents: Array<{
    classSubjectId: string;
    subjectName: string;
    studentId: string;
    admissionNumber: string;
    studentName: string;
    missingComponents: string[];
  }>;
}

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

function ResultWorkflow() {
  return (
    <section className="grid grid-cols-1 gap-3 md:grid-cols-3">
      <Link
        to="/results/entry"
        className="group flex items-start gap-3 rounded-2xl border p-4 transition hover:border-[var(--color-primary)]"
        style={cardStyle}
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]">
          <BookOpen size={17} />
        </span>
        <span className="min-w-0">
          <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
            Step 1
          </span>
          <span className="mt-1 block text-sm font-semibold text-[var(--color-text)]">
            Score capture
          </span>
          <span className="mt-1 block text-xs leading-5 text-[var(--color-text-muted)]">
            Enter or synchronize component scores by class, section and subject.
          </span>
        </span>
        <ArrowRight size={15} className="ml-auto mt-1 shrink-0 text-[var(--color-text-muted)] transition group-hover:translate-x-0.5" />
      </Link>

      <div
        className="flex items-start gap-3 rounded-2xl border p-4 ring-1 ring-[var(--color-primary)]/20"
        style={cardStyle}
        aria-current="step"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
          <Calculator size={17} />
        </span>
        <span className="min-w-0">
          <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--color-primary)]">
            Step 2 · Current
          </span>
          <span className="mt-1 block text-sm font-semibold text-[var(--color-text)]">
            Calculate results
          </span>
          <span className="mt-1 block text-xs leading-5 text-[var(--color-text-muted)]">
            Generate subject results, grades and class rankings, then calculate term summaries.
          </span>
        </span>
      </div>

      <Link
        to="/results/publication"
        className="group flex items-start gap-3 rounded-2xl border p-4 transition hover:border-[var(--color-primary)]"
        style={cardStyle}
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]">
          <ShieldCheck size={17} />
        </span>
        <span className="min-w-0">
          <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
            Step 3
          </span>
          <span className="mt-1 block text-sm font-semibold text-[var(--color-text)]">
            Review & publication
          </span>
          <span className="mt-1 block text-xs leading-5 text-[var(--color-text-muted)]">
            Submit draft results for independent review, approval and publication.
          </span>
        </span>
        <ArrowRight size={15} className="ml-auto mt-1 shrink-0 text-[var(--color-text-muted)] transition group-hover:translate-x-0.5" />
      </Link>
    </section>
  );
}

export default function ResultCalculationsPage() {
  const queryClient = useQueryClient();
  const { academicSessionId, selectedSession, selectedTerm } = useAcademicContext();
  const sessionId = selectedSession?.id ?? academicSessionId ?? "";
  const termId = selectedTerm?.id ?? "";

  const [mode, setMode] = useState<CalculationMode>("SUBJECT");
  const [classSearch, setClassSearch] = useState("");
  const [classPage, setClassPage] = useState(1);
  const [selectedClassId, setSelectedClassId] = useState("");
  const [subjectSearch, setSubjectSearch] = useState("");
  const [subjectPage, setSubjectPage] = useState(1);
  const [selectedClassSubject, setSelectedClassSubject] =
    useState<ClassSubjectOption | null>(null);
  const [result, setResult] = useState<
    SubjectCalculationResult | TermCalculationResult | null
  >(null);
  const [migrationPreview, setMigrationPreview] =
    useState<GradingConfigurationMigrationPreview | null>(null);
  const [migrationResult, setMigrationResult] =
    useState<GradingConfigurationMigrationResult | null>(null);
  const [migrationAcknowledged, setMigrationAcknowledged] = useState(false);

  const classesQuery = useAcademicClasses({
    search: classSearch.trim() || undefined,
    isActive: true,
    page: classPage,
    limit: PAGE_SIZE,
  });

  const classOptions = classesQuery.data?.items ?? [];
  const classPagination = classesQuery.data?.pagination;
  const classPageCount = Math.max(1, classPagination?.totalPages ?? 1);

  // Keep the selected class available even when it is not on the current page.
  const selectedClassQuery = useAcademicClassById(selectedClassId);
  const selectedClass =
    selectedClassQuery.data ??
    classOptions.find((item) => item.id === selectedClassId);

  const sectionsQuery = useAcademicSections({
    classId: selectedClassId || undefined,
    isActive: true,
    page: 1,
    limit: 100,
  });
  const sectionOptions = sectionsQuery.data?.items ?? [];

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

  const calculateMutation = useMutation({
    mutationFn: async () => {
      if (!sessionId || !termId) {
        throw new Error("Select an academic session and term first.");
      }

      if (!selectedClassId) {
        throw new Error("Select a class before calculating results.");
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
            classId: selectedClassId,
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
      toast.error(
        error instanceof Error ? error.message : "Unable to calculate results.",
      );
    },
  });

  const migrationPreviewMutation = useMutation({
    mutationFn: async () => {
      if (!sessionId || !termId || !selectedClassId) {
        throw new Error("Select an active academic session, term and class first.");
      }
      const response = await api<ApiResponse<GradingConfigurationMigrationPreview>>(
        "/results/calculations/configuration-migration/preview",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            classId: selectedClassId,
            academicSessionId: sessionId,
            termId,
          }),
        },
      );
      return response.data;
    },
    onSuccess: (data) => {
      setMigrationPreview(data);
      setMigrationResult(null);
      setMigrationAcknowledged(false);
      toast.success(data.needsMigration
        ? "Migration preview is ready. Review the mappings and safety checks."
        : "No grading-configuration migration is required for this class and term.");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Unable to preview the grading migration.");
    },
  });

  const migrationExecuteMutation = useMutation({
    mutationFn: async () => {
      if (!sessionId || !termId || !selectedClassId) {
        throw new Error("Select an active academic session, term and class first.");
      }
      if (!migrationPreview?.canMigrate) {
        throw new Error("Run a migration preview and resolve all blockers before continuing.");
      }
      if (!migrationAcknowledged) {
        throw new Error("Confirm that you understand the draft-result migration before continuing.");
      }
      const response = await api<ApiResponse<GradingConfigurationMigrationResult>>(
        "/results/calculations/configuration-migration/execute",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            classId: selectedClassId,
            academicSessionId: sessionId,
            termId,
          }),
        },
      );
      return response.data;
    },
    onSuccess: (data) => {
      setMigrationResult(data);
      setMigrationPreview(null);
      setMigrationAcknowledged(false);
      setResult(null);
      calculateMutation.reset();
      void queryClient.invalidateQueries();
      toast.success("Existing scores were migrated and eligible subject results were recalculated.");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Unable to migrate the grading configuration.");
    },
  });

  useEffect(() => {
    setResult(null);
    setMigrationPreview(null);
    setMigrationResult(null);
    setMigrationAcknowledged(false);
    calculateMutation.reset();
    migrationPreviewMutation.reset();
    migrationExecuteMutation.reset();
  }, [sessionId, termId]);

  const isSubjectResult = result !== null && "subject" in result;
  const canCalculate =
    Boolean(sessionId && termId && selectedClassId) &&
    (mode === "TERM" || Boolean(selectedClassSubject)) &&
    !calculateMutation.isPending;

  const handleClassChange = (classId: string) => {
    setSelectedClassId(classId);
    setSelectedClassSubject(null);
    setSubjectSearch("");
    setSubjectPage(1);
    setResult(null);
    setMigrationPreview(null);
    setMigrationResult(null);
    setMigrationAcknowledged(false);
    calculateMutation.reset();
    migrationPreviewMutation.reset();
    migrationExecuteMutation.reset();
  };

  const handleModeChange = (nextMode: CalculationMode) => {
    setMode(nextMode);
    setResult(null);
    calculateMutation.reset();
  };

  const handleSubjectChange = (subjectId: string) => {
    const nextSubject =
      classSubjects.find((item) => item.id === subjectId) ?? null;

    setSelectedClassSubject(nextSubject);
    setResult(null);
    calculateMutation.reset();
  };

  const visibleClassOptions =
    selectedClass && !classOptions.some((item) => item.id === selectedClass.id)
      ? [selectedClass, ...classOptions]
      : classOptions;

  const visibleSubjectOptions =
    selectedClassSubject &&
    !classSubjects.some((item) => item.id === selectedClassSubject.id)
      ? [selectedClassSubject, ...classSubjects]
      : classSubjects;

  return (
    <main className="mx-auto w-full max-w-[1600px] space-y-6 px-3 pb-10 sm:px-6 lg:px-8">
      <header>
        <Link
          to="/results"
          className="inline-flex min-h-9 items-center gap-2 text-xs font-semibold text-[var(--color-text-muted)] transition hover:text-[var(--color-primary)]"
        >
          <ArrowLeft size={15} />
          Back to Results
        </Link>

        <div className="mt-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--color-primary)]">
              Results Management / Processing
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
              Result Calculations
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--color-text-muted)]">
              Generate subject results, grades and rankings, then calculate each
              student&apos;s overall term performance.
            </p>
          </div>

          <Link to="/results/entry" className={`${secondaryButton} shrink-0`}>
            <BookOpen size={15} />
            Return to score entry
          </Link>
        </div>
      </header>

      <ResultWorkflow />

      <section className="rounded-2xl border p-4 sm:p-5" style={cardStyle}>
        <div className="mb-3 flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
            <GraduationCap size={16} />
          </span>
          <div>
            <h2 className="text-sm font-bold text-[var(--color-text)]">
              Academic context
            </h2>
            <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
              Calculations are restricted to the selected academic session and term.
            </p>
          </div>
        </div>
        <AcademicContextSelector />
      </section>

      <section className="overflow-hidden rounded-2xl border" style={cardStyle}>
        <div className="border-b border-[var(--color-border)] p-4 sm:p-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-primary)]">
                Calculation setup
              </p>
              <h2 className="mt-1 text-base font-bold text-[var(--color-text)]">
                Choose the calculation scope
              </h2>
              <p className="mt-1 max-w-2xl text-xs leading-5 text-[var(--color-text-muted)]">
                Select a class first. Choose a subject for subject-level results,
                or calculate the overall term results for the entire class.
              </p>
            </div>
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[var(--color-surface-muted)] px-3 py-1.5 text-[10px] font-semibold text-[var(--color-text-muted)]">
              <Users size={13} />
              Class-based processing
            </span>
          </div>
        </div>

        <div className="space-y-5 p-4 sm:p-5">
          <div>
            <p className="mb-2 text-xs font-bold text-[var(--color-text)]">
              1. Calculation type
            </p>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <button
                type="button"
                onClick={() => handleModeChange("SUBJECT")}
                aria-pressed={mode === "SUBJECT"}
                className={`rounded-xl border p-4 text-left transition ${
                  mode === "SUBJECT"
                    ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)] ring-1 ring-[var(--color-primary)]/20"
                    : "border-[var(--color-border)] hover:border-[var(--color-primary)]/50"
                }`}
              >
                <span className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2 text-sm font-semibold text-[var(--color-text)]">
                    <BookOpen size={16} />
                    Subject calculation
                  </span>
                  {mode === "SUBJECT" && (
                    <CheckCircle2 size={17} className="text-[var(--color-primary)]" />
                  )}
                </span>
                <span className="mt-2 block text-xs leading-5 text-[var(--color-text-muted)]">
                  Calculate component contributions, final subject percentages,
                  grades and subject positions for one class subject.
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleModeChange("TERM")}
                aria-pressed={mode === "TERM"}
                className={`rounded-xl border p-4 text-left transition ${
                  mode === "TERM"
                    ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)] ring-1 ring-[var(--color-primary)]/20"
                    : "border-[var(--color-border)] hover:border-[var(--color-primary)]/50"
                }`}
              >
                <span className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2 text-sm font-semibold text-[var(--color-text)]">
                    <Layers3 size={16} />
                    Overall term calculation
                  </span>
                  {mode === "TERM" && (
                    <CheckCircle2 size={17} className="text-[var(--color-primary)]" />
                  )}
                </span>
                <span className="mt-2 block text-xs leading-5 text-[var(--color-text-muted)]">
                  Aggregate eligible subject results, calculate averages,
                  pass/fail totals, overall grades and term positions.
                </span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="min-w-0">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="calculation-class-search"
                  className="text-xs font-bold text-[var(--color-text)]"
                >
                  2. Find class
                </label>
                {classesQuery.isFetching && (
                  <span className="inline-flex items-center gap-1 text-[10px] text-[var(--color-text-muted)]">
                    <LoaderCircle size={12} className="animate-spin" />
                    Updating
                  </span>
                )}
              </div>

              <div className="relative mt-1">
                <Search
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
                />
                <input
                  id="calculation-class-search"
                  value={classSearch}
                  onChange={(event) => {
                    setClassSearch(event.target.value);
                    setClassPage(1);
                  }}
                  placeholder="Search by class name"
                  className={`${inputClass} pl-9`}
                  style={inputStyle}
                />
              </div>

              <select
                value={selectedClassId}
                onChange={(event) => handleClassChange(event.target.value)}
                className={inputClass}
                style={inputStyle}
                disabled={classesQuery.isFetching || classesQuery.isError}
                aria-label="Select class"
              >
                <option value="">Select a class</option>
                {visibleClassOptions.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>

              {classesQuery.isError && (
                <p className="mt-2 text-xs text-rose-600">
                  {classesQuery.error instanceof Error
                    ? classesQuery.error.message
                    : "Unable to load classes."}
                </p>
              )}

              {!classesQuery.isLoading &&
                !classesQuery.isError &&
                classOptions.length === 0 && (
                  <p className="mt-2 text-xs text-[var(--color-text-muted)]">
                    No active classes match this search.
                  </p>
                )}

              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="text-[10px] text-[var(--color-text-muted)]">
                  Page {classPage} of {classPageCount}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setClassPage((current) => Math.max(1, current - 1))}
                    disabled={classPage <= 1 || classesQuery.isFetching}
                    className={`${secondaryButton} min-h-8 px-3 py-1.5 text-xs`}
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setClassPage((current) => Math.min(classPageCount, current + 1))
                    }
                    disabled={classPage >= classPageCount || classesQuery.isFetching}
                    className={`${secondaryButton} min-h-8 px-3 py-1.5 text-xs`}
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>

            {mode === "SUBJECT" ? (
              <div className="min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="calculation-subject-search"
                    className="text-xs font-bold text-[var(--color-text)]"
                  >
                    3. Select class subject
                  </label>
                  {classSubjectsQuery.isFetching && (
                    <span className="inline-flex items-center gap-1 text-[10px] text-[var(--color-text-muted)]">
                      <LoaderCircle size={12} className="animate-spin" />
                      Updating
                    </span>
                  )}
                </div>

                <div className="relative mt-1">
                  <Search
                    size={15}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
                  />
                  <input
                    id="calculation-subject-search"
                    value={subjectSearch}
                    onChange={(event) => {
                      setSubjectSearch(event.target.value);
                      setSubjectPage(1);
                    }}
                    placeholder="Search subject name or code"
                    className={`${inputClass} pl-9`}
                    style={inputStyle}
                    disabled={!selectedClassId}
                  />
                </div>

                <select
                  value={selectedClassSubject?.id ?? ""}
                  onChange={(event) => handleSubjectChange(event.target.value)}
                  className={inputClass}
                  style={inputStyle}
                  disabled={!selectedClassId || classSubjectsQuery.isFetching || classSubjectsQuery.isError}
                  aria-label="Select subject assigned to class"
                >
                  <option value="">
                    {selectedClassId ? "Select a subject" : "Select a class first"}
                  </option>
                  {visibleSubjectOptions.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.subject.name}
                      {item.subject.code ? ` (${item.subject.code})` : ""}
                      {item.programId ? " · Programme assignment" : " · Shared subject"}
                    </option>
                  ))}
                </select>

                {classSubjectsQuery.isError && (
                  <p className="mt-2 text-xs text-rose-600">
                    {classSubjectsQuery.error instanceof Error
                      ? classSubjectsQuery.error.message
                      : "Unable to load class subjects."}
                  </p>
                )}

                {selectedClassId &&
                  !classSubjectsQuery.isLoading &&
                  !classSubjectsQuery.isError &&
                  classSubjects.length === 0 && (
                    <p className="mt-2 text-xs text-[var(--color-text-muted)]">
                      No active subjects are assigned to this class.
                    </p>
                  )}

                <div className="mt-2 flex items-center justify-between gap-2">
                  <span className="text-[10px] text-[var(--color-text-muted)]">
                    Page {subjectPage} of {subjectPageCount}
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setSubjectPage((current) => Math.max(1, current - 1))}
                      disabled={subjectPage <= 1 || classSubjectsQuery.isFetching}
                      className={`${secondaryButton} min-h-8 px-3 py-1.5 text-xs`}
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setSubjectPage((current) => Math.min(subjectPageCount, current + 1))
                      }
                      disabled={subjectPage >= subjectPageCount || classSubjectsQuery.isFetching}
                      className={`${secondaryButton} min-h-8 px-3 py-1.5 text-xs`}
                    >
                      Next
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)]/50 p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-[var(--color-text)]">
                  <Layers3 size={16} />
                  Whole-class term scope
                </div>
                <p className="mt-2 text-xs leading-5 text-[var(--color-text-muted)]">
                  Term calculation uses the selected class. It includes eligible
                  students across its sections and ranks students within their
                  applicable programme cohorts.
                </p>
              </div>
            )}
          </div>

          {selectedClassId && (
            <div className="rounded-xl border border-[var(--color-border)] p-3 sm:p-4">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
                    Class cohort
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[var(--color-text)]">
                    {selectedClass?.name ?? "Selected class"}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">
                    {mode === "SUBJECT"
                      ? selectedClassSubject?.programId
                        ? "This calculation follows the selected subject's programme cohort across the applicable sections of this class."
                        : "This calculation follows the shared subject cohort across the applicable sections of this class."
                      : "This calculation covers eligible students across the class sections. Overall positions are ranked within each applicable programme cohort."}
                    {" "}The current calculation API is class or class-subject scoped; it does not calculate one section in isolation.
                  </p>
                </div>
                <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[var(--color-surface-muted)] px-3 py-1.5 text-[10px] font-semibold text-[var(--color-text-muted)]">
                  <Users size={13} />
                  {sectionsQuery.isLoading
                    ? "Loading sections"
                    : sectionsQuery.isError
                      ? "Sections unavailable"
                      : `${sectionOptions.length} active section${sectionOptions.length === 1 ? "" : "s"}`}
                </span>
              </div>

              {sectionsQuery.isError && (
                <p className="mt-2 text-xs text-rose-600">
                  {sectionsQuery.error instanceof Error
                    ? sectionsQuery.error.message
                    : "Unable to load the class sections."}
                </p>
              )}

              {sectionOptions.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {sectionOptions.map((section) => (
                    <span
                      key={section.id}
                      className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-2.5 py-1 text-[10px] font-medium text-[var(--color-text-muted)]"
                    >
                      {section.name}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {selectedClassId && (
            <section className="overflow-hidden rounded-2xl border border-[var(--color-border)]">
              <div className="flex flex-col gap-3 border-b border-[var(--color-border)] p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]">
                    <Layers3 size={17} />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-[var(--color-text)]">
                      Grading configuration migration
                    </h3>
                    <p className="mt-1 max-w-3xl text-xs leading-5 text-[var(--color-text-muted)]">
                      Use this when a new grading configuration has replaced the one used for existing scores. It maps compatible component IDs, preserves saved marks, recalculates draft subject results and clears stale draft term summaries. It does not overwrite published results.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    migrationExecuteMutation.reset();
                    migrationPreviewMutation.mutate();
                  }}
                  disabled={!sessionId || !termId || migrationPreviewMutation.isPending || migrationExecuteMutation.isPending}
                  className={`${secondaryButton} w-full shrink-0 sm:w-auto`}
                >
                  {migrationPreviewMutation.isPending ? (
                    <LoaderCircle size={15} className="animate-spin" />
                  ) : (
                    <Search size={15} />
                  )}
                  {migrationPreviewMutation.isPending ? "Checking records…" : "Preview migration"}
                </button>
              </div>

              {migrationPreview && (
                <div className="space-y-4 p-4">
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
                        New active grading configuration
                      </p>
                      <p className="mt-1 text-sm font-semibold text-[var(--color-text)]">
                        {migrationPreview.activeGradingConfiguration.name}
                      </p>
                      <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                        {migrationPreview.academicSession.name} · {migrationPreview.term.name} · {migrationPreview.activeGradingConfiguration.entryMode}
                      </p>
                    </div>
                    <span className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-bold ${
                      migrationPreview.blockers.length
                        ? "bg-rose-500/10 text-rose-700 dark:text-rose-300"
                        : migrationPreview.needsMigration
                          ? "bg-amber-500/10 text-amber-700 dark:text-amber-300"
                          : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                    }`}>
                      {migrationPreview.blockers.length
                        ? "Migration blocked"
                        : migrationPreview.needsMigration
                          ? migrationPreview.canMigrate ? "Ready to migrate" : "Review required"
                          : "No migration needed"}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
                    {[
                      ["Affected subjects", migrationPreview.summary.affectedSubjects],
                      ["Score records", migrationPreview.summary.componentScoresToMigrate],
                      ["Subject results", migrationPreview.summary.subjectResultsToRecalculate],
                      ["Assessment links", migrationPreview.summary.assessmentSourcesToRemap],
                      ["Exam links", migrationPreview.summary.examSourcesToRemap],
                      ["Term summaries", migrationPreview.summary.draftTermResultsToRefresh],
                      ["Old configurations", migrationPreview.summary.previousConfigurations],
                    ].map(([label, value]) => (
                      <div key={label} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)]/40 px-3 py-2.5">
                        <p className="text-lg font-bold tabular-nums text-[var(--color-text)]">{value}</p>
                        <p className="mt-0.5 text-[10px] leading-4 text-[var(--color-text-muted)]">{label}</p>
                      </div>
                    ))}
                  </div>

                  {migrationPreview.subjects.some((subject) => subject.needsMigration) && (
                    <div className="overflow-hidden rounded-xl border border-[var(--color-border)]">
                      <div className="border-b border-[var(--color-border)] bg-[var(--color-surface-muted)]/40 px-3 py-2.5">
                        <p className="text-xs font-bold text-[var(--color-text)]">Subject component mappings</p>
                        <p className="mt-0.5 text-[10px] text-[var(--color-text-muted)]">
                          Components are paired by type and sequence. Maximum marks must remain the same; new weights are applied during recalculation.
                        </p>
                      </div>
                      <div className="divide-y divide-[var(--color-border)]">
                        {migrationPreview.subjects.filter((subject) => subject.needsMigration).map((subject) => (
                          <div key={subject.classSubjectId} className="space-y-2.5 p-3">
                            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                              <p className="text-xs font-semibold text-[var(--color-text)]">{subject.subjectName}</p>
                              <p className="text-[10px] text-[var(--color-text-muted)]">
                                {subject.componentScoresToMigrate} scores · {subject.affectedResultCount} result rows
                              </p>
                            </div>
                            {subject.componentMappings.length > 0 ? (
                              <div className="space-y-1.5">
                                {subject.componentMappings.map((mapping) => (
                                  <div key={mapping.fromComponentId} className="flex flex-col gap-1 rounded-lg bg-[var(--color-surface-muted)]/50 px-3 py-2 text-[10px] sm:flex-row sm:items-center sm:justify-between">
                                    <span className="min-w-0 text-[var(--color-text)]">
                                      {mapping.fromName} <span className="text-[var(--color-text-muted)]">→</span> <strong>{mapping.toName}</strong>
                                    </span>
                                    <span className="shrink-0 text-[var(--color-text-muted)]">
                                      Max {formatNumber(mapping.maximumMarks)} · Weight {formatNumber(mapping.previousWeight)}% → {formatNumber(mapping.activeWeight)}%
                                    </span>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="text-[10px] text-[var(--color-text-muted)]">No historical component mappings are required for this subject.</p>
                            )}
                            {subject.blockers.map((blocker, index) => (
                              <p key={`block-${index}`} className="flex items-start gap-2 text-[10px] leading-4 text-rose-700 dark:text-rose-300">
                                <CircleAlert size={13} className="mt-0.5 shrink-0" />{blocker}
                              </p>
                            ))}
                            {subject.warnings.map((warning, index) => (
                              <p key={`warning-${index}`} className="flex items-start gap-2 text-[10px] leading-4 text-amber-700 dark:text-amber-300">
                                <CircleAlert size={13} className="mt-0.5 shrink-0" />{warning}
                              </p>
                            ))}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {migrationPreview.blockers.length > 0 && (
                    <div role="alert" className="space-y-2 rounded-xl border border-rose-500/20 bg-rose-500/5 p-3">
                      <p className="flex items-center gap-2 text-xs font-bold text-rose-700 dark:text-rose-300">
                        <CircleAlert size={15} /> Resolve these issues before migration
                      </p>
                      {migrationPreview.blockers.map((blocker, index) => (
                        <p key={index} className="text-xs leading-5 text-rose-700 dark:text-rose-300">{blocker}</p>
                      ))}
                    </div>
                  )}

                  {migrationPreview.warnings.length > 0 && (
                    <div className="space-y-2 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3">
                      <p className="flex items-center gap-2 text-xs font-bold text-amber-700 dark:text-amber-300">
                        <CircleAlert size={15} /> Warnings to review
                      </p>
                      {migrationPreview.warnings.map((warning, index) => (
                        <p key={index} className="text-xs leading-5 text-amber-700 dark:text-amber-300">{warning}</p>
                      ))}
                    </div>
                  )}

                  {migrationPreview.needsMigration && migrationPreview.canMigrate && (
                    <div className="space-y-3 rounded-xl border border-[var(--color-border)] p-3">
                      <label className="flex items-start gap-2.5 text-xs leading-5 text-[var(--color-text)]">
                        <input
                          type="checkbox"
                          checked={migrationAcknowledged}
                          onChange={(event) => setMigrationAcknowledged(event.target.checked)}
                          className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--color-primary)]"
                        />
                        <span>
                          I understand that this migrates existing draft score records to the active component IDs, recalculates eligible draft subject results using the new grading rules, and invalidates draft term summaries so they can be recalculated. Published results are not changed.
                        </span>
                      </label>
                      <button
                        type="button"
                        onClick={() => migrationExecuteMutation.mutate()}
                        disabled={!migrationAcknowledged || migrationExecuteMutation.isPending || migrationPreviewMutation.isPending}
                        className={`${primaryButton} w-full sm:w-auto`}
                      >
                        {migrationExecuteMutation.isPending ? (
                          <LoaderCircle size={15} className="animate-spin" />
                        ) : (
                          <CheckCircle2 size={15} />
                        )}
                        {migrationExecuteMutation.isPending ? "Migrating draft records…" : "Confirm and migrate scores"}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {migrationPreviewMutation.isError && (
                <div role="alert" className="border-t border-rose-500/20 bg-rose-500/5 p-3 text-xs text-rose-700 dark:text-rose-300">
                  {migrationPreviewMutation.error instanceof Error
                    ? migrationPreviewMutation.error.message
                    : "Unable to preview the grading migration."}
                </div>
              )}
              {migrationExecuteMutation.isError && (
                <div role="alert" className="border-t border-rose-500/20 bg-rose-500/5 p-3 text-xs text-rose-700 dark:text-rose-300">
                  {migrationExecuteMutation.error instanceof Error
                    ? migrationExecuteMutation.error.message
                    : "Unable to execute the grading migration."}
                </div>
              )}
            </section>
          )}

          {migrationResult && (
            <section className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-700 dark:text-emerald-300" />
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-bold text-emerald-800 dark:text-emerald-200">Migration completed</h3>
                  <p className="mt-1 text-xs leading-5 text-emerald-800/90 dark:text-emerald-200/90">
                    {migrationResult.migratedComponentScores} score records were migrated; {migrationResult.remappedAssessmentSources} assessment links and {migrationResult.remappedExamSources} examination links were remapped; {migrationResult.recalculatedSubjects.length} subjects were recalculated; {migrationResult.refreshedDraftTermResults} draft term summaries were invalidated for a fresh calculation.
                  </p>
                  {migrationResult.incompleteStudents.length > 0 && (
                    <div className="mt-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3">
                      <p className="text-xs font-bold text-amber-800 dark:text-amber-200">
                        {migrationResult.incompleteStudents.length} student subject entry/entries remain incomplete
                      </p>
                      <p className="mt-1 text-[10px] leading-4 text-amber-800/90 dark:text-amber-200/90">
                        Review the missing components in Result Entry. These students were not recalculated until their required marks are available.
                      </p>
                      <div className="mt-2 space-y-1">
                        {migrationResult.incompleteStudents.slice(0, 8).map((student) => (
                          <p key={`${student.classSubjectId}:${student.studentId}`} className="text-[10px] text-amber-800 dark:text-amber-200">
                            {student.studentName} · {student.subjectName}: {student.missingComponents.join(", ") || "Missing score components"}
                          </p>
                        ))}
                        {migrationResult.incompleteStudents.length > 8 && (
                          <p className="text-[10px] text-amber-800 dark:text-amber-200">and {migrationResult.incompleteStudents.length - 8} more…</p>
                        )}
                      </div>
                    </div>
                  )}
                  <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
                    <button
                      type="button"
                      onClick={() => {
                        setMode("TERM");
                        setResult(null);
                        calculateMutation.reset();
                        setMigrationResult(null);
                      }}
                      className={`${primaryButton} w-full sm:w-auto`}
                    >
                      <Calculator size={15} />
                      Continue to term calculation
                    </button>
                    <Link to="/results/entry" className={`${secondaryButton} w-full sm:w-auto`}>
                      <BookOpen size={15} />
                      Review score entry
                    </Link>
                  </div>
                </div>
              </div>
            </section>
          )}

          <div className="flex flex-col gap-3 border-t border-[var(--color-border)] pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[var(--color-text)]">
                {mode === "SUBJECT"
                  ? "Subject calculation creates draft subject results."
                  : "Term calculation creates draft overall term results."}
              </p>
              <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">
                {mode === "SUBJECT"
                  ? "Students with missing component scores are listed as incomplete and are not included in subject rankings."
                  : "Students with missing compulsory subject results are listed as incomplete and are not included in term rankings."}
              </p>
            </div>

            <button
              type="button"
              onClick={() => calculateMutation.mutate()}
              disabled={!canCalculate}
              className={`${primaryButton} w-full shrink-0 sm:w-auto`}
            >
              {calculateMutation.isPending ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <Calculator size={16} />
              )}
              {calculateMutation.isPending
                ? "Calculating results…"
                : mode === "SUBJECT"
                  ? "Calculate subject results"
                  : "Calculate term results"}
            </button>
          </div>
        </div>
      </section>

      {calculateMutation.isError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-4 text-sm text-rose-700 dark:text-rose-300"
        >
          {calculateMutation.error instanceof Error
            ? calculateMutation.error.message
            : "Calculation failed. Please check the selected class and academic context."}
        </div>
      )}

      {result && (
        <section className="overflow-hidden rounded-2xl border" style={cardStyle}>
          <div className="border-b border-[var(--color-border)] p-4 sm:p-5">
            <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-start">
              <div className="min-w-0">
                <div className="inline-flex items-center gap-2 text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 size={17} />
                  <span className="text-xs font-bold">Calculation completed</span>
                </div>
                <h2 className="mt-2 text-lg font-bold text-[var(--color-text)]">
                  {isSubjectResult
                    ? `${result.subject.name} · ${result.class.name}`
                    : `${result.class.name} · Overall term results`}
                </h2>
                <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                  {result.academicSession.name} · {result.term.name} · {result.gradingConfiguration.name}
                </p>
                {!isSubjectResult && (
                  <p className="mt-2 inline-flex items-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-2.5 py-1.5 text-[10px] font-semibold text-[var(--color-text-muted)]">
                    Overall ranking: {(result as TermCalculationResult).rankingScope === "SECTION"
                      ? "within each section"
                      : "across all sections in the class"}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 sm:min-w-[260px]">
                <div className="rounded-xl bg-emerald-500/10 px-3 py-2.5">
                  <p className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                    Calculated
                  </p>
                  <p className="mt-1 text-xl font-bold tabular-nums text-emerald-800 dark:text-emerald-200">
                    {result.calculatedCount}
                  </p>
                </div>
                <div className="rounded-xl bg-amber-500/10 px-3 py-2.5">
                  <p className="text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                    Incomplete
                  </p>
                  <p className="mt-1 text-xl font-bold tabular-nums text-amber-800 dark:text-amber-200">
                    {result.incompleteCount}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {result.incompleteStudents.length > 0 && (
            <div className="border-b border-amber-500/20 bg-amber-500/5 p-4 sm:p-5">
              <div className="flex items-start gap-2 text-amber-800 dark:text-amber-300">
                <CircleAlert size={17} className="mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-bold">
                    {result.incompleteCount} student{result.incompleteCount === 1 ? "" : "s"} need attention
                  </p>
                  <p className="mt-1 text-xs leading-5">
                    Review the missing components or compulsory subjects, complete
                    the score entry, then run the calculation again.
                  </p>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-3">
                {result.incompleteStudents.map((student) => {
                  const missingItems = [
                    ...(student.missingComponents ?? []),
                    ...(student.missingSubjects ?? []),
                  ];

                  return (
                    <div
                      key={student.studentId}
                      className="rounded-xl border border-amber-500/20 bg-[var(--color-surface)] p-3"
                    >
                      <p className="text-xs font-semibold text-[var(--color-text)]">
                        {student.studentName}
                      </p>
                      <p className="mt-0.5 text-[10px] text-[var(--color-text-muted)]">
                        {student.admissionNumber}
                      </p>
                      {missingItems.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {missingItems.map((item) => (
                            <span
                              key={`${student.studentId}-${item}`}
                              className="rounded-md bg-amber-500/10 px-2 py-1 text-[10px] text-amber-800 dark:text-amber-300"
                            >
                              {item}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="mt-3">
                <Link
                  to="/results/entry"
                  className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-amber-500/30 px-3 py-2 text-xs font-semibold text-amber-800 transition hover:bg-amber-500/10 dark:text-amber-300"
                >
                  Return to score entry
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-xs">
              <thead className="bg-[var(--color-surface-muted)] text-[10px] uppercase tracking-wide text-[var(--color-text-muted)]">
                <tr>
                  <th className="px-4 py-3">S/N</th>
                  <th className="px-4 py-3">Student</th>
                  {isSubjectResult ? (
                    <>
                      <th className="px-4 py-3 text-right">Assessment</th>
                      <th className="px-4 py-3 text-right">Examination</th>
                      <th className="px-4 py-3 text-right">Final %</th>
                    </>
                  ) : (
                    <>
                      <th className="px-4 py-3 text-right">Total score</th>
                      <th className="px-4 py-3 text-right">Average</th>
                      <th className="px-4 py-3 text-center">Subjects</th>
                      <th className="px-4 py-3 text-center">Pass / Fail</th>
                    </>
                  )}
                  <th className="px-4 py-3">Grade</th>
                  <th className="px-4 py-3">Position</th>
                  <th className="px-4 py-3">Remark</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[var(--color-border)]">
                {result.results.map((row, index) => (
                  <tr key={row.studentId} className="transition hover:bg-[var(--color-surface-muted)]/60">
                    <td className="px-4 py-3 text-[var(--color-text-muted)]">
                      {index + 1}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[var(--color-text)]">
                        {row.studentName}
                      </p>
                      <p className="mt-0.5 text-[10px] text-[var(--color-text-muted)]">
                        {row.admissionNumber}
                      </p>
                    </td>

                    {isSubjectResult ? (
                      <>
                        <td className="px-4 py-3 text-right tabular-nums">
                          {formatNumber(
                            (row as SubjectCalculationResult["results"][number])
                              .assessmentContribution,
                          )}
                          %
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums">
                          {formatNumber(
                            (row as SubjectCalculationResult["results"][number])
                              .examContribution,
                          )}
                          %
                        </td>
                        <td className="px-4 py-3 text-right font-semibold tabular-nums text-[var(--color-text)]">
                          {formatNumber(
                            (row as SubjectCalculationResult["results"][number])
                              .finalPercentage,
                          )}
                          %
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="px-4 py-3 text-right tabular-nums">
                          {formatNumber(
                            (row as TermCalculationResult["results"][number]).totalScore,
                          )}
                        </td>
                        <td className="px-4 py-3 text-right font-semibold tabular-nums text-[var(--color-text)]">
                          {formatNumber(
                            (row as TermCalculationResult["results"][number]).averageScore,
                          )}
                          %
                        </td>
                        <td className="px-4 py-3 text-center tabular-nums">
                          {(row as TermCalculationResult["results"][number]).totalSubjects}
                        </td>
                        <td className="px-4 py-3 text-center tabular-nums">
                          <span className="text-emerald-700 dark:text-emerald-300">
                            {(row as TermCalculationResult["results"][number]).passedSubjects}
                          </span>
                          <span className="px-1 text-[var(--color-text-muted)]">/</span>
                          <span className="text-rose-700 dark:text-rose-300">
                            {(row as TermCalculationResult["results"][number]).failedSubjects}
                          </span>
                        </td>
                      </>
                    )}

                    <td className="px-4 py-3 font-bold text-[var(--color-text)]">
                      {row.grade}
                    </td>
                    <td className="px-4 py-3 tabular-nums">
                      {row.position ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-[var(--color-text-muted)]">
                      {row.remark || "—"}
                    </td>
                  </tr>
                ))}

                {result.results.length === 0 && (
                  <tr>
                    <td
                      colSpan={isSubjectResult ? 8 : 9}
                      className="px-4 py-10 text-center text-xs text-[var(--color-text-muted)]"
                    >
                      No complete results were available to display for this calculation.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-3 border-t border-[var(--color-border)] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <p className="text-xs leading-5 text-[var(--color-text-muted)]">
              These are draft calculations. Review the incomplete records before
              submitting eligible results for approval.
            </p>
            <Link to="/results/publication" className={`${primaryButton} w-full sm:w-auto`}>
              Continue to review & publication
              <ArrowRight size={15} />
            </Link>
          </div>
        </section>
      )}
    </main>
  );
}
