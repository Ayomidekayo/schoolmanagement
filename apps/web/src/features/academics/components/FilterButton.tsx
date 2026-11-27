interface FilterButtonProps {
  active: boolean;
  children: React.ReactNode;
  onClick: () => void;
}

export default function FilterButton({
  active,
  children,
  onClick,
}: FilterButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex h-10 shrink-0 items-center justify-center rounded-xl px-3.5 text-sm font-medium transition ${
        active
          ? "bg-[var(--color-primary)] text-white shadow-sm"
          : "border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)] hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-text)]"
      }`}
    >
      {children}
    </button>
  );
}