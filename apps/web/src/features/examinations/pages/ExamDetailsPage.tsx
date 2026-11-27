import { useMemo, useState } from "react";
import type { CSSProperties, FormEvent, ReactNode } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useAssignExamSubject, useDeleteExam, useDeleteExamSubject, useExam, useExamOptions, useUpdateExam, useUpdateExamSubject } from "../hooks/exams.hooks";
import type { ExamTypeValue } from "../types/exams.types";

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
  const assignMutation = useAssignExamSubject(examId);
  const deleteMutation = useDeleteExamSubject(examId);
  const updateMutation = useUpdateExamSubject(examId);
  const updateExamMutation = useUpdateExam(examId);
  const deleteExamMutation = useDeleteExam();
  const [showEditExam, setShowEditExam] = useState(false);
  const [examForm, setExamForm] = useState({ name: "", type: "FINAL" as ExamTypeValue, description: "", startDate: "", endDate: "", durationMinutes: "60" });
  const [editSubjectId, setEditSubjectId] = useState("");
  const [editTotal, setEditTotal] = useState("100");
  const [editPass, setEditPass] = useState("40");

  const assignedIds = useMemo(() => new Set(exam?.examSubjects.map((subject) => subject.classSubjectId) ?? []), [exam?.examSubjects]);
  const availableSubjects = (optionsQuery.data?.classSubjects ?? []).filter((subject) => !assignedIds.has(subject.id));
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
  async function handleDeleteExam() {
    if (!window.confirm("Delete this draft examination? This cannot be undone from the interface.")) return;
    await deleteExamMutation.mutateAsync(examId);
    navigate(examsListUrl);
  }
  async function handleAddSubject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!classSubjectId) return;
    await assignMutation.mutateAsync({ classSubjectId, totalMarks: Number(totalMarks), passMark: Number(passMark) });
    setClassSubjectId(""); setTotalMarks("100"); setPassMark("40");
  }
  async function saveSubjectMarks(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editSubjectId) return;
    await updateMutation.mutateAsync({ examSubjectId: editSubjectId, input: { totalMarks: Number(editTotal), passMark: Number(editPass) } });
    setEditSubjectId("");
  }

  if (examQuery.isLoading) return <div className="mx-auto w-full max-w-7xl space-y-4 px-4 py-7"><div className="h-8 w-56 animate-pulse rounded-lg bg-slate-500/10" /><div className="h-32 animate-pulse rounded-2xl bg-slate-500/10" /><div className="h-64 animate-pulse rounded-2xl bg-slate-500/10" /></div>;
  if (examQuery.isError || !exam) return <div className="mx-auto max-w-4xl px-4 py-12"><div className="rounded-2xl border p-6 text-center" style={surfaceStyle}><span className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600"><Icon name="alert" /></span><h2 className="mt-3 font-semibold" style={textStyle}>Unable to load this examination</h2><p className="mt-1 text-sm" style={mutedStyle}>The examination may have been removed or you may not have access to it.</p><Link to={examsListUrl} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-primary,#2563eb)]"><Icon name="arrow" size={16} /> Back to examinations</Link></div></div>;

  const isDraft = exam.status === "DRAFT";
  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-6 px-3 py-5 sm:px-6 sm:py-7 xl:px-8">
      <Link to={examsListUrl} className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-primary,#2563eb)] transition hover:gap-3"><Icon name="arrow" size={16} /> All examinations</Link>

      <header className="rounded-3xl border p-5 shadow-sm sm:p-6" style={surfaceStyle}>
        <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-primary-soft,#eff6ff)] text-[var(--color-primary,#2563eb)] sm:flex"><Icon name="file" size={23} /></span>
            <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--color-primary,#2563eb)]">Examination setup</p><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${statusTone[exam.status] ?? statusTone.DRAFT}`}>{exam.status}</span></div><h1 className="mt-1 break-words text-2xl font-bold tracking-tight sm:text-3xl" style={textStyle}>{exam.name}</h1><p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm" style={mutedStyle}><span className="inline-flex items-center gap-1.5"><Icon name="users" size={15} />{exam.academicClass?.name ?? "Class not assigned"}{exam.section ? ` · ${exam.section.name}` : " · All sections"}</span><span className="hidden sm:inline">•</span><span>{exam.academicSession.name}</span>{exam.term && <><span className="hidden sm:inline">•</span><span>{exam.term.name}</span></>}</p></div>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap xl:justify-end">
            {isDraft && <><button type="button" onClick={openExamEditor} className={secondaryButton} style={textStyle}><Icon name="edit" size={16} /> Edit details</button><button type="button" onClick={handleDeleteExam} disabled={deleteExamMutation.isPending} className={dangerButton}><Icon name="trash" size={16} />{deleteExamMutation.isPending ? "Deleting..." : "Delete draft"}</button></>}
          </div>
        </div>
      </header>

      <section aria-label="Examination overview" className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Examination type" value={exam.type.replaceAll("_", " ").toLowerCase()} icon="file" caption="Assessment format" />
        <MetricCard label="Duration" value={exam.durationMinutes ? `${exam.durationMinutes} min` : "Not set"} icon="clock" caption="Time allowed" />
        <MetricCard label="Assigned subjects" value={exam.examSubjects.length} icon="book" caption="Papers in this examination" />
        <MetricCard label="Questions added" value={questionCount} icon="layers" caption="Across all assigned subjects" />
      </section>

      <section className="overflow-hidden rounded-2xl border shadow-sm" style={surfaceStyle}>
        <div className="flex flex-col gap-2 border-b p-4 sm:p-5" style={{ borderColor: "var(--color-border, #e2e8f0)" }}>
          <div className="flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-primary-soft,#eff6ff)] text-[var(--color-primary,#2563eb)]"><Icon name="book" size={17} /></span><h2 className="text-base font-semibold" style={textStyle}>Examination subjects</h2></div>
          <p className="text-sm leading-6" style={mutedStyle}>Subjects are taken from this class's existing subject assignments. Assigned teachers are automatically linked.</p>
        </div>
        {exam.examSubjects.length === 0 ? (
          <div className="px-5 py-12 text-center"><span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-primary-soft,#eff6ff)] text-[var(--color-primary,#2563eb)]"><Icon name="book" size={22} /></span><h3 className="mt-3 text-sm font-semibold" style={textStyle}>No subjects assigned yet</h3><p className="mx-auto mt-1 max-w-sm text-sm" style={mutedStyle}>Add the subjects students will take in this examination using the form below.</p></div>
        ) : (
          <div className="grid grid-cols-1 gap-3 p-3 sm:p-4 xl:grid-cols-2">
            {exam.examSubjects.map((subject) => (
              <article key={subject.id} className="flex min-w-0 flex-col justify-between gap-4 rounded-2xl border p-4 transition hover:border-[var(--color-primary,#2563eb)]/40" style={{ borderColor: "var(--color-border, #e2e8f0)", backgroundColor: "var(--color-surface-muted, var(--color-surface, #fff))" }}>
                <div className="flex min-w-0 items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft,#eff6ff)] text-[var(--color-primary,#2563eb)]"><Icon name="book" size={18} /></span>
                  <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="break-words text-sm font-semibold" style={textStyle}>{subject.classSubject.subject.name}</h3><span className="rounded-md bg-slate-500/10 px-2 py-0.5 text-[10px] font-semibold" style={mutedStyle}>{subject.classSubject.subject.code}</span></div><p className="mt-1 inline-flex items-center gap-1.5 text-xs" style={mutedStyle}><Icon name="user" size={13} />{subject.classSubject.teacher ? `${subject.classSubject.teacher.firstName} ${subject.classSubject.teacher.lastName}` : "No teacher assigned"}</p><p className="mt-2 text-xs" style={mutedStyle}>{subject._count.questions} questions added</p></div>
                </div>
                <div className="flex flex-col gap-3 border-t pt-3 sm:flex-row sm:items-center sm:justify-between" style={{ borderColor: "var(--color-border, #e2e8f0)" }}>
                  <div className="flex items-center gap-2"><span className="rounded-lg bg-slate-500/10 px-2.5 py-1.5 text-xs font-medium" style={textStyle}>Total: {subject.totalMarks}</span><span className="rounded-lg bg-slate-500/10 px-2.5 py-1.5 text-xs font-medium" style={textStyle}>Pass: {subject.passMark}</span></div>
                  <div className="flex flex-wrap items-center gap-2">
                    {isDraft && <>
                      <Link to={`/academic/examinations/${exam.id}/subjects/${subject.id}/questions${contextQueryString ? `?${contextQueryString}` : ""}`} className={`${secondaryButton} min-h-9 px-3 py-2 text-xs`} style={textStyle}><Icon name="layers" size={14} /> Manage questions</Link>
                      <button type="button" onClick={() => { setEditSubjectId(subject.id); setEditTotal(String(subject.totalMarks)); setEditPass(String(subject.passMark)); }} className={`${secondaryButton} min-h-9 px-3 py-2 text-xs`} style={textStyle}><Icon name="edit" size={14} /> Edit marks</button>
                      <button type="button" onClick={() => { if (window.confirm(`Remove ${subject.classSubject.subject.name} from this examination?`)) deleteMutation.mutate(subject.id); }} disabled={deleteMutation.isPending} aria-label={`Remove ${subject.classSubject.subject.name}`} className={dangerButton}><Icon name="trash" size={14} /> Remove</button>
                    </>}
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
          <form onSubmit={handleAddSubject} className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_150px_150px_auto] xl:items-end">
            <Field label="Class subject"><select required value={classSubjectId} onChange={(event) => setClassSubjectId(event.target.value)} className={inputClass} style={inputStyle}><option value="">Select subject</option>{availableSubjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.subject.name} ({subject.subject.code}){subject.teacher ? ` — ${subject.teacher.firstName} ${subject.teacher.lastName}` : " — No teacher assigned"}</option>)}</select></Field>
            <Field label="Total marks"><input required type="number" min="1" step="0.01" value={totalMarks} onChange={(event) => setTotalMarks(event.target.value)} className={inputClass} style={inputStyle} /></Field>
            <Field label="Pass mark"><input required type="number" min="0" step="0.01" value={passMark} onChange={(event) => setPassMark(event.target.value)} className={inputClass} style={inputStyle} /></Field>
            <button type="submit" disabled={assignMutation.isPending || !classSubjectId || Number(passMark) > Number(totalMarks)} className={`${primaryButton} w-full xl:w-auto`}>{assignMutation.isPending ? "Adding..." : <><Icon name="plus" size={16} /> Add subject</>}</button>
          </form>
          {optionsQuery.isError && <p className="mt-3 flex items-center gap-2 text-xs text-rose-600"><Icon name="alert" size={14} /> Unable to load class subjects. Refresh and try again.</p>}
          {!optionsQuery.isLoading && !optionsQuery.isError && availableSubjects.length === 0 && <p className="mt-3 flex items-center gap-2 text-xs" style={mutedStyle}><Icon name="check" size={14} /> All active class subjects have already been added, or no active subjects are assigned to this class.</p>}
        </section>
      )}

      {!isDraft && <div className="flex items-start gap-3 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm text-amber-700 dark:text-amber-300"><Icon name="alert" size={18} className="mt-0.5 shrink-0" /><p>This examination is no longer a draft. Its subjects and marks are locked. Question papers are available in read-only mode after the examination moves beyond draft.</p></div>}

      {showEditExam && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowEditExam(false); }}>
          <form onSubmit={saveExamDetails} className="max-h-[94dvh] w-full max-w-xl overflow-y-auto rounded-t-3xl border p-5 shadow-2xl sm:rounded-3xl sm:p-6" style={surfaceStyle}>
            <div className="flex items-start justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-primary,#2563eb)]">Examination settings</p><h2 className="mt-1 text-xl font-bold" style={textStyle}>Edit examination details</h2></div><button type="button" aria-label="Close dialog" onClick={() => setShowEditExam(false)} className="rounded-xl p-2 hover:bg-slate-500/10" style={mutedStyle}><Icon name="close" /></button></div>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Examination name"><input required maxLength={120} value={examForm.name} onChange={(event) => setExamForm({ ...examForm, name: event.target.value })} className={inputClass} style={inputStyle} /></Field>
              <Field label="Examination type"><select value={examForm.type} onChange={(event) => setExamForm({ ...examForm, type: event.target.value as ExamTypeValue })} className={inputClass} style={inputStyle}>{["MIDTERM", "FINAL", "MOCK", "ENTRANCE", "CBT", "OTHER"].map((type) => <option key={type} value={type}>{type.replaceAll("_", " ")}</option>)}</select></Field>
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
        <div className="fixed inset-0 z-[70] flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setEditSubjectId(""); }}>
          <form onSubmit={saveSubjectMarks} className="w-full max-w-md rounded-t-3xl border p-5 shadow-2xl sm:rounded-3xl sm:p-6" style={surfaceStyle}>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-primary,#2563eb)]">Subject settings</p><h2 className="mt-1 text-xl font-bold" style={textStyle}>Edit subject marks</h2>
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2"><Field label="Total marks"><input required type="number" min="1" step="0.01" value={editTotal} onChange={(event) => setEditTotal(event.target.value)} className={inputClass} style={inputStyle} /></Field><Field label="Pass mark"><input required type="number" min="0" step="0.01" value={editPass} onChange={(event) => setEditPass(event.target.value)} className={inputClass} style={inputStyle} /></Field></div>
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><button type="button" onClick={() => setEditSubjectId("")} className={secondaryButton} style={textStyle}>Cancel</button><button type="submit" disabled={updateMutation.isPending || Number(editPass) > Number(editTotal)} className={primaryButton}>{updateMutation.isPending ? "Saving..." : <><Icon name="check" size={16} /> Save changes</>}</button></div>
          </form>
        </div>
      )}
    </div>
  );
}
