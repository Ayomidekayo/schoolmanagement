export default function AcademicLevelLoadingState() {
  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5"
        >
          <div className="h-5 w-32 rounded bg-[var(--color-border)]" />

          <div className="mt-3 h-4 w-20 rounded bg-[var(--color-border)]" />

          <div className="mt-5 h-12 rounded-xl bg-[var(--color-border)]" />

          <div className="mt-4 h-10 rounded-xl bg-[var(--color-border)]" />
        </div>
      ))}
    </div>
  )
}