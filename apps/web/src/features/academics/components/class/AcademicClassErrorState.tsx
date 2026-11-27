import { AlertCircle, RefreshCcw } from "lucide-react";

interface AcademicClassErrorStateProps {
  message?: string;
  onRetry: () => void;
}

export default function AcademicClassErrorState({
  message = "We couldn't load the academic classes.",
  onRetry,
}: AcademicClassErrorStateProps) {
  return (
    <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center dark:border-red-500/20 dark:bg-red-500/5">
      <AlertCircle className="mx-auto h-8 w-8 text-red-500" />

      <h3 className="mt-3 font-semibold text-[var(--color-text)]">
        Something went wrong
      </h3>

      <p className="mx-auto mt-1 max-w-md text-sm text-[var(--color-text-muted)]">
        {message}
      </p>

      <button
        type="button"
        onClick={onRetry}
        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-90"
      >
        <RefreshCcw className="h-4 w-4" />
        Try again
      </button>
    </div>
  );
}