import { AlertCircle, RefreshCw } from "lucide-react";

interface Props {
  message?: string;
  onRetry: () => void;
}

export function ClassSubjectErrorState({
  message = "We couldn't load class-subject assignments.",
  onRetry,
}: Props) {
  return (
    <div className="rounded-2xl border border-red-500/20 bg-[var(--color-surface)] px-6 py-12 text-center shadow-sm">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10 text-red-500">
        <AlertCircle className="h-6 w-6" />
      </div>

      <h3 className="mt-4 font-semibold text-[var(--color-text)]">
        Something went wrong
      </h3>

      <p className="mx-auto mt-2 max-w-md text-sm text-[var(--color-text-muted)]">
        {message}
      </p>

      <button
        type="button"
        onClick={onRetry}
        className="mt-5 inline-flex items-center gap-2 rounded-xl border border-[var(--color-border)] px-4 py-2 text-sm font-semibold text-[var(--color-text)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
      >
        <RefreshCw className="h-4 w-4" />
        Try again
      </button>
    </div>
  );
}