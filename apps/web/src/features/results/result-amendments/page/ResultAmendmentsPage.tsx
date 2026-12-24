import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, CheckCircle2, History, LoaderCircle, RefreshCw, XCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

import AcademicContextSelector from "../../../academic-context/components/AcademicContextSelector";
import { useAcademicContext } from "../../../academic-context/AcademicContextProvider";
import { api } from "../../../../lib/api";
import type { ApiResponse } from "../../result-entry/types/result-entry.types";

interface AmendmentRecord {
  id: string;
  studentId: string;
  subjectResultId: string | null;
  termResultId: string | null;
  status: "PENDING" | "APPROVED" | "REJECTED";
  reason: string;
  oldValue: unknown;
  newValue: unknown;
  createdAt: string;
  reviewedAt?: string | null;
  approvedAt?: string | null;
  student?: { id: string; admissionNumber: string; firstName: string; lastName: string };
  requestedBy?: { id: string; firstName: string; lastName: string };
  reviewedBy?: { id: string; firstName: string; lastName: string } | null;
  subjectResult?: {
    id: string;
    finalPercentage: number | string;
    grade: string;
    classSubject?: { subject?: { name: string; code: string } };
  } | null;
}
interface AmendmentPage {
  items: AmendmentRecord[];
  pagination: { page: number; pageSize: number; totalItems: number; totalPages: number };
}
type ReviewAction = "APPROVE" | "REJECT";

const cardStyle = { backgroundColor: "var(--color-surface, #fff)", borderColor: "var(--color-border, #e2e8f0)" } as const;
const inputClass = "mt-1 w-full rounded-xl border px-3 py-2.5 text-sm outline-none focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[var(--color-primary-soft)]";
const inputStyle = { backgroundColor: "var(--color-surface, #fff)", borderColor: "var(--color-border, #cbd5e1)", color: "var(--color-text, #0f172a)" } as const;
const secondaryClass = "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold text-[var(--color-text)] disabled:opacity-50";
const primaryClass = "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50";

function dateLabel(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeStyle: "short" }).format(date);
}
function valueLabel(value: unknown): string {
  if (value === null || value === undefined) return "—";
  if (typeof value === "string" || typeof value === "number") return String(value);
  try { return JSON.stringify(value); } catch { return "Saved snapshot"; }
}

function componentSnapshotLabel(value: unknown): string {
  if (!value || typeof value !== "object" || Array.isArray(value)) return valueLabel(value);
  const root = value as Record<string, unknown>;
  const raw = root.component;
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return valueLabel(value);
  const component = raw as Record<string, unknown>;
  if (typeof component.score !== "number") return valueLabel(value);
  const name = typeof component.componentName === "string" ? component.componentName : "Component";
  const maximum = typeof component.maximumMarks === "number" ? component.maximumMarks : null;
  const source = typeof component.source === "string" ? ` · ${component.source}` : "";
  return `${name}: ${component.score}${maximum === null ? "" : ` / ${maximum}`}${source}`;
}

export default function ResultAmendmentsPage() {
  const queryClient = useQueryClient();
  const { academicSessionId, selectedSession, selectedTerm } = useAcademicContext();
  const sessionId = selectedSession?.id ?? academicSessionId ?? "";
  const termId = selectedTerm?.id ?? "";
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [reviewAction, setReviewAction] = useState<{ type: ReviewAction; amendment: AmendmentRecord } | null>(null);
  const [reviewNote, setReviewNote] = useState("");
  const [formError, setFormError] = useState("");

  const amendmentsQuery = useQuery({
    queryKey: ["results", "amendments", sessionId, termId, status, page],
    enabled: Boolean(sessionId && termId),
    queryFn: async () => {
      const params = new URLSearchParams({ academicSessionId: sessionId, termId, page: String(page), pageSize: "20" });
      if (status) params.set("status", status);
      const response = await api<ApiResponse<AmendmentPage>>(`/results/amendments?${params.toString()}`, { method: "GET" });
      return response.data;
    },
  });

  const reviewMutation = useMutation({
    mutationFn: async () => {
      if (!reviewAction) throw new Error("Choose an amendment to review.");
      if (reviewAction.type === "REJECT" && reviewNote.trim().length < 5) throw new Error("Provide a rejection reason of at least 5 characters.");
      const suffix = reviewAction.type === "APPROVE" ? "approve" : "reject";
      const body = reviewAction.type === "APPROVE" ? { note: reviewNote.trim() || undefined } : { reason: reviewNote.trim() };
      return api<ApiResponse<AmendmentRecord>>(`/results/amendments/${reviewAction.amendment.id}/${suffix}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
    },
    onSuccess: async (response) => {
      toast.success(response.message || "Amendment review completed.");
      setReviewAction(null);
      setReviewNote("");
      setFormError("");
      await queryClient.invalidateQueries({ queryKey: ["results", "amendments"] });
    },
    onError: (error) => setFormError(error instanceof Error ? error.message : "Unable to process amendment."),
  });

  const items = amendmentsQuery.data?.items ?? [];
  const totalPages = Math.max(1, amendmentsQuery.data?.pagination.totalPages ?? 1);

  return (
    <main className="mx-auto w-full max-w-[1500px] space-y-6 px-3 pb-10 sm:px-6 lg:px-8">
      <div>
        <Link to="/results" className="inline-flex min-h-9 items-center gap-2 text-xs font-semibold text-[var(--color-text-muted)] hover:text-[var(--color-primary)]"><ArrowLeft size={15} /> Back to Results</Link>
        <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--color-primary)]">Results Management / Audit Trail</p>
        <h1 className="mt-1 text-2xl font-bold text-[var(--color-text)] sm:text-3xl">Amendments & History</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--color-text-muted)]">Review authorised requests to correct already-published result records. The original score and the correction request remain traceable.</p>
      </div>

      <section className="rounded-2xl border p-4 sm:p-5" style={cardStyle}>
        <h2 className="mb-3 text-sm font-bold text-[var(--color-text)]">Academic context</h2>
        <AcademicContextSelector />
      </section>

      <section className="flex flex-col gap-3 rounded-2xl border border-[var(--color-primary)]/20 p-4 sm:flex-row sm:items-center sm:justify-between" style={cardStyle}>
        <div>
          <h2 className="text-sm font-bold text-[var(--color-text)]">Need to correct a published score?</h2>
          <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">Open Result Entry, select the class, arm and subject, then choose <strong>Request correction</strong> on the student's published row. This page is where authorised staff review those requests.</p>
        </div>
        <Link to="/results/entry" className={secondaryClass}>Open Result Entry</Link>
      </section>

      <section className="rounded-2xl border" style={cardStyle}>
        <div className="flex flex-col gap-3 border-b border-[var(--color-border)] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div><h2 className="text-sm font-bold text-[var(--color-text)]">Amendment register</h2><p className="mt-1 text-xs text-[var(--color-text-muted)]">Approval is independent; the requester cannot approve their own correction.</p></div>
          <div className="flex gap-2"><select aria-label="Filter amendment status" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} className="rounded-xl border px-3 py-2 text-xs" style={inputStyle}><option value="">All statuses</option><option value="PENDING">Pending</option><option value="APPROVED">Approved</option><option value="REJECTED">Rejected</option></select><button type="button" onClick={() => void amendmentsQuery.refetch()} disabled={amendmentsQuery.isFetching} className={secondaryClass}><RefreshCw size={14} className={amendmentsQuery.isFetching ? "animate-spin" : ""} /> Refresh</button></div>
        </div>
        {!sessionId || !termId ? <div className="p-8 text-center text-xs text-[var(--color-text-muted)]">Select an academic session and term to view amendment history.</div> : amendmentsQuery.isLoading ? <div className="p-10 text-center text-sm text-[var(--color-text-muted)]"><LoaderCircle size={20} className="mx-auto mb-2 animate-spin" /> Loading amendment records…</div> : amendmentsQuery.isError ? <div className="p-6 text-xs text-rose-600">{amendmentsQuery.error instanceof Error ? amendmentsQuery.error.message : "Unable to load amendment records."}</div> : items.length === 0 ? <div className="p-10 text-center"><History size={32} className="mx-auto text-[var(--color-text-muted)]" /><h3 className="mt-3 text-sm font-bold text-[var(--color-text)]">No amendments found</h3><p className="mt-1 text-xs text-[var(--color-text-muted)]">Requests for corrections to published results will appear here.</p></div> : (
          <div className="divide-y divide-[var(--color-border)]">{items.map((item) => (
            <article key={item.id} className="p-4 sm:p-5">
              <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-start">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2"><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${item.status === "PENDING" ? "bg-amber-500/10 text-amber-700 dark:text-amber-300" : item.status === "APPROVED" ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "bg-rose-500/10 text-rose-700 dark:text-rose-300"}`}>{item.status}</span><span className="text-[10px] text-[var(--color-text-muted)]">{dateLabel(item.createdAt)}</span></div>
                  <h3 className="mt-2 text-sm font-bold text-[var(--color-text)]">{item.student ? `${item.student.firstName} ${item.student.lastName}` : "Student record"} {item.student?.admissionNumber ? `· ${item.student.admissionNumber}` : ""}</h3>
                  <p className="mt-1 text-xs text-[var(--color-text-muted)]">{item.subjectResult?.classSubject?.subject?.name ?? "Subject result"} · Requested by {item.requestedBy ? `${item.requestedBy.firstName} ${item.requestedBy.lastName}` : "staff member"}</p>
                  <p className="mt-2 text-xs leading-5 text-[var(--color-text-muted)]">Reason: {item.reason}</p>
                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <div className="rounded-lg bg-rose-500/5 p-3"><p className="text-[10px] font-semibold text-[var(--color-text-muted)]">Original value</p><p className="mt-1 break-all text-xs font-semibold text-[var(--color-text)]">{componentSnapshotLabel(item.oldValue)}</p></div>
                    <div className="rounded-lg bg-emerald-500/5 p-3"><p className="text-[10px] font-semibold text-[var(--color-text-muted)]">Requested value</p><p className="mt-1 break-all text-xs font-semibold text-[var(--color-text)]">{componentSnapshotLabel(item.newValue)}</p></div>
                  </div>
                  {item.reviewedBy && <p className="mt-2 text-[10px] text-[var(--color-text-muted)]">Reviewed by {item.reviewedBy.firstName} {item.reviewedBy.lastName}</p>}
                </div>
                {item.status === "PENDING" && <div className="flex shrink-0 flex-wrap gap-2"><button type="button" onClick={() => { setReviewAction({ type: "APPROVE", amendment: item }); setReviewNote(""); setFormError(""); }} className={secondaryClass}><CheckCircle2 size={14} /> Approve</button><button type="button" onClick={() => { setReviewAction({ type: "REJECT", amendment: item }); setReviewNote(""); setFormError(""); }} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-rose-500/25 px-4 py-2.5 text-sm font-semibold text-rose-700 dark:text-rose-300"><XCircle size={14} /> Reject</button></div>}
              </div>
            </article>
          ))}</div>
        )}
        <div className="flex items-center justify-between gap-3 border-t border-[var(--color-border)] p-4"><p className="text-[11px] text-[var(--color-text-muted)]">Page {page} of {totalPages}</p><div className="flex gap-2"><button type="button" className={secondaryClass} disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Previous</button><button type="button" className={secondaryClass} disabled={page >= totalPages} onClick={() => setPage((value) => value + 1)}>Next</button></div></div>
      </section>

      {reviewAction && (
        <div className="fixed inset-0 z-[80] flex items-end justify-center bg-slate-950/55 p-0 backdrop-blur-sm sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby="amendment-review-title">
          <div className="w-full max-w-lg rounded-t-3xl border p-5 shadow-2xl sm:rounded-3xl sm:p-6" style={cardStyle}>
            <h2 id="amendment-review-title" className="text-lg font-bold text-[var(--color-text)]">{reviewAction.type === "APPROVE" ? "Approve amendment" : "Reject amendment"}</h2>
            <p className="mt-2 text-xs leading-5 text-[var(--color-text-muted)]">The server will verify that you are not the requester and that the underlying published result is still valid.</p>
            <label htmlFor="amendment-review-note" className="mt-4 block text-sm font-semibold text-[var(--color-text)]">{reviewAction.type === "REJECT" ? "Rejection reason" : "Review note (optional)"}</label>
            <textarea id="amendment-review-note" rows={4} value={reviewNote} onChange={(event) => setReviewNote(event.target.value)} className={inputClass} style={inputStyle} placeholder={reviewAction.type === "REJECT" ? "Explain why the request is being rejected…" : "Add a review note…"} />
            {formError && <p role="alert" className="mt-2 text-xs text-rose-600">{formError}</p>}
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><button type="button" onClick={() => setReviewAction(null)} className={secondaryClass}>Cancel</button><button type="button" onClick={() => reviewMutation.mutate()} disabled={reviewMutation.isPending || (reviewAction.type === "REJECT" && reviewNote.trim().length < 5)} className={reviewAction.type === "REJECT" ? "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50" : primaryClass}>{reviewMutation.isPending && <LoaderCircle size={15} className="animate-spin" />}{reviewAction.type === "APPROVE" ? "Approve correction" : "Reject correction"}</button></div>
          </div>
        </div>
      )}
    </main>
  );
}
