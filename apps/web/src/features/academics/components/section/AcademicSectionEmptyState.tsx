import {
  Layers3,
  Plus,
  SearchX,
} from "lucide-react";

interface AcademicSectionEmptyStateProps {
  hasFilters: boolean;
  onCreate: () => void;
}

export function AcademicSectionEmptyState({
  hasFilters,
  onCreate,
}: AcademicSectionEmptyStateProps) {
  if (hasFilters) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-card px-6 py-14 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <SearchX className="h-6 w-6" />
        </div>

        <h2 className="mt-4 text-lg font-semibold">
          No sections found
        </h2>

        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          No sections match your current search
          and filters. Try adjusting your filters
          or search terms.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-dashed border-border bg-card px-6 py-14 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Layers3 className="h-6 w-6" />
      </div>

      <h2 className="mt-4 text-lg font-semibold">
        No sections yet
      </h2>

      <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
        Create your first class section to start
        organizing students within your academic
        classes.
      </p>

      <button
        type="button"
        onClick={onCreate}
        className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90"
      >
        <Plus className="h-4 w-4" />
        Create Section
      </button>
    </div>
  );
}