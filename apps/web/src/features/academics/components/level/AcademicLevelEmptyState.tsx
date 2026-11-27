import { Layers3, Plus } from 'lucide-react'

interface AcademicLevelEmptyStateProps {
  hasSearch: boolean
  onCreate: () => void
}

export default function AcademicLevelEmptyState({
  hasSearch,
  onCreate,
}: AcademicLevelEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-16 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--color-primary-soft)]">
        <Layers3 className="h-6 w-6 text-[var(--color-primary)]" />
      </div>

      <h3 className="mt-4 text-base font-semibold text-[var(--color-text)]">
        {hasSearch
          ? 'No academic levels found'
          : 'No academic levels yet'}
      </h3>

      <p className="mt-1 max-w-md text-sm leading-6 text-[var(--color-text-muted)]">
        {hasSearch
          ? 'Try adjusting your search or filters.'
          : 'Create your first academic level to start organizing classes.'}
      </p>

      {!hasSearch && (
        <button
          type="button"
          onClick={onCreate}
          className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 text-sm font-semibold text-white transition hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          New level
        </button>
      )}
    </div>
  )
}