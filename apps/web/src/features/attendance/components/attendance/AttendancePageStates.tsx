import type { ReactNode } from "react";
import { AlertTriangle, ClipboardList, LoaderCircle, RefreshCw } from "lucide-react";

export function AttendanceLoadingState({ label = "Loading attendance…" }: { label?: string }) {
  return <div className="flex min-h-52 flex-col items-center justify-center gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-10 text-center">
    <LoaderCircle className="h-6 w-6 animate-spin text-[var(--color-primary)]" aria-hidden="true" />
    <p className="text-sm text-[var(--color-text-muted)]">{label}</p>
  </div>;
}

export function AttendanceErrorState({ message, onRetry }: { message?: string; onRetry: () => void }) {
  return <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-rose-800 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-200">
    <div className="flex items-start gap-3"><AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" /><div className="min-w-0 flex-1"><h3 className="font-semibold">We couldn’t load attendance</h3><p className="mt-1 break-words text-sm opacity-90">{message || "Check your connection and try again."}</p><button onClick={onRetry} className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-xl border border-current/20 px-3 text-sm font-semibold hover:bg-white/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current"><RefreshCw className="h-4 w-4" /> Try again</button></div></div>
  </div>;
}

export function AttendanceEmptyState({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return <div className="flex min-h-60 flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-12 text-center">
    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]"><ClipboardList className="h-6 w-6" /></span>
    <h3 className="mt-4 text-base font-semibold text-[var(--color-text)]">{title}</h3>
    <p className="mt-1 max-w-md text-sm leading-6 text-[var(--color-text-muted)]">{description}</p>
    {action ? <div className="mt-4">{action}</div> : null}
  </div>;
}
