import { useMemo, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, CheckCheck, ChevronDown, CircleAlert, ClipboardCheck, LockKeyhole, RefreshCw, Search, ShieldCheck } from "lucide-react";
import { useAttendanceRecords, useAttendanceSession, useAttendanceSummary, useBulkMarkAttendance, useCloseAttendanceSession, useMarkAttendanceRecord, useRequestAttendanceCorrection } from "../../hooks/attendance.hooks";
import { AttendanceStatusBadge } from "../../components/attendance/AttendanceStatusBadge";
import { AttendanceErrorState, AttendanceLoadingState, AttendanceEmptyState } from "../../components/attendance/AttendancePageStates";
import { AttendancePagination } from "../../components/attendance/AttendancePagination";
import { AttendanceSummaryCards } from "../../components/attendance/AttendanceSummaryCards";
import { AttendanceModal } from "../../components/attendance/AttendanceModal";
import type { AttendanceRecord, AttendanceRecordListQuery, MarkableAttendanceStatus } from "../../types/attendance.types";

const PAGE_SIZE = 50;
const inputClass = "h-11 w-full min-w-0 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)] outline-none transition placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/20 disabled:opacity-50";
const labelClass = "mb-1.5 block text-xs font-semibold text-[var(--color-text-muted)] sm:text-sm";
const markableStatuses: MarkableAttendanceStatus[] = ["PRESENT", "ABSENT", "LATE", "EXCUSED"];

function dateLabel(value: string) {
  const parts = value.slice(0, 10).split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return value;
  return new Intl.DateTimeFormat("en-NG", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(parts[0], parts[1] - 1, parts[2])));
}

function studentName(student: AttendanceRecord["student"]) {
  return [student.firstName, student.middleName, student.lastName].filter(Boolean).join(" ");
}

function MarkStatusSelect({ disabled, onMark }: { disabled: boolean; onMark: (status: MarkableAttendanceStatus) => void }) {
  return <div className="relative"><select aria-label="Mark attendance status" defaultValue="" disabled={disabled} onChange={(event) => { if (event.target.value) onMark(event.target.value as MarkableAttendanceStatus); event.target.value = ""; }} className="h-10 w-full appearance-none rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] pl-3 pr-8 text-sm font-semibold text-[var(--color-text)] outline-none focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/20 disabled:opacity-50"><option value="" disabled>Mark as…</option><option value="PRESENT">Present</option><option value="ABSENT">Absent</option><option value="LATE">Late</option><option value="EXCUSED">Excused</option></select><ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" /></div>;
}

function RecordCard({ record, sessionOpen, selected, onToggle, onMark, onCorrect, isPending }: {
  record: AttendanceRecord; sessionOpen: boolean; selected: boolean; onToggle: (studentId: string, checked: boolean) => void; onMark: (recordId: string, status: MarkableAttendanceStatus) => void; onCorrect: (record: AttendanceRecord) => void; isPending: boolean;
}) {
  const canMark = sessionOpen && record.status === "UNMARKED";
  return <article className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3.5 shadow-sm sm:p-4">
    <div className="flex items-start gap-3"><div className="pt-0.5">{canMark ? <input type="checkbox" aria-label={`Select ${studentName(record.student)}`} checked={selected} onChange={(event) => onToggle(record.studentId, event.target.checked)} className="h-4 w-4 rounded border-[var(--color-border)] accent-[var(--color-primary)] focus:ring-[var(--color-primary)]" /> : <span className="block h-4 w-4" />}</div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><p className="break-words text-sm font-semibold text-[var(--color-text)]">{studentName(record.student)}</p><AttendanceStatusBadge status={record.status} compact /></div><p className="mt-1 text-xs text-[var(--color-text-muted)]">Admission no. <span className="font-medium text-[var(--color-text)]">{record.student.admissionNumber}</span></p>{record.note ? <p className="mt-2 break-words text-xs leading-5 text-[var(--color-text-muted)]">Note: {record.note}</p> : null}</div></div>
    <div className="mt-3 border-t border-[var(--color-border)] pt-3">{canMark ? <MarkStatusSelect disabled={isPending} onMark={(status) => onMark(record.id, status)} /> : record.status !== "UNMARKED" ? <button type="button" onClick={() => onCorrect(record)} className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] px-3 text-sm font-semibold text-[var(--color-text)] transition hover:bg-[var(--color-primary-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]">Request correction</button> : <span className="text-xs text-[var(--color-text-muted)]">Session closed</span>}</div>
  </article>;
}

export default function AttendanceSessionPage() {
  const navigate = useNavigate();
  const { sessionId = "" } = useParams<{ sessionId: string }>();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"ALL" | AttendanceRecord["status"]>("ALL");
  const [page, setPage] = useState(1);
  const [selectedStudents, setSelectedStudents] = useState<Set<string>>(new Set());
  const [correctionRecord, setCorrectionRecord] = useState<AttendanceRecord | null>(null);
  const [newStatus, setNewStatus] = useState<MarkableAttendanceStatus>("PRESENT");
  const [newNote, setNewNote] = useState("");
  const [reason, setReason] = useState("");
  const [correctionError, setCorrectionError] = useState("");

  const sessionQuery = useAttendanceSession(sessionId);
  const summaryQuery = useAttendanceSummary(sessionId);
  const recordQuery = useMemo<AttendanceRecordListQuery>(() => ({ search: search.trim() || undefined, status: status === "ALL" ? undefined : status, page, limit: PAGE_SIZE }), [search, status, page]);
  const recordsQuery = useAttendanceRecords(sessionId, recordQuery);
  const markMutation = useMarkAttendanceRecord(sessionId);
  const bulkMutation = useBulkMarkAttendance(sessionId);
  const closeMutation = useCloseAttendanceSession(sessionId);
  const correctionMutation = useRequestAttendanceCorrection();

  const session = sessionQuery.data;
  const records = recordsQuery.data?.items ?? [];
  const pagination = recordsQuery.data?.pagination ?? { page, limit: PAGE_SIZE, total: 0, totalPages: 0 };
  const summary = summaryQuery.data;
  const unmarkedOnPage = records.filter((record) => record.status === "UNMARKED");
  const allUnmarkedSelected = unmarkedOnPage.length > 0 && unmarkedOnPage.every((record) => selectedStudents.has(record.studentId));
  const isPending = markMutation.isPending || bulkMutation.isPending;

  function markOne(recordId: string, nextStatus: MarkableAttendanceStatus) {
    markMutation.mutate({ recordId, input: { status: nextStatus } }, { onSuccess: () => setSelectedStudents((previous) => { const next = new Set(previous); const record = records.find((item) => item.id === recordId); if (record) next.delete(record.studentId); return next; }) });
  }

  function toggleStudent(studentId: string, checked: boolean) {
    setSelectedStudents((previous) => { const next = new Set(previous); if (checked) next.add(studentId); else next.delete(studentId); return next; });
  }

  function togglePage(checked: boolean) {
    setSelectedStudents((previous) => { const next = new Set(previous); unmarkedOnPage.forEach((record) => checked ? next.add(record.studentId) : next.delete(record.studentId)); return next; });
  }

  function bulkMark(nextStatus: MarkableAttendanceStatus) {
    const selectedRecords = unmarkedOnPage.filter((record) => selectedStudents.has(record.studentId));
    if (selectedRecords.length === 0) return;
    bulkMutation.mutate({ records: selectedRecords.map((record) => ({ studentId: record.studentId, status: nextStatus })) }, { onSuccess: () => setSelectedStudents(new Set()) });
  }

  function openCorrection(record: AttendanceRecord) {
    setCorrectionRecord(record);
    setNewStatus(record.status === "UNMARKED" ? "PRESENT" : record.status);
    setNewNote(record.note ?? "");
    setReason("");
    setCorrectionError("");
  }

  function submitCorrection(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!correctionRecord) return;
    if (reason.trim().length < 5) { setCorrectionError("Please provide a reason of at least 5 characters."); return; }
    correctionMutation.mutate({ recordId: correctionRecord.id, input: { newStatus, newNote: newNote.trim() || null, reason: reason.trim() } }, { onSuccess: () => setCorrectionRecord(null) });
  }

  if (sessionQuery.isLoading) return <main className="mx-auto max-w-[1440px] space-y-5 px-3 py-4 sm:px-6 sm:py-6"><AttendanceLoadingState label="Loading attendance register…" /></main>;
  if (sessionQuery.isError || !session) return <main className="mx-auto max-w-[1440px] space-y-5 px-3 py-4 sm:px-6 sm:py-6"><button type="button" onClick={() => navigate("/academic/attendance")} className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-[var(--color-text-muted)] hover:text-[var(--color-text)]"><ArrowLeft className="h-4 w-4" /> Back to attendance</button><AttendanceErrorState message={sessionQuery.error instanceof Error ? sessionQuery.error.message : "Attendance register not found."} onRetry={() => void sessionQuery.refetch()} /></main>;

  return <motion.main initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }} className="mx-auto w-full max-w-[1440px] space-y-5 px-3 py-4 sm:space-y-6 sm:px-6 sm:py-6 lg:px-8">
    <button type="button" onClick={() => navigate("/academic/attendance")} className="inline-flex min-h-9 items-center gap-2 text-sm font-semibold text-[var(--color-text-muted)] transition hover:text-[var(--color-text)]"><ArrowLeft className="h-4 w-4" /> All attendance registers</button>
    <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:p-6"><div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]"><ClipboardCheck className="h-5 w-5" /></span><AttendanceStatusBadge status={session.status} /></div><h1 className="mt-3 break-words text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
        {session.class.name}
        {session.section ? (
          <span className="font-medium text-[var(--color-text-muted)]">
            {' '}· {session.section.name}
          </span>
        ) : null}
      </h1><p className="mt-1 text-sm text-[var(--color-text-muted)]">{dateLabel(session.attendanceDate)}</p><p className="mt-1 text-sm text-[var(--color-text-muted)]">{session.academicSession.name}{session.term ? ` · ${session.term.name}` : " · Session-wide enrolment"}</p></div><div className="grid grid-cols-1 gap-2 sm:w-auto sm:min-w-48"><button type="button" onClick={() => { void Promise.all([recordsQuery.refetch(), summaryQuery.refetch(), sessionQuery.refetch()]); }} disabled={recordsQuery.isFetching || summaryQuery.isFetching} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] px-4 text-sm font-semibold text-[var(--color-text)] hover:bg-[var(--color-primary-soft)] disabled:opacity-50"><RefreshCw className={`h-4 w-4 ${recordsQuery.isFetching || summaryQuery.isFetching ? "animate-spin" : ""}`} /> Refresh register</button>{session.status === "OPEN" ? <button type="button" disabled={closeMutation.isPending || !summary || summary.unmarked > 0} title={summary?.unmarked ? `${summary.unmarked} student(s) still need attendance` : "Close this completed register"} onClick={() => { if (window.confirm("Close this attendance register? You will need an approved correction request to change recorded attendance.")) closeMutation.mutate(); }} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"><LockKeyhole className="h-4 w-4" /> {closeMutation.isPending ? "Closing…" : "Close register"}</button> : <div className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary-soft)] px-4 text-sm font-semibold text-[var(--color-primary)]"><ShieldCheck className="h-4 w-4" /> Register closed</div>}</div></div>{session.status === "OPEN" && summary?.unmarked ? <p className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs leading-5 text-amber-800 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200"><CircleAlert className="mt-0.5 h-4 w-4 shrink-0" /> {summary.unmarked} student(s) remain unmarked. Complete the register before closing it.</p> : null}</section>

    {summaryQuery.isError ? <AttendanceErrorState message={summaryQuery.error instanceof Error ? summaryQuery.error.message : undefined} onRetry={() => void summaryQuery.refetch()} /> : summary ? <><div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="text-base font-semibold text-[var(--color-text)]">Attendance overview</h2><p className="mt-0.5 text-sm text-[var(--color-text-muted)]">{summary.marked} of {summary.total} students recorded</p></div><div className="w-full sm:max-w-xs"><div className="flex items-center justify-between text-xs font-semibold text-[var(--color-text-muted)]"><span>Completion</span><span>{summary.completionPercentage}%</span></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--color-border)]"><div className="h-full rounded-full bg-[var(--color-primary)] transition-[width] duration-300" style={{ width: `${summary.completionPercentage}%` }} /></div></div></div><AttendanceSummaryCards summary={summary} /></> : <AttendanceLoadingState label="Calculating attendance summary…" />}

    <section className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm"><div className="border-b border-[var(--color-border)] p-3 sm:p-4"><div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"><div><h2 className="font-semibold text-[var(--color-text)]">Student register</h2><p className="mt-0.5 text-xs text-[var(--color-text-muted)] sm:text-sm">Search the roster and record each student's attendance.</p></div><div className="flex flex-col gap-2 sm:flex-row"><label className="relative block min-w-0 flex-1 sm:min-w-64"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" /><input type="search" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); setSelectedStudents(new Set()); }} placeholder="Search name or admission no." className={`${inputClass} pl-9`} aria-label="Search attendance roster" /></label><select aria-label="Filter attendance status" className={`${inputClass} sm:w-44`} value={status} onChange={(event) => { setStatus(event.target.value as typeof status); setPage(1); setSelectedStudents(new Set()); }}><option value="ALL">All statuses</option><option value="UNMARKED">Not marked</option><option value="PRESENT">Present</option><option value="ABSENT">Absent</option><option value="LATE">Late</option><option value="EXCUSED">Excused</option></select></div></div>
      {session.status === "OPEN" && selectedStudents.size > 0 ? <div className="mt-3 flex flex-col gap-3 rounded-xl border border-[var(--color-primary)]/20 bg-[var(--color-primary-soft)] p-3 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-center gap-2 text-sm font-semibold text-[var(--color-text)]"><CheckCheck className="h-4 w-4 text-[var(--color-primary)]" /> {selectedStudents.size} selected <span className="font-normal text-[var(--color-text-muted)]">(unmarked only)</span></div><div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">{markableStatuses.map((nextStatus) => <button key={nextStatus} type="button" disabled={isPending} onClick={() => bulkMark(nextStatus)} className="min-h-10 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-xs font-semibold text-[var(--color-text)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] disabled:opacity-50">Mark {nextStatus.toLowerCase()}</button>)}</div></div> : null}</div>
      <div className="p-3 sm:p-4">{recordsQuery.isLoading ? <AttendanceLoadingState label="Loading student roster…" /> : recordsQuery.isError ? <AttendanceErrorState message={recordsQuery.error instanceof Error ? recordsQuery.error.message : undefined} onRetry={() => void recordsQuery.refetch()} /> : records.length === 0 ? <AttendanceEmptyState title="No students found" description={search || status !== "ALL" ? "Try another search or clear the status filter." : "No attendance records were created for this register. Verify student enrollment and reopen the register if appropriate."} action={search || status !== "ALL" ? <button type="button" onClick={() => { setSearch(""); setStatus("ALL"); setPage(1); }} className="min-h-10 rounded-xl border border-[var(--color-border)] px-4 text-sm font-semibold text-[var(--color-text)]">Clear search and filters</button> : undefined} /> : <>
        {session.status === "OPEN" && unmarkedOnPage.length > 0 ? <label className="mb-3 flex min-h-10 items-center gap-2 px-1 text-sm text-[var(--color-text-muted)]"><input type="checkbox" checked={allUnmarkedSelected} onChange={(event) => togglePage(event.target.checked)} className="h-4 w-4 rounded accent-[var(--color-primary)]" /> Select all unmarked on this page <span className="text-xs">({unmarkedOnPage.length})</span></label> : null}
        <div className="grid grid-cols-1 gap-3 md:hidden">{records.map((record) => <RecordCard key={record.id} record={record} sessionOpen={session.status === "OPEN"} selected={selectedStudents.has(record.studentId)} onToggle={toggleStudent} onMark={markOne} onCorrect={openCorrection} isPending={isPending} />)}</div>
        <div className="hidden overflow-x-auto md:block"><table className="w-full min-w-[900px] border-separate border-spacing-0 text-left"><thead><tr className="text-xs uppercase tracking-wide text-[var(--color-text-muted)]"><th className="w-10 border-b border-[var(--color-border)] px-3 py-3"> </th><th className="border-b border-[var(--color-border)] px-3 py-3 font-semibold">Student</th><th className="border-b border-[var(--color-border)] px-3 py-3 font-semibold">Admission number</th><th className="border-b border-[var(--color-border)] px-3 py-3 font-semibold">Status</th><th className="border-b border-[var(--color-border)] px-3 py-3 font-semibold">Note</th><th className="w-48 border-b border-[var(--color-border)] px-3 py-3 font-semibold">Action</th></tr></thead><tbody>{records.map((record) => { const canMark = session.status === "OPEN" && record.status === "UNMARKED"; return <tr key={record.id} className="transition hover:bg-[var(--color-primary-soft)]/30"><td className="border-b border-[var(--color-border)] px-3 py-4">{canMark ? <input type="checkbox" checked={selectedStudents.has(record.studentId)} onChange={(event) => toggleStudent(record.studentId, event.target.checked)} aria-label={`Select ${studentName(record.student)}`} className="h-4 w-4 rounded accent-[var(--color-primary)]" /> : null}</td><td className="border-b border-[var(--color-border)] px-3 py-4"><p className="text-sm font-semibold text-[var(--color-text)]">{studentName(record.student)}</p></td><td className="border-b border-[var(--color-border)] px-3 py-4 text-sm text-[var(--color-text-muted)]">{record.student.admissionNumber}</td><td className="border-b border-[var(--color-border)] px-3 py-4"><AttendanceStatusBadge status={record.status} /></td><td className="max-w-64 border-b border-[var(--color-border)] px-3 py-4 text-sm text-[var(--color-text-muted)]"><span className="block truncate">{record.note || "—"}</span></td><td className="border-b border-[var(--color-border)] px-3 py-4">{canMark ? <MarkStatusSelect disabled={isPending} onMark={(nextStatus) => markOne(record.id, nextStatus)} /> : record.status !== "UNMARKED" ? <button type="button" onClick={() => openCorrection(record)} className="min-h-10 rounded-xl border border-[var(--color-border)] px-3 text-xs font-semibold text-[var(--color-text)] hover:bg-[var(--color-primary-soft)]">Request correction</button> : <span className="text-xs text-[var(--color-text-muted)]">Closed</span>}</td></tr>; })}</tbody></table></div>
        <AttendancePagination pagination={pagination} onPageChange={(nextPage) => { setPage(nextPage); setSelectedStudents(new Set()); }} noun="students" />
      </>}</div>
    </section>

    <AttendanceModal open={Boolean(correctionRecord)} title="Request attendance correction" description={correctionRecord ? `Request a reviewed change for ${studentName(correctionRecord.student)}. The original record stays unchanged until approved.` : undefined} onClose={() => { if (!correctionMutation.isPending) setCorrectionRecord(null); }} onSubmit={submitCorrection} submitLabel="Submit for review" isPending={correctionMutation.isPending}>
      {correctionError ? <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{correctionError}</p> : null}
      <div><label className={labelClass} htmlFor="correction-status">Correct status *</label><select id="correction-status" value={newStatus} onChange={(event) => setNewStatus(event.target.value as MarkableAttendanceStatus)} className={inputClass}>{markableStatuses.map((item) => <option key={item} value={item}>{item.charAt(0) + item.slice(1).toLowerCase()}</option>)}</select><p className="mt-1 text-xs text-[var(--color-text-muted)]">Current status: {correctionRecord?.status}</p></div>
      <div><label className={labelClass} htmlFor="correction-note">Attendance note (optional)</label><textarea id="correction-note" value={newNote} onChange={(event) => setNewNote(event.target.value)} rows={3} maxLength={500} className="w-full resize-y rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 text-sm text-[var(--color-text)] outline-none placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/20" placeholder="Add context for the correction" /></div>
      <div><label className={labelClass} htmlFor="correction-reason">Reason for correction *</label><textarea id="correction-reason" value={reason} onChange={(event) => setReason(event.target.value)} rows={3} minLength={5} maxLength={1000} required className="w-full resize-y rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 text-sm text-[var(--color-text)] outline-none placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/20" placeholder="Explain why the original attendance needs to change" /></div>
    </AttendanceModal>
  </motion.main>;
}
