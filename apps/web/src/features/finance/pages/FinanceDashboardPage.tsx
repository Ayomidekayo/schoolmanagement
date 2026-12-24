import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Banknote,
  BookOpenCheck,
  FileText,
  Layers3,
  PackagePlus,
  ReceiptText,
  Tags,
  Wallet,
} from "lucide-react";

import { getFeeCategories, getFeeItems, getFeeStructures } from "../api/finance.api";
import type { FeeCategory, FeeItem, FeeStructure } from "../types/finance.types";
import { getErrorMessage } from "../utils/finance.utils";

function StatCard({ label, value, detail, icon: Icon }: {
  label: string;
  value: string | number;
  detail: string;
  icon: typeof Wallet;
}) {
  return (
    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-[var(--color-text-muted)]">{label}</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-[var(--color-text)]">{value}</p>
          <p className="mt-1 text-xs text-[var(--color-text-subtle)]">{detail}</p>
        </div>
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
          <Icon size={20} />
        </span>
      </div>
    </div>
  );
}

export default function FinanceDashboardPage() {
  const [categories, setCategories] = useState<FeeCategory[]>([]);
  const [items, setItems] = useState<FeeItem[]>([]);
  const [structures, setStructures] = useState<FeeStructure[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const [categoryResult, itemResult, structureResult] = await Promise.all([
          getFeeCategories({ page: 1, pageSize: 100 }),
          getFeeItems({ page: 1, pageSize: 100 }),
          getFeeStructures({ page: 1, pageSize: 100 }),
        ]);
        if (!mounted) return;
        setCategories(categoryResult.items);
        setItems(itemResult.items);
        setStructures(structureResult.items);
      } catch (err) {
        if (mounted) setError(getErrorMessage(err, "Unable to load finance overview."));
      } finally {
        if (mounted) setLoading(false);
      }
    }
    void load();
    return () => { mounted = false; };
  }, []);

  const activeCategories = categories.filter((item) => item.isActive).length;
  const activeItems = items.filter((item) => item.isActive).length;
  const draftStructures = structures.filter((item) => item.status === "DRAFT").length;
  const publishedStructures = structures.filter((item) => item.status === "ACTIVE").length;

  const shortcuts = [
    { title: "Fee categories", description: "Organise the types of charges your school collects.", to: "/finance/fee-categories", icon: Tags },
    { title: "Fee items", description: "Create tuition, examination and custom fee items.", to: "/finance/fee-items", icon: ReceiptText },
    { title: "Fee structures", description: "Set prices by academic period and student group.", to: "/finance/fee-structures", icon: Layers3 },
  ];

  return (
    <div className="space-y-7 pb-10">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-primary)]">Finance & bursary</p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">Financial workspace</h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--color-text-muted)]">Set up the school's charges and academic fee schedules. Billing, payment collection and expense reporting will connect to this foundation.</p>
        </div>
        <Link to="/finance/fee-structures/new" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--color-primary-foreground)] shadow-sm transition hover:opacity-90">
          <PackagePlus size={17} /> Create fee structure
        </Link>
      </div>

      {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">{error}</div>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Active categories" value={loading ? "—" : activeCategories} detail="Fee classification groups" icon={Tags} />
        <StatCard label="Active fee items" value={loading ? "—" : activeItems} detail="Reusable school charges" icon={ReceiptText} />
        <StatCard label="Draft structures" value={loading ? "—" : draftStructures} detail="Awaiting review or publishing" icon={FileText} />
        <StatCard label="Published structures" value={loading ? "—" : publishedStructures} detail="Available for billing setup" icon={BookOpenCheck} />
      </div>

      <section>
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-[var(--color-text)]">Fee setup</h2>
            <p className="mt-1 text-sm text-[var(--color-text-muted)]">Build your school's fee catalogue and pricing rules.</p>
          </div>
          <span className="hidden text-xs text-[var(--color-text-subtle)] sm:inline">Configuration overview</span>
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          {shortcuts.map(({ title, description, to, icon: Icon }) => (
            <Link key={to} to={to} className="group rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[var(--color-primary)]/40 hover:shadow-md">
              <div className="flex items-start justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]"><Icon size={20} /></span>
                <ArrowRight size={18} className="text-[var(--color-text-subtle)] transition group-hover:translate-x-1 group-hover:text-[var(--color-primary)]" />
              </div>
              <h3 className="mt-5 font-semibold text-[var(--color-text)]">{title}</h3>
              <p className="mt-1.5 text-sm leading-6 text-[var(--color-text-muted)]">{description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface-muted)]/50 p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--color-surface)] text-[var(--color-primary)]"><Banknote size={19} /></span>
          <div>
            <h2 className="font-semibold text-[var(--color-text)]">Next: invoices and collections</h2>
            <p className="mt-1 text-sm leading-6 text-[var(--color-text-muted)]">This first frontend milestone manages fee categories, fee items and fee structures. It does not yet display collected revenue or outstanding receivables because invoice and confirmed-payment workflows have not been connected.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
