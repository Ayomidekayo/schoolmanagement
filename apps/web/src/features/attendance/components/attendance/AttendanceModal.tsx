import type { FormEvent, ReactNode } from "react";
import { X } from "lucide-react";

export function AttendanceModal({ open, title, description, onClose, children, onSubmit, submitLabel, isPending, maxWidth = "max-w-xl" }: {
  open: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  children: ReactNode;
  onSubmit?: (event: FormEvent<HTMLFormElement>) => void;
  submitLabel?: string;
  isPending?: boolean;
  maxWidth?: string;
}) {
  if (!open) return null;
  const content = <div className={`w-full ${maxWidth} overflow-hidden rounded-t-3xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl sm:rounded-3xl`} role="dialog" aria-modal="true" aria-labelledby="attendance-modal-title">
    <div className="flex items-start gap-3 border-b border-[var(--color-border)] px-5 py-4 sm:px-6 sm:py-5"><div className="min-w-0 flex-1"><h2 id="attendance-modal-title" className="text-lg font-semibold tracking-tight text-[var(--color-text)]">{title}</h2>{description ? <p className="mt-1 text-sm leading-5 text-[var(--color-text-muted)]">{description}</p> : null}</div><button type="button" onClick={onClose} aria-label="Close dialog" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[var(--color-text-muted)] hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"><X className="h-5 w-5" /></button></div>
    {onSubmit ? <form onSubmit={onSubmit}><div className="max-h-[min(68vh,640px)] space-y-4 overflow-y-auto px-5 py-5 sm:px-6">{children}</div><div className="flex flex-col-reverse gap-2 border-t border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-4 sm:flex-row sm:justify-end sm:px-6"><button type="button" onClick={onClose} disabled={isPending} className="min-h-11 rounded-xl border border-[var(--color-border)] px-4 text-sm font-semibold text-[var(--color-text)] hover:bg-[var(--color-primary-soft)] disabled:opacity-50">Cancel</button><button type="submit" disabled={isPending} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 disabled:cursor-wait disabled:opacity-60">{isPending ? "Saving…" : submitLabel ?? "Save"}</button></div></form> : <div className="px-5 py-5 sm:px-6">{children}</div>}
  </div>;
  return <div className="fixed inset-0 z-[80] flex items-end justify-center bg-slate-950/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-5" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    {content}
  </div>;
}
