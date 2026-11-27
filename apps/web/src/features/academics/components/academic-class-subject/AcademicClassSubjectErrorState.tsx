import {
  AlertCircle,
  RefreshCw,
} from "lucide-react";

interface AcademicClassSubjectErrorStateProps {
  message?: string;
  onRetry: () => void;
}

export default function AcademicClassSubjectErrorState({
  message = "Unable to load class subject assignments.",
  onRetry,
}: AcademicClassSubjectErrorStateProps) {
  return (
    <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6 shadow-sm">
      <div className="mx-auto flex max-w-lg flex-col items-center text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-500/10 text-red-600">
          <AlertCircle className="h-6 w-6" />
        </div>

        <h3 className="mt-4 text-base font-semibold text-[var(--color-text)]">
          We couldn't load subject assignments
        </h3>

        <p className="mt-2 text-sm leading-6 text-[var(--color-text-muted)]">
          {message}
        </p>

        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/30"
        >
          <RefreshCw className="h-4 w-4" />

          Try again
        </button>
      </div>
    </div>
  );
}