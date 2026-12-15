// import { useMemo, useState } from "react";
// import type { CSSProperties, FormEvent, ReactNode } from "react";
// import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
// import { useCreateExam, useExamOptions, useExams } from "../hooks/exams.hooks";
// import type { CreateExamInput, ExamStatusValue, ExamTypeValue } from "../types/exams.types";
// import { useAcademicClasses, useAcademicClassById } from "../../academics/hooks/academic-class.hooks";
// import { useAcademicSections, useAcademicSectionById } from "../../academics/hooks/academic-section.hooks";

// type IconName = "plus" | "search" | "calendar" | "clock" | "book" | "file" | "chevron" | "filter" | "close" | "arrow" | "graduation" | "layers" | "alert" | "refresh" | "users";

// function Icon({ name, size = 18, className = "" }: { name: IconName; size?: number; className?: string }) {
//   const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, className, "aria-hidden": true as const };
//   switch (name) {
//     case "plus": return <svg {...common}><path d="M12 5v14M5 12h14" /></svg>;
//     case "search": return <svg {...common}><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>;
//     case "calendar": return <svg {...common}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></svg>;
//     case "clock": return <svg {...common}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>;
//     case "book": return <svg {...common}><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22z" /><path d="M4 5.5V22M8 7h8M8 11h8" /></svg>;
//     case "file": return <svg {...common}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h8" /></svg>;
//     case "chevron": return <svg {...common}><path d="m9 18 6-6-6-6" /></svg>;
//     case "filter": return <svg {...common}><path d="M4 5h16M7 12h10m-7 7h4" /></svg>;
//     case "close": return <svg {...common}><path d="m18 6-12 12M6 6l12 12" /></svg>;
//     case "arrow": return <svg {...common}><path d="M19 12H5m7 7-7-7 7-7" /></svg>;
//     case "graduation": return <svg {...common}><path d="m2 9 10-5 10 5-10 5z" /><path d="M6 11v5c3.5 3 8.5 3 12 0v-5M22 9v6" /></svg>;
//     case "layers": return <svg {...common}><path d="m12 3 9 5-9 5-9-5 9-5z" /><path d="m3 12 9 5 9-5M3 16l9 5 9-5" /></svg>;
//     case "alert": return <svg {...common}><path d="M12 9v4m0 4h.01" /><path d="M10.3 3.9 2.8 17a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3l-7.5-13.1a2 2 0 0 0-3.4 0z" /></svg>;
//     case "refresh": return <svg {...common}><path d="M20 7v5h-5M4 17v-5h5" /><path d="M5.5 9A7 7 0 0 1 18 6l2 6M4 12l2 6a7 7 0 0 0 12.5-3" /></svg>;
//     case "users": return <svg {...common}><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></svg>;
//   }
// }

// const surfaceStyle: CSSProperties = {
//   backgroundColor: "var(--color-surface, #ffffff)",
//   borderColor: "var(--color-border, #e2e8f0)",
// };
// const textStyle: CSSProperties = { color: "var(--color-text, #0f172a)" };
// const mutedStyle: CSSProperties = { color: "var(--color-text-muted, #64748b)" };
// const inputStyle: CSSProperties = {
//   backgroundColor: "var(--color-surface, #ffffff)",
//   borderColor: "var(--color-border, #cbd5e1)",
//   color: "var(--color-text, #0f172a)",
// };
// const inputClass = "mt-1.5 w-full min-w-0 rounded-xl border px-3.5 py-2.5 text-sm outline-none transition placeholder:text-[var(--color-text-muted,#64748b)] focus:border-[var(--color-primary,#2563eb)] focus:ring-4 focus:ring-[var(--color-primary-soft,#dbeafe)]";
// const labelClass = "block min-w-0 text-sm font-medium";
// const primaryButton = "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary,#2563eb)] px-4 py-2.5 text-sm font-semibold text-[var(--color-primary-foreground,#ffffff)] shadow-sm transition hover:bg-[var(--color-primary-hover,var(--color-primary,#2563eb))] focus:outline-none focus:ring-4 focus:ring-[var(--color-primary-soft,#dbeafe)] disabled:cursor-not-allowed disabled:opacity-50";
// const secondaryButton = "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition hover:bg-slate-500/5 focus:outline-none focus:ring-4 focus:ring-[var(--color-primary-soft,#dbeafe)] disabled:cursor-not-allowed disabled:opacity-50";

// const examTypes: Array<{ value: ExamTypeValue; label: string }> = [
//   { value: "MIDTERM", label: "Midterm examination" },
//   { value: "FINAL", label: "Final examination" },
//   { value: "MOCK", label: "Mock examination" },
//   { value: "ENTRANCE", label: "Entrance examination" },
//   { value: "CBT", label: "Computer-based test" },
//   { value: "OTHER", label: "Other" },
// ];

// const statusTone: Record<ExamStatusValue, string> = {
//   DRAFT: "bg-slate-500/10 text-slate-600 dark:text-slate-300",
//   SCHEDULED: "bg-blue-500/10 text-blue-700 dark:text-blue-300",
//   OPEN: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
//   CLOSED: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
//   PUBLISHED: "bg-violet-500/10 text-violet-700 dark:text-violet-300",
//   CANCELLED: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
// };

// function toIso(value: string) {
//   return value ? new Date(value).toISOString() : null;
// }

// function MetricCard({ label, value, icon, hint }: { label: string; value: number; icon: IconName; hint: string }) {
//   return (
//     <div className="rounded-2xl border p-4 shadow-sm sm:p-5" style={surfaceStyle}>
//       <div className="flex items-start justify-between gap-3">
//         <div className="min-w-0">
//           <p className="text-xs font-medium" style={mutedStyle}>{label}</p>
//           <p className="mt-2 text-2xl font-semibold tracking-tight" style={textStyle}>{value.toLocaleString()}</p>
//           <p className="mt-1 text-xs" style={mutedStyle}>{hint}</p>
//         </div>
//         <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft,#eff6ff)] text-[var(--color-primary,#2563eb)]">
//           <Icon name={icon} size={19} />
//         </span>
//       </div>
//     </div>
//   );
// }

// function Field({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
//   return <label className={`${labelClass} ${className}`} style={textStyle}>{label}{children}</label>;
// }

// export default function ExamsPage() {
//   const navigate = useNavigate();
//   const location = useLocation();
//   const [searchParams] = useSearchParams();
//   const [search, setSearch] = useState("");
//   const [status, setStatus] = useState("");
//   const [page, setPage] = useState(1);
//   const [showCreate, setShowCreate] = useState(false);
//   const [form, setForm] = useState({
//     academicSessionId: "", termId: "", classId: "", sectionId: "", name: "",
//     type: "FINAL" as ExamTypeValue, description: "", startDate: "", endDate: "", durationMinutes: "60",
//   });

//   // Resolve URL context before requesting academic options so the options
//   // endpoint can return the selected class' subjects/sections where supported.
//   const requestedClassId = searchParams.get("classId") ?? "";
//   const requestedSectionId = searchParams.get("sectionId") ?? "";
//   const optionsQuery = useExamOptions(form.classId || requestedClassId || undefined);
//   // Load class options from the academic module (paginated with a generous
//   // limit) instead of relying on the examination-options summary list.
//   // This keeps the class selector complete as the school adds more classes.
//   const classesQuery = useAcademicClasses({
//     isActive: true,
//     page: 1,
//     limit: 100,
//   });

//   // Resolve deep-link context by ID. A valid class/section must not disappear
//   // just because it is absent from a compact options response.
//   const contextClassQuery = useAcademicClassById(requestedClassId);
//   const contextSectionQuery = useAcademicSectionById(requestedSectionId);
//   const contextClass = contextClassQuery.data;
//   const contextSection = contextSectionQuery.data;
//   const hasClassContext = Boolean(
//     requestedClassId && contextClass?.id === requestedClassId
//   );
//   const hasSectionContext = Boolean(
//     hasClassContext &&
//     requestedSectionId &&
//     contextSection?.id === requestedSectionId &&
//     contextSection.class.id === requestedClassId
//   );
//   const hasAcademicRouteContext = Boolean(requestedClassId || requestedSectionId);
//   const hasValidAcademicContext = Boolean(
//     hasClassContext && (!requestedSectionId || hasSectionContext)
//   );
//   const academicContextLoading = Boolean(requestedClassId) && (
//     contextClassQuery.isLoading ||
//     (Boolean(requestedSectionId) && contextSectionQuery.isLoading)
//   );
//   const academicContextLabel = hasSectionContext
//     ? `${contextClass!.name} · ${contextSection!.name}`
//     : hasClassContext
//       ? contextClass!.name
//       : "";

//   const classOptions = classesQuery.data?.items ?? [];
//   const classIdForSections = form.classId || requestedClassId;
//   const sectionsQuery = useAcademicSections({
//     classId: classIdForSections || undefined,
//     isActive: true,
//     page: 1,
//     limit: 100,
//   });
//   const sectionOptions = sectionsQuery.data?.items ?? [];
//   const selectedClass =
//     classOptions.find((item) => item.id === form.classId) ??
//     (hasClassContext && contextClass?.id === form.classId ? contextClass : undefined);
//   const selectedSession = optionsQuery.data?.sessions.find((item) => item.id === form.academicSessionId);
//   const createMutation = useCreateExam();
// // A class-only context shows every examination assigned to that class,
//   // including examinations allocated to any section. A section context narrows
//   // the register to that section plus class-wide examinations. Invalid or
//   // incomplete contexts fail closed instead of displaying the school register.
//   const examsQuery = useExams(
//     {
//       search,
//       status: status || undefined,
//       page,
//       limit: 20,
//       classId: hasValidAcademicContext ? requestedClassId : undefined,
//       sectionId: hasSectionContext ? requestedSectionId : undefined,
//     },
//     {
//       enabled: !hasAcademicRouteContext || hasValidAcademicContext,
//     }
//   );
//   const contextQueryString = searchParams.toString();
//   const stateReturnTo = (location.state as { returnTo?: unknown } | null)?.returnTo;
//   const safeStateReturnTo =
//     typeof stateReturnTo === "string" && /^\/classes\/sections\/[a-zA-Z0-9-]+$/.test(stateReturnTo)
//       ? stateReturnTo
//       : null;
//   const sectionReturnUrl = requestedSectionId
//     ? `/classes/sections/${encodeURIComponent(requestedSectionId)}`
//     : safeStateReturnTo;

//   const exams = examsQuery.data?.items ?? [];
//   const pagination = examsQuery.data?.pagination;
//   const termOptions = selectedSession?.terms ?? [];
//   const summary = useMemo(() => ({
//     total: pagination?.total ?? 0,
//     drafts: exams.filter((exam) => exam.status === "DRAFT").length,
//     scheduled: exams.filter((exam) => exam.status === "SCHEDULED").length,
//   }), [exams, pagination?.total]);

//   function resetForm() {
//     const currentSession = optionsQuery.data?.sessions.find((item) => item.isCurrent) ?? optionsQuery.data?.sessions[0];
//     setForm({
//       academicSessionId: currentSession?.id ?? "",
//       termId: currentSession?.terms.find((term) => term.isCurrent)?.id ?? currentSession?.terms[0]?.id ?? "",
//       classId: hasClassContext ? contextClass!.id : "",
//       sectionId: hasSectionContext ? contextSection!.id : "",
//       name: "",
//       type: "FINAL",
//       description: "",
//       startDate: "",
//       endDate: "",
//       durationMinutes: "60",
//     });
//   }

//   function openCreate() {
//     resetForm();
//     setShowCreate(true);
//   }

//   async function handleCreate(event: FormEvent<HTMLFormElement>) {
//     event.preventDefault();
//     if (!form.academicSessionId || !form.classId) return;
//     const payload: CreateExamInput = {
//       academicSessionId: form.academicSessionId,
//       termId: form.termId || null,
//       classId: form.classId,
//       sectionId: form.sectionId || null,
//       name: form.name.trim(),
//       type: form.type,
//       description: form.description.trim() || null,
//       startDate: toIso(form.startDate),
//       endDate: toIso(form.endDate),
//       durationMinutes: form.durationMinutes ? Number(form.durationMinutes) : null,
//     };
//     const result = await createMutation.mutateAsync(payload);
//     setShowCreate(false);
//     navigate(`/academic/examinations/${result.data.id}${contextQueryString ? `?${contextQueryString}` : ""}`);
//   }

//   return (
//     <div className="mx-auto w-full max-w-[1440px] space-y-6 px-3 py-5 sm:px-6 sm:py-7 xl:px-8">
//       <header className="flex flex-col gap-5 rounded-3xl border p-5 shadow-sm sm:p-6 lg:flex-row lg:items-center lg:justify-between" style={surfaceStyle}>
//         <div className="flex min-w-0 items-start gap-4">
//           <span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-primary-soft,#eff6ff)] text-[var(--color-primary,#2563eb)] sm:flex"><Icon name="graduation" size={23} /></span>
//           <div className="min-w-0">
//             <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--color-primary,#2563eb)]">Academic management</p>
//             <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl" style={textStyle}>Examinations</h1>
//             <p className="mt-1 max-w-2xl text-sm leading-6" style={mutedStyle}>Create examinations, assign class subjects and manage examination schedules.</p>
//           </div>
//         </div>
//         <button
//           type="button"
//           onClick={openCreate}
//           disabled={
//             optionsQuery.isLoading ||
//             optionsQuery.isError ||
//             classesQuery.isLoading ||
//             academicContextLoading ||
//             (hasAcademicRouteContext && !hasValidAcademicContext)
//           }
//           className={`${primaryButton} w-full sm:w-auto`}
//         >
//           <Icon name="plus" size={18} />
//           {hasSectionContext
//             ? "Create for this section"
//             : hasClassContext
//               ? "Create for this class"
//               : "Create examination"}
//         </button>
//       </header>

//       {hasAcademicRouteContext ? (
//         <section
//           className="flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between"
//           style={surfaceStyle}
//           aria-label="Selected academic context"
//         >
//           <div className="flex min-w-0 items-start gap-3">
//             <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft,#eff6ff)] text-[var(--color-primary,#2563eb)]">
//               <Icon name="graduation" size={18} />
//             </span>
//             <div className="min-w-0">
//               <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--color-primary,#2563eb)" }}>
//                 {requestedSectionId ? "Section workspace" : "Class workspace"}
//               </p>
//               {academicContextLoading ? (
//                 <p className="mt-1 text-sm" style={mutedStyle}>Verifying the selected class and section…</p>
//               ) : hasValidAcademicContext ? (
//                 <>
//                   <p className="mt-1 text-sm font-semibold" style={textStyle}>{academicContextLabel}</p>
//                   <p className="mt-1 text-xs leading-5" style={mutedStyle}>
//                     {hasSectionContext
//                       ? "The register shows examinations assigned to this section, including examinations assigned to the whole class. New examinations will default to this section."
//                       : "The register shows all examinations assigned to this class, including examinations for every section and class-wide examinations. New examinations will default to this class; you can optionally choose a section."}
//                   </p>
//                 </>
//               ) : (
//                 <p className="mt-1 text-sm text-rose-600">
//                   The selected class or section could not be verified. Return to the academic workspace and open Examinations again. The school-wide register has not been loaded.
//                 </p>
//               )}
//             </div>
//           </div>
//           {sectionReturnUrl ? (
//             <button
//               type="button"
//               onClick={() => navigate(sectionReturnUrl)}
//               className={`${secondaryButton} w-full shrink-0 sm:w-auto`}
//               style={textStyle}
//             >
//               <Icon name="arrow" size={15} /> Back to section
//             </button>
//           ) : null}
//         </section>
//       ) : null}

//       <section aria-label="Examination summary" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
//         <MetricCard
//           label="Total examinations"
//           value={summary.total}
//           icon="file"
//           hint={hasSectionContext ? "For this section and its whole class" : hasClassContext ? "Across all sections in this class" : "Across the school"}
//         />
//         <MetricCard label="Drafts" value={summary.drafts} icon="layers" hint="On this page" />
//         <MetricCard label="Scheduled" value={summary.scheduled} icon="calendar" hint="On this page" />
//       </section>

//       <section className="overflow-hidden rounded-2xl border shadow-sm" style={surfaceStyle}>
//         <div className="flex flex-col gap-4 border-b p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between" style={{ borderColor: "var(--color-border, #e2e8f0)" }}>
//           <div>
//             <div className="flex flex-wrap items-center gap-2">
//               <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-primary-soft,#eff6ff)] text-[var(--color-primary,#2563eb)]"><Icon name="book" size={17} /></span>
//               <h2 className="text-base font-semibold" style={textStyle}>
//                 {hasSectionContext
//                   ? `${academicContextLabel} examination register`
//                   : hasClassContext
//                     ? `${academicContextLabel} examination register`
//                     : "School examination register"}
//               </h2>
//             </div>
//             <p className="mt-1 text-sm" style={mutedStyle}>
//               {hasSectionContext
//                 ? `Examinations assigned to ${academicContextLabel}, including examinations for the whole class.`
//                 : hasClassContext
//                   ? `All examinations assigned to ${academicContextLabel}, including exams for every section and the whole class.`
//                   : "Search and manage examinations created across the school."}
//             </p>
//             {hasAcademicRouteContext && hasValidAcademicContext && (
//               <button
//                 type="button"
//                 onClick={() => navigate("/academic/examinations")}
//                 className="mt-2 inline-flex min-h-8 items-center text-xs font-semibold text-[var(--color-primary,#2563eb)] underline-offset-4 hover:underline"
//               >
//                 View all school examinations
//               </button>
//             )}
//           </div>
//           <div className="grid w-full grid-cols-1 gap-2 sm:grid-cols-[minmax(220px,1fr)_170px] lg:w-auto">
//             <label className="relative block min-w-0">
//               <span className="sr-only">Search examinations</span>
//               <Icon name="search" size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2" />
//               <input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search examinations..." className={`${inputClass} mt-0 pl-9`} style={inputStyle} />
//             </label>
//             <label className="relative block min-w-0">
//               <span className="sr-only">Filter by status</span>
//               <Icon name="filter" size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2" />
//               <select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} className={`${inputClass} mt-0 appearance-none pl-9`} style={inputStyle}>
//                 <option value="">All statuses</option><option value="DRAFT">Draft</option><option value="SCHEDULED">Scheduled</option><option value="OPEN">Open</option><option value="CLOSED">Closed</option><option value="PUBLISHED">Published</option><option value="CANCELLED">Cancelled</option>
//               </select>
//             </label>
//           </div>
//         </div>

//         {academicContextLoading ? (
//           <div className="space-y-3 p-5" aria-label="Verifying section context">
//             <div className="h-5 w-48 animate-pulse rounded bg-slate-500/10" />
//             <div className="h-20 animate-pulse rounded-xl bg-slate-500/10" />
//           </div>
//         ) : hasAcademicRouteContext && !hasValidAcademicContext ? (
//           <div className="px-5 py-12 text-center">
//             <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600"><Icon name="alert" /></span>
//             <h3 className="mt-3 text-sm font-semibold" style={textStyle}>Academic context could not be verified</h3>
//             <p className="mx-auto mt-1 max-w-md text-sm leading-6" style={mutedStyle}>
//               Return to the class or section details page and open Examinations again. The school-wide register has not been loaded because this link contains an invalid or incomplete academic context.
//             </p>
//             {sectionReturnUrl && (
//               <button type="button" onClick={() => navigate(sectionReturnUrl)} className={`${secondaryButton} mt-4`} style={textStyle}>
//                 <Icon name="arrow" size={15} /> Back to section
//               </button>
//             )}
//           </div>
//         ) : examsQuery.isLoading ? (
//           <div className="space-y-3 p-5" aria-label="Loading examinations">{[1, 2, 3].map((item) => <div key={item} className="h-20 animate-pulse rounded-xl bg-slate-500/10" />)}</div>
//         ) : examsQuery.isError ? (
//           <div className="flex flex-col items-center px-5 py-12 text-center"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-500/10 text-rose-500"><Icon name="alert" /></span><h3 className="mt-3 text-sm font-semibold" style={textStyle}>Unable to load examinations</h3><p className="mt-1 text-sm" style={mutedStyle}>Check your connection and try again.</p><button type="button" onClick={() => examsQuery.refetch()} className={`${secondaryButton} mt-4`} style={textStyle}><Icon name="refresh" size={16} /> Try again</button></div>
//         ) : exams.length === 0 ? (
//           <div className="px-5 py-14 text-center sm:py-16">
//             <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--color-primary-soft,#eff6ff)] text-[var(--color-primary,#2563eb)]"><Icon name="file" size={25} /></span>
//             <h3 className="mt-4 text-base font-semibold" style={textStyle}>
//               {search || status
//                 ? "No matching examinations"
//                 : hasSectionContext
//                   ? "No examinations for this section yet"
//                   : hasClassContext
//                     ? "No examinations for this class yet"
//                     : "No examinations yet"}
//             </h3>
//             <p className="mx-auto mt-1 max-w-md text-sm leading-6" style={mutedStyle}>
//               {search || status
//                 ? "Try changing your search or status filter."
//                 : hasSectionContext
//                   ? `Create the first examination for ${academicContextLabel}, or create a class-wide examination from the school register.`
//                   : hasClassContext
//                     ? `Create the first examination for ${academicContextLabel}. You can make it class-wide or assign it to a specific section.`
//                     : "Create your first examination, select its academic class and add the subjects students will take."}
//             </p>
//             {!search && !status && <button type="button" onClick={openCreate} className={`${primaryButton} mt-5`}><Icon name="plus" size={17} /> Create first examination</button>}
//           </div>
//         ) : (
//           <>
//             <div className="divide-y" style={{ borderColor: "var(--color-border, #e2e8f0)" }}>
//               {exams.map((exam) => (
//                 <button key={exam.id} type="button" onClick={() => navigate(
//                   `/academic/examinations/${exam.id}${contextQueryString ? `?${contextQueryString}` : ""}`,
//                   { state: location.state },
//                 )} className="group flex w-full min-w-0 flex-col gap-4 px-4 py-4 text-left transition hover:bg-[var(--color-primary-soft,#eff6ff)] focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--color-primary,#2563eb)] sm:flex-row sm:items-center sm:justify-between sm:px-5">
//                   <div className="flex min-w-0 items-start gap-3">
//                     <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft,#eff6ff)] text-[var(--color-primary,#2563eb)]"><Icon name="file" size={19} /></span>
//                     <div className="min-w-0">
//                       <div className="flex flex-wrap items-center gap-2"><span className="truncate text-sm font-semibold" style={textStyle}>{exam.name}</span><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${statusTone[exam.status]}`}>{exam.status}</span></div>
//                       <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs" style={mutedStyle}>
//                         <span className="inline-flex items-center gap-1"><Icon name="graduation" size={13} />{exam.academicClass?.name ?? "Class not assigned"}{exam.section ? ` · ${exam.section.name}` : " · All sections"}</span>
//                         <span className="hidden text-[var(--color-text-muted,#64748b)] sm:inline">•</span><span>{exam.academicSession.name}{exam.term ? ` · ${exam.term.name}` : ""}</span>
//                       </p>
//                       <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs" style={mutedStyle}>
//                         <span>{exam.type.replaceAll("_", " ")}</span>
//                         {exam.startDate && <span className="inline-flex items-center gap-1"><Icon name="calendar" size={13} />{new Date(exam.startDate).toLocaleString()}</span>}
//                         {exam.durationMinutes && <span className="inline-flex items-center gap-1"><Icon name="clock" size={13} />{exam.durationMinutes} min</span>}
//                       </p>
//                     </div>
//                   </div>
//                   <div className="flex shrink-0 items-center justify-between gap-4 pl-[52px] sm:justify-end sm:pl-0">
//                     <div className="flex items-center gap-4 text-xs" style={mutedStyle}><span className="inline-flex items-center gap-1.5"><Icon name="book" size={14} />{exam._count.examSubjects} subjects</span><span className="inline-flex items-center gap-1.5"><Icon name="users" size={14} />{exam._count.attempts} attempts</span></div>
//                     <span className="flex h-8 w-8 items-center justify-center rounded-full border text-[var(--color-text-muted,#64748b)] transition group-hover:border-[var(--color-primary,#2563eb)] group-hover:text-[var(--color-primary,#2563eb)]" style={{ borderColor: "var(--color-border, #e2e8f0)" }}><Icon name="chevron" size={17} /></span>
//                   </div>
//                 </button>
//               ))}
//             </div>
//             <div className="flex flex-col gap-3 border-t px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5" style={{ borderColor: "var(--color-border, #e2e8f0)" }}>
//               <p className="text-xs" style={mutedStyle}>Showing {exams.length} of {pagination?.total ?? exams.length} examinations</p>
//               <div className="flex items-center justify-between gap-2 sm:justify-end">
//                 <button type="button" disabled={page <= 1} onClick={() => setPage((value) => value - 1)} className={`${secondaryButton} min-h-9 px-3 py-2 text-xs`} style={textStyle}>Previous</button>
//                 <span className="min-w-14 text-center text-xs font-medium" style={mutedStyle}>{page} / {Math.max(1, pagination?.totalPages ?? 1)}</span>
//                 <button type="button" disabled={page >= (pagination?.totalPages ?? 1)} onClick={() => setPage((value) => value + 1)} className={`${secondaryButton} min-h-9 px-3 py-2 text-xs`} style={textStyle}>Next</button>
//               </div>
//             </div>
//           </>
//         )}
//       </section>

//       {showCreate && (
//         <div className="fixed inset-0 z-[70] flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowCreate(false); }}>
//           <form onSubmit={handleCreate} className="max-h-[94dvh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border p-5 shadow-2xl sm:rounded-3xl sm:p-6" style={surfaceStyle}>
//             <div className="flex items-start justify-between gap-4">
//               <div className="flex min-w-0 items-start gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft,#eff6ff)] text-[var(--color-primary,#2563eb)]"><Icon name="plus" size={19} /></span><div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-primary,#2563eb)]">New examination</p><h2 className="mt-1 text-xl font-bold" style={textStyle}>Create examination</h2><p className="mt-1 text-sm" style={mutedStyle}>Choose the academic period and class. You can assign subjects next.</p></div></div>
//               <button type="button" aria-label="Close dialog" onClick={() => setShowCreate(false)} className="rounded-xl p-2 transition hover:bg-slate-500/10" style={mutedStyle}><Icon name="close" /></button>
//             </div>
//             {hasAcademicRouteContext && hasValidAcademicContext ? (
//               <div className="mt-5 rounded-xl border border-[var(--color-primary,#2563eb)]/20 bg-[var(--color-primary-soft,#eff6ff)] p-3 text-sm" style={textStyle}>
//                 {hasSectionContext ? (
//                   <>This examination will be created for <strong>{academicContextLabel}</strong>. The class and section are locked to the selected workspace.</>
//                 ) : (
//                   <>This examination will be created for <strong>{academicContextLabel}</strong>. The class is locked; choose a section below or leave it as all sections.</>
//                 )}
//               </div>
//             ) : null}
//             {optionsQuery.isLoading || classesQuery.isLoading || sectionsQuery.isLoading ? <div className="py-12 text-center text-sm" style={mutedStyle}>Loading school academic records...</div> : optionsQuery.isError || classesQuery.isError || sectionsQuery.isError ? <div className="mt-5 rounded-xl border border-rose-500/20 bg-rose-500/5 p-4 text-sm text-rose-600">Unable to load academic sessions, classes or sections. Close this window and try again.</div> : (
//               <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
//                 <Field label="Examination name"><input required maxLength={120} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="e.g. First Term Examination" className={inputClass} style={inputStyle} /></Field>
//                 <Field label="Examination type"><select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value as ExamTypeValue })} className={inputClass} style={inputStyle}>{examTypes.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></Field>
//                 <Field label="Academic session"><select required value={form.academicSessionId} onChange={(event) => { const nextSession = optionsQuery.data?.sessions.find((session) => session.id === event.target.value); setForm({ ...form, academicSessionId: event.target.value, termId: nextSession?.terms.find((term) => term.isCurrent)?.id ?? nextSession?.terms[0]?.id ?? "" }); }} className={inputClass} style={inputStyle}><option value="">Select session</option>{optionsQuery.data?.sessions.map((session) => <option key={session.id} value={session.id}>{session.name}{session.isCurrent ? " (Current)" : ""}</option>)}</select></Field>
//                 <Field label="Term"><select value={form.termId} onChange={(event) => setForm({ ...form, termId: event.target.value })} className={inputClass} style={inputStyle}><option value="">No term selected</option>{termOptions.map((term) => <option key={term.id} value={term.id}>{term.name}</option>)}</select></Field>
//                 <Field label="Class">
//                   <select
//                     required
//                     value={form.classId}
//                     onChange={(event) => setForm({ ...form, classId: event.target.value, sectionId: "" })}
//                     disabled={hasClassContext}
//                     className={`${inputClass} disabled:cursor-not-allowed disabled:opacity-70`}
//                     style={inputStyle}
//                   >
//                     <option value="">Select class</option>
//                     {classOptions.map((item) => (
//                       <option key={item.id} value={item.id}>{item.name} ({item.code})</option>
//                     ))}
//                     {hasClassContext && !classOptions.some((item) => item.id === requestedClassId) && contextClass ? (
//                       <option value={contextClass.id}>{contextClass.name} ({contextClass.code})</option>
//                     ) : null}
//                   </select>
//                 </Field>
//                 <Field label={hasSectionContext ? "Selected section" : "Section (optional)"}>
//                   <select
//                     value={form.sectionId}
//                     onChange={(event) => setForm({ ...form, sectionId: event.target.value })}
//                     disabled={!selectedClass || hasSectionContext}
//                     className={`${inputClass} disabled:cursor-not-allowed disabled:opacity-70`}
//                     style={inputStyle}
//                   >
//                     <option value="">All sections in this class</option>
//                     {sectionOptions.map((section) => (
//                       <option key={section.id} value={section.id}>{section.name} ({section.code})</option>
//                     ))}
//                     {hasSectionContext && !sectionOptions.some((item) => item.id === requestedSectionId) && contextSection ? (
//                       <option value={contextSection.id}>{contextSection.name} ({contextSection.code})</option>
//                     ) : null}
//                   </select>
//                 </Field>
//                 <Field label="Start date and time"><input type="datetime-local" value={form.startDate} onChange={(event) => setForm({ ...form, startDate: event.target.value })} className={inputClass} style={inputStyle} /></Field>
//                 <Field label="End date and time"><input type="datetime-local" value={form.endDate} onChange={(event) => setForm({ ...form, endDate: event.target.value })} className={inputClass} style={inputStyle} /></Field>
//                 <Field label="Duration (minutes)"><input type="number" min="1" max="600" value={form.durationMinutes} onChange={(event) => setForm({ ...form, durationMinutes: event.target.value })} className={inputClass} style={inputStyle} /></Field>
//                 <Field label="Instructions / description"><textarea rows={3} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Optional instructions for this examination" className={`${inputClass} resize-y`} style={inputStyle} /></Field>
//               </div>
//             )}
//             <div className="mt-6 flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end" style={{ borderColor: "var(--color-border, #e2e8f0)" }}>
//               <button type="button" onClick={() => setShowCreate(false)} className={secondaryButton} style={textStyle}>Cancel</button>
//               <button type="submit" disabled={createMutation.isPending || optionsQuery.isLoading || optionsQuery.isError || classesQuery.isLoading || !optionsQuery.data?.sessions.length || !form.classId || (hasAcademicRouteContext && !hasValidAcademicContext)} className={primaryButton}>{createMutation.isPending ? "Creating..." : <>Create and add subjects <Icon name="chevron" size={16} /></>}</button>
//             </div>
//           </form>
//         </div>
//       )}
//     </div>
//   );
// }
import { useMemo, useState } from "react";
import type { CSSProperties, FormEvent, ReactNode } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useCreateExam, useExamOptions, useExams } from "../hooks/exams.hooks";
import type { CreateExamInput, ExamStatusValue, ExamTypeValue } from "../types/exams.types";
import { useAcademicClasses, useAcademicClassById } from "../../academics/hooks/academic-class.hooks";
import { useAcademicSectionById } from "../../academics/hooks/academic-section.hooks";

type IconName = "plus" | "search" | "calendar" | "clock" | "book" | "file" | "chevron" | "filter" | "close" | "arrow" | "graduation" | "layers" | "alert" | "refresh" | "users";

function Icon({ name, size = 18, className = "" }: { name: IconName; size?: number; className?: string }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, className, "aria-hidden": true as const };
  switch (name) {
    case "plus": return <svg {...common}><path d="M12 5v14M5 12h14" /></svg>;
    case "search": return <svg {...common}><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>;
    case "calendar": return <svg {...common}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></svg>;
    case "clock": return <svg {...common}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>;
    case "book": return <svg {...common}><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22z" /><path d="M4 5.5V22M8 7h8M8 11h8" /></svg>;
    case "file": return <svg {...common}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h8" /></svg>;
    case "chevron": return <svg {...common}><path d="m9 18 6-6-6-6" /></svg>;
    case "filter": return <svg {...common}><path d="M4 5h16M7 12h10m-7 7h4" /></svg>;
    case "close": return <svg {...common}><path d="m18 6-12 12M6 6l12 12" /></svg>;
    case "arrow": return <svg {...common}><path d="M19 12H5m7 7-7-7 7-7" /></svg>;
    case "graduation": return <svg {...common}><path d="m2 9 10-5 10 5-10 5z" /><path d="M6 11v5c3.5 3 8.5 3 12 0v-5M22 9v6" /></svg>;
    case "layers": return <svg {...common}><path d="m12 3 9 5-9 5-9-5 9-5z" /><path d="m3 12 9 5 9-5M3 16l9 5 9-5" /></svg>;
    case "alert": return <svg {...common}><path d="M12 9v4m0 4h.01" /><path d="M10.3 3.9 2.8 17a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3l-7.5-13.1a2 2 0 0 0-3.4 0z" /></svg>;
    case "refresh": return <svg {...common}><path d="M20 7v5h-5M4 17v-5h5" /><path d="M5.5 9A7 7 0 0 1 18 6l2 6M4 12l2 6a7 7 0 0 0 12.5-3" /></svg>;
    case "users": return <svg {...common}><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></svg>;
  }
}

const surfaceStyle: CSSProperties = {
  backgroundColor: "var(--color-surface, #ffffff)",
  borderColor: "var(--color-border, #e2e8f0)",
};
const textStyle: CSSProperties = { color: "var(--color-text, #0f172a)" };
const mutedStyle: CSSProperties = { color: "var(--color-text-muted, #64748b)" };
const inputStyle: CSSProperties = {
  backgroundColor: "var(--color-surface, #ffffff)",
  borderColor: "var(--color-border, #cbd5e1)",
  color: "var(--color-text, #0f172a)",
};
const inputClass = "mt-1.5 w-full min-w-0 rounded-xl border px-3.5 py-2.5 text-sm outline-none transition placeholder:text-[var(--color-text-muted,#64748b)] focus:border-[var(--color-primary,#2563eb)] focus:ring-4 focus:ring-[var(--color-primary-soft,#dbeafe)]";
const labelClass = "block min-w-0 text-sm font-medium";
const primaryButton = "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary,#2563eb)] px-4 py-2.5 text-sm font-semibold text-[var(--color-primary-foreground,#ffffff)] shadow-sm transition hover:bg-[var(--color-primary-hover,var(--color-primary,#2563eb))] focus:outline-none focus:ring-4 focus:ring-[var(--color-primary-soft,#dbeafe)] disabled:cursor-not-allowed disabled:opacity-50";
const secondaryButton = "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition hover:bg-slate-500/5 focus:outline-none focus:ring-4 focus:ring-[var(--color-primary-soft,#dbeafe)] disabled:cursor-not-allowed disabled:opacity-50";

const examTypes: Array<{ value: ExamTypeValue; label: string }> = [
  { value: "MIDTERM", label: "Midterm examination" },
  { value: "FINAL", label: "Final examination" },
  { value: "MOCK", label: "Mock examination" },
  { value: "ENTRANCE", label: "Entrance examination" },
  { value: "CBT", label: "Computer-based test" },
  { value: "OTHER", label: "Other" },
];

const statusTone: Record<ExamStatusValue, string> = {
  DRAFT: "bg-slate-500/10 text-slate-600 dark:text-slate-300",
  SCHEDULED: "bg-blue-500/10 text-blue-700 dark:text-blue-300",
  OPEN: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  CLOSED: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  PUBLISHED: "bg-violet-500/10 text-violet-700 dark:text-violet-300",
  CANCELLED: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
};

function toIso(value: string) {
  return value ? new Date(value).toISOString() : null;
}

function MetricCard({ label, value, icon, hint }: { label: string; value: number; icon: IconName; hint: string }) {
  return (
    <div className="rounded-2xl border p-4 shadow-sm sm:p-5" style={surfaceStyle}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium" style={mutedStyle}>{label}</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight" style={textStyle}>{value.toLocaleString()}</p>
          <p className="mt-1 text-xs" style={mutedStyle}>{hint}</p>
        </div>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft,#eff6ff)] text-[var(--color-primary,#2563eb)]">
          <Icon name={icon} size={19} />
        </span>
      </div>
    </div>
  );
}

function Field({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
  return <label className={`${labelClass} ${className}`} style={textStyle}>{label}{children}</label>;
}

export default function ExamsPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({
    academicSessionId: "", termId: "", classId: "", name: "",
    type: "FINAL" as ExamTypeValue, description: "", startDate: "", endDate: "", durationMinutes: "60",
  });

  // Resolve URL context before requesting academic options so the options
  // endpoint can return the selected class' subjects/sections where supported.
  const requestedClassId = searchParams.get("classId") ?? "";
  const requestedSectionId = searchParams.get("sectionId") ?? "";
  const optionsQuery = useExamOptions(form.classId || requestedClassId || undefined);
  // Load class options from the academic module (paginated with a generous
  // limit) instead of relying on the examination-options summary list.
  // This keeps the class selector complete as the school adds more classes.
  const classesQuery = useAcademicClasses({
    isActive: true,
    page: 1,
    limit: 100,
  });

  // Resolve deep-link context by ID. A valid class/section must not disappear
  // just because it is absent from a compact options response.
  const contextClassQuery = useAcademicClassById(requestedClassId);
  const contextSectionQuery = useAcademicSectionById(requestedSectionId);
  const contextClass = contextClassQuery.data;
  const contextSection = contextSectionQuery.data;
  const hasSectionContext = Boolean(
    requestedClassId &&
    requestedSectionId &&
    contextClass?.id === requestedClassId &&
    contextSection?.id === requestedSectionId &&
    contextSection.class.id === requestedClassId
  );
  const sectionContextLoading = Boolean(requestedClassId && requestedSectionId) && (
    contextClassQuery.isLoading || contextSectionQuery.isLoading
  );
  const sectionContextLabel = hasSectionContext
    ? `${contextClass!.name} · ${contextSection!.name}`
    : "";

  const classOptions = classesQuery.data?.items ?? [];
  const selectedSession = optionsQuery.data?.sessions.find((item) => item.id === form.academicSessionId);
  const createMutation = useCreateExam();
// Any supplied section context must be fully verified before the register
  // query runs. This also fails closed for incomplete URLs (only classId or
  // only sectionId), instead of falling back to the school-wide register.
  const hasSectionRouteContext = Boolean(requestedClassId || requestedSectionId);

  const examsQuery = useExams(
    {
      search,
      status: status || undefined,
      page,
      limit: 20,
      classId: hasSectionContext ? requestedClassId : undefined,
      sectionId: hasSectionContext ? requestedSectionId : undefined,
    },
    {
      enabled: !hasSectionRouteContext || hasSectionContext,
    }
  );
  const contextQueryString = searchParams.toString();
  const sectionReturnUrl = requestedSectionId
    ? `/classes/sections/${encodeURIComponent(requestedSectionId)}`
    : null;

  const exams = examsQuery.data?.items ?? [];
  const pagination = examsQuery.data?.pagination;
  const termOptions = selectedSession?.terms ?? [];
  const summary = useMemo(() => ({
    total: pagination?.total ?? 0,
    drafts: exams.filter((exam) => exam.status === "DRAFT").length,
    scheduled: exams.filter((exam) => exam.status === "SCHEDULED").length,
  }), [exams, pagination?.total]);

  function resetForm() {
    const currentSession = optionsQuery.data?.sessions.find((item) => item.isCurrent) ?? optionsQuery.data?.sessions[0];
    setForm({
      academicSessionId: currentSession?.id ?? "",
      termId: currentSession?.terms.find((term) => term.isCurrent)?.id ?? currentSession?.terms[0]?.id ?? "",
      classId: hasSectionContext ? contextClass!.id : "",
      name: "",
      type: "FINAL",
      description: "",
      startDate: "",
      endDate: "",
      durationMinutes: "60",
    });
  }

  function openCreate() {
    resetForm();
    setShowCreate(true);
  }

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.academicSessionId || !form.classId) return;
    const payload: CreateExamInput = {
      academicSessionId: form.academicSessionId,
      termId: form.termId || null,
      classId: form.classId,
      name: form.name.trim(),
      type: form.type,
      description: form.description.trim() || null,
      startDate: toIso(form.startDate),
      endDate: toIso(form.endDate),
      durationMinutes: form.durationMinutes ? Number(form.durationMinutes) : null,
    };
    const result = await createMutation.mutateAsync(payload);
    setShowCreate(false);
    navigate(`/academic/examinations/${result.data.id}${contextQueryString ? `?${contextQueryString}` : ""}`);
  }

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-6 px-3 py-5 sm:px-6 sm:py-7 xl:px-8">
      <header className="flex flex-col gap-5 rounded-3xl border p-5 shadow-sm sm:p-6 lg:flex-row lg:items-center lg:justify-between" style={surfaceStyle}>
        <div className="flex min-w-0 items-start gap-4">
          <span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-primary-soft,#eff6ff)] text-[var(--color-primary,#2563eb)] sm:flex"><Icon name="graduation" size={23} /></span>
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--color-primary,#2563eb)]">Academic management</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl" style={textStyle}>Examinations</h1>
            <p className="mt-1 max-w-2xl text-sm leading-6" style={mutedStyle}>Create examinations, assign class subjects and manage examination schedules.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={openCreate}
          disabled={
            optionsQuery.isLoading ||
            optionsQuery.isError ||
            classesQuery.isLoading ||
            sectionContextLoading ||
            (hasSectionRouteContext && !hasSectionContext)
          }
          className={`${primaryButton} w-full sm:w-auto`}
        >
          <Icon name="plus" size={18} />
          Create examination
        </button>
      </header>

      {requestedClassId && requestedSectionId ? (
        <section
          className="flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between"
          style={surfaceStyle}
          aria-label="Selected section context"
        >
          <div className="flex min-w-0 items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft,#eff6ff)] text-[var(--color-primary,#2563eb)]">
              <Icon name="graduation" size={18} />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--color-primary,#2563eb)" }}>
                Section workspace
              </p>
              {sectionContextLoading ? (
                <p className="mt-1 text-sm" style={mutedStyle}>Verifying the selected class and section…</p>
              ) : hasSectionContext ? (
                <>
                  <p className="mt-1 text-sm font-semibold" style={textStyle}>{sectionContextLabel}</p>
                  <p className="mt-1 text-xs leading-5" style={mutedStyle}>
                    Examinations are created for the whole class. When you add each subject paper, you can make it available to every section or create separate papers for selected sections. This register shows papers available to this section, including whole-class papers.
                  </p>
                </>
              ) : (
                <p className="mt-1 text-sm text-rose-600">
                  The selected class or section could not be verified. Check that the section belongs to this class and is active, then return to the section workspace.
                </p>
              )}
            </div>
          </div>
          {sectionReturnUrl ? (
            <button
              type="button"
              onClick={() => navigate(sectionReturnUrl)}
              className={`${secondaryButton} w-full shrink-0 sm:w-auto`}
              style={textStyle}
            >
              <Icon name="arrow" size={15} /> Back to section
            </button>
          ) : null}
        </section>
      ) : null}

      <section aria-label="Examination summary" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <MetricCard label="Total examinations" value={summary.total} icon="file" hint={hasSectionContext ? "For this section and its whole class" : "Across the school"} />
        <MetricCard label="Drafts" value={summary.drafts} icon="layers" hint="On this page" />
        <MetricCard label="Scheduled" value={summary.scheduled} icon="calendar" hint="On this page" />
      </section>

      <section className="overflow-hidden rounded-2xl border shadow-sm" style={surfaceStyle}>
        <div className="flex flex-col gap-4 border-b p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between" style={{ borderColor: "var(--color-border, #e2e8f0)" }}>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-primary-soft,#eff6ff)] text-[var(--color-primary,#2563eb)]"><Icon name="book" size={17} /></span>
              <h2 className="text-base font-semibold" style={textStyle}>
                {hasSectionContext ? `${sectionContextLabel} examination register` : "School examination register"}
              </h2>
            </div>
            <p className="mt-1 text-sm" style={mutedStyle}>
              {hasSectionContext
                ? `Examinations assigned to ${sectionContextLabel}, including examinations for the whole class.`
                : "Search and manage examinations created across the school."}
            </p>
            {hasSectionContext && (
              <button
                type="button"
                onClick={() => navigate("/academic/examinations")}
                className="mt-2 inline-flex min-h-8 items-center text-xs font-semibold text-[var(--color-primary,#2563eb)] underline-offset-4 hover:underline"
              >
                View all school examinations
              </button>
            )}
          </div>
          <div className="grid w-full grid-cols-1 gap-2 sm:grid-cols-[minmax(220px,1fr)_170px] lg:w-auto">
            <label className="relative block min-w-0">
              <span className="sr-only">Search examinations</span>
              <Icon name="search" size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2" />
              <input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search examinations..." className={`${inputClass} mt-0 pl-9`} style={inputStyle} />
            </label>
            <label className="relative block min-w-0">
              <span className="sr-only">Filter by status</span>
              <Icon name="filter" size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2" />
              <select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} className={`${inputClass} mt-0 appearance-none pl-9`} style={inputStyle}>
                <option value="">All statuses</option><option value="DRAFT">Draft</option><option value="SCHEDULED">Scheduled</option><option value="OPEN">Open</option><option value="CLOSED">Closed</option><option value="PUBLISHED">Published</option><option value="CANCELLED">Cancelled</option>
              </select>
            </label>
          </div>
        </div>

        {sectionContextLoading ? (
          <div className="space-y-3 p-5" aria-label="Verifying section context">
            <div className="h-5 w-48 animate-pulse rounded bg-slate-500/10" />
            <div className="h-20 animate-pulse rounded-xl bg-slate-500/10" />
          </div>
        ) : hasSectionRouteContext && !hasSectionContext ? (
          <div className="px-5 py-12 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600"><Icon name="alert" /></span>
            <h3 className="mt-3 text-sm font-semibold" style={textStyle}>Section context could not be verified</h3>
            <p className="mx-auto mt-1 max-w-md text-sm leading-6" style={mutedStyle}>
              Return to the section details page and open Examinations again. The school-wide register has not been loaded because this link contains an invalid or incomplete section context.
            </p>
            {sectionReturnUrl && (
              <button type="button" onClick={() => navigate(sectionReturnUrl)} className={`${secondaryButton} mt-4`} style={textStyle}>
                <Icon name="arrow" size={15} /> Back to section
              </button>
            )}
          </div>
        ) : examsQuery.isLoading ? (
          <div className="space-y-3 p-5" aria-label="Loading examinations">{[1, 2, 3].map((item) => <div key={item} className="h-20 animate-pulse rounded-xl bg-slate-500/10" />)}</div>
        ) : examsQuery.isError ? (
          <div className="flex flex-col items-center px-5 py-12 text-center"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-500/10 text-rose-500"><Icon name="alert" /></span><h3 className="mt-3 text-sm font-semibold" style={textStyle}>Unable to load examinations</h3><p className="mt-1 text-sm" style={mutedStyle}>Check your connection and try again.</p><button type="button" onClick={() => examsQuery.refetch()} className={`${secondaryButton} mt-4`} style={textStyle}><Icon name="refresh" size={16} /> Try again</button></div>
        ) : exams.length === 0 ? (
          <div className="px-5 py-14 text-center sm:py-16">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--color-primary-soft,#eff6ff)] text-[var(--color-primary,#2563eb)]"><Icon name="file" size={25} /></span>
            <h3 className="mt-4 text-base font-semibold" style={textStyle}>{search || status ? "No matching examinations" : hasSectionContext ? "No examinations for this section yet" : "No examinations yet"}</h3>
            <p className="mx-auto mt-1 max-w-md text-sm leading-6" style={mutedStyle}>{search || status
                ? "Try changing your search or status filter."
                : hasSectionContext
                  ? `Create the examination for this class, then choose this section when assigning the subject paper if the paper should be section-specific.`
                  : "Create your first examination, select its academic class and add the subjects students will take."}</p>
            {!search && !status && <button type="button" onClick={openCreate} className={`${primaryButton} mt-5`}><Icon name="plus" size={17} /> Create first examination</button>}
          </div>
        ) : (
          <>
            <div className="divide-y" style={{ borderColor: "var(--color-border, #e2e8f0)" }}>
              {exams.map((exam) => (
                <button key={exam.id} type="button" onClick={() => navigate(`/academic/examinations/${exam.id}${contextQueryString ? `?${contextQueryString}` : ""}`)} className="group flex w-full min-w-0 flex-col gap-4 px-4 py-4 text-left transition hover:bg-[var(--color-primary-soft,#eff6ff)] focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--color-primary,#2563eb)] sm:flex-row sm:items-center sm:justify-between sm:px-5">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft,#eff6ff)] text-[var(--color-primary,#2563eb)]"><Icon name="file" size={19} /></span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2"><span className="truncate text-sm font-semibold" style={textStyle}>{exam.name}</span><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${statusTone[exam.status]}`}>{exam.status}</span></div>
                      <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs" style={mutedStyle}>
                        <span className="inline-flex items-center gap-1"><Icon name="graduation" size={13} />{exam.academicClass?.name ?? "Class not assigned"}{exam.section ? ` · ${exam.section.name}` : " · Class-wide (paper audience set per subject)"}</span>
                        <span className="hidden text-[var(--color-text-muted,#64748b)] sm:inline">•</span><span>{exam.academicSession.name}{exam.term ? ` · ${exam.term.name}` : ""}</span>
                      </p>
                      <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs" style={mutedStyle}>
                        <span>{exam.type.replaceAll("_", " ")}</span>
                        {exam.startDate && <span className="inline-flex items-center gap-1"><Icon name="calendar" size={13} />{new Date(exam.startDate).toLocaleString()}</span>}
                        {exam.durationMinutes && <span className="inline-flex items-center gap-1"><Icon name="clock" size={13} />{exam.durationMinutes} min</span>}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center justify-between gap-4 pl-[52px] sm:justify-end sm:pl-0">
                    <div className="flex items-center gap-4 text-xs" style={mutedStyle}><span className="inline-flex items-center gap-1.5"><Icon name="book" size={14} />{exam._count.examSubjects} subjects</span><span className="inline-flex items-center gap-1.5"><Icon name="users" size={14} />{exam._count.attempts} attempts</span></div>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full border text-[var(--color-text-muted,#64748b)] transition group-hover:border-[var(--color-primary,#2563eb)] group-hover:text-[var(--color-primary,#2563eb)]" style={{ borderColor: "var(--color-border, #e2e8f0)" }}><Icon name="chevron" size={17} /></span>
                  </div>
                </button>
              ))}
            </div>
            <div className="flex flex-col gap-3 border-t px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5" style={{ borderColor: "var(--color-border, #e2e8f0)" }}>
              <p className="text-xs" style={mutedStyle}>Showing {exams.length} of {pagination?.total ?? exams.length} examinations</p>
              <div className="flex items-center justify-between gap-2 sm:justify-end">
                <button type="button" disabled={page <= 1} onClick={() => setPage((value) => value - 1)} className={`${secondaryButton} min-h-9 px-3 py-2 text-xs`} style={textStyle}>Previous</button>
                <span className="min-w-14 text-center text-xs font-medium" style={mutedStyle}>{page} / {Math.max(1, pagination?.totalPages ?? 1)}</span>
                <button type="button" disabled={page >= (pagination?.totalPages ?? 1)} onClick={() => setPage((value) => value + 1)} className={`${secondaryButton} min-h-9 px-3 py-2 text-xs`} style={textStyle}>Next</button>
              </div>
            </div>
          </>
        )}
      </section>

      {showCreate && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowCreate(false); }}>
          <form onSubmit={handleCreate} className="max-h-[94dvh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border p-5 shadow-2xl sm:rounded-3xl sm:p-6" style={surfaceStyle}>
            <div className="flex items-start justify-between gap-4">
              <div className="flex min-w-0 items-start gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft,#eff6ff)] text-[var(--color-primary,#2563eb)]"><Icon name="plus" size={19} /></span><div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-primary,#2563eb)]">New examination</p><h2 className="mt-1 text-xl font-bold" style={textStyle}>Create examination</h2><p className="mt-1 text-sm" style={mutedStyle}>Choose the academic period and class. You can assign subjects next.</p></div></div>
              <button type="button" aria-label="Close dialog" onClick={() => setShowCreate(false)} className="rounded-xl p-2 transition hover:bg-slate-500/10" style={mutedStyle}><Icon name="close" /></button>
            </div>
            {hasSectionContext ? (
              <div className="mt-5 rounded-xl border border-[var(--color-primary,#2563eb)]/20 bg-[var(--color-primary-soft,#eff6ff)] p-3 text-sm" style={textStyle}>
                This examination will be created for the whole class <strong>{contextClass?.name}</strong>. You can choose a shared paper or create separate subject papers for individual sections after creation.
              </div>
            ) : null}
            {optionsQuery.isLoading || classesQuery.isLoading ? <div className="py-12 text-center text-sm" style={mutedStyle}>Loading school academic records...</div> : optionsQuery.isError || classesQuery.isError ? <div className="mt-5 rounded-xl border border-rose-500/20 bg-rose-500/5 p-4 text-sm text-rose-600">Unable to load academic sessions or classes. Close this form and try again.</div> : (
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Examination name"><input required maxLength={120} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="e.g. First Term Examination" className={inputClass} style={inputStyle} /></Field>
                <Field label="Examination type"><select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value as ExamTypeValue })} className={inputClass} style={inputStyle}>{examTypes.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></Field>
                <Field label="Academic session"><select required value={form.academicSessionId} onChange={(event) => { const nextSession = optionsQuery.data?.sessions.find((session) => session.id === event.target.value); setForm({ ...form, academicSessionId: event.target.value, termId: nextSession?.terms.find((term) => term.isCurrent)?.id ?? nextSession?.terms[0]?.id ?? "" }); }} className={inputClass} style={inputStyle}><option value="">Select session</option>{optionsQuery.data?.sessions.map((session) => <option key={session.id} value={session.id}>{session.name}{session.isCurrent ? " (Current)" : ""}</option>)}</select></Field>
                <Field label="Term"><select value={form.termId} onChange={(event) => setForm({ ...form, termId: event.target.value })} className={inputClass} style={inputStyle}><option value="">No term selected</option>{termOptions.map((term) => <option key={term.id} value={term.id}>{term.name}</option>)}</select></Field>
                <Field label="Class">
                  <select
                    required
                    value={form.classId}
                    onChange={(event) => setForm({ ...form, classId: event.target.value })}
                    disabled={hasSectionContext}
                    className={`${inputClass} disabled:cursor-not-allowed disabled:opacity-70`}
                    style={inputStyle}
                  >
                    <option value="">Select class</option>
                    {classOptions.map((item) => (
                      <option key={item.id} value={item.id}>{item.name} ({item.code})</option>
                    ))}
                    {hasSectionContext && !classOptions.some((item) => item.id === requestedClassId) && contextClass ? (
                      <option value={contextClass.id}>{contextClass.name} ({contextClass.code})</option>
                    ) : null}
                  </select>
                </Field>
                <Field label="Start date and time"><input type="datetime-local" value={form.startDate} onChange={(event) => setForm({ ...form, startDate: event.target.value })} className={inputClass} style={inputStyle} /></Field>
                <Field label="End date and time"><input type="datetime-local" value={form.endDate} onChange={(event) => setForm({ ...form, endDate: event.target.value })} className={inputClass} style={inputStyle} /></Field>
                <Field label="Duration (minutes)"><input type="number" min="1" max="600" value={form.durationMinutes} onChange={(event) => setForm({ ...form, durationMinutes: event.target.value })} className={inputClass} style={inputStyle} /></Field>
                <Field label="Instructions / description"><textarea rows={3} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Optional instructions for this examination" className={`${inputClass} resize-y`} style={inputStyle} /></Field>
              </div>
            )}
            <div className="mt-6 flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end" style={{ borderColor: "var(--color-border, #e2e8f0)" }}>
              <button type="button" onClick={() => setShowCreate(false)} className={secondaryButton} style={textStyle}>Cancel</button>
              <button type="submit" disabled={createMutation.isPending || optionsQuery.isLoading || optionsQuery.isError || classesQuery.isLoading || !optionsQuery.data?.sessions.length || !form.classId || (Boolean(requestedClassId && requestedSectionId) && !hasSectionContext)} className={primaryButton}>{createMutation.isPending ? "Creating..." : <>Create and add subjects <Icon name="chevron" size={16} /></>}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
