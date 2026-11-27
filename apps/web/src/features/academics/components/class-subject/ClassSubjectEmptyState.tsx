import { BookOpenCheck } from "lucide-react";

interface Props {
  onCreate: () => void;
}

export function ClassSubjectEmptyState({ onCreate }: Props) {
  return (
    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-14 text-center shadow-sm">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
        <BookOpenCheck className="h-7 w-7" />
      </div>

      <h3 className="mt-5 text-lg font-semibold text-[var(--color-text)]">
        No class-subject assignments
      </h3>

      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[var(--color-text-muted)]">
        Assign subjects to classes and optionally assign the teacher responsible
        for teaching each subject.
      </p>

      <button
        type="button"
        onClick={onCreate}
        className="mt-6 rounded-xl bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
      >
        Create Assignment
      </button>
    </div>
  );
}