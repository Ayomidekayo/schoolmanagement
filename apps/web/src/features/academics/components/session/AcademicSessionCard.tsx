import {
  CalendarDays,
  ChevronRight,
  CircleCheck,
  Clock3,
  Eye,
  Pencil,
} from "lucide-react";

import { motion, type Variants } from "framer-motion";

import type { AcademicSession } from "../../types/academic.types";

interface AcademicSessionCardProps {
  session: AcademicSession;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

const cardVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 8,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.22,
      ease: "easeOut",
    },
  },
};

function formatDate(
  date: string | null | undefined,
): string {
  if (!date) return "Not set";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Invalid date";
  }

  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsedDate);
}

function StatusBadge({
  isCurrent,
  isActive,
}: {
  isCurrent: boolean;
  isActive: boolean;
}) {
  if (isCurrent) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-primary-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--color-primary)]">
        <CircleCheck className="h-3 w-3" />
        Current
      </span>
    );
  }

  if (isActive) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
        <span className="h-1.5 w-1.5 rounded-full bg-current" />
        Active
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-500/10 px-2.5 py-1 text-[11px] font-semibold text-[var(--color-text-muted)]">
      <Clock3 className="h-3 w-3" />
      Inactive
    </span>
  );
}

export default function AcademicSessionCard({
  session,
  onView,
  onEdit,
}: AcademicSessionCardProps) {
  const termCount =
    session._count?.terms ??
    session.terms?.length ??
    0;

  return (
    <motion.article
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm"
    >
      {/* Top */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)]">
              <CalendarDays className="h-4.5 w-4.5 text-[var(--color-primary)]" />
            </div>

            <div className="min-w-0">
              <h3 className="truncate text-sm font-bold text-[var(--color-text)]">
                {session.name}
              </h3>

              {session.campus && (
                <p className="mt-0.5 truncate text-xs text-[var(--color-text-muted)]">
                  {session.campus.name}
                </p>
              )}
            </div>
          </div>

          <StatusBadge
            isCurrent={session.isCurrent}
            isActive={session.isActive}
          />
        </div>

        {/* Details */}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <div className="rounded-xl bg-[var(--color-primary-soft)]/40 p-3">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
              Start
            </p>

            <p className="mt-1 text-xs font-semibold text-[var(--color-text)]">
              {formatDate(session.startDate)}
            </p>
          </div>

          <div className="rounded-xl bg-[var(--color-primary-soft)]/40 p-3">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
              End
            </p>

            <p className="mt-1 text-xs font-semibold text-[var(--color-text)]">
              {formatDate(session.endDate)}
            </p>
          </div>
        </div>

        {/* Terms */}
        <div className="mt-3 flex items-center justify-between rounded-xl border border-[var(--color-border)] px-3 py-2.5">
          <span className="text-xs text-[var(--color-text-muted)]">
            Academic terms
          </span>

          <span className="text-xs font-semibold text-[var(--color-text)]">
            {termCount}{" "}
            {termCount === 1 ? "term" : "terms"}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 border-t border-[var(--color-border)] p-3">
        <button
          type="button"
          onClick={onView}
          className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-xs font-semibold text-[var(--color-text)] transition hover:border-[var(--color-primary)]/30 hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary)] active:scale-[0.98]"
        >
          <Eye className="h-3.5 w-3.5" />
          View
          <ChevronRight className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={onEdit}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--color-border)] text-[var(--color-text-muted)] transition hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary)]"
          aria-label={`Edit ${session.name}`}
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>
      </div>
    </motion.article>
  );
}