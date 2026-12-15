
// import { useMemo, useState } from "react";
// import type { CSSProperties, FormEvent, ReactNode } from "react";
// import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
// import { useAssignExamSubject, useDeleteExam, useDeleteExamSubject, useExam, useExamOptions, useUpdateExam, useUpdateExamSubject } from "../hooks/exams.hooks";

// import type { ExamTypeValue } from "../types/exams.types";
// import ExamPublicationPanel from "../components/ExamPublicationPanel";

// type IconName = "arrow" | "file" | "clock" | "book" | "users" | "edit" | "trash" | "plus" | "close" | "calendar" | "user" | "check" | "alert" | "chevron" | "layers";
// function Icon({ name, size = 18, className = "" }: { name: IconName; size?: number; className?: string }) {
//   const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, className, "aria-hidden": true as const };
//   switch (name) {
//     case "arrow": return <svg {...common}><path d="M19 12H5m7 7-7-7 7-7" /></svg>;
//     case "file": return <svg {...common}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h8" /></svg>;
//     case "clock": return <svg {...common}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>;
//     case "book": return <svg {...common}><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22z" /><path d="M4 5.5V22M8 7h8M8 11h8" /></svg>;
//     case "users": return <svg {...common}><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></svg>;
//     case "edit": return <svg {...common}><path d="m16 4 4 4M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16z" /></svg>;
//     case "trash": return <svg {...common}><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6" /></svg>;
//     case "plus": return <svg {...common}><path d="M12 5v14M5 12h14" /></svg>;
//     case "close": return <svg {...common}><path d="m18 6-12 12M6 6l12 12" /></svg>;
//     case "calendar": return <svg {...common}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></svg>;
//     case "user": return <svg {...common}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>;
//     case "check": return <svg {...common}><path d="m5 12 4 4L19 6" /></svg>;
//     case "alert": return <svg {...common}><path d="M12 9v4m0 4h.01" /><path d="M10.3 3.9 2.8 17a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3l-7.5-13.1a2 2 0 0 0-3.4 0z" /></svg>;
//     case "chevron": return <svg {...common}><path d="m9 18 6-6-6-6" /></svg>;
//     case "layers": return <svg {...common}><path d="m12 2 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5M3 17l9 5 9-5" /></svg>;
//   }
// }

// const surfaceStyle: CSSProperties = { backgroundColor: "var(--color-surface, #ffffff)", borderColor: "var(--color-border, #e2e8f0)" };
// const textStyle: CSSProperties = { color: "var(--color-text, #0f172a)" };
// const mutedStyle: CSSProperties = { color: "var(--color-text-muted, #64748b)" };
// const inputStyle: CSSProperties = { backgroundColor: "var(--color-surface, #ffffff)", borderColor: "var(--color-border, #cbd5e1)", color: "var(--color-text, #0f172a)" };
// const inputClass = "mt-1.5 w-full min-w-0 rounded-xl border px-3.5 py-2.5 text-sm outline-none transition placeholder:text-[var(--color-text-muted,#64748b)] focus:border-[var(--color-primary,#2563eb)] focus:ring-4 focus:ring-[var(--color-primary-soft,#dbeafe)]";
// const labelClass = "block min-w-0 text-sm font-medium";
// const primaryButton = "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary,#2563eb)] px-4 py-2.5 text-sm font-semibold text-[var(--color-primary-foreground,#ffffff)] shadow-sm transition hover:brightness-95 focus:outline-none focus:ring-4 focus:ring-[var(--color-primary-soft,#dbeafe)] disabled:cursor-not-allowed disabled:opacity-50";
// const secondaryButton = "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition hover:bg-slate-500/5 focus:outline-none focus:ring-4 focus:ring-[var(--color-primary-soft,#dbeafe)] disabled:cursor-not-allowed disabled:opacity-50";
// const dangerButton = "inline-flex min-h-9 items-center justify-center gap-2 rounded-xl border border-rose-500/25 px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-500/5 disabled:opacity-50";
// const statusTone: Record<string, string> = {
//   DRAFT: "bg-slate-500/10 text-slate-600 dark:text-slate-300",
//   SCHEDULED: "bg-blue-500/10 text-blue-700 dark:text-blue-300",
//   OPEN: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
//   CLOSED: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
//   PUBLISHED: "bg-violet-500/10 text-violet-700 dark:text-violet-300",
//   CANCELLED: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
// };

// function Field({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
//   return <label className={`${labelClass} ${className}`} style={textStyle}>{label}{children}</label>;
// }
// function toLocalDateTime(value: string | null) {
//   if (!value) return "";
//   const date = new Date(value);
//   return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
// }

// function MetricCard({ label, value, icon, caption }: { label: string; value: string | number; icon: IconName; caption: string }) {
//   return <div className="rounded-2xl border p-4 shadow-sm sm:p-5" style={surfaceStyle}><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-medium" style={mutedStyle}>{label}</p><p className="mt-2 text-xl font-semibold capitalize tracking-tight" style={textStyle}>{value}</p><p className="mt-1 text-xs" style={mutedStyle}>{caption}</p></div><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft,#eff6ff)] text-[var(--color-primary,#2563eb)]"><Icon name={icon} size={19} /></span></div></div>;
// }

// export default function ExamDetailsPage() {
//   const { examId = "" } = useParams();
//   const navigate = useNavigate();
//   const location = useLocation();
//   const [searchParams] = useSearchParams();
//   const contextQueryString = searchParams.toString();
//   const examsListUrl = contextQueryString
//     ? `/academic/examinations?${contextQueryString}`
//     : "/academic/examinations";
//   const examQuery = useExam(examId);
//   const exam = examQuery.data;
//   const optionsQuery = useExamOptions(exam?.classId ?? undefined);
//   const [classSubjectId, setClassSubjectId] = useState("");
//   const [totalMarks, setTotalMarks] = useState("100");
//   const [passMark, setPassMark] = useState("40");
//   const assignMutation = useAssignExamSubject(examId);
//   const deleteMutation = useDeleteExamSubject(examId);
//   const updateMutation = useUpdateExamSubject(examId);
//   const updateExamMutation = useUpdateExam(examId);
//   const deleteExamMutation = useDeleteExam();
//   const [showEditExam, setShowEditExam] = useState(false);
//   const [examForm, setExamForm] = useState({ name: "", type: "FINAL" as ExamTypeValue, description: "", startDate: "", endDate: "", durationMinutes: "60" });
//   const [editSubjectId, setEditSubjectId] = useState("");
//   const [editTotal, setEditTotal] = useState("100");
//   const [editPass, setEditPass] = useState("40");

//   const assignedIds = useMemo(() => new Set(exam?.examSubjects.map((subject) => subject.classSubjectId) ?? []), [exam?.examSubjects]);
//   const availableSubjects = (optionsQuery.data?.classSubjects ?? []).filter((subject) => !assignedIds.has(subject.id));
//   const questionCount = exam?.examSubjects.reduce((total, subject) => total + subject._count.questions, 0) ?? 0;

//   function openExamEditor() {
//     if (!exam) return;
//     setExamForm({ name: exam.name, type: exam.type, description: exam.description ?? "", startDate: toLocalDateTime(exam.startDate), endDate: toLocalDateTime(exam.endDate), durationMinutes: exam.durationMinutes ? String(exam.durationMinutes) : "" });
//     setShowEditExam(true);
//   }
//   async function saveExamDetails(event: FormEvent<HTMLFormElement>) {
//     event.preventDefault();
//     await updateExamMutation.mutateAsync({ name: examForm.name.trim(), type: examForm.type, description: examForm.description.trim() || null, startDate: examForm.startDate ? new Date(examForm.startDate).toISOString() : null, endDate: examForm.endDate ? new Date(examForm.endDate).toISOString() : null, durationMinutes: examForm.durationMinutes ? Number(examForm.durationMinutes) : null });
//     setShowEditExam(false);
//   }
//   async function handleDeleteExam() {
//     if (!window.confirm("Delete this draft examination? This cannot be undone from the interface.")) return;
//     await deleteExamMutation.mutateAsync(examId);
//     navigate(examsListUrl, { state: location.state });
//   }
//   async function handleAddSubject(event: FormEvent<HTMLFormElement>) {
//     event.preventDefault();
//     if (!classSubjectId) return;
//     await assignMutation.mutateAsync({ classSubjectId, totalMarks: Number(totalMarks), passMark: Number(passMark) });
//     setClassSubjectId(""); setTotalMarks("100"); setPassMark("40");
//   }
//   async function saveSubjectMarks(event: FormEvent<HTMLFormElement>) {
//     event.preventDefault();
//     if (!editSubjectId) return;
//     await updateMutation.mutateAsync({ examSubjectId: editSubjectId, input: { totalMarks: Number(editTotal), passMark: Number(editPass) } });
//     setEditSubjectId("");
//   }

//   if (examQuery.isLoading) return <div className="mx-auto w-full max-w-7xl space-y-4 px-4 py-7"><div className="h-8 w-56 animate-pulse rounded-lg bg-slate-500/10" /><div className="h-32 animate-pulse rounded-2xl bg-slate-500/10" /><div className="h-64 animate-pulse rounded-2xl bg-slate-500/10" /></div>;
//   if (examQuery.isError || !exam) return <div className="mx-auto max-w-4xl px-4 py-12"><div className="rounded-2xl border p-6 text-center" style={surfaceStyle}><span className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600"><Icon name="alert" /></span><h2 className="mt-3 font-semibold" style={textStyle}>Unable to load this examination</h2><p className="mt-1 text-sm" style={mutedStyle}>The examination may have been removed or you may not have access to it.</p><Link to={examsListUrl} state={location.state} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-primary,#2563eb)]"><Icon name="arrow" size={16} /> Back to examinations</Link></div></div>;

//   const isDraft = exam.status === "DRAFT";
//   return (
//     <div className="mx-auto w-full max-w-[1440px] space-y-6 px-3 py-5 sm:px-6 sm:py-7 xl:px-8">
//       <Link to={examsListUrl} state={location.state} className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-primary,#2563eb)] transition hover:gap-3"><Icon name="arrow" size={16} /> All examinations</Link>

//       <header className="rounded-3xl border p-5 shadow-sm sm:p-6" style={surfaceStyle}>
//         <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
//           <div className="flex min-w-0 items-start gap-4">
//             <span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-primary-soft,#eff6ff)] text-[var(--color-primary,#2563eb)] sm:flex"><Icon name="file" size={23} /></span>
//             <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--color-primary,#2563eb)]">Examination setup</p><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${statusTone[exam.status] ?? statusTone.DRAFT}`}>{exam.status}</span></div><h1 className="mt-1 break-words text-2xl font-bold tracking-tight sm:text-3xl" style={textStyle}>{exam.name}</h1><p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm" style={mutedStyle}><span className="inline-flex items-center gap-1.5"><Icon name="users" size={15} />{exam.academicClass?.name ?? "Class not assigned"}{exam.section ? ` · ${exam.section.name}` : " · All sections"}</span><span className="hidden sm:inline">•</span><span>{exam.academicSession.name}</span>{exam.term && <><span className="hidden sm:inline">•</span><span>{exam.term.name}</span></>}</p></div>
//           </div>
//           <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap xl:justify-end">
//             {isDraft && <><button type="button" onClick={openExamEditor} className={secondaryButton} style={textStyle}><Icon name="edit" size={16} /> Edit details</button><button type="button" onClick={handleDeleteExam} disabled={deleteExamMutation.isPending} className={dangerButton}><Icon name="trash" size={16} />{deleteExamMutation.isPending ? "Deleting..." : "Delete draft"}</button></>}
//           </div>
//         </div>
//       </header>

//       {exam && <ExamPublicationPanel exam={exam} />}

//       <section aria-label="Examination overview" className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
//         <MetricCard label="Examination type" value={exam.type.replaceAll("_", " ").toLowerCase()} icon="file" caption="Assessment format" />
//         <MetricCard label="Duration" value={exam.durationMinutes ? `${exam.durationMinutes} min` : "Not set"} icon="clock" caption="Time allowed" />
//         <MetricCard label="Assigned subjects" value={exam.examSubjects.length} icon="book" caption="Papers in this examination" />
//         <MetricCard label="Questions added" value={questionCount} icon="layers" caption="Across all assigned subjects" />
//       </section>

//       <section className="overflow-hidden rounded-2xl border shadow-sm" style={surfaceStyle}>
//         <div className="flex flex-col gap-2 border-b p-4 sm:p-5" style={{ borderColor: "var(--color-border, #e2e8f0)" }}>
//           <div className="flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-primary-soft,#eff6ff)] text-[var(--color-primary,#2563eb)]"><Icon name="book" size={17} /></span><h2 className="text-base font-semibold" style={textStyle}>Examination subjects</h2></div>
//           <p className="text-sm leading-6" style={mutedStyle}>Subjects are taken from this class's existing subject assignments. Assigned teachers are automatically linked.</p>
//         </div>
//         {exam.examSubjects.length === 0 ? (
//           <div className="px-5 py-12 text-center"><span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-primary-soft,#eff6ff)] text-[var(--color-primary,#2563eb)]"><Icon name="book" size={22} /></span><h3 className="mt-3 text-sm font-semibold" style={textStyle}>No subjects assigned yet</h3><p className="mx-auto mt-1 max-w-sm text-sm" style={mutedStyle}>Add the subjects students will take in this examination using the form below.</p></div>
//         ) : (
//           <div className="grid grid-cols-1 gap-3 p-3 sm:p-4 xl:grid-cols-2">
//             {exam.examSubjects.map((subject) => (
//               <article key={subject.id} className="flex min-w-0 flex-col justify-between gap-4 rounded-2xl border p-4 transition hover:border-[var(--color-primary,#2563eb)]/40" style={{ borderColor: "var(--color-border, #e2e8f0)", backgroundColor: "var(--color-surface-muted, var(--color-surface, #fff))" }}>
//                 <div className="flex min-w-0 items-start gap-3">
//                   <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft,#eff6ff)] text-[var(--color-primary,#2563eb)]"><Icon name="book" size={18} /></span>
//                   <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="break-words text-sm font-semibold" style={textStyle}>{subject.classSubject.subject.name}</h3><span className="rounded-md bg-slate-500/10 px-2 py-0.5 text-[10px] font-semibold" style={mutedStyle}>{subject.classSubject.subject.code}</span></div><p className="mt-1 inline-flex items-center gap-1.5 text-xs" style={mutedStyle}><Icon name="user" size={13} />{subject.classSubject.teacher ? `${subject.classSubject.teacher.firstName} ${subject.classSubject.teacher.lastName}` : "No teacher assigned"}</p><p className="mt-2 text-xs" style={mutedStyle}>{subject._count.questions} questions added</p></div>
//                 </div>
//                 <div className="flex flex-col gap-3 border-t pt-3 sm:flex-row sm:items-center sm:justify-between" style={{ borderColor: "var(--color-border, #e2e8f0)" }}>
//                   <div className="flex items-center gap-2"><span className="rounded-lg bg-slate-500/10 px-2.5 py-1.5 text-xs font-medium" style={textStyle}>Total: {subject.totalMarks}</span><span className="rounded-lg bg-slate-500/10 px-2.5 py-1.5 text-xs font-medium" style={textStyle}>Pass: {subject.passMark}</span></div>
//                   <div className="flex flex-wrap items-center gap-2">
//                     {isDraft && <>
//                       <Link to={`/academic/examinations/${exam.id}/subjects/${subject.id}/questions${contextQueryString ? `?${contextQueryString}` : ""}`} className={`${secondaryButton} min-h-9 px-3 py-2 text-xs`} state={location.state} style={textStyle}><Icon name="layers" size={14} /> Manage questions</Link>
//                       <button type="button" onClick={() => { setEditSubjectId(subject.id); setEditTotal(String(subject.totalMarks)); setEditPass(String(subject.passMark)); }} className={`${secondaryButton} min-h-9 px-3 py-2 text-xs`} style={textStyle}><Icon name="edit" size={14} /> Edit marks</button>
//                       <button type="button" onClick={() => { if (window.confirm(`Remove ${subject.classSubject.subject.name} from this examination?`)) deleteMutation.mutate(subject.id); }} disabled={deleteMutation.isPending} aria-label={`Remove ${subject.classSubject.subject.name}`} className={dangerButton}><Icon name="trash" size={14} /> Remove</button>
//                     </>}
//                   </div>
//                 </div>
//               </article>
//             ))}
//           </div>
//         )}
//       </section>

//       {isDraft && (
//         <section className="rounded-2xl border p-4 shadow-sm sm:p-5" style={surfaceStyle}>
//           <div className="flex items-start gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft,#eff6ff)] text-[var(--color-primary,#2563eb)]"><Icon name="plus" size={18} /></span><div><h2 className="text-base font-semibold" style={textStyle}>Add a subject</h2><p className="mt-1 text-sm" style={mutedStyle}>Choose from active subjects already assigned to this class.</p></div></div>
//           <form onSubmit={handleAddSubject} className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_150px_150px_auto] xl:items-end">
//             <Field label="Class subject"><select required value={classSubjectId} onChange={(event) => setClassSubjectId(event.target.value)} className={inputClass} style={inputStyle}><option value="">Select subject</option>{availableSubjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.subject.name} ({subject.subject.code}){subject.teacher ? ` — ${subject.teacher.firstName} ${subject.teacher.lastName}` : " — No teacher assigned"}</option>)}</select></Field>
//             <Field label="Total marks"><input required type="number" min="1" step="0.01" value={totalMarks} onChange={(event) => setTotalMarks(event.target.value)} className={inputClass} style={inputStyle} /></Field>
//             <Field label="Pass mark"><input required type="number" min="0" step="0.01" value={passMark} onChange={(event) => setPassMark(event.target.value)} className={inputClass} style={inputStyle} /></Field>
//             <button type="submit" disabled={assignMutation.isPending || !classSubjectId || Number(passMark) > Number(totalMarks)} className={`${primaryButton} w-full xl:w-auto`}>{assignMutation.isPending ? "Adding..." : <><Icon name="plus" size={16} /> Add subject</>}</button>
//           </form>
//           {optionsQuery.isError && <p className="mt-3 flex items-center gap-2 text-xs text-rose-600"><Icon name="alert" size={14} /> Unable to load class subjects. Refresh and try again.</p>}
//           {!optionsQuery.isLoading && !optionsQuery.isError && availableSubjects.length === 0 && <p className="mt-3 flex items-center gap-2 text-xs" style={mutedStyle}><Icon name="check" size={14} /> All active class subjects have already been added, or no active subjects are assigned to this class.</p>}
//         </section>
//       )}

//       {!isDraft && <div className="flex items-start gap-3 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm text-amber-700 dark:text-amber-300"><Icon name="alert" size={18} className="mt-0.5 shrink-0" /><p>This examination is no longer a draft. Its subjects and marks are locked. Question papers are available in read-only mode after the examination moves beyond draft.</p></div>}

//       {showEditExam && (
//         <div className="fixed inset-0 z-[70] flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowEditExam(false); }}>
//           <form onSubmit={saveExamDetails} className="max-h-[94dvh] w-full max-w-xl overflow-y-auto rounded-t-3xl border p-5 shadow-2xl sm:rounded-3xl sm:p-6" style={surfaceStyle}>
//             <div className="flex items-start justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-primary,#2563eb)]">Examination settings</p><h2 className="mt-1 text-xl font-bold" style={textStyle}>Edit examination details</h2></div><button type="button" aria-label="Close dialog" onClick={() => setShowEditExam(false)} className="rounded-xl p-2 hover:bg-slate-500/10" style={mutedStyle}><Icon name="close" /></button></div>
//             <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
//               <Field label="Examination name"><input required maxLength={120} value={examForm.name} onChange={(event) => setExamForm({ ...examForm, name: event.target.value })} className={inputClass} style={inputStyle} /></Field>
//               <Field label="Examination type"><select value={examForm.type} onChange={(event) => setExamForm({ ...examForm, type: event.target.value as ExamTypeValue })} className={inputClass} style={inputStyle}>{["MIDTERM", "FINAL", "MOCK", "ENTRANCE", "CBT", "OTHER"].map((type) => <option key={type} value={type}>{type.replaceAll("_", " ")}</option>)}</select></Field>
//               <Field label="Start date and time"><input type="datetime-local" value={examForm.startDate} onChange={(event) => setExamForm({ ...examForm, startDate: event.target.value })} className={inputClass} style={inputStyle} /></Field>
//               <Field label="End date and time"><input type="datetime-local" value={examForm.endDate} onChange={(event) => setExamForm({ ...examForm, endDate: event.target.value })} className={inputClass} style={inputStyle} /></Field>
//               <Field label="Duration (minutes)"><input type="number" min="1" max="600" value={examForm.durationMinutes} onChange={(event) => setExamForm({ ...examForm, durationMinutes: event.target.value })} className={inputClass} style={inputStyle} /></Field>
//               <Field label="Description"><textarea rows={3} value={examForm.description} onChange={(event) => setExamForm({ ...examForm, description: event.target.value })} className={`${inputClass} resize-y`} style={inputStyle} /></Field>
//             </div>
//             <div className="mt-6 flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end" style={{ borderColor: "var(--color-border, #e2e8f0)" }}><button type="button" onClick={() => setShowEditExam(false)} className={secondaryButton} style={textStyle}>Cancel</button><button type="submit" disabled={updateExamMutation.isPending} className={primaryButton}>{updateExamMutation.isPending ? "Saving..." : <><Icon name="check" size={16} /> Save changes</>}</button></div>
//           </form>
//         </div>
//       )}

//       {editSubjectId && (
//         <div className="fixed inset-0 z-[70] flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setEditSubjectId(""); }}>
//           <form onSubmit={saveSubjectMarks} className="w-full max-w-md rounded-t-3xl border p-5 shadow-2xl sm:rounded-3xl sm:p-6" style={surfaceStyle}>
//             <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-primary,#2563eb)]">Subject settings</p><h2 className="mt-1 text-xl font-bold" style={textStyle}>Edit subject marks</h2>
//             <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2"><Field label="Total marks"><input required type="number" min="1" step="0.01" value={editTotal} onChange={(event) => setEditTotal(event.target.value)} className={inputClass} style={inputStyle} /></Field><Field label="Pass mark"><input required type="number" min="0" step="0.01" value={editPass} onChange={(event) => setEditPass(event.target.value)} className={inputClass} style={inputStyle} /></Field></div>
//             <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><button type="button" onClick={() => setEditSubjectId("")} className={secondaryButton} style={textStyle}>Cancel</button><button type="submit" disabled={updateMutation.isPending || Number(editPass) > Number(editTotal)} className={primaryButton}>{updateMutation.isPending ? "Saving..." : <><Icon name="check" size={16} /> Save changes</>}</button></div>
//           </form>
//         </div>
//       )}
//     </div>
//   );
// }
import { useState } from "react";
import type { CSSProperties, FormEvent, ReactNode } from "react";
import { toast } from "sonner";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useAssignExamSubject, useDeleteExam, useDeleteExamSubject, useExam, useExamOptions, useUpdateExam, useUpdateExamSubject } from "../hooks/exams.hooks";

import type { ExamTypeValue, UpdateExamSubjectInput } from "../types/exams.types";
import ExamPublicationPanel from "../components/ExamPublicationPanel";
import {
  usePublishExamSubjects,
  useRepublishExamSubjects,
  useWithdrawExamSubjects,
} from "../hooks/exam-subject-publish-hook";

type IconName = "arrow" | "file" | "clock" | "book" | "users" | "edit" | "trash" | "plus" | "close" | "calendar" | "user" | "check" | "alert" | "chevron" | "layers";
function Icon({ name, size = 18, className = "" }: { name: IconName; size?: number; className?: string }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, className, "aria-hidden": true as const };
  switch (name) {
    case "arrow": return <svg {...common}><path d="M19 12H5m7 7-7-7 7-7" /></svg>;
    case "file": return <svg {...common}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h8" /></svg>;
    case "clock": return <svg {...common}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>;
    case "book": return <svg {...common}><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22z" /><path d="M4 5.5V22M8 7h8M8 11h8" /></svg>;
    case "users": return <svg {...common}><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></svg>;
    case "edit": return <svg {...common}><path d="m16 4 4 4M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16z" /></svg>;
    case "trash": return <svg {...common}><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6" /></svg>;
    case "plus": return <svg {...common}><path d="M12 5v14M5 12h14" /></svg>;
    case "close": return <svg {...common}><path d="m18 6-12 12M6 6l12 12" /></svg>;
    case "calendar": return <svg {...common}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></svg>;
    case "user": return <svg {...common}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>;
    case "check": return <svg {...common}><path d="m5 12 4 4L19 6" /></svg>;
    case "alert": return <svg {...common}><path d="M12 9v4m0 4h.01" /><path d="M10.3 3.9 2.8 17a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3l-7.5-13.1a2 2 0 0 0-3.4 0z" /></svg>;
    case "chevron": return <svg {...common}><path d="m9 18 6-6-6-6" /></svg>;
    case "layers": return <svg {...common}><path d="m12 2 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5M3 17l9 5 9-5" /></svg>;
  }
}

const surfaceStyle: CSSProperties = { backgroundColor: "var(--color-surface, #ffffff)", borderColor: "var(--color-border, #e2e8f0)" };
const textStyle: CSSProperties = { color: "var(--color-text, #0f172a)" };
const mutedStyle: CSSProperties = { color: "var(--color-text-muted, #64748b)" };
const inputStyle: CSSProperties = { backgroundColor: "var(--color-surface, #ffffff)", borderColor: "var(--color-border, #cbd5e1)", color: "var(--color-text, #0f172a)" };
const inputClass = "mt-1.5 w-full min-w-0 rounded-xl border px-3.5 py-2.5 text-sm outline-none transition placeholder:text-[var(--color-text-muted,#64748b)] focus:border-[var(--color-primary,#2563eb)] focus:ring-4 focus:ring-[var(--color-primary-soft,#dbeafe)]";
const labelClass = "block min-w-0 text-sm font-medium";
const primaryButton = "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary,#2563eb)] px-4 py-2.5 text-sm font-semibold text-[var(--color-primary-foreground,#ffffff)] shadow-sm transition hover:brightness-95 focus:outline-none focus:ring-4 focus:ring-[var(--color-primary-soft,#dbeafe)] disabled:cursor-not-allowed disabled:opacity-50";
const secondaryButton = "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition hover:bg-slate-500/5 focus:outline-none focus:ring-4 focus:ring-[var(--color-primary-soft,#dbeafe)] disabled:cursor-not-allowed disabled:opacity-50";
const dangerButton = "inline-flex min-h-9 items-center justify-center gap-2 rounded-xl border border-rose-500/25 px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-500/5 disabled:opacity-50";
const statusTone: Record<string, string> = {
  DRAFT: "bg-slate-500/10 text-slate-600 dark:text-slate-300",
  SCHEDULED: "bg-blue-500/10 text-blue-700 dark:text-blue-300",
  OPEN: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  CLOSED: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  PUBLISHED: "bg-violet-500/10 text-violet-700 dark:text-violet-300",
  CANCELLED: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
};

function Field({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
  return <label className={`${labelClass} ${className}`} style={textStyle}>{label}{children}</label>;
}
function toLocalDateTime(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

function formatDateTime(value: string | null | undefined) {
  if (!value) return "Not set";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not set";
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function getSubjectPublicationStatus(
  subject: { publicationStatus?: "UNPUBLISHED" | "PUBLISHED" | "WITHDRAWN" },
  parentStatus?: "UNPUBLISHED" | "PUBLISHED" | "WITHDRAWN" | null,
) {
  return subject.publicationStatus ?? parentStatus ?? "UNPUBLISHED";
}

function MetricCard({ label, value, icon, caption }: { label: string; value: string | number; icon: IconName; caption: string }) {
  return <div className="rounded-2xl border p-4 shadow-sm sm:p-5" style={surfaceStyle}><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-medium" style={mutedStyle}>{label}</p><p className="mt-2 text-xl font-semibold capitalize tracking-tight" style={textStyle}>{value}</p><p className="mt-1 text-xs" style={mutedStyle}>{caption}</p></div><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft,#eff6ff)] text-[var(--color-primary,#2563eb)]"><Icon name={icon} size={19} /></span></div></div>;
}

export default function ExamDetailsPage() {
  const { examId = "" } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const contextQueryString = searchParams.toString();
  const examsListUrl = contextQueryString
    ? `/academic/examinations?${contextQueryString}`
    : "/academic/examinations";
  const examQuery = useExam(examId);
  const exam = examQuery.data;
  const optionsQuery = useExamOptions(exam?.classId ?? undefined);
  const [classSubjectId, setClassSubjectId] = useState("");
  const [totalMarks, setTotalMarks] = useState("100");
  const [passMark, setPassMark] = useState("40");
  const [paperScope, setPaperScope] = useState<"ALL_SECTIONS" | "SELECTED_SECTIONS">("ALL_SECTIONS");
  const [selectedSectionIds, setSelectedSectionIds] = useState<string[]>([]);
  const [shuffleQuestions, setShuffleQuestions] = useState(false);
  const assignMutation = useAssignExamSubject(examId);
  const deleteMutation = useDeleteExamSubject(examId);
  const updateMutation = useUpdateExamSubject(examId);
  const updateExamMutation = useUpdateExam(examId);
  const deleteExamMutation = useDeleteExam();
  const publishSubjectsMutation = usePublishExamSubjects(examId);
  const withdrawSubjectsMutation = useWithdrawExamSubjects(examId);
  const republishSubjectsMutation = useRepublishExamSubjects(examId);
  const [selectedPaperIds, setSelectedPaperIds] = useState<string[]>([]);
  // Track the exact operation so only the affected control shows a pending label.
  // The React Query mutation itself is shared by single, selected and bulk actions.
  const [publishingSubjectId, setPublishingSubjectId] = useState<string | null>(null);
  const [publishingMode, setPublishingMode] = useState<"SELECTED" | "ALL" | null>(null);
  const [withdrawTarget, setWithdrawTarget] = useState<{ id: string; name: string } | null>(null);
  const [withdrawReason, setWithdrawReason] = useState("");
  const [showEditExam, setShowEditExam] = useState(false);
  const [examForm, setExamForm] = useState({ name: "", type: "FINAL" as ExamTypeValue, description: "", startDate: "", endDate: "", durationMinutes: "60" });
  const [editSubjectId, setEditSubjectId] = useState("");
  const [editTotal, setEditTotal] = useState("100");
  const [editPass, setEditPass] = useState("40");
  const [editDuration, setEditDuration] = useState("");
  const [editScheduledStartAt, setEditScheduledStartAt] = useState("");
  const [editScheduledEndAt, setEditScheduledEndAt] = useState("");
  const [editShuffleQuestions, setEditShuffleQuestions] = useState(false);
  const [confirmAction, setConfirmAction] = useState<
    | { type: "DELETE_EXAM" }
    | { type: "REMOVE_SUBJECT"; subjectId: string; subjectName: string }
    | null
  >(null);

  const sectionOptions = optionsQuery.data?.classes.find((item) => item.id === exam?.classId)?.sections ?? [];
  const availableSubjects = (optionsQuery.data?.classSubjects ?? []).filter((subject) => {
    const existingPapers = exam?.examSubjects.filter((item) => item.classSubjectId === subject.id) ?? [];
    if (paperScope === "ALL_SECTIONS") return existingPapers.length === 0;
    if (selectedSectionIds.length === 0) return true;
    return !existingPapers.some((item) =>
      item.sectionId === null || selectedSectionIds.includes(item.sectionId),
    );
  });
  const questionCount = exam?.examSubjects.reduce((total, subject) => total + subject._count.questions, 0) ?? 0;

  function openExamEditor() {
    if (!exam) return;
    setExamForm({ name: exam.name, type: exam.type, description: exam.description ?? "", startDate: toLocalDateTime(exam.startDate), endDate: toLocalDateTime(exam.endDate), durationMinutes: exam.durationMinutes ? String(exam.durationMinutes) : "" });
    setShowEditExam(true);
  }
  async function saveExamDetails(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await updateExamMutation.mutateAsync({ name: examForm.name.trim(), type: examForm.type, description: examForm.description.trim() || null, startDate: examForm.startDate ? new Date(examForm.startDate).toISOString() : null, endDate: examForm.endDate ? new Date(examForm.endDate).toISOString() : null, durationMinutes: examForm.durationMinutes ? Number(examForm.durationMinutes) : null });
    setShowEditExam(false);
  }
  function handleDeleteExam() {
    setConfirmAction({ type: "DELETE_EXAM" });
  }

  function openSubjectEditor(subject: NonNullable<typeof exam>["examSubjects"][number]) {
    setEditSubjectId(subject.id);
    setEditTotal(String(subject.totalMarks));
    setEditPass(String(subject.passMark));
    setEditDuration(subject.durationMinutes == null ? "" : String(subject.durationMinutes));
    setEditScheduledStartAt(toLocalDateTime(subject.scheduledStartAt));
    setEditScheduledEndAt(toLocalDateTime(subject.scheduledEndAt));
    setEditShuffleQuestions(Boolean(subject.shuffleQuestions));
  }

  async function confirmDestructiveAction() {
    if (!confirmAction) return;

    try {
      if (confirmAction.type === "DELETE_EXAM") {
        await deleteExamMutation.mutateAsync(examId);
        navigate(examsListUrl);
      } else {
        await deleteMutation.mutateAsync(confirmAction.subjectId);
      }
      setConfirmAction(null);
    } catch {
      // Mutation hooks display the server error. Keep the confirmation open.
    }
  }
  async function handleAddSubject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!classSubjectId) return;
    if (paperScope === "SELECTED_SECTIONS" && selectedSectionIds.length === 0) {
      toast.error("Select at least one section for this subject paper.");
      return;
    }
    await assignMutation.mutateAsync({
      classSubjectId,
      totalMarks: Number(totalMarks),
      passMark: Number(passMark),
      ...(paperScope === "SELECTED_SECTIONS" ? { sectionIds: selectedSectionIds } : {}),
      shuffleQuestions,
    });
    setClassSubjectId("");
    setTotalMarks("100");
    setPassMark("40");
    setPaperScope("ALL_SECTIONS");
    setSelectedSectionIds([]);
    setShuffleQuestions(false);
  }
  async function saveSubjectSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editSubjectId) return;

    const scheduledStartAt = editScheduledStartAt
      ? new Date(editScheduledStartAt).toISOString()
      : null;
    if (!exam) return;

    const scheduledEndAt = editScheduledEndAt
      ? new Date(editScheduledEndAt).toISOString()
      : null;

    if (Boolean(scheduledStartAt) !== Boolean(scheduledEndAt)) {
      toast.error("Set both the subject start and end time, or clear both to use the examination window.");
      return;
    }

    // Only send schedule properties when the user has actually changed them.
    // This lets a previously published paper update its duration without
    // accidentally submitting null schedule overrides to the backend.
    const editingSubject = exam.examSubjects.find((subject) => subject.id === editSubjectId);
    const previousStartAt = editingSubject?.scheduledStartAt ?? null;
    const previousEndAt = editingSubject?.scheduledEndAt ?? null;
    const scheduleChanged =
      scheduledStartAt !== previousStartAt ||
      scheduledEndAt !== previousEndAt;


    if (scheduledStartAt && scheduledEndAt) {
      const start = new Date(scheduledStartAt);
      const end = new Date(scheduledEndAt);
      if (end <= start) {
        toast.error("The subject paper end time must be after its start time.");
        return;
      }
      if (exam.startDate && start < new Date(exam.startDate)) {
        toast.error("A subject paper cannot start before the overall examination period.");
        return;
      }
      if (exam.endDate && end > new Date(exam.endDate)) {
        toast.error("A subject paper cannot end after the overall examination period.");
        return;
      }
    }

    const durationMinutes = editDuration.trim() ? Number(editDuration) : null;
    if (durationMinutes !== null && (!Number.isInteger(durationMinutes) || durationMinutes < 1 || durationMinutes > 600)) {
      toast.error("Enter a subject duration between 1 and 600 minutes, or leave it blank to inherit the examination default.");
      return;
    }

    const effectiveDuration = durationMinutes ?? exam.durationMinutes;
    if (scheduledStartAt && scheduledEndAt && effectiveDuration) {
      const availableMilliseconds = new Date(scheduledEndAt).getTime() - new Date(scheduledStartAt).getTime();
      if (availableMilliseconds < effectiveDuration * 60_000) {
        toast.error("The subject schedule must be at least as long as its configured duration.");
        return;
      }
    }

    const subjectIsUnpublished =
      editingSubject?.publicationStatus === "UNPUBLISHED" ||
      (!editingSubject?.publicationStatus && exam.publicationStatus === "UNPUBLISHED");

    const input: UpdateExamSubjectInput = {
      durationMinutes,
      ...(scheduleChanged ? { scheduledStartAt, scheduledEndAt } : {}),
      ...(subjectIsUnpublished ? {
        totalMarks: Number(editTotal),
        passMark: Number(editPass),
        shuffleQuestions: editShuffleQuestions,
      } : {}),
    };

    await updateMutation.mutateAsync({ examSubjectId: editSubjectId, input });
    setEditSubjectId("");
  }

  if (examQuery.isLoading) return <div className="mx-auto w-full max-w-7xl space-y-4 px-4 py-7"><div className="h-8 w-56 animate-pulse rounded-lg bg-slate-500/10" /><div className="h-32 animate-pulse rounded-2xl bg-slate-500/10" /><div className="h-64 animate-pulse rounded-2xl bg-slate-500/10" /></div>;
  if (examQuery.isError || !exam) return <div className="mx-auto max-w-4xl px-4 py-12"><div className="rounded-2xl border p-6 text-center" style={surfaceStyle}><span className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600"><Icon name="alert" /></span><h2 className="mt-3 font-semibold" style={textStyle}>Unable to load this examination</h2><p className="mt-1 text-sm" style={mutedStyle}>The examination may have been removed or you may not have access to it.</p><Link to={examsListUrl} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-primary,#2563eb)]"><Icon name="arrow" size={16} /> Back to examinations</Link></div></div>;

  const isDraft = exam.status === "DRAFT" && (exam.publicationStatus ?? "UNPUBLISHED") === "UNPUBLISHED";
  const unpublishedSubjects = exam.examSubjects.filter(
    (subject) => getSubjectPublicationStatus(subject, exam.publicationStatus) === "UNPUBLISHED",
  );
  const publishedSubjects = exam.examSubjects.filter(
    (subject) => getSubjectPublicationStatus(subject, exam.publicationStatus) === "PUBLISHED",
  );
  const withdrawnSubjects = exam.examSubjects.filter(
    (subject) => getSubjectPublicationStatus(subject, exam.publicationStatus) === "WITHDRAWN",
  );
  const activeEditorSubject = exam.examSubjects.find((subject) => subject.id === editSubjectId);
  const isEditingUnpublishedPaper = activeEditorSubject
    ? getSubjectPublicationStatus(activeEditorSubject, exam.publicationStatus) === "UNPUBLISHED"
    : false;
  const selectedUnpublishedIds = selectedPaperIds.filter((id) => unpublishedSubjects.some((subject) => subject.id === id));
  const allUnpublishedSelected = unpublishedSubjects.length > 0 && selectedUnpublishedIds.length === unpublishedSubjects.length;
  const anyPublicationPending = publishSubjectsMutation.isPending || withdrawSubjectsMutation.isPending || republishSubjectsMutation.isPending;

  function togglePaperSelection(subjectId: string) {
    setSelectedPaperIds((current) => current.includes(subjectId)
      ? current.filter((id) => id !== subjectId)
      : [...current, subjectId]);
  }

  function toggleAllUnpublished() {
    setSelectedPaperIds(allUnpublishedSelected ? [] : unpublishedSubjects.map((subject) => subject.id));
  }

  async function publishSinglePaper(subjectId: string) {
    if (anyPublicationPending) return;
    setPublishingSubjectId(subjectId);
    try {
      // The backend receives exactly one subject ID for this card action.
      await publishSubjectsMutation.mutateAsync([subjectId]);
      setSelectedPaperIds((ids) => ids.filter((id) => id !== subjectId));
    } catch {
      // The mutation surfaces the server validation message.
    } finally {
      setPublishingSubjectId(null);
    }
  }

  async function publishSelectedPapers() {
    if (!selectedUnpublishedIds.length || anyPublicationPending) return;
    setPublishingMode("SELECTED");
    try {
      // Only the IDs checked by the user are sent to the API.
      await publishSubjectsMutation.mutateAsync([...selectedUnpublishedIds]);
      setSelectedPaperIds([]);
    } catch {
      // The mutation surfaces the server validation message.
    } finally {
      setPublishingMode(null);
    }
  }

  async function publishAllUnpublishedPapers() {
    if (!unpublishedSubjects.length || anyPublicationPending) return;
    setPublishingMode("ALL");
    try {
      // No IDs means publish all unpublished papers; this is intentional only
      // for the explicit "Publish all unpublished" control.
      await publishSubjectsMutation.mutateAsync();
      setSelectedPaperIds([]);
    } catch {
      // One invalid paper prevents the bulk transaction from partially publishing.
    } finally {
      setPublishingMode(null);
    }
  }

  async function withdrawSelectedPaper(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!withdrawTarget) return;
    const reason = withdrawReason.trim();
    if (reason.length < 8 || reason.length > 500) {
      toast.error("Provide a withdrawal reason between 8 and 500 characters.");
      return;
    }
    try {
      await withdrawSubjectsMutation.mutateAsync({ subjectIds: [withdrawTarget.id], reason });
      setWithdrawTarget(null);
      setWithdrawReason("");
    } catch {
      // Keep the dialog open when the server rejects the operation.
    }
  }
  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-6 px-3 py-5 sm:px-6 sm:py-7 xl:px-8">
      <Link to={examsListUrl} className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-primary,#2563eb)] transition hover:gap-3"><Icon name="arrow" size={16} /> All examinations</Link>

      <header className="rounded-3xl border p-5 shadow-sm sm:p-6" style={surfaceStyle}>
        <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-primary-soft,#eff6ff)] text-[var(--color-primary,#2563eb)] sm:flex"><Icon name="file" size={23} /></span>
            <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--color-primary,#2563eb)]">Examination setup</p><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${statusTone[exam.status] ?? statusTone.DRAFT}`}>{exam.status}</span></div><h1 className="mt-1 break-words text-2xl font-bold tracking-tight sm:text-3xl" style={textStyle}>{exam.name}</h1><p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm" style={mutedStyle}><span className="inline-flex items-center gap-1.5"><Icon name="users" size={15} />{exam.academicClass?.name ?? "Class not assigned"} · Subject-level section targeting</span><span className="hidden sm:inline">•</span><span>{exam.academicSession.name}</span>{exam.term && <><span className="hidden sm:inline">•</span><span>{exam.term.name}</span></>}</p></div>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap xl:justify-end">
            {isDraft && <><button type="button" onClick={openExamEditor} className={secondaryButton} style={textStyle}><Icon name="edit" size={16} /> Edit details</button><button type="button" onClick={handleDeleteExam} disabled={deleteExamMutation.isPending} className={dangerButton}><Icon name="trash" size={16} />{deleteExamMutation.isPending ? "Deleting..." : "Delete draft"}</button></>}
          </div>
        </div>
      </header>

      {exam && <ExamPublicationPanel exam={exam} />}

      <section aria-label="Examination overview" className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Examination type" value={exam.type.replaceAll("_", " ").toLowerCase()} icon="file" caption="Assessment format" />
        <MetricCard label="Default duration" value={exam.durationMinutes ? `${exam.durationMinutes} min` : "Not set"} icon="clock" caption="Used when a paper has no override" />
        <MetricCard label="Assigned subjects" value={exam.examSubjects.length} icon="book" caption="Papers in this examination" />
        <MetricCard label="Questions added" value={questionCount} icon="layers" caption="Across all assigned subjects" />
      </section>

      <section className="overflow-hidden rounded-2xl border shadow-sm" style={surfaceStyle}>
        <div className="flex flex-col gap-2 border-b p-4 sm:p-5" style={{ borderColor: "var(--color-border, #e2e8f0)" }}>
          <div className="flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-primary-soft,#eff6ff)] text-[var(--color-primary,#2563eb)]"><Icon name="book" size={17} /></span><h2 className="text-base font-semibold" style={textStyle}>Examination subjects</h2></div>
          <p className="text-sm leading-6" style={mutedStyle}>Each subject is its own paper. Configure and publish papers independently, or select several papers to publish together.</p>
        </div>
        {exam.examSubjects.length > 0 && (
          <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between" style={{ borderColor: "var(--color-border, #e2e8f0)" }}>
            <div className="min-w-0">
              <p className="text-sm font-semibold" style={textStyle}>Paper publication</p>
              <p className="mt-1 text-xs" style={mutedStyle}>{publishedSubjects.length} published · {unpublishedSubjects.length} unpublished · {withdrawnSubjects.length} withdrawn</p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:justify-end">
              <button type="button" onClick={toggleAllUnpublished} disabled={!unpublishedSubjects.length || anyPublicationPending} className={secondaryButton} style={textStyle}>
                {allUnpublishedSelected ? "Clear selection" : "Select all unpublished"}
              </button>
              <button type="button" onClick={() => void publishSelectedPapers()} disabled={!selectedUnpublishedIds.length || anyPublicationPending} className={primaryButton}>
                {publishingMode === "SELECTED" ? "Publishing selected..." : `Publish selected (${selectedUnpublishedIds.length})`}
              </button>
              <button type="button" onClick={() => void publishAllUnpublishedPapers()} disabled={!unpublishedSubjects.length || anyPublicationPending} className={secondaryButton} style={textStyle}>
                {publishingMode === "ALL" ? "Publishing all..." : "Publish all unpublished"}
              </button>
            </div>
          </div>
        )}
        {exam.examSubjects.length === 0 ? (
          <div className="px-5 py-12 text-center"><span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-primary-soft,#eff6ff)] text-[var(--color-primary,#2563eb)]"><Icon name="book" size={22} /></span><h3 className="mt-3 text-sm font-semibold" style={textStyle}>No subjects assigned yet</h3><p className="mx-auto mt-1 max-w-sm text-sm" style={mutedStyle}>Add the subjects students will take in this examination using the form below.</p></div>
        ) : (
          <div className="grid grid-cols-1 gap-3 p-3 sm:p-4 xl:grid-cols-2">
            {exam.examSubjects.map((subject) => (
              <article key={subject.id} className="flex min-w-0 flex-col justify-between gap-4 rounded-2xl border p-4 transition hover:border-[var(--color-primary,#2563eb)]/40" style={{ borderColor: "var(--color-border, #e2e8f0)", backgroundColor: "var(--color-surface-muted, var(--color-surface, #fff))" }}>
                <div className="flex min-w-0 items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft,#eff6ff)] text-[var(--color-primary,#2563eb)]"><Icon name="book" size={18} /></span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {getSubjectPublicationStatus(subject, exam.publicationStatus) === "UNPUBLISHED" && (
                        <input
                          type="checkbox"
                          checked={selectedPaperIds.includes(subject.id)}
                          onChange={() => togglePaperSelection(subject.id)}
                          disabled={anyPublicationPending}
                          aria-label={`Select ${subject.classSubject.subject.name} for publication`}
                          className="h-4 w-4 rounded border-slate-300 text-[var(--color-primary,#2563eb)] focus:ring-[var(--color-primary,#2563eb)]"
                        />
                      )}
                      <h3 className="break-words text-sm font-semibold" style={textStyle}>{subject.classSubject.subject.name}</h3>
                      <span className="rounded-md bg-slate-500/10 px-2 py-0.5 text-[10px] font-semibold" style={mutedStyle}>{subject.classSubject.subject.code}</span>
                      <span className="rounded-md bg-indigo-500/10 px-2 py-0.5 text-[10px] font-semibold text-indigo-700 dark:text-indigo-300">{subject.section?.name ?? "All sections"}</span>
                      <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${getSubjectPublicationStatus(subject, exam.publicationStatus) === "PUBLISHED" ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : getSubjectPublicationStatus(subject, exam.publicationStatus) === "WITHDRAWN" ? "bg-rose-500/10 text-rose-700 dark:text-rose-300" : "bg-slate-500/10 text-slate-600 dark:text-slate-300"}`}>
                        {getSubjectPublicationStatus(subject, exam.publicationStatus).replaceAll("_", " ")}
                      </span>
                    </div>
                    <p className="mt-1 inline-flex items-center gap-1.5 text-xs" style={mutedStyle}><Icon name="user" size={13} />{subject.classSubject.teacher ? `${subject.classSubject.teacher.firstName} ${subject.classSubject.teacher.lastName}` : "No teacher assigned"}</p>
                    <p className="mt-2 text-xs" style={mutedStyle}>{subject._count.questions} questions added · {subject.shuffleQuestions ? "Random question order per student" : "Teacher-defined question order"}</p>
                    <div className="mt-3 grid grid-cols-1 gap-2 rounded-xl border p-3 text-xs sm:grid-cols-2" style={{ borderColor: "var(--color-border, #e2e8f0)" }}>
                      <div>
                        <p className="font-semibold" style={mutedStyle}>Paper duration</p>
                        <p className="mt-1 font-semibold" style={textStyle}>{subject.durationMinutes ?? exam.durationMinutes ?? "Not set"}{(subject.durationMinutes ?? exam.durationMinutes) ? " minutes" : ""}</p>
                        <p className="mt-0.5" style={mutedStyle}>{subject.durationMinutes == null ? "Uses examination default" : subject.durationMinutes === exam.durationMinutes ? "Matches current default" : "Subject-specific duration"}</p>
                      </div>
                      <div>
                        <p className="font-semibold" style={mutedStyle}>Paper availability</p>
                        {(subject.scheduledStartAt ?? exam.startDate) || (subject.scheduledEndAt ?? exam.endDate) ? (
                          <p className="mt-1 leading-5" style={textStyle}>
                            {formatDateTime(subject.scheduledStartAt ?? exam.startDate)} – {formatDateTime(subject.scheduledEndAt ?? exam.endDate)}
                          </p>
                        ) : (
                          <p className="mt-1 font-medium" style={textStyle}>Not set</p>
                        )}
                        <p className="mt-0.5" style={mutedStyle}>{subject.scheduledStartAt && subject.scheduledEndAt ? "Subject-specific timetable" : "Inherits overall examination window"}</p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-3 border-t pt-3 sm:flex-row sm:items-center sm:justify-between" style={{ borderColor: "var(--color-border, #e2e8f0)" }}>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-slate-500/10 px-2.5 py-1.5 text-xs font-medium" style={textStyle}>Total: {subject.totalMarks}</span>
                    <span className="rounded-lg bg-slate-500/10 px-2.5 py-1.5 text-xs font-medium" style={textStyle}>Pass: {subject.passMark}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Link to={`/academic/examinations/${exam.id}/subjects/${subject.id}/questions${contextQueryString ? `?${contextQueryString}` : ""}`} className={`${secondaryButton} min-h-9 px-3 py-2 text-xs`} style={textStyle}>
                      <Icon name="layers" size={14} /> {getSubjectPublicationStatus(subject, exam.publicationStatus) === "UNPUBLISHED" ? "Manage questions" : "View questions"}
                    </Link>
                    {(getSubjectPublicationStatus(subject, exam.publicationStatus) === "UNPUBLISHED" || (subject._count.attempts === 0 && subject._count.resultItems === 0)) && (
                      <button type="button" onClick={() => openSubjectEditor(subject)} className={`${secondaryButton} min-h-9 px-3 py-2 text-xs`} style={textStyle}>
                        <Icon name="edit" size={14} /> Paper settings
                      </button>
                    )}
                    {getSubjectPublicationStatus(subject, exam.publicationStatus) === "UNPUBLISHED" && (
                      <button type="button" onClick={() => void publishSinglePaper(subject.id)} disabled={anyPublicationPending || subject._count.questions === 0} className={`${primaryButton} min-h-9 px-3 py-2 text-xs`}>
                        {publishingSubjectId === subject.id ? "Publishing..." : "Publish paper"}
                      </button>
                    )}
                    {getSubjectPublicationStatus(subject, exam.publicationStatus) === "PUBLISHED" && (
                      <button type="button" onClick={() => { setWithdrawTarget({ id: subject.id, name: subject.classSubject.subject.name }); setWithdrawReason(""); }} disabled={anyPublicationPending} className={dangerButton}>Withdraw paper</button>
                    )}
                    {getSubjectPublicationStatus(subject, exam.publicationStatus) === "WITHDRAWN" && (
                      <button type="button" onClick={() => void republishSubjectsMutation.mutateAsync({ subjectIds: [subject.id] }).catch(() => undefined)} disabled={anyPublicationPending} className={`${primaryButton} min-h-9 px-3 py-2 text-xs`}>
                        {republishSubjectsMutation.isPending ? "Republishing..." : "Republish paper"}
                      </button>
                    )}
                    {getSubjectPublicationStatus(subject, exam.publicationStatus) === "UNPUBLISHED" && subject._count.attempts === 0 && subject._count.resultItems === 0 && <button type="button" onClick={() => setConfirmAction({ type: "REMOVE_SUBJECT", subjectId: subject.id, subjectName: subject.classSubject.subject.name })} disabled={deleteMutation.isPending} aria-label={`Remove ${subject.classSubject.subject.name}`} className={dangerButton}><Icon name="trash" size={14} /> Remove</button>}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {isDraft && (
        <section className="rounded-2xl border p-4 shadow-sm sm:p-5" style={surfaceStyle}>
          <div className="flex items-start gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft,#eff6ff)] text-[var(--color-primary,#2563eb)]"><Icon name="plus" size={18} /></span><div><h2 className="text-base font-semibold" style={textStyle}>Add a subject</h2><p className="mt-1 text-sm" style={mutedStyle}>Choose from active subjects already assigned to this class.</p></div></div>
          <form onSubmit={handleAddSubject} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_150px_150px]">
              <Field label="Class subject"><select required value={classSubjectId} onChange={(event) => setClassSubjectId(event.target.value)} className={inputClass} style={inputStyle}><option value="">Select subject</option>{availableSubjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.subject.name} ({subject.subject.code}){subject.teacher ? ` — ${subject.teacher.firstName} ${subject.teacher.lastName}` : " — No teacher assigned"}</option>)}</select></Field>
              <Field label="Total marks"><input required type="number" min="1" step="0.01" value={totalMarks} onChange={(event) => setTotalMarks(event.target.value)} className={inputClass} style={inputStyle} /></Field>
              <Field label="Pass mark"><input required type="number" min="0" step="0.01" value={passMark} onChange={(event) => setPassMark(event.target.value)} className={inputClass} style={inputStyle} /></Field>
            </div>

            <div className="rounded-2xl border p-4" style={{ borderColor: "var(--color-border, #e2e8f0)" }}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold" style={textStyle}>Who should receive this subject paper?</h3>
                  <p className="mt-1 text-xs leading-5" style={mutedStyle}>Choose one shared paper for the whole class, or create separate papers with independent questions for selected sections.</p>
                </div>
                <select value={paperScope} onChange={(event) => { setPaperScope(event.target.value as "ALL_SECTIONS" | "SELECTED_SECTIONS"); setSelectedSectionIds([]); }} className={`${inputClass} mt-0 sm:max-w-[220px]`} style={inputStyle}>
                  <option value="ALL_SECTIONS">All sections · shared paper</option>
                  <option value="SELECTED_SECTIONS">Specific section(s) · separate papers</option>
                </select>
              </div>
              {paperScope === "SELECTED_SECTIONS" && (
                <div className="mt-4 border-t pt-3" style={{ borderColor: "var(--color-border, #e2e8f0)" }}>
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold" style={textStyle}>Select one or more sections</p>
                    <button type="button" onClick={() => setSelectedSectionIds(selectedSectionIds.length === sectionOptions.length ? [] : sectionOptions.map((section) => section.id))} disabled={sectionOptions.length === 0} className="text-xs font-semibold text-[var(--color-primary,#2563eb)] disabled:opacity-50">{sectionOptions.length > 0 && selectedSectionIds.length === sectionOptions.length ? "Clear selection" : "Select all sections"}</button>
                  </div>
                  {sectionOptions.length === 0 ? <p className="text-xs" style={mutedStyle}>No active sections are available for this class.</p> : <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {sectionOptions.map((section) => (
                      <label key={section.id} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm" style={{ borderColor: selectedSectionIds.includes(section.id) ? "var(--color-primary,#2563eb)" : "var(--color-border,#e2e8f0)", backgroundColor: selectedSectionIds.includes(section.id) ? "var(--color-primary-soft,#eff6ff)" : "var(--color-surface, #fff)", color: "var(--color-text,#0f172a)" }}>
                        <input type="checkbox" checked={selectedSectionIds.includes(section.id)} onChange={(event) => setSelectedSectionIds((current) => event.target.checked ? [...current, section.id] : current.filter((id) => id !== section.id))} className="h-4 w-4 rounded border-slate-300 text-[var(--color-primary,#2563eb)] focus:ring-[var(--color-primary,#2563eb)]" />
                        <span className="min-w-0"><span className="block font-semibold">{section.name}</span><span className="block text-xs" style={mutedStyle}>{section.code}</span></span>
                      </label>
                    ))}
                  </div>}
                  <p className="mt-2 text-xs" style={mutedStyle}>Each selected section gets its own subject paper and its own question set. You can manage or publish each paper independently.</p>
                </div>
              )}
            </div>

            <label className="flex cursor-pointer items-start gap-3 rounded-2xl border p-4" style={{ borderColor: "var(--color-border, #e2e8f0)" }}>
              <input type="checkbox" checked={shuffleQuestions} onChange={(event) => setShuffleQuestions(event.target.checked)} className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[var(--color-primary,#2563eb)] focus:ring-[var(--color-primary,#2563eb)]" />
              <span><span className="block text-sm font-semibold" style={textStyle}>Randomize question order for each student</span><span className="mt-1 block text-xs leading-5" style={mutedStyle}>Question order is randomized independently for each new attempt and saved on the server. Students keep the same order when they refresh or resume.</span></span>
            </label>

            <div className="flex justify-end">
              <button type="submit" disabled={assignMutation.isPending || !classSubjectId || !availableSubjects.some((item) => item.id === classSubjectId) || Number(passMark) > Number(totalMarks) || (paperScope === "SELECTED_SECTIONS" && selectedSectionIds.length === 0)} className={`${primaryButton} w-full sm:w-auto`}>{assignMutation.isPending ? "Adding subject paper(s)..." : <><Icon name="plus" size={16} /> Add subject paper</>}</button>
            </div>
          </form>
          {optionsQuery.isError && <p className="mt-3 flex items-center gap-2 text-xs text-rose-600"><Icon name="alert" size={14} /> Unable to load class subjects or sections. Refresh and try again.</p>}
          {!optionsQuery.isLoading && !optionsQuery.isError && availableSubjects.length === 0 && <p className="mt-3 flex items-center gap-2 text-xs" style={mutedStyle}><Icon name="check" size={14} /> No class subjects are available for this targeting selection. A shared paper or a paper for the selected section(s) may already exist.</p>}
        </section>
      )}

      {!isDraft && <div className="flex items-start gap-3 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm text-amber-700 dark:text-amber-300"><Icon name="alert" size={18} className="mt-0.5 shrink-0" /><p>Publication is managed per subject. Unpublished papers remain editable even after another paper is published; each paper locks independently when it has student attempts or result records.</p></div>}

      {showEditExam && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowEditExam(false); }}>
          <form onSubmit={saveExamDetails} className="max-h-[94dvh] w-full max-w-xl overflow-y-auto rounded-t-3xl border p-5 shadow-2xl sm:rounded-3xl sm:p-6" style={surfaceStyle}>
            <div className="flex items-start justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-primary,#2563eb)]">Examination settings</p><h2 className="mt-1 text-xl font-bold" style={textStyle}>Edit examination details</h2></div><button type="button" aria-label="Close dialog" onClick={() => setShowEditExam(false)} className="rounded-xl p-2 hover:bg-slate-500/10" style={mutedStyle}><Icon name="close" /></button></div>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Examination name"><input required maxLength={120} value={examForm.name} onChange={(event) => setExamForm({ ...examForm, name: event.target.value })} className={inputClass} style={inputStyle} /></Field>
              <Field label="Examination type"><select value={examForm.type} onChange={(event) => setExamForm({ ...examForm, type: event.target.value as ExamTypeValue })} className={inputClass} style={inputStyle}>{["CONTINUOUS_ASSESSMENT", "MIDTERM", "FINAL", "MOCK", "ENTRANCE", "CBT", "OTHER"].map((type) => <option key={type} value={type}>{type.replaceAll("_", " ")}</option>)}</select></Field>
              <Field label="Start date and time"><input type="datetime-local" value={examForm.startDate} onChange={(event) => setExamForm({ ...examForm, startDate: event.target.value })} className={inputClass} style={inputStyle} /></Field>
              <Field label="End date and time"><input type="datetime-local" value={examForm.endDate} onChange={(event) => setExamForm({ ...examForm, endDate: event.target.value })} className={inputClass} style={inputStyle} /></Field>
              <Field label="Duration (minutes)"><input type="number" min="1" max="600" value={examForm.durationMinutes} onChange={(event) => setExamForm({ ...examForm, durationMinutes: event.target.value })} className={inputClass} style={inputStyle} /></Field>
              <Field label="Description"><textarea rows={3} value={examForm.description} onChange={(event) => setExamForm({ ...examForm, description: event.target.value })} className={`${inputClass} resize-y`} style={inputStyle} /></Field>
            </div>
            <div className="mt-6 flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end" style={{ borderColor: "var(--color-border, #e2e8f0)" }}><button type="button" onClick={() => setShowEditExam(false)} className={secondaryButton} style={textStyle}>Cancel</button><button type="submit" disabled={updateExamMutation.isPending} className={primaryButton}>{updateExamMutation.isPending ? "Saving..." : <><Icon name="check" size={16} /> Save changes</>}</button></div>
          </form>
        </div>
      )}

      {editSubjectId && (
        <div className="fixed inset-0 z-[80] flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={(event) => { if (event.target === event.currentTarget && !updateMutation.isPending) setEditSubjectId(""); }}>
          <form onSubmit={saveSubjectSettings} className="max-h-[94dvh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border p-5 shadow-2xl sm:rounded-3xl sm:p-6" style={surfaceStyle}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-primary,#2563eb)]">Subject paper configuration</p>
                <h2 className="mt-1 text-xl font-bold" style={textStyle}>Paper settings</h2>
                <p className="mt-1 text-sm" style={mutedStyle}>Configure this paper's timer, timetable and question-order behaviour. Its audience is fixed when the paper is created.</p>
              </div>
              <button type="button" aria-label="Close dialog" onClick={() => setEditSubjectId("")} disabled={updateMutation.isPending} className="rounded-xl p-2 hover:bg-slate-500/10" style={mutedStyle}><Icon name="close" /></button>
            </div>

            {isEditingUnpublishedPaper && (
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Field label="Total marks"><input required type="number" min="1" step="0.01" value={editTotal} onChange={(event) => setEditTotal(event.target.value)} className={inputClass} style={inputStyle} /></Field>
                <Field label="Pass mark"><input required type="number" min="0" step="0.01" value={editPass} onChange={(event) => setEditPass(event.target.value)} className={inputClass} style={inputStyle} /></Field>
              </div>
            )}

            <div className="mt-5 rounded-2xl border p-4" style={{ borderColor: "var(--color-border, #e2e8f0)" }}>
              <h3 className="text-sm font-semibold" style={textStyle}>Time allowed</h3>
              <Field label="Subject duration (minutes)" className="mt-3">
                <input type="number" min="1" max="600" step="1" value={editDuration} onChange={(event) => setEditDuration(event.target.value)} placeholder={exam.durationMinutes ? `Use exam default (${exam.durationMinutes} minutes)` : "Enter duration"} className={inputClass} style={inputStyle} />
              </Field>
              <p className="mt-2 text-xs leading-5" style={mutedStyle}>Leave this blank to use the examination's default duration{exam.durationMinutes ? ` of ${exam.durationMinutes} minutes` : ""}. Each paper has its own timer when a student starts it.</p>
            </div>

            {isEditingUnpublishedPaper && (
              <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-2xl border p-4" style={{ borderColor: "var(--color-border, #e2e8f0)" }}>
                <input type="checkbox" checked={editShuffleQuestions} onChange={(event) => setEditShuffleQuestions(event.target.checked)} className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[var(--color-primary,#2563eb)] focus:ring-[var(--color-primary,#2563eb)]" />
                <span><span className="block text-sm font-semibold" style={textStyle}>Randomize question order for each student</span><span className="mt-1 block text-xs leading-5" style={mutedStyle}>Every new attempt is shuffled independently and its order is saved. Students keep the same sequence when they resume.</span></span>
              </label>
            )}

            <div className="mt-4 rounded-2xl border p-4" style={{ borderColor: "var(--color-border, #e2e8f0)" }}>
              <h3 className="text-sm font-semibold" style={textStyle}>Subject timetable</h3>
              <p className="mt-1 text-xs leading-5" style={mutedStyle}>
                Set both dates to create a subject-specific availability window. Clear both to inherit the overall examination window. This paper can be configured independently of the other subjects.
              </p>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Field label="Paper opens">
                  <input type="datetime-local" value={editScheduledStartAt} onChange={(event) => setEditScheduledStartAt(event.target.value)}  className={inputClass} style={inputStyle} />
                </Field>
                <Field label="Paper closes">
                  <input type="datetime-local" value={editScheduledEndAt} onChange={(event) => setEditScheduledEndAt(event.target.value)} min={editScheduledStartAt || undefined}  className={inputClass} style={inputStyle} />
                </Field>
              </div>
              <p className="mt-2 text-xs leading-5" style={mutedStyle}>The subject window must be within the overall examination period and long enough to accommodate its duration.</p>

            </div>

            {exam.examSubjects.find((subject) => subject.id === editSubjectId)?.publicationStatus !== "UNPUBLISHED" && <div className="mt-4 flex items-start gap-2 rounded-xl bg-amber-500/10 p-3 text-xs leading-5 text-amber-700 dark:text-amber-300"><Icon name="alert" size={15} className="mt-0.5 shrink-0" />This paper has already been published. Its schedule and duration may still be adjusted before any attempts or results exist, but its marks and questions remain locked.</div>}

            <div className="mt-6 flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end" style={{ borderColor: "var(--color-border, #e2e8f0)" }}>
              <button type="button" onClick={() => setEditSubjectId("")} disabled={updateMutation.isPending} className={secondaryButton} style={textStyle}>Cancel</button>
              <button type="submit" disabled={updateMutation.isPending || (exam.examSubjects.find((subject) => subject.id === editSubjectId)?.publicationStatus === "UNPUBLISHED" && Number(editPass) > Number(editTotal))} className={primaryButton}>{updateMutation.isPending ? "Saving..." : <><Icon name="check" size={16} /> Save paper settings</>}</button>
            </div>
          </form>
        </div>
      )}

      {withdrawTarget && (
        <div className="fixed inset-0 z-[85] flex items-end justify-center bg-slate-950/65 p-0 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={(event) => { if (event.target === event.currentTarget && !withdrawSubjectsMutation.isPending) setWithdrawTarget(null); }}>
          <form onSubmit={withdrawSelectedPaper} className="w-full max-w-lg rounded-t-3xl border p-5 shadow-2xl sm:rounded-3xl sm:p-6" style={surfaceStyle}>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-rose-600">Subject publication</p>
            <h2 className="mt-1 text-lg font-bold" style={textStyle}>Withdraw {withdrawTarget.name}?</h2>
            <p className="mt-2 text-sm leading-6" style={mutedStyle}>Students will no longer be able to start this paper. Students with an existing attempt can continue it.</p>
            <Field label="Reason for withdrawal" className="mt-5">
              <textarea required minLength={8} maxLength={500} rows={4} value={withdrawReason} onChange={(event) => setWithdrawReason(event.target.value)} className={`${inputClass} resize-y`} style={inputStyle} placeholder="Explain why this paper is being withdrawn..." />
            </Field>
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button type="button" onClick={() => setWithdrawTarget(null)} disabled={withdrawSubjectsMutation.isPending} className={secondaryButton} style={textStyle}>Cancel</button>
              <button type="submit" disabled={withdrawSubjectsMutation.isPending || withdrawReason.trim().length < 8} className={dangerButton}>{withdrawSubjectsMutation.isPending ? "Withdrawing..." : "Withdraw paper"}</button>
            </div>
          </form>
        </div>
      )}

      {confirmAction && (
        <div className="fixed inset-0 z-[90] flex items-end justify-center bg-slate-950/65 p-0 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={(event) => { if (event.target === event.currentTarget && !deleteExamMutation.isPending && !deleteMutation.isPending) setConfirmAction(null); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="exam-confirm-title" className="w-full max-w-md rounded-t-3xl border p-5 shadow-2xl sm:rounded-3xl sm:p-6" style={surfaceStyle}>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600"><Icon name="trash" size={19} /></div>
            <h2 id="exam-confirm-title" className="mt-4 text-lg font-bold" style={textStyle}>{confirmAction.type === "DELETE_EXAM" ? "Delete this examination?" : "Remove this subject?"}</h2>
            <p className="mt-2 text-sm leading-6" style={mutedStyle}>{confirmAction.type === "DELETE_EXAM" ? "This draft examination and its subject assignments will be removed. This action cannot be undone from the interface." : `Remove ${confirmAction.subjectName} from this examination? Its questions will no longer belong to this examination paper.`}</p>
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button type="button" onClick={() => setConfirmAction(null)} disabled={deleteExamMutation.isPending || deleteMutation.isPending} className={secondaryButton} style={textStyle}>Cancel</button>
              <button type="button" onClick={() => void confirmDestructiveAction()} disabled={deleteExamMutation.isPending || deleteMutation.isPending} className={dangerButton}>{deleteExamMutation.isPending || deleteMutation.isPending ? "Removing..." : confirmAction.type === "DELETE_EXAM" ? "Delete examination" : "Remove subject"}</button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
