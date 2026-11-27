import { ChevronLeft, ChevronRight } from "lucide-react";
import type { AttendancePagination as Pagination } from "../../types/attendance.types";

export function AttendancePagination({ pagination, onPageChange, noun = "records" }: { pagination: Pagination; onPageChange: (page: number) => void; noun?: string }) {
  const { page, limit, total, totalPages } = pagination;
  const start = total === 0 ? 0 : (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);
  return <div className="flex flex-col gap-3 border-t border-[var(--color-border)] px-1 py-4 sm:flex-row sm:items-center sm:justify-between">
    <p className="text-xs text-[var(--color-text-muted)] sm:text-sm">Showing <span className="font-semibold text-[var(--color-text)]">{start}–{end}</span> of <span className="font-semibold text-[var(--color-text)]">{total}</span> {noun}</p>
    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:flex">
      <button type="button" onClick={() => onPageChange(Math.max(1, page - 1))} disabled={page <= 1} className="inline-flex min-h-10 items-center justify-center gap-1 rounded-xl border border-[var(--color-border)] px-3 text-sm font-medium text-[var(--color-text)] transition hover:bg-[var(--color-surface)] disabled:cursor-not-allowed disabled:opacity-40"><ChevronLeft className="h-4 w-4" /> <span className="sm:inline">Previous</span></button>
      <span className="px-2 text-center text-xs text-[var(--color-text-muted)] sm:text-sm">Page {page} of {Math.max(1, totalPages)}</span>
      <button type="button" onClick={() => onPageChange(Math.min(totalPages || 1, page + 1))} disabled={page >= totalPages || totalPages === 0} className="inline-flex min-h-10 items-center justify-center gap-1 rounded-xl border border-[var(--color-border)] px-3 text-sm font-medium text-[var(--color-text)] transition hover:bg-[var(--color-surface)] disabled:cursor-not-allowed disabled:opacity-40"> <span className="sm:inline">Next</span><ChevronRight className="h-4 w-4" /></button>
    </div>
  </div>;
}
