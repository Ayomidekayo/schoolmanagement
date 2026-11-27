import type { ReactNode } from "react";

type BadgeVariant =
  | "default"
  | "success"
  | "warning"
  | "danger"
  | "info";

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
}

export function Badge({
  children,
  variant = "default",
}: BadgeProps) {
  const styles = {
    default:
      "bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]",

    success:
      "bg-[var(--color-success-soft)] text-[var(--color-success)]",

    warning:
      "bg-[var(--color-warning-soft)] text-[var(--color-warning)]",

    danger:
      "bg-[var(--color-danger-soft)] text-[var(--color-danger)]",

    info:
      "bg-[var(--color-info-soft)] text-[var(--color-info)]",
  };

  return (
    <span
      className={[
        "inline-flex items-center",
        "rounded-full px-2.5 py-1",
        "text-xs font-medium",
        styles[variant],
      ].join(" ")}
    >
      {children}
    </span>
  );
}