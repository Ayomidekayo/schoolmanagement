import { useMemo, useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { Check, Clock3, FileSearch, MessageSquareText, X } from "lucide-react";
import { useAttendanceCorrections, useReviewAttendanceCorrection } from "../../hooks/attendance.hooks";
import { AttendanceStatusBadge } from "../../components/attendance/AttendanceStatusBadge";
import { AttendanceEmptyState, AttendanceErrorState, AttendanceLoadingState } from "../../components/attendance/AttendancePageStates";
import { AttendancePagination } from "../../components/attendance/AttendancePagination";
import { AttendanceModal } from "../../components/attendance/AttendanceModal";
import type { AttendanceCorrection, AttendanceCorrectionStatus } from "../../types/attendance.types";

const PAGE_SIZE = 20;
const inputClass = "h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/20";
const labelClass = "mb-1.5 block text-xs font-semibold text-[var(--color-text-muted)] sm:text-sm";

type Decision = "approve" | "reject";

function dateLabel(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }).format(date);
}

function personName(person: { firstName: string; middleName?: string | null; lastName: string }) {
  return [person.firstName, person.middleName, person.lastName].filter(Boolean).join(" ");
}

function CorrectionCard({ correction, onReview }: { correction: AttendanceCorrection; onReview: (item: AttendanceCorrection, decision: Decision) => void }) {
  const record = correction.attendanceRecord;
  const student = record.student;
  return <article className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:p-5">
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h2 className="break-words text-base font-semibold text-[var(--color-text)]">{personName(student)}</h2><AttendanceStatusBadge status={correction.status} compact /></div><p className="mt-1 text-xs text-[var(--color-text-muted)]">Admission no. <span className="font-semibold text-[var(--color-text)]">{student.admissionNumber}</span></p><p className="mt-1 text-sm text-[var(--color-text-muted)]">{record.session.class.name} · {record.session.section.name} · {dateLabel(record.session.attendanceDate)}</p></div><p className="inline-flex items-center gap-1.5 text-xs text-[var(--color-text-muted)]"><Clock3 className="h-3.5 w-3.5" /> Requested {dateLabel(correction.createdAt)}</p></div>
    <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl bg-[var(--color-primary-soft)]/55 p-3 sm:grid-cols-2"><div><p className="text-[11px] font-bold uppercase tracking-wide text-[var(--color-text-muted)]">Original status</p><div className="mt-2"><AttendanceStatusBadge status={correction.oldStatus} /></div><p className="mt-1 break-words text-xs text-[var(--color-text-muted)]">{correction.oldNote || "No note"}</p></div><div><p className="text-[11px] font-bold uppercase tracking-wide text-[var(--color-text-muted)]">Requested status</p><div className="mt-2"><AttendanceStatusBadge status={correction.newStatus} /></div><p className="mt-1 break-words text-xs text-[var(--color-text-muted)]">{correction.newNote || "No note"}</p></div></div>
    <div className="mt-4"><p className="text-xs font-semibold text-[var(--color-text-muted)]">Reason supplied</p><p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-[var(--color-text)]">{correction.reason}</p><p className="mt-2 text-xs text-[var(--color-text-muted)]">Requested by {personName(correction.changedBy)}</p></div>
    {correction.status === "PENDING" ? <div className="mt-4 grid grid-cols-1 gap-2 border-t border-[var(--color-border)] pt-4 sm:flex sm:justify-end"><button type="button" onClick={() => onReview(correction, "reject")} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] px-4 text-sm font-semibold text-[var(--color-text)] transition hover:bg-rose-50 hover:text-rose-700"><X className="h-4 w-4" /> Reject request</button><button type="button" onClick={() => onReview(correction, "approve")} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 text-sm font-semibold text-white transition hover:opacity-90"><Check className="h-4 w-4" /> Approve correction</button></div> : correction.reviewNote ? <div className="mt-4 rounded-xl border border-[var(--color-border)] p-3"><p className="text-xs font-semibold text-[var(--color-text-muted)]">Reviewer note</p><p className="mt-1 whitespace-pre-wrap break-words text-sm text-[var(--color-text)]">{correction.reviewNote}</p>{correction.reviewedBy ? <p className="mt-2 text-xs text-[var(--color-text-muted)]">Reviewed by {personName(correction.reviewedBy)}</p> : null}</div> : null}
  </article>;
}

export default function AttendanceCorrectionsPage() {
  const [status, setStatus] = useState<AttendanceCorrectionStatus | "ALL">("PENDING");
  const [page, setPage] = useState(1);
  const [activeCorrection, setActiveCorrection] = useState<AttendanceCorrection | null>(null);
  const [decision, setDecision] = useState<Decision>("approve");
  const [reviewNote, setReviewNote] = useState("");
  const query = useMemo(() => ({ status: status === "ALL" ? undefined : status, page, limit: PAGE_SIZE }), [status, page]);
  const correctionsQuery = useAttendanceCorrections(query);
  const reviewMutation = useReviewAttendanceCorrection();
  const corrections = correctionsQuery.data?.items ?? [];
  const pagination = correctionsQuery.data?.pagination ?? { page, limit: PAGE_SIZE, total: 0, totalPages: 0 };

  function startReview(item: AttendanceCorrection, nextDecision: Decision) {
    setActiveCorrection(item);
    setDecision(nextDecision);
    setReviewNote("");
  }

  function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeCorrection) return;
    reviewMutation.mutate({ correctionId: activeCorrection.id, decision, input: { reviewNote: reviewNote.trim() || null } }, { onSuccess: () => setActiveCorrection(null) });
  }

  return <motion.main initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }} className="mx-auto w-full max-w-[1440px] space-y-5 px-3 py-4 sm:space-y-6 sm:px-6 sm:py-6 lg:px-8">
    <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><div><div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-primary)]"><FileSearch className="h-4 w-4" /> Attendance governance</div><h1 className="mt-2 text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">Attendance corrections</h1><p className="mt-1 max-w-2xl text-sm leading-6 text-[var(--color-text-muted)] sm:text-base">Review requested changes while preserving the original attendance history and an auditable decision.</p></div><div className="flex items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 text-sm text-[var(--color-text-muted)]"><MessageSquareText className="h-4 w-4" /> {pagination.total.toLocaleString()} requests</div></header>
    <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 shadow-sm sm:p-4"><div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="font-semibold text-[var(--color-text)]">Review queue</h2><p className="mt-1 text-xs text-[var(--color-text-muted)] sm:text-sm">Only authorized reviewers can approve or reject requests.</p></div><div className="sm:w-56"><label htmlFor="correction-status" className={labelClass}>Request status</label><select id="correction-status" className={inputClass} value={status} onChange={(event) => { setStatus(event.target.value as typeof status); setPage(1); }}><option value="PENDING">Pending review</option><option value="APPROVED">Approved</option><option value="REJECTED">Rejected</option><option value="ALL">All requests</option></select></div></div></section>
    {correctionsQuery.isLoading ? <AttendanceLoadingState label="Loading correction requests…" /> : correctionsQuery.isError ? <AttendanceErrorState message={correctionsQuery.error instanceof Error ? correctionsQuery.error.message : undefined} onRetry={() => void correctionsQuery.refetch()} /> : corrections.length === 0 ? <AttendanceEmptyState title="No correction requests found" description={status === "PENDING" ? "There are no pending attendance corrections to review." : "No requests match this status filter."} /> : <section className="space-y-3">{corrections.map((item) => <CorrectionCard key={item.id} correction={item} onReview={startReview} />)}<AttendancePagination pagination={pagination} onPageChange={setPage} noun="requests" /></section>}
    <AttendanceModal open={Boolean(activeCorrection)} title={decision === "approve" ? "Approve correction" : "Reject correction"} description={activeCorrection ? `Confirm your decision for ${personName(activeCorrection.attendanceRecord.student)}. The action will be recorded for audit.` : undefined} onClose={() => { if (!reviewMutation.isPending) setActiveCorrection(null); }} onSubmit={submitReview} submitLabel={decision === "approve" ? "Approve change" : "Reject request"} isPending={reviewMutation.isPending}>
      {activeCorrection ? <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-primary-soft)]/50 p-3"><p className="text-sm font-semibold text-[var(--color-text)]">{activeCorrection.oldStatus} <span className="font-normal text-[var(--color-text-muted)]">will change to</span> {activeCorrection.newStatus}</p><p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">Reason: {activeCorrection.reason}</p></div> : null}
      <div><label htmlFor="review-note" className={labelClass}>Reviewer note (optional)</label><textarea id="review-note" value={reviewNote} onChange={(event) => setReviewNote(event.target.value)} rows={3} maxLength={1000} className="w-full resize-y rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 text-sm text-[var(--color-text)] outline-none placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/20" placeholder={decision === "approve" ? "Add any approval context" : "Explain the reason for rejection"} /></div>
    </AttendanceModal>
  </motion.main>;
}
