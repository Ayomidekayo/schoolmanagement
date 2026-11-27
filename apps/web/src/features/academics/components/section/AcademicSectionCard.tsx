import {
  Eye,
  Pencil,
  Power,
  PowerOff,
  Users,
} from "lucide-react";
import { motion } from "framer-motion";
import type { ReactNode } from "react";

import type { AcademicSection } from "../../types/academic-section.types";

interface AcademicSectionCardProps {
  section: AcademicSection;
  onView: (section: AcademicSection) => void;
  onEdit: (section: AcademicSection) => void;
  onDeactivate: (section: AcademicSection) => void;
  onReactivate: (section: AcademicSection) => void;
}

const cardVariants = {
  hidden: {
    opacity: 0,
    y: 8,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.22,
      ease: "easeOut" as const,
    },
  },
};

export function AcademicSectionCard({
  section,
  onView,
  onEdit,
  onDeactivate,
  onReactivate,
}: AcademicSectionCardProps) {
  const students = section._count?.enrollments ?? 0;

  const initials =
    section.name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0]?.toUpperCase())
      .join("") || "S";

  return (
    <motion.article
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      whileHover={{
        y: -2,
        transition: { duration: 0.15 },
      }}
      className="
        group overflow-hidden rounded-xl
        border border-slate-200/80
        bg-white
        shadow-[0_1px_3px_rgba(15,23,42,0.05)]
        transition-shadow duration-200
        hover:shadow-[0_5px_16px_rgba(15,23,42,0.08)]
        dark:border-slate-800
        dark:bg-slate-950
      "
    >
      <div className="p-4">
        {/* ======================================================
            HEADER
        ====================================================== */}

        <div className="flex items-start justify-between gap-3">
          <button
            type="button"
            onClick={() => onView(section)}
            className="
              flex min-w-0 flex-1 items-center gap-3
              rounded-lg text-left
              focus-visible:outline-none
              focus-visible:ring-4
              focus-visible:ring-primary/10
            "
          >
            <div
              className="
                flex h-10 w-10 shrink-0 items-center
                justify-center rounded-lg
                bg-primary/10
                text-sm font-semibold
                text-primary
              "
            >
              {initials}
            </div>

            <div className="min-w-0">
              <div className="flex min-w-0 items-center gap-2">
                <h3
                  className="
                    truncate text-[15px] font-semibold
                    tracking-tight text-slate-900
                    transition-colors
                    group-hover:text-primary
                    dark:text-slate-100
                  "
                >
                  {section.name}
                </h3>

                <span
                  className="
                    hidden shrink-0 rounded-md
                    bg-slate-100 px-1.5 py-0.5
                    font-mono text-[10px] font-medium
                    text-slate-500 sm:inline-flex
                    dark:bg-slate-800 dark:text-slate-400
                  "
                >
                  {section.code}
                </span>
              </div>

              <p className="mt-0.5 truncate text-sm text-slate-600 dark:text-slate-300">
                {section.class.name}
              </p>

              <p className="mt-0.5 truncate text-xs text-slate-400 dark:text-slate-500">
                {section.class.level.name}
              </p>
            </div>
          </button>

          <StatusBadge isActive={section.isActive} />
        </div>

        {/* ======================================================
            INFORMATION
        ====================================================== */}

        <div
          className="
            mt-4 grid grid-cols-2
            overflow-hidden rounded-lg
            border border-slate-200
            bg-slate-50/60
            dark:border-slate-800
            dark:bg-slate-900/60
          "
        >
          <Metric
            label="Students"
            value={students.toLocaleString()}
            icon={<Users className="h-3.5 w-3.5" />}
          />

          <Metric
            label="Capacity"
            value={
              section.capacity !== null &&
              section.capacity !== undefined
                ? section.capacity.toLocaleString()
                : "—"
            }
            borderedLeft
          />

          <Metric
            label="Sequence"
            value={section.sequence?.toString() ?? "—"}
            borderedTop
          />

          <Metric
            label="Code"
            value={section.code}
            borderedTop
            borderedLeft
          />
        </div>

        {/* ======================================================
            ACTIONS
        ====================================================== */}

        <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
          <ActionButton
            icon={<Eye className="h-4 w-4" />}
            label="View"
            onClick={() => onView(section)}
          />

          <ActionButton
            icon={<Pencil className="h-4 w-4" />}
            label="Edit"
            onClick={() => onEdit(section)}
          />

          {section.isActive ? (
            <IconActionButton
              icon={<PowerOff className="h-4 w-4" />}
              label={`Deactivate ${section.name}`}
              destructive
              onClick={() => onDeactivate(section)}
            />
          ) : (
            <IconActionButton
              icon={<Power className="h-4 w-4" />}
              label={`Reactivate ${section.name}`}
              onClick={() => onReactivate(section)}
            />
          )}
        </div>
      </div>
    </motion.article>
  );
}

function Metric({
  label,
  value,
  icon,
  borderedTop = false,
  borderedLeft = false,
}: {
  label: string;
  value: string;
  icon?: ReactNode;
  borderedTop?: boolean;
  borderedLeft?: boolean;
}) {
  return (
    <div
      className={`
        min-w-0 px-3 py-2.5
        ${borderedTop ? "border-t border-slate-200 dark:border-slate-800" : ""}
        ${borderedLeft ? "border-l border-slate-200 dark:border-slate-800" : ""}
      `}
    >
      <div className="flex items-center gap-1.5">
        {icon && (
          <span className="text-slate-400 dark:text-slate-500">
            {icon}
          </span>
        )}

        <p className="truncate text-[10px] font-semibold uppercase tracking-[0.07em] text-slate-400 dark:text-slate-500">
          {label}
        </p>
      </div>

      <p className="mt-1 truncate text-sm font-semibold text-slate-800 dark:text-slate-200">
        {value}
      </p>
    </div>
  );
}

function ActionButton({
  icon,
  label,
  onClick,
}: {
  icon: ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.98 }}
      className="
        inline-flex h-9 flex-1 items-center justify-center
        gap-1.5 rounded-lg
        border border-slate-200
        bg-white px-3
        text-xs font-medium text-slate-700
        shadow-[0_1px_2px_rgba(15,23,42,0.04)]
        transition-all
        hover:border-slate-300
        hover:bg-slate-50
        focus-visible:outline-none
        focus-visible:ring-4
        focus-visible:ring-primary/10
        dark:border-slate-800
        dark:bg-slate-950
        dark:text-slate-200
        dark:hover:bg-slate-900
      "
    >
      <span className="text-slate-400 dark:text-slate-500">
        {icon}
      </span>
      {label}
    </motion.button>
  );
}

function IconActionButton({
  icon,
  label,
  onClick,
  destructive = false,
}: {
  icon: ReactNode;
  label: string;
  onClick: () => void;
  destructive?: boolean;
}) {
  return (
    <motion.button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      whileTap={{ scale: 0.96 }}
      className={
        destructive
          ? `
            inline-flex h-9 w-9 shrink-0 items-center
            justify-center rounded-lg
            border border-red-200
            bg-red-50
            text-red-600
            transition-colors
            hover:bg-red-100
            focus-visible:outline-none
            focus-visible:ring-4
            focus-visible:ring-red-500/10
            dark:border-red-900/50
            dark:bg-red-950/30
            dark:text-red-400
          `
          : `
            inline-flex h-9 w-9 shrink-0 items-center
            justify-center rounded-lg
            border border-slate-200
            bg-white
            text-slate-500
            shadow-[0_1px_2px_rgba(15,23,42,0.04)]
            transition-colors
            hover:bg-slate-50
            hover:text-slate-700
            focus-visible:outline-none
            focus-visible:ring-4
            focus-visible:ring-primary/10
            dark:border-slate-800
            dark:bg-slate-950
            dark:text-slate-400
            dark:hover:bg-slate-900
            dark:hover:text-slate-200
          `
      }
    >
      {icon}
    </motion.button>
  );
}

function StatusBadge({
  isActive,
}: {
  isActive: boolean;
}) {
  return (
    <span
      className={
        isActive
          ? `
            inline-flex shrink-0 items-center gap-1.5
            rounded-full
            border border-emerald-100
            bg-emerald-50
            px-2.5 py-1
            text-[11px] font-medium
            text-emerald-700
            dark:border-emerald-900/50
            dark:bg-emerald-950/30
            dark:text-emerald-400
          `
          : `
            inline-flex shrink-0 items-center gap-1.5
            rounded-full
            border border-slate-200
            bg-slate-50
            px-2.5 py-1
            text-[11px] font-medium
            text-slate-500
            dark:border-slate-800
            dark:bg-slate-900
            dark:text-slate-400
          `
      }
    >
      <span
        className={
          isActive
            ? "h-1.5 w-1.5 rounded-full bg-emerald-500"
            : "h-1.5 w-1.5 rounded-full bg-slate-400"
        }
        aria-hidden="true"
      />
      {isActive ? "Active" : "Inactive"}
    </span>
  );
}
