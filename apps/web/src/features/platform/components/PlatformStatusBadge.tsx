interface PlatformStatusBadgeProps {
  status: string;
}

export function PlatformStatusBadge({
  status,
}: PlatformStatusBadgeProps) {
  const normalized = status.toUpperCase();

  const styles =
    normalized === "ACTIVE"
      ? {
          wrapper:
            "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
          dot: "bg-emerald-500",
        }
      : normalized === "SUSPENDED"
        ? {
            wrapper:
              "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
            dot: "bg-amber-500",
          }
        : {
            wrapper:
              "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
            dot: "bg-slate-400",
          };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${styles.wrapper}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${styles.dot}`}
      />

      {normalized}
    </span>
  );
}