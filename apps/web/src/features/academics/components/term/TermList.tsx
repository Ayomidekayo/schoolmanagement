import {
  Edit3,
  Plus,
  Trash2,
} from "lucide-react";
import { motion } from "framer-motion";
import type { AcademicTerm } from "../../types/academic.types";

interface TermListProps {
  terms: AcademicTerm[];
  onAdd: () => void;
  onEdit: (term: AcademicTerm) => void;
  onDelete: (term: AcademicTerm) => void;
}

function formatDate(
  date: string | null | undefined,
): string {
  if (!date) {
    return "Not set";
  }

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
  variant,
  label,
}: {
  variant: "current" | "inactive";
  label: string;
}) {
  const styles = {
    current:
      "bg-[var(--color-primary-soft)] text-[var(--color-primary)]",
    inactive:
      "bg-slate-500/10 text-[var(--color-text-muted)]",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${styles[variant]}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          variant === "current"
            ? "bg-[var(--color-primary)]"
            : "bg-[var(--color-text-muted)]"
        }`}
      />

      {label}
    </span>
  );
}

export default function TermList({
  terms,
  onAdd,
  onEdit,
  onDelete,
}: TermListProps) {
  return (
    <section className="space-y-3">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-[var(--color-text)]">
            Academic Terms
          </h2>

          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            Manage the terms that belong to this academic session.
          </p>
        </div>

        <button
          type="button"
          onClick={onAdd}
          className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 active:scale-[0.98] sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          Add term
        </button>
      </div>

      {/* Empty state */}
      {terms.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-primary-soft)]">
            <Plus className="h-5 w-5 text-[var(--color-primary)]" />
          </div>

          <h3 className="mt-4 text-sm font-semibold text-[var(--color-text)]">
            No terms added yet
          </h3>

          <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-[var(--color-text-muted)]">
            Add the first academic term to this session to begin
            configuring its academic calendar.
          </p>

          <button
            type="button"
            onClick={onAdd}
            className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] px-4 text-sm font-semibold text-[var(--color-text)] transition hover:bg-[var(--color-primary-soft)]"
          >
            <Plus className="h-4 w-4" />
            Add first term
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {terms.map((term, index) => (
            <motion.div
              key={term.id}
              initial={{
                opacity: 0,
                y: 8,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: 0.22,
                delay: index * 0.04,
              }}
              className="group rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 transition hover:border-[var(--color-primary)]/30 hover:shadow-sm"
            >
              <div className="flex items-start gap-3">
                {/* Sequence */}
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-sm font-bold text-[var(--color-primary)]">
                  {String(term.sequence).padStart(2, "0")}
                </div>

                {/* Content */}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-bold text-[var(--color-text)]">
                      {term.name}
                    </h3>

                    {term.isCurrent && (
                      <StatusBadge
                        variant="current"
                        label="Current"
                      />
                    )}

                    {!term.isActive && (
                      <StatusBadge
                        variant="inactive"
                        label="Inactive"
                      />
                    )}
                  </div>

                  <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--color-text-muted)]">
                    <span>
                      {formatDate(term.startDate)}
                    </span>

                    <span aria-hidden="true">
                      →
                    </span>

                    <span>
                      {formatDate(term.endDate)}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onEdit(term)}
                    className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--color-text-muted)] transition hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-text)]"
                    aria-label={`Edit ${term.name}`}
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onDelete(term)}
                    className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--color-text-muted)] transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30"
                    aria-label={`Delete ${term.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </section>
  );
}