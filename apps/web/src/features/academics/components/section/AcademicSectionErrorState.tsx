import {
  AlertCircle,
  RefreshCw,
} from "lucide-react";

interface AcademicSectionErrorStateProps {
  onRetry: () => void;
}

export function AcademicSectionErrorState({
  onRetry,
}: AcademicSectionErrorStateProps) {
  return (
    <div className="flex min-h-[420px] items-center justify-center">
      <div className="max-w-md text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <AlertCircle className="h-6 w-6" />
        </div>

        <h2 className="mt-4 text-lg font-semibold">
          Unable to load sections
        </h2>

        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong while loading the
          academic sections. Please try again.
        </p>

        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90"
        >
          <RefreshCw className="h-4 w-4" />
          Try again
        </button>
      </div>
    </div>
  );
}