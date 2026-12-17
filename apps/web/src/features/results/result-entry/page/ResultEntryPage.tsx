// import { useEffect, useMemo, useState } from "react";
// import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
// import {
//   AlertCircle,
//   ArrowLeft,
//   ArrowRight,
//   BookOpen,
//   CheckCircle2,
//   ChevronRight,
//   GraduationCap,
//   Info,
//   Layers3,
//   LoaderCircle,
//   RefreshCw,
//   Save,
//   Search,
//   Sparkles,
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
//   AutomaticSyncResult,
//   ClassSubjectOption,
//   ResultEntryComponent,
//   ResultEntrySheet,
// } from "../types/result-entry.types";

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

// type DraftScores = Record<string, Record<string, string>>;

// function fullName(student: {
//   firstName: string;
//   middleName: string | null;
//   lastName: string;
// }) {
//   return [student.firstName, student.middleName, student.lastName]
//     .filter(Boolean)
//     .join(" ");
// }

// function formatScore(value: number | null | undefined) {
//   if (value === null || value === undefined) return "—";
//   return Number.isInteger(value) ? String(value) : value.toFixed(2);
// }

// function sourceLabel(source: "MANUAL" | "AUTOMATIC" | null) {
//   if (source === "AUTOMATIC") return "Synchronized";
//   if (source === "MANUAL") return "Manual";
//   return "Not entered";
// }

// function canEditComponent(
//   component: ResultEntryComponent,
//   mode: "MANUAL" | "AUTOMATIC" | "HYBRID",
// ) {
//   if (mode === "AUTOMATIC") return false;
//   if (component.entrySource === "AUTOMATIC") return false;
//   if (mode === "HYBRID" && component.type === "EXAM") return false;
//   return true;
// }

// function ModeBadge({ mode }: { mode: "MANUAL" | "AUTOMATIC" | "HYBRID" }) {
//   const styles = {
//     MANUAL: "bg-blue-500/10 text-blue-700 dark:text-blue-300",
//     AUTOMATIC: "bg-violet-500/10 text-violet-700 dark:text-violet-300",
//     HYBRID: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
//   };
//   return (
//     <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${styles[mode]}`}>
//       {mode} entry
//     </span>
//   );
// }

// export default function ResultEntryPage() {
//   const queryClient = useQueryClient();
//   const { academicSessionId, selectedSession, selectedTerm } = useAcademicContext();
//   const sessionId = selectedSession?.id ?? academicSessionId ?? "";
//   const termId = selectedTerm?.id ?? "";

//   const [classSearch, setClassSearch] = useState("");
//   const [classPage, setClassPage] = useState(1);
//   const [selectedClassId, setSelectedClassId] = useState("");
//   const [selectedSectionId, setSelectedSectionId] = useState("");
//   const [subjectSearch, setSubjectSearch] = useState("");
//   const [subjectPage, setSubjectPage] = useState(1);
//   const [classSubjectId, setClassSubjectId] = useState("");
//   const [studentSearch, setStudentSearch] = useState("");
//   const [studentPage, setStudentPage] = useState(1);
//   const [draftScores, setDraftScores] = useState<DraftScores>({});
//   const [showSyncDetails, setShowSyncDetails] = useState(false);
//   const [lastSync, setLastSync] = useState<AutomaticSyncResult | null>(null);

//   // Result Entry follows the school's existing academic hierarchy:
//   // AcademicClass (e.g. JSS 1) -> Section/Arm (e.g. A, B, C) -> ClassSubject.
//   const classesQuery = useAcademicClasses({
//     search: classSearch.trim() || undefined,
//     isActive: true,
//     page: classPage,
//     limit: PAGE_SIZE,
//   });
//   const classOptions = classesQuery.data?.items ?? [];
//   const classPagination = classesQuery.data?.pagination;
//   const classPageCount = Math.max(1, classPagination?.totalPages ?? 1);
//   const paginatedClasses = classOptions;
//   const selectedClassQuery = useAcademicClassById(selectedClassId);
//   const selectedClass = selectedClassQuery.data ?? classOptions.find((item) => item.id === selectedClassId);

//   const sectionsQuery = useAcademicSections({
//     classId: selectedClassId || undefined,
//     isActive: true,
//     page: 1,
//     limit: 100,
//   });
//   const sectionOptions = sectionsQuery.data?.items ?? [];
//   const selectedSection = sectionOptions.find((item) => item.id === selectedSectionId);

//   const classSubjectsQuery = useClassSubjects({
//     classId: selectedClassId || undefined,
//     search: subjectSearch.trim() || undefined,
//     isActive: true,
//     page: subjectPage,
//     limit: PAGE_SIZE,
//   });
//   const classSubjects = (classSubjectsQuery.data?.items ?? []) as ClassSubjectOption[];
//   const subjectPagination = classSubjectsQuery.data?.pagination;
//   const selectedClassSubject = classSubjects.find((item) => item.id === classSubjectId);

//   const sectionContextReady = Boolean(selectedClassId && selectedSectionId && selectedSection);

//   useEffect(() => {
//     setSelectedSectionId("");
//     setClassSubjectId("");
//     setSubjectSearch("");
//     setSubjectPage(1);
//     setStudentSearch("");
//     setStudentPage(1);
//     setDraftScores({});
//     setLastSync(null);
//     setShowSyncDetails(false);
//   }, [selectedClassId]);

//   useEffect(() => {
//     setClassSubjectId("");
//     setStudentSearch("");
//     setStudentPage(1);
//     setDraftScores({});
//     setLastSync(null);
//     setShowSyncDetails(false);
//   }, [selectedSectionId]);

//   const sheetQueryKey = useMemo(
//     () => ["results", "entry-sheet", sessionId, termId, classSubjectId] as const,
//     [sessionId, termId, classSubjectId],
//   );

//   const sheetQuery = useQuery({
//     queryKey: sheetQueryKey,
//     enabled: Boolean(sessionId && termId && classSubjectId && sectionContextReady),
//     queryFn: async () => {
//       const params = new URLSearchParams({ classSubjectId });
//       if (sessionId) params.set("academicSessionId", sessionId);
//       if (termId) params.set("termId", termId);
//       const response = await api<ApiResponse<ResultEntrySheet>>(
//         `/results/entry/entry-sheet?${params.toString()}`,
//         { method: "GET" },
//       );
//       return response.data;
//     },
//     staleTime: 0,
//   });

//   const sheet = sheetQuery.data;
//   const components = sheet?.gradingConfiguration.components ?? [];
//   const mode = sheet?.gradingConfiguration.entryMode;

//   // The current entry-sheet API returns the complete class-subject cohort.
//   // Filter it to the selected arm in the UI so the teacher works only with
//   // students enrolled in that section.
//   const sectionRows = useMemo(
//     () => (sheet?.rows ?? []).filter((row) => row.section?.id === selectedSectionId),
//     [sheet?.rows, selectedSectionId],
//   );
//   const filteredStudentRows = useMemo(() => {
//     const term = studentSearch.trim().toLowerCase();
//     if (!term) return sectionRows;
//     return sectionRows.filter((row) =>
//       `${row.student.firstName} ${row.student.middleName ?? ""} ${row.student.lastName} ${row.student.admissionNumber}`
//         .toLowerCase()
//         .includes(term),
//     );
//   }, [sectionRows, studentSearch]);
//   const studentPageCount = Math.max(1, Math.ceil(filteredStudentRows.length / PAGE_SIZE));
//   const paginatedStudentRows = filteredStudentRows.slice(
//     (studentPage - 1) * PAGE_SIZE,
//     studentPage * PAGE_SIZE,
//   );
//   const sectionSummary = {
//     totalStudents: sectionRows.length,
//     completeEntries: sectionRows.filter((row) => row.isComplete).length,
//     incompleteEntries: sectionRows.filter((row) => !row.isComplete).length,
//     publishedResults: sectionRows.filter((row) => row.resultStatus === "PUBLISHED").length,
//   };

//   useEffect(() => {
//     setDraftScores({});
//     setLastSync(null);
//     setShowSyncDetails(false);
//   }, [classSubjectId, selectedSectionId, sessionId, termId, sheet?.gradingConfiguration.id]);

//   const saveMutation = useMutation({
//     mutationFn: async (rows: Array<{
//       studentId: string;
//       components: Array<{ gradingComponentId: string; score: number | null }>;
//     }>) => {
//       if (!classSubjectId || !sessionId || !termId || !selectedSectionId) {
//         throw new Error("Select an academic session, term, class, arm and subject first.");
//       }
//       return api<ApiResponse<ResultEntrySheet>>("/results/entry/entry-sheet", {
//         method: "PUT",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           classSubjectId,
//           academicSessionId: sessionId,
//           termId,
//           rows,
//         }),
//       });
//     },
//     onSuccess: async (response) => {
//       toast.success(response.message || "Result scores saved successfully.");
//       setDraftScores({});
//       await queryClient.invalidateQueries({ queryKey: sheetQueryKey });
//     },
//     onError: (error) => {
//       toast.error(error instanceof Error ? error.message : "Unable to save result scores.");
//     },
//   });

//   const syncMutation = useMutation({
//     mutationFn: async () => {
//       if (!classSubjectId || !sessionId || !termId || !selectedSectionId) {
//         throw new Error("Select an academic session, term, class, arm and subject first.");
//       }
//       return api<ApiResponse<AutomaticSyncResult>>(
//         "/results/entry/entry-sheet/synchronize",
//         {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify({
//             classSubjectId,
//             academicSessionId: sessionId,
//             termId,
//           }),
//         },
//       );
//     },
//     onSuccess: async (response) => {
//       setLastSync(response.data);
//       setShowSyncDetails(true);
//       toast.success(response.message || "Automatic scores synchronized.");
//       await queryClient.invalidateQueries({ queryKey: sheetQueryKey });
//     },
//     onError: (error) => {
//       toast.error(error instanceof Error ? error.message : "Unable to synchronize scores.");
//     },
//   });

//   function changeScore(studentId: string, componentId: string, value: string) {
//     setDraftScores((current) => ({
//       ...current,
//       [studentId]: {
//         ...current[studentId],
//         [componentId]: value,
//       },
//     }));
//   }

//   const saveRows = useMemo(() => {
//     return Object.entries(draftScores)
//       .map(([studentId, scores]) => ({
//         studentId,
//         components: Object.entries(scores).map(([gradingComponentId, raw]) => ({
//           gradingComponentId,
//           score: raw.trim() === "" ? null : Number(raw),
//         })),
//       }))
//       .filter((row) => row.components.length > 0);
//   }, [draftScores]);

//   const invalidDraft = useMemo(() => {
//     for (const row of saveRows) {
//       for (const item of row.components) {
//         const component = components.find((candidate) => candidate.id === item.gradingComponentId);
//         if (!component) return true;
//         if (item.score !== null && (!Number.isFinite(item.score) || item.score < 0 || item.score > component.maximumMarks)) {
//           return true;
//         }
//       }
//     }
//     return false;
//   }, [saveRows, components]);

//   const dirtyCount = saveRows.reduce((sum, row) => sum + row.components.length, 0);
//   const syncAllowed = mode === "AUTOMATIC" || mode === "HYBRID";
//   const sheetReadOnly = Boolean(sheet && (!sheet.isWritable || sheet.gradingConfiguration.status !== "ACTIVE"));

//   function componentValue(studentId: string, componentId: string, stored: number | null) {
//     const draft = draftScores[studentId]?.[componentId];
//     return draft !== undefined ? draft : stored === null ? "" : String(stored);
//   }

//   return (
//     <main className="mx-auto w-full max-w-[1600px] space-y-6 px-3 pb-10 sm:px-6 lg:px-8">
//       <div>
//         <Link to="/results" className="inline-flex min-h-9 items-center gap-2 text-xs font-semibold text-[var(--color-text-muted)] transition hover:text-[var(--color-primary)]">
//           <ArrowLeft size={15} /> Back to Results
//         </Link>
//         <div className="mt-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
//           <div>
//             <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--color-primary)]">Results Management / Score Capture</p>
//             <h1 className="mt-1 text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">Result Entry</h1>
//             <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--color-text-muted)]">
//               Choose a class, select its section or arm, and open a subject to manage only the students enrolled in that group.
//             </p>
//           </div>
//           <Link to="/results/calculations" className={`${secondaryButton} shrink-0`}>
//             Continue to calculations <ArrowRight size={15} />
//           </Link>
//         </div>
//       </div>

//       <section className="rounded-2xl border p-4 sm:p-5" style={cardStyle}>
//         <div className="mb-3">
//           <h2 className="text-sm font-bold text-[var(--color-text)]">Academic period</h2>
//           <p className="mt-1 text-xs text-[var(--color-text-muted)]">Choose the session and term before selecting a class group.</p>
//         </div>
//         <AcademicContextSelector />
//       </section>

//       <section className="rounded-2xl border p-4 sm:p-5" style={cardStyle}>
//         <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
//           <div>
//             <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-primary)]">Step 1 of 3</p>
//             <h2 className="mt-1 text-base font-bold text-[var(--color-text)]">Select a class</h2>
//             <p className="mt-1 text-xs text-[var(--color-text-muted)]">Start with the academic class level, such as JSS 1, JSS 2 or SS 1.</p>
//           </div>
//           <div className="relative w-full sm:max-w-xs">
//             <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
//             <input
//               value={classSearch}
//               onChange={(event) => { setClassSearch(event.target.value); setClassPage(1); }}
//               placeholder="Find a class..."
//               className={`${inputClass} pl-9`}
//               style={inputStyle}
//               aria-label="Search classes"
//             />
//           </div>
//         </div>

//         {classesQuery.isLoading ? (
//           <div className="flex items-center justify-center gap-2 py-10 text-sm text-[var(--color-text-muted)]"><LoaderCircle size={18} className="animate-spin" /> Loading classes…</div>
//         ) : classesQuery.isError ? (
//           <div className="mt-4 rounded-xl border border-rose-500/20 bg-rose-500/5 p-4 text-xs text-rose-700 dark:text-rose-300">Unable to load academic classes. {classesQuery.error instanceof Error ? classesQuery.error.message : "Please refresh and try again."}</div>
//         ) : classOptions.length === 0 ? (
//           <div className="mt-4 rounded-xl border border-dashed p-8 text-center text-xs text-[var(--color-text-muted)]">No active classes match your search.</div>
//         ) : (
//           <>
//             <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
//               {paginatedClasses.map((academicClass) => {
//                 const active = selectedClassId === academicClass.id;
//                 return (
//                   <button
//                     key={academicClass.id}
//                     type="button"
//                     onClick={() => setSelectedClassId(academicClass.id)}
//                     aria-pressed={active}
//                     className={`flex min-h-[104px] items-start justify-between gap-3 rounded-xl border p-4 text-left transition ${active ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)] ring-2 ring-[var(--color-primary)]/10" : "border-[var(--color-border)] hover:border-[var(--color-primary)]/50 hover:bg-[var(--color-surface-muted)]"}`}
//                   >
//                     <span className="flex min-w-0 items-start gap-3">
//                       <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-surface-muted)] text-[var(--color-primary)]"><GraduationCap size={20} /></span>
//                       <span className="min-w-0">
//                         <span className="block truncate text-sm font-bold text-[var(--color-text)]">{academicClass.name}</span>
//                         <span className="mt-1 block text-[10px] text-[var(--color-text-muted)]">{academicClass.code}</span>
//                       </span>
//                     </span>
//                     {active ? <CheckCircle2 size={18} className="shrink-0 text-[var(--color-primary)]" /> : <ChevronRight size={18} className="shrink-0 text-[var(--color-text-muted)]" />}
//                   </button>
//                 );
//               })}
//             </div>
//             <div className="mt-4 flex items-center justify-between gap-3 border-t border-[var(--color-border)] pt-3">
//               <p className="text-[11px] text-[var(--color-text-muted)]">{classPagination?.total ?? classOptions.length} active class(es)</p>
//               <div className="flex items-center gap-2">
//                 <button type="button" className={`${secondaryButton} min-h-8 px-3 py-1.5 text-xs`} disabled={classPage <= 1 || classesQuery.isFetching} onClick={() => setClassPage((current) => Math.max(1, current - 1))}>Previous</button>
//                 <span className="text-[11px] text-[var(--color-text-muted)]">{classPage} / {classPageCount}</span>
//                 <button type="button" className={`${secondaryButton} min-h-8 px-3 py-1.5 text-xs`} disabled={classPage >= classPageCount || classesQuery.isFetching} onClick={() => setClassPage((current) => Math.min(classPageCount, current + 1))}>Next</button>
//               </div>
//             </div>
//           </>
//         )}
//       </section>

//       {selectedClass && (
//         <section className="rounded-2xl border p-4 sm:p-5" style={cardStyle}>
//           <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
//             <div>
//               <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-primary)]">Step 2 of 3</p>
//               <h2 className="mt-1 text-base font-bold text-[var(--color-text)]">Choose a section / arm</h2>
//               <p className="mt-1 text-xs text-[var(--color-text-muted)]">{selectedClass.name} · Choose the specific arm whose students' results you want to manage.</p>
//             </div>
//             <button type="button" onClick={() => { setSelectedClassId(""); setSelectedSectionId(""); setClassSubjectId(""); }} className={`${secondaryButton} shrink-0`}>
//               Change class
//             </button>
//           </div>

//           {sectionsQuery.isLoading ? (
//             <div className="flex items-center justify-center gap-2 py-8 text-sm text-[var(--color-text-muted)]"><LoaderCircle size={18} className="animate-spin" /> Loading sections…</div>
//           ) : sectionsQuery.isError ? (
//             <div className="mt-4 rounded-xl border border-rose-500/20 bg-rose-500/5 p-4 text-xs text-rose-700 dark:text-rose-300">Unable to load sections for this class. {sectionsQuery.error instanceof Error ? sectionsQuery.error.message : "Please retry."}</div>
//           ) : sectionOptions.length === 0 ? (
//             <div className="mt-4 rounded-xl border border-dashed p-6 text-center">
//               <Layers3 size={24} className="mx-auto text-[var(--color-text-muted)]" />
//               <p className="mt-2 text-sm font-semibold text-[var(--color-text)]">No active sections found</p>
//               <p className="mt-1 text-xs text-[var(--color-text-muted)]">Create or activate the class arms before entering results for this class.</p>
//               <Link to={`/classes/sections?classId=${encodeURIComponent(selectedClass.id)}`} className="mt-3 inline-flex text-xs font-semibold text-[var(--color-primary)]">Manage class sections <ArrowRight size={13} className="ml-1" /></Link>
//             </div>
//           ) : (
//             <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
//               {sectionOptions.map((section) => {
//                 const active = selectedSectionId === section.id;
//                 return (
//                   <button
//                     key={section.id}
//                     type="button"
//                     onClick={() => setSelectedSectionId(section.id)}
//                     aria-pressed={active}
//                     className={`flex min-h-[96px] items-start justify-between gap-3 rounded-xl border p-4 text-left transition ${active ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)] ring-2 ring-[var(--color-primary)]/10" : "border-[var(--color-border)] hover:border-[var(--color-primary)]/50 hover:bg-[var(--color-surface-muted)]"}`}
//                   >
//                     <span className="flex min-w-0 items-start gap-3">
//                       <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-surface-muted)] text-[var(--color-primary)]"><Users size={19} /></span>
//                       <span className="min-w-0">
//                         <span className="block truncate text-sm font-bold text-[var(--color-text)]">{selectedClass.name} {section.name}</span>
//                         <span className="mt-1 block text-[10px] text-[var(--color-text-muted)]">Arm {section.code || section.name}</span>
//                       </span>
//                     </span>
//                     {active ? <CheckCircle2 size={18} className="shrink-0 text-[var(--color-primary)]" /> : <ChevronRight size={18} className="shrink-0 text-[var(--color-text-muted)]" />}
//                   </button>
//                 );
//               })}
//             </div>
//           )}
//         </section>
//       )}

//       {sectionContextReady && (
//         <section className="rounded-2xl border p-4 sm:p-5" style={cardStyle}>
//           <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
//             <div>
//               <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-primary)]">Step 3 of 3</p>
//               <h2 className="mt-1 text-base font-bold text-[var(--color-text)]">Select a subject</h2>
//               <p className="mt-1 text-xs text-[var(--color-text-muted)]">{selectedClass?.name} · {selectedSection?.name} · Choose a subject to open its student score sheet.</p>
//             </div>
//             <button type="button" onClick={() => { setSelectedSectionId(""); setClassSubjectId(""); }} className={`${secondaryButton} shrink-0`}>
//               Change arm
//             </button>
//           </div>
//           <div className="relative mt-4 max-w-md">
//             <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
//             <input
//               value={subjectSearch}
//               onChange={(event) => { setSubjectSearch(event.target.value); setSubjectPage(1); setClassSubjectId(""); }}
//               placeholder="Search subjects in this class..."
//               className={`${inputClass} pl-9`}
//               style={inputStyle}
//               aria-label="Search subjects"
//             />
//           </div>
//           {classSubjectsQuery.isLoading ? (
//             <div className="flex items-center justify-center gap-2 py-8 text-sm text-[var(--color-text-muted)]"><LoaderCircle size={18} className="animate-spin" /> Loading class subjects…</div>
//           ) : classSubjectsQuery.isError ? (
//             <div className="mt-4 rounded-xl border border-rose-500/20 bg-rose-500/5 p-4 text-xs text-rose-700 dark:text-rose-300">Unable to load subjects. {classSubjectsQuery.error instanceof Error ? classSubjectsQuery.error.message : "Please retry."}</div>
//           ) : classSubjects.length === 0 ? (
//             <div className="mt-4 rounded-xl border border-dashed p-8 text-center text-xs text-[var(--color-text-muted)]">No active subjects are assigned to {selectedClass?.name}.</div>
//           ) : (
//             <>
//               <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
//                 {classSubjects.map((item) => {
//                   const active = classSubjectId === item.id;
//                   return (
//                     <button
//                       key={item.id}
//                       type="button"
//                       onClick={() => setClassSubjectId(item.id)}
//                       aria-pressed={active}
//                       className={`flex min-h-[100px] items-start justify-between gap-3 rounded-xl border p-4 text-left transition ${active ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)] ring-2 ring-[var(--color-primary)]/10" : "border-[var(--color-border)] hover:border-[var(--color-primary)]/50 hover:bg-[var(--color-surface-muted)]"}`}
//                     >
//                       <span className="flex min-w-0 items-start gap-3">
//                         <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-surface-muted)] text-[var(--color-primary)]"><BookOpen size={19} /></span>
//                         <span className="min-w-0">
//                           <span className="block truncate text-sm font-bold text-[var(--color-text)]">{item.subject?.name ?? "Subject"}</span>
//                           <span className="mt-1 block text-[10px] text-[var(--color-text-muted)]">{item.subject?.code ?? "No subject code"}</span>
//                           {item.isCompulsory !== undefined && (
//                             <span className="mt-1 block text-[10px] text-[var(--color-text-muted)]">
//                               {item.isCompulsory ? "Compulsory subject" : "Elective subject"}
//                             </span>
//                           )}
//                         </span>
//                       </span>
//                       {active ? <CheckCircle2 size={18} className="shrink-0 text-[var(--color-primary)]" /> : <ChevronRight size={18} className="shrink-0 text-[var(--color-text-muted)]" />}
//                     </button>
//                   );
//                 })}
//               </div>
//               <div className="mt-4 flex items-center justify-between gap-3 border-t border-[var(--color-border)] pt-3">
//                 <p className="text-[11px] text-[var(--color-text-muted)]">{subjectPagination?.total ?? classSubjects.length} subject assignment(s)</p>
//                 <div className="flex items-center gap-2">
//                   <button type="button" className={`${secondaryButton} min-h-8 px-3 py-1.5 text-xs`} disabled={subjectPage <= 1 || classSubjectsQuery.isFetching} onClick={() => setSubjectPage((current) => Math.max(1, current - 1))}>Previous</button>
//                   <span className="text-[11px] text-[var(--color-text-muted)]">{subjectPage} / {Math.max(1, subjectPagination?.totalPages ?? 1)}</span>
//                   <button type="button" className={`${secondaryButton} min-h-8 px-3 py-1.5 text-xs`} disabled={subjectPage >= (subjectPagination?.totalPages ?? 1) || classSubjectsQuery.isFetching} onClick={() => setSubjectPage((current) => current + 1)}>Next</button>
//                 </div>
//               </div>
//             </>
//           )}
//         </section>
//       )}

//       {(!sessionId || !termId) && (
//         <div className="flex items-start gap-3 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm text-amber-800 dark:text-amber-300">
//           <AlertCircle size={18} className="mt-0.5 shrink-0" />
//           <div><p className="font-semibold">Select an academic session and term</p><p className="mt-1 text-xs leading-5">Result entry requires a specific academic period. Choose both above before opening a score sheet.</p></div>
//         </div>
//       )}

//       {sheetQuery.isLoading && (
//         <div className="rounded-2xl border p-10 text-center text-sm text-[var(--color-text-muted)]" style={cardStyle}>
//           <LoaderCircle className="mx-auto mb-2 animate-spin" size={22} /> Loading the result-entry sheet…
//         </div>
//       )}

//       {sheetQuery.isError && (
//         <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-5 text-sm text-rose-700 dark:text-rose-300">
//           <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
//             <div><p className="font-semibold">Unable to load the result-entry sheet</p><p className="mt-1 text-xs">{sheetQuery.error instanceof Error ? sheetQuery.error.message : "Check the academic context, grading configuration and access permissions."}</p></div>
//             <button type="button" className={secondaryButton} onClick={() => void sheetQuery.refetch()}><RefreshCw size={14} /> Retry</button>
//           </div>
//         </div>
//       )}

//       {sheet && sectionContextReady && selectedClassSubject && (
//         <>
//           <section className="rounded-2xl border p-4 sm:p-5" style={cardStyle}>
//             <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
//               <div className="min-w-0">
//                 <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-primary)]">{sheet.classSubject.class.name} · {selectedSection?.name ?? "Section"} · {sheet.classSubject.subject.code ?? "Subject"}</p>
//                 <h2 className="mt-1 text-xl font-bold text-[var(--color-text)]">{sheet.classSubject.subject.name}</h2>
//                 <p className="mt-1 text-xs text-[var(--color-text-muted)]">{sheet.academicSession.name} · {sheet.term.name} · {sheet.gradingConfiguration.name}</p>
//                 <p className="mt-2 text-[11px] text-[var(--color-text-muted)]">This view shows students enrolled in {selectedClass?.name} {selectedSection?.name}. Scores are saved against each student's existing class-subject result record.</p>
//               </div>
//               <div className="flex flex-wrap items-center gap-2">
//                 <button type="button" className={`${secondaryButton} min-h-8 px-3 py-1.5 text-xs`} onClick={() => setClassSubjectId("")}>Change subject</button>
//                 <ModeBadge mode={sheet.gradingConfiguration.entryMode} />
//                 <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${sheetReadOnly ? "bg-slate-500/10 text-slate-600 dark:text-slate-300" : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"}`}>
//                   {sheetReadOnly ? "Read only" : "Editable"}
//                 </span>
//               </div>
//             </div>

//             <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
//               {components.map((component) => (
//                 <div key={component.id} className="rounded-xl border p-3" style={{ borderColor: "var(--color-border)", backgroundColor: "var(--color-surface-muted, rgba(148,163,184,.08))" }}>
//                   <div className="flex items-start justify-between gap-2">
//                     <p className="text-xs font-semibold text-[var(--color-text)]">{component.name}</p>
//                     <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase ${component.entrySource === "AUTOMATIC" ? "bg-violet-500/10 text-violet-700 dark:text-violet-300" : "bg-blue-500/10 text-blue-700 dark:text-blue-300"}`}>
//                       {component.entrySource}
//                     </span>
//                   </div>
//                   <p className="mt-2 text-[11px] text-[var(--color-text-muted)]">Max {formatScore(component.maximumMarks)} · Weight {formatScore(component.weight)}%</p>
//                   <p className="mt-1 text-[10px] text-[var(--color-text-subtle)]">{component.mappedSourceCount} mapped source record(s)</p>
//                 </div>
//               ))}
//             </div>

//             <div className="mt-4 grid grid-cols-2 gap-3 xl:grid-cols-4">
//               {[
//                 { label: "Students in this arm", value: sectionSummary.totalStudents, tone: "text-[var(--color-text)]" },
//                 { label: "Complete entries", value: sectionSummary.completeEntries, tone: "text-emerald-700 dark:text-emerald-300" },
//                 { label: "Incomplete entries", value: sectionSummary.incompleteEntries, tone: "text-amber-700 dark:text-amber-300" },
//                 { label: "Published results", value: sectionSummary.publishedResults, tone: "text-violet-700 dark:text-violet-300" },
//               ].map((stat) => (
//                 <div key={stat.label} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-3">
//                   <p className="text-[10px] font-semibold text-[var(--color-text-muted)]">{stat.label}</p>
//                   <p className={`mt-1 text-xl font-bold tabular-nums ${stat.tone}`}>{stat.value}</p>
//                 </div>
//               ))}
//             </div>

//             <div className="mt-4 flex flex-col gap-3 rounded-xl border border-[var(--color-border)] p-3 sm:flex-row sm:items-center sm:justify-between">
//               <div className="flex items-start gap-2 text-xs text-[var(--color-text-muted)]">
//                 <Info size={16} className="mt-0.5 shrink-0" />
//                 <p>
//                   {mode === "MANUAL" && "All components are entered by staff."}
//                   {mode === "HYBRID" && "CA components are entered manually. Examination scores are imported from finalized published examination records."}
//                   {mode === "AUTOMATIC" && "All components are populated from linked published assessments and finalized examinations. Manual score fields are locked."}
//                   {" "}Automatic synchronization currently runs for the entire class-subject cohort; this screen filters the displayed students to the selected arm.
//                 </p>
//               </div>
//               {syncAllowed && (
//                 <button type="button" onClick={() => syncMutation.mutate()} disabled={!sheet.isWritable || sheet.gradingConfiguration.status !== "ACTIVE" || syncMutation.isPending} className={`${secondaryButton} shrink-0`}>
//                   {syncMutation.isPending ? <LoaderCircle className="animate-spin" size={15} /> : <Sparkles size={15} />}
//                   {syncMutation.isPending ? "Synchronizing…" : "Synchronize automatic scores"}
//                 </button>
//               )}
//             </div>

//             {sheetReadOnly && (
//               <div className="mt-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-xs leading-5 text-amber-800 dark:text-amber-300">
//                 This sheet is read-only because the academic period or grading configuration is archived/inactive. Historical scores remain visible and are not moved to a newer configuration.
//               </div>
//             )}
//           </section>

//           {showSyncDetails && lastSync && (
//             <section className="rounded-2xl border border-violet-500/20 bg-violet-500/5 p-4">
//               <div className="flex items-start justify-between gap-3">
//                 <div><h3 className="text-sm font-bold text-[var(--color-text)]">Synchronization completed</h3><p className="mt-1 text-xs text-[var(--color-text-muted)]">{lastSync.synchronizedScores} student component score(s) synchronized.</p></div>
//                 <button type="button" className="text-xs font-semibold text-[var(--color-primary)]" onClick={() => setShowSyncDetails(false)}>Dismiss</button>
//               </div>
//               {lastSync.incompleteStudentsByComponent.length > 0 && (
//                 <div className="mt-3 space-y-2">
//                   {lastSync.incompleteStudentsByComponent.map((entry) => (
//                     <p key={entry.gradingComponentId} className="text-xs text-amber-800 dark:text-amber-300">
//                       {entry.componentName}: {entry.studentIds.length} student(s) still have no complete source score.
//                     </p>
//                   ))}
//                 </div>
//               )}
//             </section>
//           )}

//           <section className="overflow-hidden rounded-2xl border" style={cardStyle}>
//             <div className="flex flex-col gap-3 border-b border-[var(--color-border)] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
//               <div><h2 className="text-sm font-bold text-[var(--color-text)]">Student score sheet</h2><p className="mt-1 text-xs text-[var(--color-text-muted)]">Each component displays its score, maximum mark and source.</p></div>
//               <div className="flex flex-wrap items-center gap-2">
//                 <span className="rounded-lg bg-[var(--color-surface-muted)] px-2.5 py-1.5 text-[10px] font-semibold text-[var(--color-text-muted)]">{dirtyCount} unsaved change(s)</span>
//                 <button type="button" disabled={!dirtyCount || invalidDraft || saveMutation.isPending || sheetReadOnly} onClick={() => saveMutation.mutate(saveRows)} className={primaryButton}>
//                   {saveMutation.isPending ? <LoaderCircle className="animate-spin" size={15} /> : <Save size={15} />}
//                   {saveMutation.isPending ? "Saving…" : "Save scores"}
//                 </button>
//               </div>
//             </div>

//             <div className="flex flex-col gap-3 border-b border-[var(--color-border)] p-4 sm:flex-row sm:items-center sm:justify-between">
//               <div>
//                 <p className="text-xs font-semibold text-[var(--color-text)]">{selectedClass?.name} {selectedSection?.name} student register</p>
//                 <p className="mt-1 text-[10px] text-[var(--color-text-muted)]">{sectionSummary.totalStudents} student(s) in this arm · 10 records per page</p>
//                 <p className="mt-1 text-[10px] text-[var(--color-text-muted)]">Existing positions are currently calculated across the class cohort, not separately by arm.</p>
//               </div>
//               <div className="relative w-full sm:max-w-xs">
//                 <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
//                 <input value={studentSearch} onChange={(event) => { setStudentSearch(event.target.value); setStudentPage(1); }} placeholder="Find student or admission no..." className={`${inputClass} pl-9`} style={inputStyle} aria-label="Search students" />
//               </div>
//             </div>
//             {sectionRows.length === 0 ? (
//               <div className="p-10 text-center text-sm text-[var(--color-text-muted)]">No students are enrolled in {selectedClass?.name} {selectedSection?.name} for the selected academic session and term.</div>
//             ) : filteredStudentRows.length === 0 ? (
//               <div className="p-10 text-center text-sm text-[var(--color-text-muted)]">No students match your search.</div>
//             ) : (
//               <div className="divide-y divide-[var(--color-border)]">
//                 {paginatedStudentRows.map((row) => {
//                   const published = row.resultStatus === "PUBLISHED";
//                   return (
//                     <article key={row.student.id} className="p-4 sm:p-5">
//                       <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
//                         <div className="min-w-0">
//                           <div className="flex flex-wrap items-center gap-2">
//                             <h3 className="break-words text-sm font-bold text-[var(--color-text)]">{fullName(row.student)}</h3>
//                             <span className="rounded-md bg-[var(--color-surface-muted)] px-2 py-0.5 text-[10px] font-medium text-[var(--color-text-muted)]">{row.student.admissionNumber}</span>
//                             {row.section && <span className="text-[10px] text-[var(--color-text-muted)]">{row.section.name}</span>}
//                           </div>
//                           <p className="mt-1 text-[10px] text-[var(--color-text-muted)]">Enrollment: {row.enrollmentStatus.replaceAll("_", " ")}</p>
//                         </div>
//                         <div className="flex flex-wrap items-center gap-2">
//                           <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${row.isComplete ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "bg-amber-500/10 text-amber-700 dark:text-amber-300"}`}>{row.isComplete ? "Complete" : "Incomplete"}</span>
//                           {published && <span className="rounded-full bg-violet-500/10 px-2.5 py-1 text-[10px] font-bold text-violet-700 dark:text-violet-300">Published result</span>}
//                         </div>
//                       </div>

//                       <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
//                         {components.map((component) => {
//                           const stored = row.components.find((value) => value.gradingComponentId === component.id);
//                           const allowed = Boolean(row.canEdit && sheet.isWritable && !sheetReadOnly && !published && canEditComponent(component, mode!));
//                           const value = componentValue(row.student.id, component.id, stored?.score ?? null);
//                           const draftValue = draftScores[row.student.id]?.[component.id];
//                           const parsed = draftValue !== undefined && draftValue.trim() !== "" ? Number(draftValue) : null;
//                           const invalid = parsed !== null && (!Number.isFinite(parsed) || parsed < 0 || parsed > component.maximumMarks);
//                           return (
//                             <div key={component.id} className="rounded-xl border p-3" style={{ borderColor: "var(--color-border)", backgroundColor: "var(--color-surface-muted, rgba(148,163,184,.06))" }}>
//                               <div className="flex items-center justify-between gap-2">
//                                 <label htmlFor={`${row.student.id}-${component.id}`} className="text-xs font-semibold text-[var(--color-text)]">{component.name}</label>
//                                 <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase ${stored?.source === "AUTOMATIC" ? "bg-violet-500/10 text-violet-700 dark:text-violet-300" : stored?.source === "MANUAL" ? "bg-blue-500/10 text-blue-700 dark:text-blue-300" : "bg-slate-500/10 text-slate-600 dark:text-slate-300"}`}>{sourceLabel(stored?.source ?? null)}</span>
//                               </div>
//                               <div className="mt-2 flex items-center gap-2">
//                                 <input
//                                   id={`${row.student.id}-${component.id}`}
//                                   type="number"
//                                   min="0"
//                                   max={component.maximumMarks}
//                                   step="0.01"
//                                   inputMode="decimal"
//                                   value={value}
//                                   disabled={!allowed}
//                                   onChange={(event) => changeScore(row.student.id, component.id, event.target.value)}
//                                   placeholder="Not entered"
//                                   className="w-full min-w-0 rounded-lg border px-3 py-2 text-sm font-semibold outline-none focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary-soft)] disabled:cursor-not-allowed disabled:opacity-70"
//                                   style={inputStyle}
//                                 />
//                                 <span className="shrink-0 text-xs text-[var(--color-text-muted)]">/ {formatScore(component.maximumMarks)}</span>
//                               </div>
//                               {invalid ? <p className="mt-1 text-[10px] text-rose-600">Score must be between 0 and {formatScore(component.maximumMarks)}.</p> : <p className="mt-1 text-[10px] text-[var(--color-text-muted)]">Weight {formatScore(component.weight)}%{stored?.contribution !== null && stored?.contribution !== undefined ? ` · Contribution ${formatScore(stored.contribution)}` : ""}</p>}
//                               {!allowed && component.entrySource === "AUTOMATIC" && <p className="mt-1 text-[10px] text-violet-700 dark:text-violet-300">Pulled from linked source records.</p>}
//                             </div>
//                           );
//                         })}
//                       </div>

//                       {row.existingResult && (
//                         <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl border border-[var(--color-border)] p-3 sm:grid-cols-4">
//                           <div><p className="text-[10px] text-[var(--color-text-muted)]">Final score</p><p className="mt-1 text-sm font-bold text-[var(--color-text)]">{formatScore(row.existingResult.finalPercentage)}%</p></div>
//                           <div><p className="text-[10px] text-[var(--color-text-muted)]">Grade</p><p className="mt-1 text-sm font-bold text-[var(--color-text)]">{row.existingResult.grade}</p></div>
//                           <div><p className="text-[10px] text-[var(--color-text-muted)]">Remark</p><p className="mt-1 text-sm font-semibold text-[var(--color-text)]">{row.existingResult.remark}</p></div>
//                           <div><p className="text-[10px] text-[var(--color-text-muted)]">Current class-wide position</p><p className="mt-1 text-sm font-semibold text-[var(--color-text)]">{row.existingResult.position ?? "Not calculated"}</p></div>
//                         </div>
//                       )}
//                     </article>
//                   );
//                 })}
//               </div>
//             )}
//             <div className="flex flex-col gap-3 border-t border-[var(--color-border)] p-4">
//               <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
//                 <p className="text-xs text-[var(--color-text-muted)]">Published rows are locked. Use Amendments & History for authorised corrections.</p>
//                 <div className="flex flex-wrap gap-2">
//                 <button type="button" onClick={() => void sheetQuery.refetch()} disabled={sheetQuery.isFetching} className={secondaryButton}><RefreshCw size={14} className={sheetQuery.isFetching ? "animate-spin" : ""} /> Refresh sheet</button>
//                   <Link to="/results/amendments" className={`${secondaryButton} text-[var(--color-primary)]`}>Amendments <ArrowRight size={14} /></Link>
//                 </div>
//               </div>
//               <div className="flex flex-col gap-2 border-t border-[var(--color-border)] pt-3 sm:flex-row sm:items-center sm:justify-between">
//                 <p className="text-[11px] text-[var(--color-text-muted)]">Showing {filteredStudentRows.length === 0 ? 0 : (studentPage - 1) * PAGE_SIZE + 1}–{Math.min(studentPage * PAGE_SIZE, filteredStudentRows.length)} of {filteredStudentRows.length} student(s)</p>
//                 <div className="flex items-center gap-2">
//                   <button type="button" className={`${secondaryButton} min-h-8 px-3 py-1.5 text-xs`} disabled={studentPage <= 1} onClick={() => setStudentPage((current) => Math.max(1, current - 1))}>Previous</button>
//                   <span className="text-[11px] text-[var(--color-text-muted)]">Page {studentPage} of {studentPageCount}</span>
//                   <button type="button" className={`${secondaryButton} min-h-8 px-3 py-1.5 text-xs`} disabled={studentPage >= studentPageCount} onClick={() => setStudentPage((current) => Math.min(studentPageCount, current + 1))}>Next</button>
//                 </div>
//               </div>
//             </div>
//           </section>
//         </>
//       )}

//       {saveMutation.isError && <p role="alert" className="text-xs text-rose-600">{saveMutation.error instanceof Error ? saveMutation.error.message : "The scores could not be saved."}</p>}
//       {syncMutation.isError && <p role="alert" className="text-xs text-rose-600">{syncMutation.error instanceof Error ? syncMutation.error.message : "Automatic synchronization failed."}</p>}
//     </main>
//   );
// }import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  GraduationCap,
  Info,
  Layers3,
  LoaderCircle,
  RefreshCw,
  Save,
  Search,
  Sparkles,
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
  AutomaticSyncResult,
  ClassSubjectOption,
  ResultEntryComponent,
  ResultEntrySheet,
} from "../types/result-entry.types";
import { useEffect, useMemo, useState } from "react";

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

type DraftScores = Record<string, Record<string, string>>;

function fullName(student: {
  firstName: string;
  middleName: string | null;
  lastName: string;
}) {
  return [student.firstName, student.middleName, student.lastName]
    .filter(Boolean)
    .join(" ");
}

function formatScore(value: number | null | undefined) {
  if (value === null || value === undefined) return "—";
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

function sourceLabel(source: "MANUAL" | "AUTOMATIC" | null) {
  if (source === "AUTOMATIC") return "Synchronized";
  if (source === "MANUAL") return "Manual";
  return "Not entered";
}

function canEditComponent(
  component: ResultEntryComponent,
  mode: "MANUAL" | "AUTOMATIC" | "HYBRID",
) {
  if (mode === "AUTOMATIC") return false;
  if (component.entrySource === "AUTOMATIC") return false;
  if (mode === "HYBRID" && component.type === "EXAM") return false;
  return true;
}

function ModeBadge({ mode }: { mode: "MANUAL" | "AUTOMATIC" | "HYBRID" }) {
  const styles = {
    MANUAL: "bg-blue-500/10 text-blue-700 dark:text-blue-300",
    AUTOMATIC: "bg-violet-500/10 text-violet-700 dark:text-violet-300",
    HYBRID: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  };
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${styles[mode]}`}>
      {mode} entry
    </span>
  );
}

export default function ResultEntryPage() {
  const queryClient = useQueryClient();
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
  const [studentSearch, setStudentSearch] = useState("");
  const [studentPage, setStudentPage] = useState(1);
  const [draftScores, setDraftScores] = useState<DraftScores>({});
  const [selectedConfigurationGroupId, setSelectedConfigurationGroupId] = useState("");
  const [showSyncDetails, setShowSyncDetails] = useState(false);
  const [lastSync, setLastSync] = useState<AutomaticSyncResult | null>(null);

  // Result Entry follows the school's existing academic hierarchy:
  // AcademicClass (e.g. JSS 1) -> Section/Arm (e.g. A, B, C) -> ClassSubject.
  const classesQuery = useAcademicClasses({
    search: classSearch.trim() || undefined,
    isActive: true,
    page: classPage,
    limit: PAGE_SIZE,
  });
  const classOptions = classesQuery.data?.items ?? [];
  const classPagination = classesQuery.data?.pagination;
  const classPageCount = Math.max(1, classPagination?.totalPages ?? 1);
  const paginatedClasses = classOptions;
  const selectedClassQuery = useAcademicClassById(selectedClassId);
  const selectedClass = selectedClassQuery.data ?? classOptions.find((item) => item.id === selectedClassId);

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
  const selectedClassSubject = classSubjects.find((item) => item.id === classSubjectId);

  const sectionContextReady = Boolean(selectedClassId && selectedSectionId && selectedSection);

  // Reset the selected configuration tab when the academic scope or subject changes.
  useEffect(() => {
    setSelectedConfigurationGroupId("");
  }, [classSubjectId, selectedClassId, selectedSectionId, sessionId, termId]);

  useEffect(() => {
    setSelectedSectionId("");
    setClassSubjectId("");
    setSubjectSearch("");
    setSubjectPage(1);
    setStudentSearch("");
    setStudentPage(1);
    setDraftScores({});
    setLastSync(null);
    setShowSyncDetails(false);
  }, [selectedClassId]);

  useEffect(() => {
    setClassSubjectId("");
    setStudentSearch("");
    setStudentPage(1);
    setDraftScores({});
    setLastSync(null);
    setShowSyncDetails(false);
  }, [selectedSectionId]);

  const sheetQueryKey = useMemo(
    () => ["results", "entry-sheet", sessionId, termId, classSubjectId] as const,
    [sessionId, termId, classSubjectId],
  );

  const sheetQuery = useQuery({
    queryKey: sheetQueryKey,
    enabled: Boolean(sessionId && termId && classSubjectId && sectionContextReady),
    queryFn: async () => {
      const params = new URLSearchParams({ classSubjectId });
      if (sessionId) params.set("academicSessionId", sessionId);
      if (termId) params.set("termId", termId);
      const response = await api<ApiResponse<ResultEntrySheet>>(
        `/results/entry/entry-sheet?${params.toString()}`,
        { method: "GET" },
      );
      return response.data;
    },
    staleTime: 0,
  });

  const sheet = sheetQuery.data;
  const configurationGroups = sheet?.configurationGroups ?? [];
  const selectedConfigurationGroup =
    configurationGroups.find((group) => group.id === selectedConfigurationGroupId) ??
    configurationGroups.find((group) => group.status === "ACTIVE") ??
    configurationGroups[0] ??
    null;
  const selectedConfiguration =
    selectedConfigurationGroup?.gradingConfiguration ?? sheet?.gradingConfiguration ?? null;
  const components = selectedConfiguration?.components ?? [];
  const mode = selectedConfiguration?.entryMode;
  const selectedGroupWritable = selectedConfigurationGroup
    ? selectedConfigurationGroup.isWritable
    : Boolean(sheet?.isWritable && selectedConfiguration?.status === "ACTIVE");
  const selectedGroupReadOnlyReason = selectedConfigurationGroup?.readOnlyReason ?? null;
  const selectedRows = selectedConfigurationGroup?.rows ?? sheet?.rows ?? [];

  // Each group contains rows captured under one exact grading configuration.
  // Only one group's component layout is rendered at a time.
  const sectionRows = useMemo(
    () => selectedRows.filter((row) => row.section?.id === selectedSectionId),
    [selectedRows, selectedSectionId],
  );
  const filteredStudentRows = useMemo(() => {
    const term = studentSearch.trim().toLowerCase();
    if (!term) return sectionRows;
    return sectionRows.filter((row) =>
      `${row.student.firstName} ${row.student.middleName ?? ""} ${row.student.lastName} ${row.student.admissionNumber}`
        .toLowerCase()
        .includes(term),
    );
  }, [sectionRows, studentSearch]);
  const studentPageCount = Math.max(1, Math.ceil(filteredStudentRows.length / PAGE_SIZE));
  const paginatedStudentRows = filteredStudentRows.slice(
    (studentPage - 1) * PAGE_SIZE,
    studentPage * PAGE_SIZE,
  );
  const sectionSummary = {
    totalStudents: sectionRows.length,
    completeEntries: sectionRows.filter((row) => row.isComplete).length,
    incompleteEntries: sectionRows.filter((row) => !row.isComplete).length,
    publishedResults: sectionRows.filter((row) => row.resultStatus === "PUBLISHED").length,
  };

  useEffect(() => {
    setDraftScores({});
    setLastSync(null);
    setShowSyncDetails(false);
  }, [classSubjectId, selectedSectionId, sessionId, termId, selectedConfigurationGroup?.id]);

  const saveMutation = useMutation({
    mutationFn: async (rows: Array<{
      studentId: string;
      components: Array<{ gradingComponentId: string; score: number | null }>;
    }>) => {
      if (!classSubjectId || !sessionId || !termId || !selectedSectionId) {
        throw new Error("Select an academic session, term, class, arm and subject first.");
      }
      return api<ApiResponse<ResultEntrySheet>>("/results/entry/entry-sheet", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          classSubjectId,
          academicSessionId: sessionId,
          termId,
          rows,
        }),
      });
    },
    onSuccess: async (response) => {
      toast.success(response.message || "Result scores saved successfully.");
      setDraftScores({});
      await queryClient.invalidateQueries({ queryKey: sheetQueryKey });
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Unable to save result scores.");
    },
  });

  const syncMutation = useMutation({
    mutationFn: async () => {
      if (!classSubjectId || !sessionId || !termId || !selectedSectionId) {
        throw new Error("Select an academic session, term, class, arm and subject first.");
      }
      return api<ApiResponse<AutomaticSyncResult>>(
        "/results/entry/entry-sheet/synchronize",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            classSubjectId,
            academicSessionId: sessionId,
            termId,
          }),
        },
      );
    },
    onSuccess: async (response) => {
      setLastSync(response.data);
      setShowSyncDetails(true);
      toast.success(response.message || "Automatic scores synchronized.");
      await queryClient.invalidateQueries({ queryKey: sheetQueryKey });
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Unable to synchronize scores.");
    },
  });

  function changeScore(studentId: string, componentId: string, value: string) {
    setDraftScores((current) => ({
      ...current,
      [studentId]: {
        ...current[studentId],
        [componentId]: value,
      },
    }));
  }

  const saveRows = useMemo(() => {
    return Object.entries(draftScores)
      .map(([studentId, scores]) => ({
        studentId,
        components: Object.entries(scores).map(([gradingComponentId, raw]) => ({
          gradingComponentId,
          score: raw.trim() === "" ? null : Number(raw),
        })),
      }))
      .filter((row) => row.components.length > 0);
  }, [draftScores]);

  const invalidDraft = useMemo(() => {
    for (const row of saveRows) {
      for (const item of row.components) {
        const component = components.find((candidate) => candidate.id === item.gradingComponentId);
        if (!component) return true;
        if (item.score !== null && (!Number.isFinite(item.score) || item.score < 0 || item.score > component.maximumMarks)) {
          return true;
        }
      }
    }
    return false;
  }, [saveRows, components]);

  const dirtyCount = saveRows.reduce((sum, row) => sum + row.components.length, 0);
  const syncAllowed = mode === "AUTOMATIC" || mode === "HYBRID";
  const sheetReadOnly = Boolean(
    sheet && (!selectedGroupWritable || !selectedConfiguration || selectedConfiguration.status !== "ACTIVE"),
  );

  function componentValue(studentId: string, componentId: string, stored: number | null) {
    const draft = draftScores[studentId]?.[componentId];
    return draft !== undefined ? draft : stored === null ? "" : String(stored);
  }

  return (
    <main className="mx-auto w-full max-w-[1600px] space-y-6 px-3 pb-10 sm:px-6 lg:px-8">
      <div>
        <Link to="/results" className="inline-flex min-h-9 items-center gap-2 text-xs font-semibold text-[var(--color-text-muted)] transition hover:text-[var(--color-primary)]">
          <ArrowLeft size={15} /> Back to Results
        </Link>
        <div className="mt-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--color-primary)]">Results Management / Score Capture</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">Result Entry</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--color-text-muted)]">
              Choose a class, select its section or arm, and open a subject to manage only the students enrolled in that group.
            </p>
          </div>
          <Link to="/results/calculations" className={`${secondaryButton} shrink-0`}>
            Continue to calculations <ArrowRight size={15} />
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
          <div className="mt-4 rounded-xl border border-rose-500/20 bg-rose-500/5 p-4 text-xs text-rose-700 dark:text-rose-300">Unable to load academic classes. {classesQuery.error instanceof Error ? classesQuery.error.message : "Please refresh and try again."}</div>
        ) : classOptions.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed p-8 text-center text-xs text-[var(--color-text-muted)]">No active classes match your search.</div>
        ) : (
          <>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {paginatedClasses.map((academicClass) => {
                const active = selectedClassId === academicClass.id;
                return (
                  <button
                    key={academicClass.id}
                    type="button"
                    onClick={() => setSelectedClassId(academicClass.id)}
                    aria-pressed={active}
                    className={`flex min-h-[104px] items-start justify-between gap-3 rounded-xl border p-4 text-left transition ${active ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)] ring-2 ring-[var(--color-primary)]/10" : "border-[var(--color-border)] hover:border-[var(--color-primary)]/50 hover:bg-[var(--color-surface-muted)]"}`}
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
              <p className="mt-1 text-xs text-[var(--color-text-muted)]">{selectedClass.name} · Choose the specific arm whose students' results you want to manage.</p>
            </div>
            <button type="button" onClick={() => { setSelectedClassId(""); setSelectedSectionId(""); setClassSubjectId(""); }} className={`${secondaryButton} shrink-0`}>
              Change class
            </button>
          </div>

          {sectionsQuery.isLoading ? (
            <div className="flex items-center justify-center gap-2 py-8 text-sm text-[var(--color-text-muted)]"><LoaderCircle size={18} className="animate-spin" /> Loading sections…</div>
          ) : sectionsQuery.isError ? (
            <div className="mt-4 rounded-xl border border-rose-500/20 bg-rose-500/5 p-4 text-xs text-rose-700 dark:text-rose-300">Unable to load sections for this class. {sectionsQuery.error instanceof Error ? sectionsQuery.error.message : "Please retry."}</div>
          ) : sectionOptions.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed p-6 text-center">
              <Layers3 size={24} className="mx-auto text-[var(--color-text-muted)]" />
              <p className="mt-2 text-sm font-semibold text-[var(--color-text)]">No active sections found</p>
              <p className="mt-1 text-xs text-[var(--color-text-muted)]">Create or activate the class arms before entering results for this class.</p>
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
                    onClick={() => setSelectedSectionId(section.id)}
                    aria-pressed={active}
                    className={`flex min-h-[96px] items-start justify-between gap-3 rounded-xl border p-4 text-left transition ${active ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)] ring-2 ring-[var(--color-primary)]/10" : "border-[var(--color-border)] hover:border-[var(--color-primary)]/50 hover:bg-[var(--color-surface-muted)]"}`}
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

      {sectionContextReady && (
        <section className="rounded-2xl border p-4 sm:p-5" style={cardStyle}>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-primary)]">Step 3 of 3</p>
              <h2 className="mt-1 text-base font-bold text-[var(--color-text)]">Select a subject</h2>
              <p className="mt-1 text-xs text-[var(--color-text-muted)]">{selectedClass?.name} · {selectedSection?.name} · Choose a subject to open its student score sheet.</p>
            </div>
            <button type="button" onClick={() => { setSelectedSectionId(""); setClassSubjectId(""); }} className={`${secondaryButton} shrink-0`}>
              Change arm
            </button>
          </div>
          <div className="relative mt-4 max-w-md">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
            <input
              value={subjectSearch}
              onChange={(event) => { setSubjectSearch(event.target.value); setSubjectPage(1); setClassSubjectId(""); }}
              placeholder="Search subjects in this class..."
              className={`${inputClass} pl-9`}
              style={inputStyle}
              aria-label="Search subjects"
            />
          </div>
          {classSubjectsQuery.isLoading ? (
            <div className="flex items-center justify-center gap-2 py-8 text-sm text-[var(--color-text-muted)]"><LoaderCircle size={18} className="animate-spin" /> Loading class subjects…</div>
          ) : classSubjectsQuery.isError ? (
            <div className="mt-4 rounded-xl border border-rose-500/20 bg-rose-500/5 p-4 text-xs text-rose-700 dark:text-rose-300">Unable to load subjects. {classSubjectsQuery.error instanceof Error ? classSubjectsQuery.error.message : "Please retry."}</div>
          ) : classSubjects.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed p-8 text-center text-xs text-[var(--color-text-muted)]">No active subjects are assigned to {selectedClass?.name}.</div>
          ) : (
            <>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {classSubjects.map((item) => {
                  const active = classSubjectId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setClassSubjectId(item.id)}
                      aria-pressed={active}
                      className={`flex min-h-[100px] items-start justify-between gap-3 rounded-xl border p-4 text-left transition ${active ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)] ring-2 ring-[var(--color-primary)]/10" : "border-[var(--color-border)] hover:border-[var(--color-primary)]/50 hover:bg-[var(--color-surface-muted)]"}`}
                    >
                      <span className="flex min-w-0 items-start gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-surface-muted)] text-[var(--color-primary)]"><BookOpen size={19} /></span>
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-bold text-[var(--color-text)]">{item.subject?.name ?? "Subject"}</span>
                          <span className="mt-1 block text-[10px] text-[var(--color-text-muted)]">{item.subject?.code ?? "No subject code"}</span>
                          {item.isCompulsory !== undefined && (
                            <span className="mt-1 block text-[10px] text-[var(--color-text-muted)]">
                              {item.isCompulsory ? "Compulsory subject" : "Elective subject"}
                            </span>
                          )}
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
                  <span className="text-[11px] text-[var(--color-text-muted)]">{subjectPage} / {Math.max(1, subjectPagination?.totalPages ?? 1)}</span>
                  <button type="button" className={`${secondaryButton} min-h-8 px-3 py-1.5 text-xs`} disabled={subjectPage >= (subjectPagination?.totalPages ?? 1) || classSubjectsQuery.isFetching} onClick={() => setSubjectPage((current) => current + 1)}>Next</button>
                </div>
              </div>
            </>
          )}
        </section>
      )}

      {(!sessionId || !termId) && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm text-amber-800 dark:text-amber-300">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <div><p className="font-semibold">Select an academic session and term</p><p className="mt-1 text-xs leading-5">Result entry requires a specific academic period. Choose both above before opening a score sheet.</p></div>
        </div>
      )}

      {sheetQuery.isLoading && (
        <div className="rounded-2xl border p-10 text-center text-sm text-[var(--color-text-muted)]" style={cardStyle}>
          <LoaderCircle className="mx-auto mb-2 animate-spin" size={22} /> Loading the result-entry sheet…
        </div>
      )}

      {sheetQuery.isError && (
        <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-5 text-sm text-rose-700 dark:text-rose-300">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div><p className="font-semibold">Unable to load the result-entry sheet</p><p className="mt-1 text-xs">{sheetQuery.error instanceof Error ? sheetQuery.error.message : "Check the academic context, grading configuration and access permissions."}</p></div>
            <button type="button" className={secondaryButton} onClick={() => void sheetQuery.refetch()}><RefreshCw size={14} /> Retry</button>
          </div>
        </div>
      )}

      {sheet && sectionContextReady && selectedClassSubject && (
        <>
          <section className="rounded-2xl border p-4 sm:p-5" style={cardStyle}>
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-primary)]">{sheet.classSubject.class.name} · {selectedSection?.name ?? "Section"} · {sheet.classSubject.subject.code ?? "Subject"}</p>
                <h2 className="mt-1 text-xl font-bold text-[var(--color-text)]">{sheet.classSubject.subject.name}</h2>
                <p className="mt-1 text-xs text-[var(--color-text-muted)]">{sheet.academicSession.name} · {sheet.term.name} · {selectedConfiguration?.name ?? selectedConfigurationGroup?.label ?? "Configuration review"}</p>
                <p className="mt-2 text-[11px] text-[var(--color-text-muted)]">This view shows students enrolled in {selectedClass?.name} {selectedSection?.name}. Scores are saved against each student's existing class-subject result record.</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" className={`${secondaryButton} min-h-8 px-3 py-1.5 text-xs`} onClick={() => setClassSubjectId("")}>Change subject</button>
                {selectedConfiguration && <ModeBadge mode={selectedConfiguration.entryMode} />}
                <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${sheetReadOnly ? "bg-slate-500/10 text-slate-600 dark:text-slate-300" : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"}`}>
                  {sheetReadOnly ? "Read only" : "Editable"}
                </span>
              </div>
            </div>

            {configurationGroups.length > 0 && (
              <div className="mt-5 rounded-xl border border-[var(--color-border)] p-3">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs font-bold text-[var(--color-text)]">Grading configuration groups</p>
                  <p className="text-[10px] text-[var(--color-text-muted)]">Each group is displayed with its own original component structure.</p>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {configurationGroups.map((group) => {
                    const active = selectedConfigurationGroup?.id === group.id;
                    const count = group.rows.length;
                    const statusLabel = group.status === "ACTIVE"
                      ? "Current"
                      : group.status === "HISTORICAL"
                        ? "Historical · read only"
                        : "Needs review";
                    return (
                      <button
                        key={group.id}
                        type="button"
                        onClick={() => {
                          setSelectedConfigurationGroupId(group.id);
                          setDraftScores({});
                          setLastSync(null);
                          setShowSyncDetails(false);
                          setStudentPage(1);
                        }}
                        aria-pressed={active}
                        className={`rounded-xl border px-3 py-2 text-left transition ${active ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)] ring-2 ring-[var(--color-primary)]/10" : "border-[var(--color-border)] hover:border-[var(--color-primary)]/50"}`}
                      >
                        <span className="block text-xs font-semibold text-[var(--color-text)]">{group.label}</span>
                        <span className="mt-1 block text-[10px] text-[var(--color-text-muted)]">{statusLabel} · {count} student(s) · {group.summary.publishedResults} published</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {components.map((component) => (
                <div key={component.id} className="rounded-xl border p-3" style={{ borderColor: "var(--color-border)", backgroundColor: "var(--color-surface-muted, rgba(148,163,184,.08))" }}>
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold text-[var(--color-text)]">{component.name}</p>
                    <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase ${component.entrySource === "AUTOMATIC" ? "bg-violet-500/10 text-violet-700 dark:text-violet-300" : "bg-blue-500/10 text-blue-700 dark:text-blue-300"}`}>
                      {component.entrySource}
                    </span>
                  </div>
                  <p className="mt-2 text-[11px] text-[var(--color-text-muted)]">Max {formatScore(component.maximumMarks)} · Weight {formatScore(component.weight)}%</p>
                  <p className="mt-1 text-[10px] text-[var(--color-text-subtle)]">{component.mappedSourceCount} mapped source record(s)</p>
                </div>
              ))}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 xl:grid-cols-4">
              {[
                { label: "Students in this arm", value: sectionSummary.totalStudents, tone: "text-[var(--color-text)]" },
                { label: "Complete entries", value: sectionSummary.completeEntries, tone: "text-emerald-700 dark:text-emerald-300" },
                { label: "Incomplete entries", value: sectionSummary.incompleteEntries, tone: "text-amber-700 dark:text-amber-300" },
                { label: "Published results", value: sectionSummary.publishedResults, tone: "text-violet-700 dark:text-violet-300" },
              ].map((stat) => (
                <div key={stat.label} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-3">
                  <p className="text-[10px] font-semibold text-[var(--color-text-muted)]">{stat.label}</p>
                  <p className={`mt-1 text-xl font-bold tabular-nums ${stat.tone}`}>{stat.value}</p>
                </div>
              ))}
            </div>

            <div className="mt-4 flex flex-col gap-3 rounded-xl border border-[var(--color-border)] p-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-2 text-xs text-[var(--color-text-muted)]">
                <Info size={16} className="mt-0.5 shrink-0" />
                <p>
                  {mode === "MANUAL" && "All components are entered by staff."}
                  {mode === "HYBRID" && "CA components are entered manually. Examination scores are imported from finalized published examination records."}
                  {mode === "AUTOMATIC" && "All components are populated from linked published assessments and finalized examinations. Manual score fields are locked."}
                  {" "}Synchronization processes only students eligible under this active configuration. Published and historical configuration groups are skipped.
                </p>
              </div>
              {syncAllowed && (
                <button type="button" onClick={() => syncMutation.mutate()} disabled={!selectedGroupWritable || sheetReadOnly || syncMutation.isPending} className={`${secondaryButton} shrink-0`}>
                  {syncMutation.isPending ? <LoaderCircle className="animate-spin" size={15} /> : <Sparkles size={15} />}
                  {syncMutation.isPending ? "Synchronizing…" : "Synchronize automatic scores"}
                </button>
              )}
            </div>

            {sheetReadOnly && (
              <div className="mt-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-xs leading-5 text-amber-800 dark:text-amber-300">
                {selectedGroupReadOnlyReason ?? "This group is read-only because the academic period or grading configuration is archived/inactive. Historical scores remain attached to their original configuration."}
              </div>
            )}
            {selectedConfigurationGroup?.status === "NEEDS_REVIEW" && (
              <div className="mt-3 rounded-xl border border-rose-500/20 bg-rose-500/5 p-3 text-xs leading-5 text-rose-700 dark:text-rose-300">
                These students have conflicting or unidentified grading-configuration references. Their saved subject results remain visible, but score components are intentionally not reconstructed. An administrator must inspect these records before any correction or migration.
              </div>
            )}
          </section>

          {showSyncDetails && lastSync && (
            <section className="rounded-2xl border border-violet-500/20 bg-violet-500/5 p-4">
              <div className="flex items-start justify-between gap-3">
                <div><h3 className="text-sm font-bold text-[var(--color-text)]">Synchronization completed</h3><p className="mt-1 text-xs text-[var(--color-text-muted)]">{lastSync.synchronizedScores} component score(s) synchronized. {lastSync.skippedStudents} historical, published or conflicting student record(s) skipped.</p></div>
                <button type="button" className="text-xs font-semibold text-[var(--color-primary)]" onClick={() => setShowSyncDetails(false)}>Dismiss</button>
              </div>
              {lastSync.incompleteStudentsByComponent.length > 0 && (
                <div className="mt-3 space-y-2">
                  {lastSync.incompleteStudentsByComponent.map((entry) => (
                    <p key={entry.gradingComponentId} className="text-xs text-amber-800 dark:text-amber-300">
                      {entry.componentName}: {entry.studentIds.length} student(s) still have no complete source score.
                    </p>
                  ))}
                </div>
              )}
            </section>
          )}

          <section className="overflow-hidden rounded-2xl border" style={cardStyle}>
            <div className="flex flex-col gap-3 border-b border-[var(--color-border)] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
              <div><h2 className="text-sm font-bold text-[var(--color-text)]">Student score sheet</h2><p className="mt-1 text-xs text-[var(--color-text-muted)]">Each component displays its score, maximum mark and source.</p></div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-[var(--color-surface-muted)] px-2.5 py-1.5 text-[10px] font-semibold text-[var(--color-text-muted)]">{dirtyCount} unsaved change(s)</span>
                <button type="button" disabled={!dirtyCount || invalidDraft || saveMutation.isPending || sheetReadOnly} onClick={() => saveMutation.mutate(saveRows)} className={primaryButton}>
                  {saveMutation.isPending ? <LoaderCircle className="animate-spin" size={15} /> : <Save size={15} />}
                  {saveMutation.isPending ? "Saving…" : "Save scores"}
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-3 border-b border-[var(--color-border)] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-semibold text-[var(--color-text)]">{selectedClass?.name} {selectedSection?.name} student register</p>
                <p className="mt-1 text-[10px] text-[var(--color-text-muted)]">{sectionSummary.totalStudents} student(s) in this arm · 10 records per page</p>
                <p className="mt-1 text-[10px] text-[var(--color-text-muted)]">Existing positions are currently calculated across the class cohort, not separately by arm.</p>
              </div>
              <div className="relative w-full sm:max-w-xs">
                <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
                <input value={studentSearch} onChange={(event) => { setStudentSearch(event.target.value); setStudentPage(1); }} placeholder="Find student or admission no..." className={`${inputClass} pl-9`} style={inputStyle} aria-label="Search students" />
              </div>
            </div>
            {sectionRows.length === 0 ? (
              <div className="p-10 text-center text-sm text-[var(--color-text-muted)]">No students are enrolled in {selectedClass?.name} {selectedSection?.name} for the selected academic session and term.</div>
            ) : filteredStudentRows.length === 0 ? (
              <div className="p-10 text-center text-sm text-[var(--color-text-muted)]">No students match your search.</div>
            ) : (
              <div className="divide-y divide-[var(--color-border)]">
                {paginatedStudentRows.map((row) => {
                  const published = row.resultStatus === "PUBLISHED";
                  return (
                    <article key={row.student.id} className="p-4 sm:p-5">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="break-words text-sm font-bold text-[var(--color-text)]">{fullName(row.student)}</h3>
                            <span className="rounded-md bg-[var(--color-surface-muted)] px-2 py-0.5 text-[10px] font-medium text-[var(--color-text-muted)]">{row.student.admissionNumber}</span>
                            {row.section && <span className="text-[10px] text-[var(--color-text-muted)]">{row.section.name}</span>}
                          </div>
                          <p className="mt-1 text-[10px] text-[var(--color-text-muted)]">Enrollment: {row.enrollmentStatus.replaceAll("_", " ")}</p>
                          {row.configurationIssue && <p className="mt-2 max-w-2xl text-[10px] leading-5 text-rose-700 dark:text-rose-300">{row.configurationIssue}</p>}
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${row.isComplete ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "bg-amber-500/10 text-amber-700 dark:text-amber-300"}`}>{row.isComplete ? "Complete" : "Incomplete"}</span>
                          {published && <span className="rounded-full bg-violet-500/10 px-2.5 py-1 text-[10px] font-bold text-violet-700 dark:text-violet-300">Published result</span>}
                        </div>
                      </div>

                      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
                        {components.map((component) => {
                          const stored = row.components.find((value) => value.gradingComponentId === component.id);
                          const allowed = Boolean(row.canEdit && selectedGroupWritable && !sheetReadOnly && !published && mode && canEditComponent(component, mode));
                          const value = componentValue(row.student.id, component.id, stored?.score ?? null);
                          const draftValue = draftScores[row.student.id]?.[component.id];
                          const parsed = draftValue !== undefined && draftValue.trim() !== "" ? Number(draftValue) : null;
                          const invalid = parsed !== null && (!Number.isFinite(parsed) || parsed < 0 || parsed > component.maximumMarks);
                          return (
                            <div key={component.id} className="rounded-xl border p-3" style={{ borderColor: "var(--color-border)", backgroundColor: "var(--color-surface-muted, rgba(148,163,184,.06))" }}>
                              <div className="flex items-center justify-between gap-2">
                                <label htmlFor={`${row.student.id}-${component.id}`} className="text-xs font-semibold text-[var(--color-text)]">{component.name}</label>
                                <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase ${stored?.source === "AUTOMATIC" ? "bg-violet-500/10 text-violet-700 dark:text-violet-300" : stored?.source === "MANUAL" ? "bg-blue-500/10 text-blue-700 dark:text-blue-300" : "bg-slate-500/10 text-slate-600 dark:text-slate-300"}`}>{sourceLabel(stored?.source ?? null)}</span>
                              </div>
                              <div className="mt-2 flex items-center gap-2">
                                <input
                                  id={`${row.student.id}-${component.id}`}
                                  type="number"
                                  min="0"
                                  max={component.maximumMarks}
                                  step="0.01"
                                  inputMode="decimal"
                                  value={value}
                                  disabled={!allowed}
                                  onChange={(event) => changeScore(row.student.id, component.id, event.target.value)}
                                  placeholder="Not entered"
                                  className="w-full min-w-0 rounded-lg border px-3 py-2 text-sm font-semibold outline-none focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary-soft)] disabled:cursor-not-allowed disabled:opacity-70"
                                  style={inputStyle}
                                />
                                <span className="shrink-0 text-xs text-[var(--color-text-muted)]">/ {formatScore(component.maximumMarks)}</span>
                              </div>
                              {invalid ? <p className="mt-1 text-[10px] text-rose-600">Score must be between 0 and {formatScore(component.maximumMarks)}.</p> : <p className="mt-1 text-[10px] text-[var(--color-text-muted)]">Weight {formatScore(component.weight)}%{stored?.contribution !== null && stored?.contribution !== undefined ? ` · Contribution ${formatScore(stored.contribution)}` : ""}</p>}
                              {!allowed && component.entrySource === "AUTOMATIC" && <p className="mt-1 text-[10px] text-violet-700 dark:text-violet-300">Pulled from linked source records.</p>}
                            </div>
                          );
                        })}
                      </div>

                      {row.existingResult && (
                        <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl border border-[var(--color-border)] p-3 sm:grid-cols-4">
                          <div><p className="text-[10px] text-[var(--color-text-muted)]">Final score</p><p className="mt-1 text-sm font-bold text-[var(--color-text)]">{formatScore(row.existingResult.finalPercentage)}%</p></div>
                          <div><p className="text-[10px] text-[var(--color-text-muted)]">Grade</p><p className="mt-1 text-sm font-bold text-[var(--color-text)]">{row.existingResult.grade}</p></div>
                          <div><p className="text-[10px] text-[var(--color-text-muted)]">Remark</p><p className="mt-1 text-sm font-semibold text-[var(--color-text)]">{row.existingResult.remark}</p></div>
                          <div><p className="text-[10px] text-[var(--color-text-muted)]">Current class-wide position</p><p className="mt-1 text-sm font-semibold text-[var(--color-text)]">{row.existingResult.position ?? "Not calculated"}</p></div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
            <div className="flex flex-col gap-3 border-t border-[var(--color-border)] p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-[var(--color-text-muted)]">Published rows are locked. Use Amendments & History for authorised corrections.</p>
                <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => void sheetQuery.refetch()} disabled={sheetQuery.isFetching} className={secondaryButton}><RefreshCw size={14} className={sheetQuery.isFetching ? "animate-spin" : ""} /> Refresh sheet</button>
                  <Link to="/results/amendments" className={`${secondaryButton} text-[var(--color-primary)]`}>Amendments <ArrowRight size={14} /></Link>
                </div>
              </div>
              <div className="flex flex-col gap-2 border-t border-[var(--color-border)] pt-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[11px] text-[var(--color-text-muted)]">Showing {filteredStudentRows.length === 0 ? 0 : (studentPage - 1) * PAGE_SIZE + 1}–{Math.min(studentPage * PAGE_SIZE, filteredStudentRows.length)} of {filteredStudentRows.length} student(s)</p>
                <div className="flex items-center gap-2">
                  <button type="button" className={`${secondaryButton} min-h-8 px-3 py-1.5 text-xs`} disabled={studentPage <= 1} onClick={() => setStudentPage((current) => Math.max(1, current - 1))}>Previous</button>
                  <span className="text-[11px] text-[var(--color-text-muted)]">Page {studentPage} of {studentPageCount}</span>
                  <button type="button" className={`${secondaryButton} min-h-8 px-3 py-1.5 text-xs`} disabled={studentPage >= studentPageCount} onClick={() => setStudentPage((current) => Math.min(studentPageCount, current + 1))}>Next</button>
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      {saveMutation.isError && <p role="alert" className="text-xs text-rose-600">{saveMutation.error instanceof Error ? saveMutation.error.message : "The scores could not be saved."}</p>}
      {syncMutation.isError && <p role="alert" className="text-xs text-rose-600">{syncMutation.error instanceof Error ? syncMutation.error.message : "Automatic synchronization failed."}</p>}
    </main>
  );
}
