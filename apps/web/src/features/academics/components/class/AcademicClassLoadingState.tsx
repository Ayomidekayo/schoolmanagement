export default function AcademicClassLoadingState() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5"
        >
          <div className="h-4 w-1/4 rounded bg-[var(--color-primary-soft)]" />
          <div className="mt-3 h-3 w-1/3 rounded bg-[var(--color-primary-soft)]" />
          <div className="mt-4 h-3 w-full rounded bg-[var(--color-primary-soft)]" />
        </div>
      ))}
    </div>
  );
}