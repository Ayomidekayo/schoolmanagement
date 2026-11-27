import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";

interface PlatformStatCardProps {
  label: string;
  value: number | string;
  icon: LucideIcon;
  description: string;
  delay?: number;
}

export function PlatformStatCard({
  label,
  value,
  icon: Icon,
  description,
  delay = 0,
}: PlatformStatCardProps) {
  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 12,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.35,
        delay,
        ease: "easeOut",
      }}
      whileHover={{
        y: -2,
      }}
      className="
        group
        rounded-2xl
        border border-slate-200
        bg-white
        p-5
        shadow-sm
        transition-shadow
        hover:shadow-md
        dark:border-slate-800
        dark:bg-slate-900
      "
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {label}
          </p>

          <p className="mt-3 text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
            {value}
          </p>

          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            {description}
          </p>
        </div>

        <div
          className="
            grid h-11 w-11 shrink-0 place-items-center
            rounded-xl
            bg-slate-100
            text-slate-700
            transition
            group-hover:scale-105
            dark:bg-slate-800
            dark:text-slate-200
          "
        >
          <Icon size={20} strokeWidth={1.8} />
        </div>
      </div>
    </motion.div>
  );
}