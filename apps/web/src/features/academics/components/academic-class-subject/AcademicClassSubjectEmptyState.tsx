import {
  BookOpenCheck,
  Plus,
  SearchX,
} from "lucide-react";

interface AcademicClassSubjectEmptyStateProps {
  onCreate: () => void;
}

export default function AcademicClassSubjectEmptyState({
  onCreate,
}: AcademicClassSubjectEmptyStateProps) {
  return (
    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-12 shadow-sm">
      <div className="mx-auto flex max-w-lg flex-col items-center text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
          <BookOpenCheck className="h-7 w-7" />
        </div>

        <h3 className="mt-5 text-lg font-semibold text-[var(--color-text)]">
          No subject assignments found
        </h3>

        <p className="mt-2 text-sm leading-6 text-[var(--color-text-muted)]">
          No subjects have been assigned to classes yet,
          or your current filters did not return any
          assignments.
        </p>

        <button
          type="button"
          onClick={onCreate}
          className="mt-6 inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/30"
        >
          <Plus className="h-4 w-4" />

          Assign a Subject
        </button>
      </div>
    </div>
  );
}