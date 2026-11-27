import { GraduationCap, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface AcademicClassEmptyStateProps {
  hasFilters?: boolean;
}

export default function AcademicClassEmptyState({
  hasFilters = false,
}: AcademicClassEmptyStateProps) {
  const navigate = useNavigate();

  return (
    <div className="rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-12 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-primary-soft)]">
        <GraduationCap className="h-6 w-6 text-[var(--color-primary)]" />
      </div>

      <h3 className="mt-4 font-semibold text-[var(--color-text)]">
        {hasFilters ? "No classes found" : "No academic classes yet"}
      </h3>

      <p className="mx-auto mt-2 max-w-md text-sm text-[var(--color-text-muted)]">
        {hasFilters
          ? "Try adjusting your search or filters to find the class you're looking for."
          : "Create your first academic class to start organizing students and sections."}
      </p>

      {!hasFilters && (
        <button
          type="button"
          onClick={() => navigate("/classes/new")}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          Create Class
        </button>
      )}
    </div>
  );
}