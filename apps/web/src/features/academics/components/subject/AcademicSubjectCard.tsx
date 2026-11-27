import {
  BookOpen,
  Eye,
  Pencil,
  Power,
  PowerOff,
} from "lucide-react";
import { motion } from "framer-motion";
import type { ReactNode } from "react";

import type { AcademicSubject } from "../../types/academic-subject.types";

interface AcademicSubjectCardProps {
  subject: AcademicSubject;
  onView: () => void;
  onEdit: () => void;
  onDeactivate: () => void;
  onReactivate: () => void;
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

export default function AcademicSubjectCard({
  subject,
  onView,
  onEdit,
  onDeactivate,
  onReactivate,
}: AcademicSubjectCardProps) {
  const classCount = subject._count?.classSubjects ?? 0;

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
        group rounded-2xl
        border border-[var(--color-border)]
        bg-[var(--color-surface)]
        p-4
        shadow-sm
        transition-shadow duration-200
        hover:shadow-md
      "
    >
      {/* HEADER */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={onView}
              className="
                min-w-0 truncate text-left
                text-base font-semibold
                text-[var(--color-text)]
                transition-colors
                hover:text-[var(--color-primary)]
                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-[var(--color-primary)]/20
                focus-visible:ring-offset-2
                rounded-md
              "
            >
              {subject.name}
            </button>

            <StatusBadge isActive={subject.isActive} />
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span
              className="
                rounded-lg
                bg-[var(--color-primary-soft)]
                px-2 py-1
                text-xs font-semibold
                text-[var(--color-primary)]
              "
            >
              {subject.code}
            </span>

            <span className="text-xs text-[var(--color-text-muted)]">
              {subject.isCompulsory ? "Compulsory" : "Elective"}
            </span>
          </div>
        </div>

        <div
          className="
            flex h-10 w-10 shrink-0 items-center justify-center
            rounded-xl
            bg-[var(--color-primary-soft)]
            text-[var(--color-primary)]
          "
        >
          <BookOpen className="h-5 w-5" />
        </div>
      </div>

      {/* DESCRIPTION */}
      {subject.description ? (
        <p className="
          mt-3 line-clamp-2
          text-sm leading-6
          text-[var(--color-text-muted)]
        ">
          {subject.description}
        </p>
      ) : (
        <p className="
          mt-3 text-sm italic
          text-[var(--color-text-muted)]
        ">
          No description provided.
        </p>
      )}

      {/* METRICS */}
      <div className="mt-4 grid grid-cols-2 gap-2">
        <MetricCard
          label="Class Assignments"
          value={classCount.toLocaleString()}
          primary
        />

        <MetricCard
          label="Type"
          value={subject.isCompulsory ? "Core" : "Elective"}
        />
      </div>

      {/* ACTIONS */}
      <div className="
        mt-4 flex items-center gap-2
        border-t border-[var(--color-border)]
        pt-4
      ">
        <motion.button
          type="button"
          onClick={onView}
          whileTap={{ scale: 0.98 }}
          className="
            inline-flex h-10 flex-1
            items-center justify-center gap-2
            rounded-xl
            bg-[var(--color-primary)]
            px-3
            text-xs font-semibold
            text-white
            shadow-sm
            transition-all
            hover:opacity-90
            hover:shadow
            focus-visible:outline-none
            focus-visible:ring-2
            focus-visible:ring-[var(--color-primary)]/30
            active:scale-[0.98]
          "
        >
          <Eye className="h-4 w-4" />
          View
        </motion.button>

        <IconActionButton
          icon={<Pencil className="h-4 w-4" />}
          label={`Edit ${subject.name}`}
          onClick={onEdit}
        />

        {subject.isActive ? (
          <IconActionButton
            icon={<PowerOff className="h-4 w-4" />}
            label={`Deactivate ${subject.name}`}
            destructive
            onClick={onDeactivate}
          />
        ) : (
          <IconActionButton
            icon={<Power className="h-4 w-4" />}
            label={`Reactivate ${subject.name}`}
            success
            onClick={onReactivate}
          />
        )}
      </div>
    </motion.article>
  );
}

function MetricCard({
  label,
  value,
  primary = false,
}: {
  label: string;
  value: string;
  primary?: boolean;
}) {
  return (
    <div
      className={
        primary
          ? `
            rounded-xl
            bg-[var(--color-primary-soft)]/50
            p-3
          `
          : `
            rounded-xl
            border border-[var(--color-border)]
            bg-[var(--color-surface)]
            p-3
          `
      }
    >
      <p className="text-xs text-[var(--color-text-muted)]">
        {label}
      </p>

      <p className="mt-1 text-lg font-bold text-[var(--color-text)]">
        {value}
      </p>
    </div>
  );
}

function IconActionButton({
  icon,
  label,
  onClick,
  destructive = false,
  success = false,
}: {
  icon: ReactNode;
  label: string;
  onClick: () => void;
  destructive?: boolean;
  success?: boolean;
}) {
  const className = destructive
    ? `
      border-red-500/20
      text-red-500
      hover:bg-red-500/10
      focus-visible:ring-red-500/20
    `
    : success
      ? `
        border-emerald-500/20
        text-emerald-600
        hover:bg-emerald-500/10
        focus-visible:ring-emerald-500/20
      `
      : `
        border-[var(--color-border)]
        text-[var(--color-text-muted)]
        hover:bg-[var(--color-primary-soft)]
        hover:text-[var(--color-primary)]
        focus-visible:ring-[var(--color-primary)]/20
      `;

  return (
    <motion.button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      whileTap={{ scale: 0.96 }}
      className={`
        inline-flex h-10 w-10 shrink-0
        items-center justify-center
        rounded-xl
        border
        transition-all
        focus-visible:outline-none
        focus-visible:ring-2
        ${className}
      `}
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
            shrink-0 rounded-full
            bg-emerald-500/10
            px-2 py-0.5
            text-[10px] font-semibold
            text-emerald-600
          `
          : `
            shrink-0 rounded-full
            bg-red-500/10
            px-2 py-0.5
            text-[10px] font-semibold
            text-red-600
          `
      }
    >
      {isActive ? "Active" : "Inactive"}
    </span>
  );
}