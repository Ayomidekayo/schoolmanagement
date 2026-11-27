import {
  ArrowUpRight,
  type LucideIcon,
} from "lucide-react";
import {
  motion,
  type Variants,
} from "framer-motion";

interface MetricCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  accent?: boolean;
}

const metricVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 8,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.25,
      ease: "easeOut",
    },
  },
};

export default function MetricCard({
  label,
  value,
  icon: Icon,
  accent = false,
}: MetricCardProps) {
  return (
    <motion.div
      variants={metricVariants}
      initial="hidden"
      animate="visible"
      className={[
        "group relative overflow-hidden rounded-2xl",
        "border border-[var(--color-border)]",
        "bg-[var(--color-surface)]",
        "p-4 shadow-sm",
        "transition-all duration-200",
        "hover:-translate-y-0.5 hover:shadow-md",
        "sm:p-5",
      ].join(" ")}
    >
      {/* Subtle accent */}
      {accent && (
        <div className="absolute inset-x-0 top-0 h-0.5 bg-[var(--color-primary)]" />
      )}

      <div className="flex items-start justify-between gap-4">
        {/* Icon */}
        <div
          className={[
            "flex h-10 w-10 shrink-0 items-center justify-center",
            "rounded-xl",
            accent
              ? "bg-[var(--color-primary)] text-white"
              : "bg-[var(--color-primary-soft)] text-[var(--color-primary)]",
            "transition-transform duration-200",
            "group-hover:scale-105",
          ].join(" ")}
        >
          <Icon className="h-5 w-5" strokeWidth={2} />
        </div>

        {/* Small indicator */}
        <div
          className={[
            "flex h-7 w-7 items-center justify-center rounded-full",
            "opacity-0 transition-opacity duration-200",
            "group-hover:opacity-100",
            accent
              ? "bg-[var(--color-primary-soft)] text-[var(--color-primary)]"
              : "bg-[var(--color-primary-soft)] text-[var(--color-primary)]",
          ].join(" ")}
          aria-hidden="true"
        >
          <ArrowUpRight className="h-3.5 w-3.5" />
        </div>
      </div>

      {/* Content */}
      <div className="mt-5 min-w-0">
        <p className="text-xs font-medium text-[var(--color-text-muted)]">
          {label}
        </p>

        <p
          className={[
            "mt-1.5 truncate",
            typeof value === "number"
              ? "text-2xl font-bold tracking-tight"
              : "text-lg font-bold tracking-tight",
            "text-[var(--color-text)]",
          ].join(" ")}
          title={String(value)}
        >
          {value}
        </p>
      </div>
    </motion.div>
  );
}