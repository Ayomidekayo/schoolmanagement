import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Plus, Search, ReceiptText, Pencil, Power, Trash2, X } from "lucide-react";

import { createFeeItem, deleteFeeItem, getFeeCategories, getFeeItems, updateFeeItem } from "../api/finance.api";
import type { FeeBillingFrequency, FeeBillingParty, FeeCategory, FeeItem } from "../types/finance.types";
import { formatMoney, getErrorMessage, titleCase } from "../utils/finance.utils";

const frequencies: FeeBillingFrequency[] = ["ONE_TIME", "PER_TERM", "PER_SESSION", "MONTHLY", "ANNUAL", "CUSTOM"];
const initialForm = {
  categoryId: "",
  name: "",
  code: "",
  description: "",
  defaultAmount: "",
  billingFrequency: "PER_TERM" as FeeBillingFrequency,
  billingParty: "STUDENT" as FeeBillingParty,
  isMandatory: true,
  isRefundable: false,
  allowDiscount: true,
};

export default function FeeItemsPage() {
  const [items, setItems] = useState<FeeItem[]>([]);
  const [categories, setCategories] = useState<FeeCategory[]>([]);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<FeeItem | null>(null);
  const [form, setForm] = useState(initialForm);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await getFeeItems({ search: search.trim() || undefined, categoryId: categoryFilter || undefined, page: 1, pageSize: 100 });
      setItems(result.items);
    } catch (err) { setError(getErrorMessage(err, "Unable to load fee items.")); }
    finally { setLoading(false); }
  }, [search, categoryFilter]);

  useEffect(() => {
    let mounted = true;
    getFeeCategories({ isActive: true, page: 1, pageSize: 100 })
      .then((result) => { if (mounted) setCategories(result.items); })
      .catch((err) => { if (mounted) setError(getErrorMessage(err, "Unable to load fee categories.")); });
    return () => { mounted = false; };
  }, []);
  useEffect(() => { void load(); }, [load]);

  function openCreate() {
    setEditing(null);
    setForm({ ...initialForm, categoryId: categories[0]?.id ?? "" });
    setError("");
    setModalOpen(true);
  }

  function openEdit(item: FeeItem) {
    setEditing(item);
    setForm({
      categoryId: item.categoryId,
      name: item.name,
      code: item.code,
      description: item.description ?? "",
      defaultAmount: item.defaultAmount,
      billingFrequency: item.billingFrequency,
      billingParty: item.billingParty,
      isMandatory: item.isMandatory,
      isRefundable: item.isRefundable,
      allowDiscount: item.allowDiscount,
    });
    setError("");
    setModalOpen(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const input = {
        ...form,
        name: form.name.trim(),
        code: form.code.trim().toUpperCase(),
        description: form.description.trim() || null,
        defaultAmount: form.defaultAmount.trim(),
      };
      if (editing) {
        await updateFeeItem(editing.id, input);
      } else {
        await createFeeItem(input);
      }
      setModalOpen(false);
      setNotice(editing ? "Fee item updated." : "Fee item created.");
      await load();
    } catch (err) { setError(getErrorMessage(err, "Unable to save this fee item.")); }
    finally { setSaving(false); }
  }

  async function toggleActive(item: FeeItem) {
    setError("");
    try {
      await updateFeeItem(item.id, { isActive: !item.isActive });
      setNotice(`${item.name} ${item.isActive ? "deactivated" : "activated"}.`);
      await load();
    } catch (err) { setError(getErrorMessage(err)); }
  }

  async function remove(item: FeeItem) {
    if (!window.confirm(`Delete "${item.name}"? Items already used in fee structures or financial records cannot be deleted.`)) return;
    setError("");
    try {
      await deleteFeeItem(item.id);
      setNotice("Fee item deleted.");
      await load();
    } catch (err) { setError(getErrorMessage(err)); }
  }

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link to="/finance" className="mb-3 inline-flex items-center gap-2 text-sm text-[var(--color-text-muted)] hover:text-[var(--color-primary)]"><ArrowLeft size={15} /> Finance</Link>
          <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]"><ReceiptText size={20} /></span><div><h1 className="text-2xl font-bold tracking-tight text-[var(--color-text)]">Fee items</h1><p className="mt-1 text-sm text-[var(--color-text-muted)]">Create reusable charges and set their default amounts and billing rules.</p></div></div>
        </div>
        <button onClick={openCreate} disabled={categories.length === 0} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--color-primary-foreground)] hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"><Plus size={17} /> Add fee item</button>
      </div>

      {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">{error}</div>}
      {notice && <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300"><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Dismiss notification"><X size={16} /></button></div>}

      {categories.length === 0 && !loading && <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-300">Create an active fee category before adding fee items. <Link to="/finance/fee-categories" className="font-semibold underline">Manage categories</Link>.</div>}

      <div className="flex flex-col gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 lg:flex-row lg:items-center">
        <div className="relative flex-1"><Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-subtle)]" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search fee items" className="min-h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] pl-10 pr-3 text-sm outline-none focus:border-[var(--color-primary)]" /></div>
        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="min-h-11 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)]"><option value="">All categories</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select>
        <p className="text-xs text-[var(--color-text-subtle)]">{items.length} fee items shown</p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
        <div className="hidden grid-cols-[minmax(0,1.3fr)_minmax(120px,.8fr)_130px_130px_100px_120px] gap-4 border-b border-[var(--color-border)] bg-[var(--color-surface-muted)] px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-subtle)] xl:grid"><span>Fee item</span><span>Category</span><span>Default amount</span><span>Frequency</span><span>Status</span><span className="text-right">Actions</span></div>
        {loading ? <div className="p-10 text-center text-sm text-[var(--color-text-muted)]">Loading fee items…</div> : items.length === 0 ? <div className="p-10 text-center"><ReceiptText className="mx-auto text-[var(--color-text-subtle)]" size={28} /><p className="mt-3 font-medium text-[var(--color-text)]">No fee items found</p><p className="mt-1 text-sm text-[var(--color-text-muted)]">Create a reusable charge such as tuition, examination or PTA fees.</p></div> : <div className="divide-y divide-[var(--color-border)]">{items.map((item) => <div key={item.id} className="grid gap-3 px-5 py-4 xl:grid-cols-[minmax(0,1.3fr)_minmax(120px,.8fr)_130px_130px_100px_120px] xl:items-center xl:gap-4"><div className="min-w-0"><p className="truncate text-sm font-semibold text-[var(--color-text)]">{item.name}</p><p className="mt-1 text-xs text-[var(--color-text-muted)]">{item.code} · {item.billingParty.toLowerCase()} billed</p></div><div className="text-sm text-[var(--color-text-muted)]">{item.category?.name ?? categories.find((c) => c.id === item.categoryId)?.name ?? "—"}</div><div className="text-sm font-semibold text-[var(--color-text)]">{formatMoney(item.defaultAmount, item.currencyCode || "NGN")}</div><div className="text-sm text-[var(--color-text-muted)]">{titleCase(item.billingFrequency)}</div><div><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${item.isActive ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300" : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"}`}>{item.isActive ? "Active" : "Inactive"}</span></div><div className="flex items-center gap-1 xl:justify-end"><button title="Edit fee item" onClick={() => openEdit(item)} className="grid h-9 w-9 place-items-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-primary)]"><Pencil size={16} /></button><button title={item.isActive ? "Deactivate" : "Activate"} onClick={() => void toggleActive(item)} className="grid h-9 w-9 place-items-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)]"><Power size={16} /></button><button title="Delete fee item" onClick={() => void remove(item)} className="grid h-9 w-9 place-items-center rounded-lg text-[var(--color-text-muted)] hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30"><Trash2 size={16} /></button></div></div>)}</div>}
      </div>

      {modalOpen && <div className="fixed inset-0 z-[80] flex items-end justify-center bg-slate-950/45 p-0 backdrop-blur-sm sm:items-center sm:p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setModalOpen(false); }}><section role="dialog" aria-modal="true" aria-labelledby="fee-item-modal-title" className="max-h-[94dvh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-2xl sm:rounded-2xl sm:p-6"><div className="mb-5 flex items-start justify-between"><div><h2 id="fee-item-modal-title" className="text-lg font-bold text-[var(--color-text)]">{editing ? "Edit fee item" : "Create fee item"}</h2><p className="mt-1 text-sm text-[var(--color-text-muted)]">The default amount can later be overridden by a fee structure.</p></div><button onClick={() => setModalOpen(false)} className="grid h-9 w-9 place-items-center rounded-lg hover:bg-[var(--color-surface-muted)]" aria-label="Close"><X size={18} /></button></div>
        <form onSubmit={handleSubmit} className="space-y-4"><div className="grid gap-4 sm:grid-cols-2"><div className="sm:col-span-2"><label className="mb-1.5 block text-sm font-medium text-[var(--color-text)]">Fee category *</label><select required disabled={Boolean(editing)} value={form.categoryId} onChange={(e) => setForm((v) => ({ ...v, categoryId: e.target.value }))} className="min-h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm outline-none focus:border-[var(--color-primary)]"><option value="">Select a category</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select>{editing && <p className="mt-1 text-xs text-[var(--color-text-subtle)]">Category reassignment is disabled in this first version.</p>}</div><div><label className="mb-1.5 block text-sm font-medium text-[var(--color-text)]">Fee name *</label><input required minLength={2} maxLength={100} value={form.name} onChange={(e) => setForm((v) => ({ ...v, name: e.target.value }))} placeholder="e.g. Tuition Fee" className="min-h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm outline-none focus:border-[var(--color-primary)]" /></div><div><label className="mb-1.5 block text-sm font-medium text-[var(--color-text)]">Unique code *</label><input required minLength={2} maxLength={40} value={form.code} onChange={(e) => setForm((v) => ({ ...v, code: e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, "") }))} placeholder="e.g. TUITION" className="min-h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm uppercase outline-none focus:border-[var(--color-primary)]" /></div><div><label className="mb-1.5 block text-sm font-medium text-[var(--color-text)]">Default amount *</label><input required inputMode="decimal" pattern="(?:0|[1-9][0-9]*)(?:\.[0-9]{1,2})?" value={form.defaultAmount} onChange={(e) => setForm((v) => ({ ...v, defaultAmount: e.target.value }))} placeholder="120000.00" className="min-h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm outline-none focus:border-[var(--color-primary)]" /><p className="mt-1 text-xs text-[var(--color-text-subtle)]">Enter a decimal amount. Currency follows school settings.</p></div><div><label className="mb-1.5 block text-sm font-medium text-[var(--color-text)]">Billing frequency *</label><select value={form.billingFrequency} onChange={(e) => setForm((v) => ({ ...v, billingFrequency: e.target.value as FeeBillingFrequency }))} className="min-h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm outline-none focus:border-[var(--color-primary)]">{frequencies.map((frequency) => <option key={frequency} value={frequency}>{titleCase(frequency)}</option>)}</select></div><div><label className="mb-1.5 block text-sm font-medium text-[var(--color-text)]">Who is billed? *</label><select value={form.billingParty} onChange={(e) => setForm((v) => ({ ...v, billingParty: e.target.value as FeeBillingParty }))} className="min-h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm outline-none focus:border-[var(--color-primary)]"><option value="STUDENT">Student</option><option value="PARENT">Parent / guardian</option></select></div><div className="sm:col-span-2"><label className="mb-1.5 block text-sm font-medium text-[var(--color-text)]">Description</label><textarea rows={2} maxLength={500} value={form.description} onChange={(e) => setForm((v) => ({ ...v, description: e.target.value }))} placeholder="Describe what this fee covers" className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 text-sm outline-none focus:border-[var(--color-primary)]" /></div></div>
          <div className="grid gap-3 rounded-xl border border-[var(--color-border)] p-4 sm:grid-cols-3"><label className="flex items-center gap-2 text-sm text-[var(--color-text)]"><input type="checkbox" checked={form.isMandatory} onChange={(e) => setForm((v) => ({ ...v, isMandatory: e.target.checked }))} className="h-4 w-4 accent-[var(--color-primary)]" /> Mandatory fee</label><label className="flex items-center gap-2 text-sm text-[var(--color-text)]"><input type="checkbox" checked={form.isRefundable} onChange={(e) => setForm((v) => ({ ...v, isRefundable: e.target.checked }))} className="h-4 w-4 accent-[var(--color-primary)]" /> Refundable</label><label className="flex items-center gap-2 text-sm text-[var(--color-text)]"><input type="checkbox" checked={form.allowDiscount} onChange={(e) => setForm((v) => ({ ...v, allowDiscount: e.target.checked }))} className="h-4 w-4 accent-[var(--color-primary)]" /> Allow discounts</label></div>
          {error && <p className="text-sm text-red-600">{error}</p>}<div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end"><button type="button" onClick={() => setModalOpen(false)} className="min-h-11 rounded-xl border border-[var(--color-border)] px-4 text-sm font-semibold text-[var(--color-text-muted)]">Cancel</button><button disabled={saving} className="min-h-11 rounded-xl bg-[var(--color-primary)] px-5 text-sm font-semibold text-[var(--color-primary-foreground)] disabled:opacity-60">{saving ? "Saving…" : editing ? "Save changes" : "Create fee item"}</button></div>
        </form></section></div>}
    </div>
  );
}
