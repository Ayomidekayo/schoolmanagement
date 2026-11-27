import type { ReactNode } from "react";

/**
 * Reusable, responsive skeleton primitives for the Academic Sections page.
 * These mirror the real page structure on desktop and mobile so the loading
 * state feels like part of the product rather than a set of empty panels.
 */
function Skeleton({
  className = "",
}: {
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={[
        "animate-pulse rounded-lg",
        "bg-[linear-gradient(90deg,var(--color-primary-soft)_0%,var(--color-surface-secondary,var(--color-primary-soft))_50%,var(--color-primary-soft)_100%)]",
        className,
      ].join(" ")}
    />
  );
}

function SkeletonCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={[
        "min-w-0 rounded-2xl border border-[var(--color-border)]",
        "bg-[var(--color-surface)] p-4 shadow-sm",
        className,
      ].join(" ")}
    >
      {children}
    </div>
  );
}

function SummarySkeletonCard() {
  return (
    <SkeletonCard className="min-h-[112px] sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-3">
          <Skeleton className="h-3 w-24 max-w-full" />
          <Skeleton className="h-7 w-12" />
          <Skeleton className="h-3 w-28 max-w-full" />
        </div>
        <Skeleton className="h-9 w-9 shrink-0 rounded-xl" />
      </div>
    </SkeletonCard>
  );
}

function MobileSectionCardSkeleton() {
  return (
    <SkeletonCard className="space-y-4 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Skeleton className="h-11 w-11 shrink-0 rounded-xl" />
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-4 w-28 max-w-full" />
            <Skeleton className="h-3 w-36 max-w-full" />
          </div>
        </div>
        <Skeleton className="h-6 w-16 shrink-0 rounded-full" />
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-xl bg-[var(--color-primary-soft)]/20 p-3">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="space-y-2">
            <Skeleton className="h-3 w-16 max-w-full" />
            <Skeleton className="h-4 w-10" />
          </div>
        ))}
      </div>

      <div className="flex items-center justify-end gap-2 border-t border-[var(--color-border)] pt-3">
        <Skeleton className="h-8 w-16 rounded-lg" />
        <Skeleton className="h-8 w-8 rounded-full" />
        <Skeleton className="h-8 w-8 rounded-full" />
      </div>
    </SkeletonCard>
  );
}

export function AcademicSectionLoadingState() {
  return (
    <main
      className="mx-auto w-full max-w-[1600px] space-y-5 pb-8 sm:space-y-6"
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label="Loading academic sections"
    >
      <span className="sr-only">Loading academic sections…</span>

      {/* Page heading */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <Skeleton className="mt-0.5 h-9 w-9 shrink-0 rounded-xl" />
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-7 w-40 sm:h-8 sm:w-52" />
            <Skeleton className="h-3.5 w-64 max-w-full" />
          </div>
        </div>
        <Skeleton className="h-10 w-full rounded-xl sm:w-36" />
      </header>

      {/* Summary cards */}
      <section
        className="grid grid-cols-2 gap-3 lg:grid-cols-4"
        aria-label="Section summary loading"
      >
        {Array.from({ length: 4 }, (_, index) => (
          <SummarySkeletonCard key={index} />
        ))}
      </section>

      {/* Search and filters */}
      <SkeletonCard className="space-y-4 p-4 sm:p-5">
        <div className="flex items-center gap-3 border-b border-[var(--color-border)] pb-3">
          <Skeleton className="h-9 w-9 shrink-0 rounded-xl" />
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-3 w-48 max-w-full" />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-10 rounded-xl sm:col-span-2 lg:col-span-1" />
          <Skeleton className="h-10 rounded-xl" />
          <Skeleton className="h-10 rounded-xl" />
          <Skeleton className="h-10 rounded-xl" />
        </div>
      </SkeletonCard>

      {/* Results count and paging context */}
      <div className="flex min-h-10 items-center justify-between gap-3">
        <div className="space-y-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-3 w-36" />
        </div>
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>

      {/* Desktop table: header and realistic row shapes */}
      <div className="hidden overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm md:block">
        <div className="grid grid-cols-[minmax(150px,1.2fr)_minmax(110px,1fr)_minmax(100px,0.9fr)_minmax(70px,0.7fr)_minmax(70px,0.7fr)_minmax(80px,0.8fr)_minmax(80px,0.8fr)_minmax(100px,0.9fr)] items-center gap-4 border-b border-[var(--color-border)] bg-[var(--color-primary-soft)]/30 px-4 py-3">
          {Array.from({ length: 8 }, (_, index) => (
            <Skeleton key={index} className="h-3 w-14 max-w-full" />
          ))}
        </div>
        {Array.from({ length: 5 }, (_, row) => (
          <div
            key={row}
            className="grid grid-cols-[minmax(150px,1.2fr)_minmax(110px,1fr)_minmax(100px,0.9fr)_minmax(70px,0.7fr)_minmax(70px,0.7fr)_minmax(80px,0.8fr)_minmax(80px,0.8fr)_minmax(100px,0.9fr)] items-center gap-4 border-b border-[var(--color-border)] px-4 py-4 last:border-b-0"
          >
            <div className="min-w-0 space-y-2">
              <Skeleton className="h-3.5 w-24 max-w-full" />
              <Skeleton className="h-3 w-16 max-w-full" />
            </div>
            {Array.from({ length: 5 }, (_, cell) => (
              <Skeleton key={cell} className="h-3.5 w-16 max-w-full" />
            ))}
            <Skeleton className="h-5 w-14 rounded-full" />
            <div className="flex items-center justify-end gap-2">
              <Skeleton className="h-8 w-8 rounded-full" />
              <Skeleton className="h-8 w-8 rounded-full" />
            </div>
          </div>
        ))}
      </div>

      {/* Mobile section cards: replace the table at small breakpoints */}
      <div className="grid grid-cols-1 gap-3 md:hidden">
        {Array.from({ length: 3 }, (_, index) => (
          <MobileSectionCardSkeleton key={index} />
        ))}
      </div>
    </main>
  );
}
