import {
  AlertCircle,
  RefreshCw,
} from 'lucide-react'

interface AcademicLevelErrorStateProps {
  onRetry: () => void
}

export default function AcademicLevelErrorState({
  onRetry,
}: AcademicLevelErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-14 text-center shadow-sm">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10">
        <AlertCircle className="h-5 w-5 text-red-500" />
      </div>

      <h3 className="mt-4 text-base font-semibold text-[var(--color-text)]">
        Unable to load academic levels
      </h3>

      <p className="mt-1 max-w-md text-sm text-[var(--color-text-muted)]">
        Something went wrong while loading the
        academic levels. Please try again.
      </p>

      <button
        type="button"
        onClick={onRetry}
        className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 text-sm font-semibold text-white transition hover:opacity-90"
      >
        <RefreshCw className="h-4 w-4" />
        Try again
      </button>
    </div>
  )
}