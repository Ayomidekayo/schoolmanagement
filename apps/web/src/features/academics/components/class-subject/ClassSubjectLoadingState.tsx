export function ClassSubjectLoadingState() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="h-56 animate-pulse rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm"
        >
          <div className="h-10 w-10 rounded-xl bg-[var(--color-primary-soft)]" />
          <div className="mt-5 h-4 w-2/3 rounded bg-[var(--color-primary-soft)]" />
          <div className="mt-3 h-3 w-1/2 rounded bg-[var(--color-primary-soft)]" />
          <div className="mt-8 h-9 w-full rounded-xl bg-[var(--color-primary-soft)]" />
        </div>
      ))}
    </div>
  );
}