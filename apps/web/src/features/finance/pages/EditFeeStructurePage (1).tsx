import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, BookOpen, CheckCircle2, Loader2, Plus, Save, Trash2 } from "lucide-react";

import {
  getFeeItems,
  getFeeStructure,
  updateFeeStructure,
} from "../api/finance.api";
import { getAcademicClassesForFinance, type AcademicClassOption } from "../api/academic-targets.api";
import type { FeeItem, FeeStructure } from "../types/finance.types";
import { getErrorMessage } from "../utils/finance.utils";

type EditableLine = {
  feeItemId: string;
  name: string;
  code: string;
  amount: string;
  quantity: string;
  isMandatory: boolean;
  description: string;
};

export default function EditFeeStructurePage() {
  const { id = "" } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [structure, setStructure] = useState<FeeStructure | null>(null);
  const [feeItems, setFeeItems] = useState<FeeItem[]>([]);
  const [classes, setClasses] = useState<AcademicClassOption[]>([]);
  const [lines, setLines] = useState<EditableLine[]>([]);
  const [selectedClassIds, setSelectedClassIds] = useState<string[]>([]);
  const [scope, setScope] = useState<"SCHOOL" | "CLASSES">("SCHOOL");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [catalogueItemId, setCatalogueItemId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError("");
      try {
        const current = await getFeeStructure(id);
        if (!active) return;
        setStructure(current);
        setName(current.name);
        setDescription(current.description ?? "");

        if (current.status !== "DRAFT") {
          setError("Only draft fee structures can be edited. Create a revision from the current published version first.");
          return;
        }

        const currentLines = (current.lines ?? []).map((line) => ({
          feeItemId: line.feeItemId,
          name: line.feeItem?.name ?? "Fee item",
          code: line.feeItem?.code ?? line.feeItemId,
          amount: String(line.amount),
          quantity: String(line.quantity ?? "1.000"),
          isMandatory: line.isMandatory ?? line.feeItem?.isMandatory ?? false,
          description: line.description ?? line.feeItem?.description ?? "",
        }));
        setLines(currentLines);

        const targets = current.targets ?? [];
        const classTargets = targets.filter((target) => target.targetType === "CLASS");
        setSelectedClassIds(classTargets.map((target) => target.classId).filter((value): value is string => Boolean(value)));
        setScope(targets.length === 0 ? "SCHOOL" : "CLASSES");

        const itemResult = await getFeeItems({ page: 1, pageSize: 100 });
        if (!active) return;
        setFeeItems(itemResult.items);

        const classResult = await getAcademicClassesForFinance({
          academicSessionId: current.academicSessionId,
          termId: current.termId ?? undefined,
          campusId: current.campusId ?? undefined,
        });
        if (active) setClasses(classResult);
      } catch (loadError) {
        if (active) setError(getErrorMessage(loadError, "Unable to load this fee structure."));
      } finally {
        if (active) setLoading(false);
      }
    }

    if (id) void load();
    else {
      setError("A fee structure ID is required.");
      setLoading(false);
    }

    return () => { active = false; };
  }, [id]);

  const usedItemIds = useMemo(() => new Set(lines.map((line) => line.feeItemId)), [lines]);
  const availableItems = useMemo(
    () => feeItems.filter((item) => item.isActive && !usedItemIds.has(item.id)),
    [feeItems, usedItemIds],
  );
  const unsupportedTargets = (structure?.targets ?? []).filter((target) => target.targetType !== "CLASS");
  const hasUnsupportedTargets = unsupportedTargets.length > 0;

  function toggleClass(classId: string) {
    setSelectedClassIds((current) => current.includes(classId)
      ? current.filter((item) => item !== classId)
      : [...current, classId]);
  }

  function updateLine(feeItemId: string, patch: Partial<EditableLine>) {
    setLines((current) => current.map((line) => line.feeItemId === feeItemId ? { ...line, ...patch } : line));
  }

  function addCatalogueItem() {
    const item = availableItems.find((candidate) => candidate.id === catalogueItemId);
    if (!item) return;
    setLines((current) => [...current, {
      feeItemId: item.id,
      name: item.name,
      code: item.code,
      amount: item.defaultAmount,
      quantity: "1.000",
      isMandatory: item.isMandatory,
      description: item.description ?? "",
    }]);
    setCatalogueItemId("");
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!structure || structure.status !== "DRAFT") return;
    setError("");

    if (!name.trim()) return setError("Enter a name for this fee structure.");
    if (lines.length === 0) return setError("Keep at least one fee item in this structure.");
    const invalidLine = lines.find((line) => !line.amount.trim() || !Number.isFinite(Number(line.amount)) || Number(line.amount) < 0 || !line.quantity.trim() || !Number.isFinite(Number(line.quantity)) || Number(line.quantity) <= 0);
    if (invalidLine) return setError(`Check the amount and quantity for ${invalidLine.name}.`);
    if (!hasUnsupportedTargets && scope === "CLASSES" && selectedClassIds.length === 0) {
      return setError("Select at least one class, or choose the entire school.");
    }

    setSaving(true);
    try {
      await updateFeeStructure(id, {
        name: name.trim(),
        description: description.trim() || null,
        // Preserve non-class target types until their dedicated editor is available.
        ...(!hasUnsupportedTargets ? {
          targets: scope === "SCHOOL"
            ? []
            : selectedClassIds.map((classId) => ({ targetType: "CLASS" as const, classId })),
        } : {}),
        lines: lines.map((line) => ({
          feeItemId: line.feeItemId,
          amount: line.amount.trim(),
          quantity: line.quantity.trim(),
          isMandatory: line.isMandatory,
          description: line.description.trim() || null,
        })),
      });
      navigate("/finance/fee-structures", {
        replace: true,
        state: { notice: "Draft fee structure updated. Review and publish it when ready." },
      });
    } catch (saveError) {
      setError(getErrorMessage(saveError, "Unable to save changes to this fee structure."));
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="grid min-h-[40vh] place-items-center text-sm text-[var(--color-text-muted)]"><span className="inline-flex items-center gap-2"><Loader2 size={17} className="animate-spin" /> Loading fee structure…</span></div>;
  }

  return (
    <div className="mx-auto max-w-5xl space-y-5 pb-24">
      <div>
        <Link to="/finance/fee-structures" className="mb-3 inline-flex items-center gap-2 text-sm text-[var(--color-text-muted)] hover:text-[var(--color-primary)]"><ArrowLeft size={15} /> Fee structures</Link>
        <div className="flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]"><BookOpen size={20} /></span>
          <div><h1 className="text-xl font-bold tracking-tight text-[var(--color-text)] sm:text-2xl">Edit fee structure draft</h1><p className="mt-1 text-sm text-[var(--color-text-muted)]">Update the draft version. The currently published version is not changed until this draft is published.</p></div>
        </div>
      </div>

      {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">{error}</div>}

      {structure && (
        <>
          <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div><p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-subtle)]">Academic period</p><p className="mt-1 font-semibold text-[var(--color-text)]">{structure.academicSession?.name ?? structure.academicSessionId} · {structure.term?.name ?? "All terms"}</p><p className="mt-1 text-xs text-[var(--color-text-muted)]">Version {structure.revisionNumber ?? 1} · {structure.code}</p></div>
              {structure.revisionOfId ? <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 dark:bg-amber-950/40 dark:text-amber-200"><CheckCircle2 size={13} /> Revision draft</span> : <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 dark:bg-amber-950/40 dark:text-amber-200">Draft</span>}
            </div>
          </section>

          {hasUnsupportedTargets && <div className="rounded-xl border border-amber-300/70 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100">This structure uses level, section or programme targeting. Those target rules will be preserved while you edit its fee items. To avoid changing its audience accidentally, target editing is disabled here.</div>}

          <form onSubmit={handleSave} className="space-y-5">
            <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5">
              <label className="mb-1.5 block text-sm font-semibold text-[var(--color-text)]">Fee structure name</label>
              <input value={name} onChange={(event) => setName(event.target.value)} maxLength={120} className="min-h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)]" />
              <label className="mb-1.5 mt-4 block text-sm font-semibold text-[var(--color-text)]">Description <span className="font-normal text-[var(--color-text-muted)]">(optional)</span></label>
              <textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={2} maxLength={1000} className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)]" />
            </section>

            {!hasUnsupportedTargets && <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5">
              <h2 className="font-semibold text-[var(--color-text)]">Who should these fees apply to?</h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <button type="button" onClick={() => { setScope("SCHOOL"); setSelectedClassIds([]); }} className={`rounded-xl border p-4 text-left ${scope === "SCHOOL" ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)]" : "border-[var(--color-border)]"}`}><span className="font-semibold text-sm text-[var(--color-text)]">Entire school</span><span className="mt-1 block text-xs text-[var(--color-text-muted)]">All eligible students in this academic period.</span></button>
                <button type="button" onClick={() => setScope("CLASSES")} className={`rounded-xl border p-4 text-left ${scope === "CLASSES" ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)]" : "border-[var(--color-border)]"}`}><span className="font-semibold text-sm text-[var(--color-text)]">Specific classes</span><span className="mt-1 block text-xs text-[var(--color-text-muted)]">Only the selected classes.</span></button>
              </div>
              {scope === "CLASSES" && <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{classes.map((academicClass) => <label key={academicClass.id} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-[var(--color-border)] px-3 py-2 text-sm text-[var(--color-text)]"><input type="checkbox" checked={selectedClassIds.includes(academicClass.id)} onChange={() => toggleClass(academicClass.id)} className="accent-[var(--color-primary)]" />{academicClass.name}</label>)}</div>}
              {scope === "CLASSES" && classes.length === 0 && <p className="mt-3 text-sm text-[var(--color-text-muted)]">No active classes were found for this academic period.</p>}
            </section>}

            <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5">
              <div className="mb-4 flex items-center justify-between gap-3"><div><h2 className="font-semibold text-[var(--color-text)]">Fee items</h2><p className="mt-1 text-xs text-[var(--color-text-muted)]">Change prices, adjust required fees or remove items from this draft.</p></div><span className="rounded-full bg-[var(--color-surface-muted)] px-3 py-1 text-xs text-[var(--color-text-muted)]">{lines.length} items</span></div>
              <div className="space-y-3">{lines.map((line) => <div key={line.feeItemId} className="rounded-xl border border-[var(--color-border)] p-3 sm:p-4"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="font-semibold text-sm text-[var(--color-text)]">{line.name}</p><p className="mt-0.5 text-xs text-[var(--color-text-muted)]">{line.code}</p></div><button type="button" onClick={() => setLines((current) => current.filter((item) => item.feeItemId !== line.feeItemId))} aria-label={`Remove ${line.name}`} className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-[var(--color-text-muted)] hover:bg-red-50 hover:text-red-600"><Trash2 size={16} /></button></div><div className="mt-3 grid gap-3 sm:grid-cols-[1fr_140px_140px]"><label className="text-xs font-medium text-[var(--color-text-muted)]">Amount<input value={line.amount} onChange={(event) => updateLine(line.feeItemId, { amount: event.target.value })} inputMode="decimal" className="mt-1 min-h-10 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)]" /></label><label className="text-xs font-medium text-[var(--color-text-muted)]">Quantity<input value={line.quantity} onChange={(event) => updateLine(line.feeItemId, { quantity: event.target.value })} inputMode="decimal" className="mt-1 min-h-10 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)]" /></label><label className="flex items-end gap-2 pb-2 text-xs font-medium text-[var(--color-text)]"><input type="checkbox" checked={line.isMandatory} onChange={(event) => updateLine(line.feeItemId, { isMandatory: event.target.checked })} className="accent-[var(--color-primary)]" />Required fee</label></div><label className="mt-3 block text-xs font-medium text-[var(--color-text-muted)]">Description<input value={line.description} onChange={(event) => updateLine(line.feeItemId, { description: event.target.value })} maxLength={500} className="mt-1 min-h-10 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)]" /></label></div>)}</div>
              {availableItems.length > 0 && <div className="mt-4 flex flex-col gap-2 border-t border-[var(--color-border)] pt-4 sm:flex-row"><select value={catalogueItemId} onChange={(event) => setCatalogueItemId(event.target.value)} className="min-h-11 min-w-0 flex-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)]"><option value="">Add a fee from the catalogue</option>{availableItems.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.code}</option>)}</select><button type="button" onClick={addCatalogueItem} disabled={!catalogueItemId} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] px-4 text-sm font-semibold text-[var(--color-text)] disabled:opacity-50"><Plus size={15} /> Add item</button></div>}
            </section>

            <div className="sticky bottom-3 z-20 flex flex-col-reverse gap-2 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]/95 p-3 shadow-lg backdrop-blur sm:flex-row sm:items-center sm:justify-between sm:p-4"><Link to="/finance/fee-structures" className="inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-sm font-semibold text-[var(--color-text-muted)]">Cancel</Link><button type="submit" disabled={saving || structure.status !== "DRAFT"} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 text-sm font-semibold text-[var(--color-primary-foreground)] disabled:opacity-50">{saving ? <><Loader2 size={16} className="animate-spin" /> Saving…</> : <><Save size={16} /> Save draft changes</>}</button></div>
          </form>
        </>
      )}
    </div>
  );
}
