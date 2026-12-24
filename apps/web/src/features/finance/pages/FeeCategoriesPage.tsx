import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Plus, Search, Tags, Pencil, Power, Trash2, X } from "lucide-react";

import { createFeeCategory, deleteFeeCategory, getFeeCategories, updateFeeCategory } from "../api/finance.api";
import type { FeeCategory } from "../types/finance.types";
import { getErrorMessage } from "../utils/finance.utils";

const initialForm = { name: "", code: "", description: "", sortOrder: "0" };

export default function FeeCategoriesPage() {
  const [items, setItems] = useState<FeeCategory[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<FeeCategory | null>(null);
  const [form, setForm] = useState(initialForm);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await getFeeCategories({ search: search.trim() || undefined, page: 1, pageSize: 100 });
      setItems(result.items);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to load fee categories."));
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => { void load(); }, [load]);

  function openCreate() {
    setEditing(null);
    setForm(initialForm);
    setError("");
    setModalOpen(true);
  }

  function openEdit(category: FeeCategory) {
    setEditing(category);
    setForm({ name: category.name, code: category.code, description: category.description ?? "", sortOrder: String(category.sortOrder ?? 0) });
    setError("");
    setModalOpen(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const input = {
        name: form.name.trim(),
        code: form.code.trim().toUpperCase(),
        description: form.description.trim() || null,
        sortOrder: Number(form.sortOrder),
      };
      if (editing) await updateFeeCategory(editing.id, input);
      else await createFeeCategory(input);
      setModalOpen(false);
      setNotice(editing ? "Fee category updated." : "Fee category created.");
      await load();
    } catch (err) {
      setError(getErrorMessage(err, "Unable to save this category."));
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(category: FeeCategory) {
    setError("");
    try {
      await updateFeeCategory(category.id, { isActive: !category.isActive });
      setNotice(`${category.name} ${category.isActive ? "deactivated" : "activated"}.`);
      await load();
    } catch (err) { setError(getErrorMessage(err)); }
  }

  async function remove(category: FeeCategory) {
    if (!window.confirm(`Delete "${category.name}"? This is only possible when no fee items are linked to it.`)) return;
    setError("");
    try {
      await deleteFeeCategory(category.id);
      setNotice("Fee category deleted.");
      await load();
    } catch (err) { setError(getErrorMessage(err)); }
  }

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link to="/finance" className="mb-3 inline-flex items-center gap-2 text-sm text-[var(--color-text-muted)] hover:text-[var(--color-primary)]"><ArrowLeft size={15} /> Finance</Link>
          <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]"><Tags size={20} /></span><div><h1 className="text-2xl font-bold tracking-tight text-[var(--color-text)]">Fee categories</h1><p className="mt-1 text-sm text-[var(--color-text-muted)]">Organise fees into groups such as tuition, administration and activities.</p></div></div>
        </div>
        <button onClick={openCreate} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--color-primary-foreground)] hover:opacity-90"><Plus size={17} /> Add category</button>
      </div>

      {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">{error}</div>}
      {notice && <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300"><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Dismiss notification"><X size={16} /></button></div>}

      <div className="flex flex-col gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1"><Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-subtle)]" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search categories by name, code or description" className="min-h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] pl-10 pr-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)]" /></div>
        <p className="text-xs text-[var(--color-text-subtle)]">{items.length} categories shown</p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
        <div className="hidden grid-cols-[minmax(0,1.4fr)_minmax(100px,.7fr)_100px_110px_130px] gap-4 border-b border-[var(--color-border)] bg-[var(--color-surface-muted)] px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-subtle)] md:grid"><span>Category</span><span>Code</span><span>Fee items</span><span>Status</span><span className="text-right">Actions</span></div>
        {loading ? <div className="p-10 text-center text-sm text-[var(--color-text-muted)]">Loading fee categories…</div> : items.length === 0 ? <div className="p-10 text-center"><Tags className="mx-auto text-[var(--color-text-subtle)]" size={28} /><p className="mt-3 font-medium text-[var(--color-text)]">No fee categories found</p><p className="mt-1 text-sm text-[var(--color-text-muted)]">Create your first category to organise school charges.</p></div> : <div className="divide-y divide-[var(--color-border)]">{items.map((category) => <div key={category.id} className="grid gap-3 px-5 py-4 md:grid-cols-[minmax(0,1.4fr)_minmax(100px,.7fr)_100px_110px_130px] md:items-center md:gap-4"><div className="min-w-0"><p className="truncate text-sm font-semibold text-[var(--color-text)]">{category.name}</p><p className="mt-1 line-clamp-1 text-xs text-[var(--color-text-muted)]">{category.description || "No description"}</p></div><div className="text-xs font-medium text-[var(--color-text-muted)]">{category.code}</div><div className="text-sm text-[var(--color-text)]">{category._count?.feeItems ?? 0}</div><div><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${category.isActive ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300" : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"}`}>{category.isActive ? "Active" : "Inactive"}</span></div><div className="flex items-center gap-1 md:justify-end"><button title="Edit category" onClick={() => openEdit(category)} className="grid h-9 w-9 place-items-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-primary)]"><Pencil size={16} /></button><button title={category.isActive ? "Deactivate" : "Activate"} onClick={() => void toggleActive(category)} className="grid h-9 w-9 place-items-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)]"><Power size={16} /></button><button title="Delete category" onClick={() => void remove(category)} className="grid h-9 w-9 place-items-center rounded-lg text-[var(--color-text-muted)] hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30"><Trash2 size={16} /></button></div></div>)}</div>}
      </div>

      {modalOpen && <div className="fixed inset-0 z-[80] flex items-end justify-center bg-slate-950/45 p-0 backdrop-blur-sm sm:items-center sm:p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setModalOpen(false); }}><section role="dialog" aria-modal="true" aria-labelledby="fee-category-modal-title" className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-2xl sm:rounded-2xl sm:p-6"><div className="mb-5 flex items-start justify-between"><div><h2 id="fee-category-modal-title" className="text-lg font-bold text-[var(--color-text)]">{editing ? "Edit fee category" : "Create fee category"}</h2><p className="mt-1 text-sm text-[var(--color-text-muted)]">Use a clear name and a unique code for this school.</p></div><button onClick={() => setModalOpen(false)} className="grid h-9 w-9 place-items-center rounded-lg hover:bg-[var(--color-surface-muted)]" aria-label="Close"><X size={18} /></button></div><form onSubmit={handleSubmit} className="space-y-4"><div><label className="mb-1.5 block text-sm font-medium text-[var(--color-text)]">Category name *</label><input required minLength={2} maxLength={80} value={form.name} onChange={(e) => setForm((v) => ({ ...v, name: e.target.value }))} placeholder="e.g. Tuition Fees" className="min-h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm outline-none focus:border-[var(--color-primary)]" /></div><div><label className="mb-1.5 block text-sm font-medium text-[var(--color-text)]">Category code *</label><input required minLength={2} maxLength={30} value={form.code} onChange={(e) => setForm((v) => ({ ...v, code: e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, "") }))} placeholder="e.g. TUITION" className="min-h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm uppercase outline-none focus:border-[var(--color-primary)]" /><p className="mt-1 text-xs text-[var(--color-text-subtle)]">Use letters, numbers, underscores or hyphens.</p></div><div><label className="mb-1.5 block text-sm font-medium text-[var(--color-text)]">Description</label><textarea rows={3} maxLength={500} value={form.description} onChange={(e) => setForm((v) => ({ ...v, description: e.target.value }))} placeholder="What fees belong in this category?" className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 text-sm outline-none focus:border-[var(--color-primary)]" /></div><div><label className="mb-1.5 block text-sm font-medium text-[var(--color-text)]">Display order</label><input type="number" min="0" max="10000" value={form.sortOrder} onChange={(e) => setForm((v) => ({ ...v, sortOrder: e.target.value }))} className="min-h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm outline-none focus:border-[var(--color-primary)]" /></div>{error && <p className="text-sm text-red-600">{error}</p>}<div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end"><button type="button" onClick={() => setModalOpen(false)} className="min-h-11 rounded-xl border border-[var(--color-border)] px-4 text-sm font-semibold text-[var(--color-text-muted)]">Cancel</button><button disabled={saving} className="min-h-11 rounded-xl bg-[var(--color-primary)] px-5 text-sm font-semibold text-[var(--color-primary-foreground)] disabled:opacity-60">{saving ? "Saving…" : editing ? "Save changes" : "Create category"}</button></div></form></section></div>}
    </div>
  );
}
