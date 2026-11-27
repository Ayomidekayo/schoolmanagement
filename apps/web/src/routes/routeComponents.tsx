

interface ModulePlaceholderProps {
  title: string;
  description: string;
}

export function ModulePlaceholder({
  title,
  description,
}: ModulePlaceholderProps) {
  return (
    <div className="mx-auto max-w-[1600px]">
      <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-8 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)]">
          SchoolOS
        </p>

        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[var(--color-text)]">
          {title}
        </h1>

        <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--color-text-muted)]">
          {description}
        </p>
      </div>
    </div>
  );
}
