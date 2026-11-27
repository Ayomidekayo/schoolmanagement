export function PlatformSchoolsSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="animate-pulse">
        <div className="hidden border-b border-slate-200 bg-slate-50 px-5 py-4 lg:grid lg:grid-cols-[2fr_1.3fr_1fr_0.8fr_1fr] lg:gap-4 dark:border-slate-800 dark:bg-slate-950">
          <div className="h-3 w-16 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-3 w-16 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-3 w-14 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-3 w-16 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-3 w-16 rounded bg-slate-200 dark:bg-slate-800" />
        </div>

        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={index}
            className="border-b border-slate-100 p-5 last:border-0 dark:border-slate-800"
          >
            <div className="flex items-center gap-4">
              <div className="h-11 w-11 shrink-0 rounded-xl bg-slate-200 dark:bg-slate-800" />

              <div className="flex-1 space-y-2">
                <div className="h-4 w-40 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-3 w-28 rounded bg-slate-200 dark:bg-slate-800" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}