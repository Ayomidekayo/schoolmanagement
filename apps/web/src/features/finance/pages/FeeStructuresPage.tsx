import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Archive,
  ArrowLeft,
  Eye,
  GitBranch,
  History,
  Layers3,
  Loader2,
  Pencil,
  Plus,
  Send,
  Users,
  X,
} from "lucide-react";

import {
  archiveFeeStructure,
  createFeeStructureRevision,
  getFeeStructureHistory,
  getFeeStructures,
  previewFeeStructure,
  publishFeeStructure,
} from "../api/finance.api";
import type {
  FeeStructure,
  FeeStructurePreview,
  FeeStructureRevisionHistoryItem,
  FeeStructureStatus,
} from "../types/finance.types";
import { formatMoney, getErrorMessage, getStatusClasses, titleCase } from "../utils/finance.utils";

const statuses: Array<FeeStructureStatus | "ALL"> = ["ALL", "DRAFT", "ACTIVE", "SUPERSEDED", "ARCHIVED"];

export default function FeeStructuresPage() {
  const [items, setItems] = useState<FeeStructure[]>([]);
  const [status, setStatus] = useState<FeeStructureStatus | "ALL">("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [preview, setPreview] = useState<FeeStructurePreview | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [history, setHistory] = useState<FeeStructureRevisionHistoryItem[] | null>(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [actionId, setActionId] = useState<string | null>(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const state = location.state as { notice?: string } | null;
    if (state?.notice) setNotice(state.notice);
  }, [location.state]);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await getFeeStructures({
        search: search.trim() || undefined,
        status: status === "ALL" ? undefined : status,
        page: 1,
        pageSize: 100,
      });
      setItems(result.items);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to load fee structures."));
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  useEffect(() => { void load(); }, [load]);

  async function handlePreview(id: string) {
    setPreviewLoading(true);
    setPreview(null);
    setError("");
    try {
      setPreview(await previewFeeStructure(id));
    } catch (err) {
      setError(getErrorMessage(err, "Unable to generate fee structure preview."));
    } finally {
      setPreviewLoading(false);
    }
  }

  async function handlePublish(structure: FeeStructure) {
    const isRevision = Boolean(structure.revisionOfId);
    const message = isRevision
      ? `Publish Version ${structure.revisionNumber ?? 2} of "${structure.name}"? The current published version will be retained as superseded history. Existing invoices will not change.`
      : `Publish "${structure.name}"? The draft will become the current published fee structure.`;
    if (!window.confirm(message)) return;

    setActionId(structure.id);
    setError("");
    try {
      await publishFeeStructure(structure.id);
      setNotice(isRevision
        ? `Version ${structure.revisionNumber ?? 2} published. The previous version is now retained in history.`
        : "Fee structure published successfully.");
      await load();
    } catch (err) {
      setError(getErrorMessage(err, "Unable to publish fee structure."));
    } finally {
      setActionId(null);
    }
  }

  async function handleCreateRevision(structure: FeeStructure) {
    if (!window.confirm(
      `Create a draft revision of "${structure.name}"? The published version will remain active while you edit the copy.`,
    )) return;

    setActionId(structure.id);
    setError("");
    try {
      const draft = await createFeeStructureRevision(structure.id);
      navigate(`/finance/fee-structures/${draft.id}/edit`, {
        state: { notice: "A draft revision has been created. The current published version remains active until you publish this revision." },
      });
    } catch (err) {
      setError(getErrorMessage(err, "Unable to create a revision."));
    } finally {
      setActionId(null);
    }
  }

  async function handleArchive(structure: FeeStructure) {
    if (!window.confirm(`Archive "${structure.name}"? It will no longer be used for future billing.`)) return;
    setActionId(structure.id);
    setError("");
    try {
      await archiveFeeStructure(structure.id);
      setNotice("Fee structure archived. Previously issued invoices remain unchanged.");
      await load();
    } catch (err) {
      setError(getErrorMessage(err, "Unable to archive fee structure."));
    } finally {
      setActionId(null);
    }
  }

  async function handleHistory(id: string) {
    setHistoryLoading(true);
    setHistory(null);
    setError("");
    try {
      setHistory(await getFeeStructureHistory(id));
    } catch (err) {
      setError(getErrorMessage(err, "Unable to load version history."));
    } finally {
      setHistoryLoading(false);
    }
  }

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link to="/finance" className="mb-3 inline-flex items-center gap-2 text-sm text-[var(--color-text-muted)] hover:text-[var(--color-primary)]"><ArrowLeft size={15} /> Finance</Link>
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]"><Layers3 size={20} /></span>
            <div><h1 className="text-2xl font-bold tracking-tight text-[var(--color-text)]">Fee structures</h1><p className="mt-1 text-sm text-[var(--color-text-muted)]">Manage fee schedules and keep a clear history of every published version.</p></div>
          </div>
        </div>
        <Link to="/finance/fee-structures/new" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--color-primary-foreground)] hover:opacity-90"><Plus size={17} /> Create structure</Link>
      </div>

      {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">{error}</div>}
      {notice && <div className="flex items-start justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300"><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Dismiss notification"><X size={16} /></button></div>}

      <div className="flex flex-col gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 lg:flex-row lg:items-center">
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search fee structures by name or code" className="min-h-11 flex-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm outline-none focus:border-[var(--color-primary)]" />
        <select value={status} onChange={(event) => setStatus(event.target.value as FeeStructureStatus | "ALL")} className="min-h-11 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm outline-none focus:border-[var(--color-primary)]">{statuses.map((value) => <option key={value} value={value}>{value === "ALL" ? "All statuses" : titleCase(value)}</option>)}</select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
        <div className="hidden grid-cols-[minmax(0,1.3fr)_90px_110px_110px_220px] gap-4 border-b border-[var(--color-border)] bg-[var(--color-surface-muted)] px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-subtle)] md:grid"><span>Fee structure</span><span>Items</span><span>Status</span><span>Version</span><span className="text-right">Actions</span></div>
        {loading ? <div className="p-10 text-center text-sm text-[var(--color-text-muted)]">Loading fee structures…</div> : items.length === 0 ? <div className="p-10 text-center"><Layers3 className="mx-auto text-[var(--color-text-subtle)]" size={28} /><p className="mt-3 font-medium text-[var(--color-text)]">No fee structures found</p><p className="mt-1 text-sm text-[var(--color-text-muted)]">Create a draft structure to combine fee items and assign them to a student group.</p></div> : <div className="divide-y divide-[var(--color-border)]">{items.map((structure) => (
          <div key={structure.id} className="grid gap-3 px-4 py-4 sm:px-5 md:grid-cols-[minmax(0,1.3fr)_90px_110px_110px_220px] md:items-center md:gap-4">
            <div className="min-w-0"><p className="truncate text-sm font-semibold text-[var(--color-text)]">{structure.name}</p><p className="mt-1 truncate text-xs text-[var(--color-text-muted)]">{structure.code} · {structure.academicSession?.name ?? structure.academicSessionId}{structure.term?.name ? ` · ${structure.term.name}` : " · All terms"}</p></div>
            <div className="text-sm text-[var(--color-text-muted)]">{structure._count?.lines ?? structure.lines?.length ?? "—"}</div>
            <div><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${getStatusClasses(structure.status)}`}>{titleCase(structure.status)}</span></div>
            <div className="text-xs text-[var(--color-text-muted)]">Version {structure.revisionNumber ?? 1}</div>
            <div className="flex flex-wrap items-center gap-1 md:justify-end">
              <button title="Preview fee estimate" onClick={() => void handlePreview(structure.id)} disabled={previewLoading || actionId === structure.id} className="grid h-9 w-9 place-items-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-primary)]"><Eye size={16} /></button>
              <button title="View version history" onClick={() => void handleHistory(structure.id)} disabled={historyLoading} className="grid h-9 w-9 place-items-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)]"><History size={16} /></button>
              {structure.status === "DRAFT" && <>
                <Link title="Edit draft" to={`/finance/fee-structures/${structure.id}/edit`} className="grid h-9 w-9 place-items-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-primary)]"><Pencil size={16} /></Link>
                <button title="Publish draft" onClick={() => void handlePublish(structure)} disabled={actionId === structure.id} className="grid h-9 w-9 place-items-center rounded-lg text-emerald-700 hover:bg-emerald-50 disabled:opacity-50 dark:text-emerald-300 dark:hover:bg-emerald-950/40">{actionId === structure.id ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}</button>
                <button title="Archive draft" onClick={() => void handleArchive(structure)} disabled={actionId === structure.id} className="grid h-9 w-9 place-items-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)] disabled:opacity-50"><Archive size={16} /></button>
              </>}
              {structure.status === "ACTIVE" && <>
                <button title="Create a new draft revision" onClick={() => void handleCreateRevision(structure)} disabled={actionId === structure.id} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--color-border)] px-2.5 text-xs font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] disabled:opacity-50"><GitBranch size={14} /> Revise</button>
                <button title="Archive current version" onClick={() => void handleArchive(structure)} disabled={actionId === structure.id} className="grid h-9 w-9 place-items-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)] disabled:opacity-50"><Archive size={16} /></button>
              </>}
            </div>
          </div>
        ))}</div>}
      </div>

      {previewLoading && <div className="fixed inset-0 z-[70] grid place-items-center bg-slate-950/30 p-4"><div className="rounded-xl bg-[var(--color-surface)] px-5 py-4 text-sm text-[var(--color-text)] shadow-xl"><Loader2 size={16} className="mr-2 inline animate-spin" />Generating preview…</div></div>}

      {preview && <div className="fixed inset-0 z-[80] flex items-end justify-center bg-slate-950/45 p-0 backdrop-blur-sm sm:items-center sm:p-4"><section role="dialog" aria-modal="true" aria-labelledby="fee-preview-title" className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-2xl sm:rounded-2xl sm:p-6"><div className="flex items-start justify-between gap-3"><div><h2 id="fee-preview-title" className="text-lg font-bold text-[var(--color-text)]">Fee structure preview</h2><p className="mt-1 text-sm text-[var(--color-text-muted)]">An estimate based on active enrolments. No invoices are created.</p></div><button onClick={() => setPreview(null)} aria-label="Close preview" className="grid h-9 w-9 place-items-center rounded-lg hover:bg-[var(--color-surface-muted)]"><X size={18} /></button></div><div className="mt-5 grid gap-3 sm:grid-cols-3"><div className="rounded-xl bg-[var(--color-surface-muted)] p-4"><p className="text-xs text-[var(--color-text-muted)]">Eligible students</p><p className="mt-1 text-2xl font-bold text-[var(--color-text)]">{preview.studentCount}</p></div><div className="rounded-xl bg-[var(--color-surface-muted)] p-4"><p className="text-xs text-[var(--color-text-muted)]">Per student</p><p className="mt-1 text-xl font-bold text-[var(--color-text)]">{formatMoney(preview.perStudentTotal, preview.currencyCode)}</p></div><div className="rounded-xl bg-[var(--color-primary-soft)] p-4"><p className="text-xs text-[var(--color-primary)]">Estimated total</p><p className="mt-1 text-xl font-bold text-[var(--color-text)]">{formatMoney(preview.estimatedTotal, preview.currencyCode)}</p></div></div><div className="mt-5 overflow-hidden rounded-xl border border-[var(--color-border)]"><div className="grid grid-cols-[minmax(0,1fr)_90px_120px] gap-3 bg-[var(--color-surface-muted)] px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-subtle)]"><span>Fee item</span><span>Quantity</span><span className="text-right">Amount</span></div><div className="divide-y divide-[var(--color-border)]">{preview.lines.map((line) => <div key={line.feeItemId} className="grid grid-cols-[minmax(0,1fr)_90px_120px] gap-3 px-4 py-3 text-sm"><span className="min-w-0"><span className="block truncate font-medium text-[var(--color-text)]">{line.name}</span><span className="text-xs text-[var(--color-text-muted)]">{line.mandatory ? "Mandatory" : "Optional"}</span></span><span className="text-[var(--color-text-muted)]">{line.quantity}</span><span className="text-right font-medium text-[var(--color-text)]">{formatMoney(line.lineTotal, preview.currencyCode)}</span></div>)}</div></div>{preview.targets.length > 0 && <div className="mt-4"><p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-subtle)]">Targets</p><div className="flex flex-wrap gap-2">{preview.targets.map((target, index) => <span key={`${target.targetType}-${index}`} className="rounded-full bg-[var(--color-surface-muted)] px-3 py-1.5 text-xs text-[var(--color-text-muted)]">{titleCase(target.targetType)}: {target.targetName}</span>)}</div></div>}<p className="mt-4 flex items-start gap-2 text-xs leading-5 text-[var(--color-text-muted)]"><Users size={15} className="mt-0.5 shrink-0" />{preview.note}</p><div className="mt-5 flex justify-end"><button onClick={() => setPreview(null)} className="min-h-10 rounded-xl border border-[var(--color-border)] px-4 text-sm font-semibold text-[var(--color-text-muted)]">Close preview</button></div></section></div>}

      {historyLoading && <div className="fixed inset-0 z-[85] grid place-items-center bg-slate-950/30 p-4"><div className="rounded-xl bg-[var(--color-surface)] px-5 py-4 text-sm text-[var(--color-text)] shadow-xl"><Loader2 size={16} className="mr-2 inline animate-spin" />Loading version history…</div></div>}
      {history && <div className="fixed inset-0 z-[90] flex items-end justify-center bg-slate-950/45 p-0 backdrop-blur-sm sm:items-center sm:p-4"><section role="dialog" aria-modal="true" aria-labelledby="fee-history-title" className="max-h-[88dvh] w-full max-w-xl overflow-y-auto rounded-t-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-2xl sm:rounded-2xl sm:p-6"><div className="flex items-start justify-between gap-3"><div><h2 id="fee-history-title" className="text-lg font-bold text-[var(--color-text)]">Fee structure history</h2><p className="mt-1 text-sm text-[var(--color-text-muted)]">Previous published versions are retained for audit and invoice history.</p></div><button onClick={() => setHistory(null)} aria-label="Close version history" className="grid h-9 w-9 place-items-center rounded-lg hover:bg-[var(--color-surface-muted)]"><X size={18} /></button></div><div className="mt-5 space-y-3">{history.map((version) => <div key={version.id} className="rounded-xl border border-[var(--color-border)] p-4"><div className="flex flex-wrap items-center justify-between gap-2"><div><p className="font-semibold text-sm text-[var(--color-text)]">Version {version.revisionNumber}</p><p className="mt-0.5 text-xs text-[var(--color-text-muted)]">{version.code} · {version._count.lines} fee items</p></div><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${getStatusClasses(version.status)}`}>{titleCase(version.status)}</span></div><div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--color-text-muted)]"><span>Created {new Date(version.createdAt).toLocaleDateString()}</span>{version.publishedAt && <span>Published {new Date(version.publishedAt).toLocaleDateString()}</span>}{version.supersededAt && <span>Superseded {new Date(version.supersededAt).toLocaleDateString()}</span>}</div></div>)}</div><div className="mt-5 flex justify-end"><button onClick={() => setHistory(null)} className="min-h-10 rounded-xl border border-[var(--color-border)] px-4 text-sm font-semibold text-[var(--color-text-muted)]">Close</button></div></section></div>}
    </div>
  );
}
