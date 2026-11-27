import {
  BookOpen,
  Eye,
  Pencil,
  Power,
  PowerOff,
} from "lucide-react";
import { motion } from "framer-motion";

import type { AcademicSubject } from "../../types/academic-subject.types";

interface AcademicSubjectTableProps {
  subjects: AcademicSubject[];
  onView: (subject: AcademicSubject) => void;
  onEdit: (subject: AcademicSubject) => void;
  onDeactivate: (subject: AcademicSubject) => void;
  onReactivate: (subject: AcademicSubject) => void;
}

const rowVariants = {
  hidden: {
    opacity: 0,
    y: 4,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.18,
      ease: "easeOut" as const,
    },
  },
};

export default function AcademicSubjectTable({
  subjects,
  onView,
  onEdit,
  onDeactivate,
  onReactivate,
}: AcademicSubjectTableProps) {
  return (
    <div
      className="
        overflow-hidden
        rounded-2xl
        border border-[var(--color-border)]
        bg-[var(--color-surface)]
        shadow-sm
      "
    >
      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead>
            <tr
              className="
                border-b border-[var(--color-border)]
                bg-[var(--color-primary-soft)]/25
              "
            >
              <th className="px-5 py-3 text-left">
                <span className="text-xs font-semibold text-[var(--color-text-muted)]">
                  Subject
                </span>
              </th>

              <th className="px-5 py-3 text-left">
                <span className="text-xs font-semibold text-[var(--color-text-muted)]">
                  Code
                </span>
              </th>

              <th className="px-5 py-3 text-left">
                <span className="text-xs font-semibold text-[var(--color-text-muted)]">
                  Type
                </span>
              </th>

              <th className="px-5 py-3 text-left">
                <span className="text-xs font-semibold text-[var(--color-text-muted)]">
                  Classes
                </span>
              </th>

              <th className="px-5 py-3 text-left">
                <span className="text-xs font-semibold text-[var(--color-text-muted)]">
                  Status
                </span>
              </th>

              <th className="px-5 py-3 text-right">
                <span className="text-xs font-semibold text-[var(--color-text-muted)]">
                  Actions
                </span>
              </th>
            </tr>
          </thead>

          <tbody>
            {subjects.map((subject) => (
              <motion.tr
                key={subject.id}
                variants={rowVariants}
                initial="hidden"
                animate="visible"
                className="
                  border-b border-[var(--color-border)]
                  last:border-b-0
                  transition-colors
                  hover:bg-[var(--color-primary-soft)]/20
                "
              >
                {/* SUBJECT */}
                <td className="px-5 py-4">
                  <button
                    type="button"
                    onClick={() => onView(subject)}
                    className="
                      flex min-w-0 items-center gap-3
                      text-left
                      focus-visible:outline-none
                      focus-visible:ring-2
                      focus-visible:ring-[var(--color-primary)]/20
                      rounded-lg
                    "
                  >
                    <span
                      className="
                        flex h-10 w-10 shrink-0
                        items-center justify-center
                        rounded-xl
                        bg-[var(--color-primary-soft)]
                        text-[var(--color-primary)]
                      "
                    >
                      <BookOpen className="h-4 w-4" />
                    </span>

                    <span className="min-w-0">
                      <span
                        className="
                          block truncate
                          text-sm font-semibold
                          text-[var(--color-text)]
                          transition-colors
                          hover:text-[var(--color-primary)]
                        "
                      >
                        {subject.name}
                      </span>

                      {subject.description && (
                        <span
                          className="
                            mt-0.5 block max-w-xs truncate
                            text-xs
                            text-[var(--color-text-muted)]
                          "
                        >
                          {subject.description}
                        </span>
                      )}
                    </span>
                  </button>
                </td>

                {/* CODE */}
                <td className="px-5 py-4">
                  <span
                    className="
                      inline-flex rounded-lg
                      bg-[var(--color-primary-soft)]
                      px-2 py-1
                      text-xs font-semibold
                      text-[var(--color-primary)]
                    "
                  >
                    {subject.code}
                  </span>
                </td>

                {/* TYPE */}
                <td className="px-5 py-4">
                  <span className="text-sm text-[var(--color-text)]">
                    {subject.isCompulsory ? "Compulsory" : "Elective"}
                  </span>
                </td>

                {/* CLASSES */}
                <td className="px-5 py-4">
                  <span className="text-sm font-semibold text-[var(--color-text)]">
                    {(subject._count?.classSubjects ?? 0).toLocaleString()}
                  </span>
                </td>

                {/* STATUS */}
                <td className="px-5 py-4">
                  <StatusBadge isActive={subject.isActive} />
                </td>

                {/* ACTIONS */}
                <td className="px-5 py-4">
                  <div className="flex items-center justify-end gap-2">
                    <ActionButton
                      label={`View ${subject.name}`}
                      onClick={() => onView(subject)}
                      primary
                    >
                      <Eye className="h-4 w-4" />
                    </ActionButton>

                    <ActionButton
                      label={`Edit ${subject.name}`}
                      onClick={() => onEdit(subject)}
                    >
                      <Pencil className="h-4 w-4" />
                    </ActionButton>

                    {subject.isActive ? (
                      <ActionButton
                        label={`Deactivate ${subject.name}`}
                        onClick={() => onDeactivate(subject)}
                        destructive
                      >
                        <PowerOff className="h-4 w-4" />
                      </ActionButton>
                    ) : (
                      <ActionButton
                        label={`Reactivate ${subject.name}`}
                        onClick={() => onReactivate(subject)}
                        success
                      >
                        <Power className="h-4 w-4" />
                      </ActionButton>
                    )}
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ActionButton({
  children,
  label,
  onClick,
  primary = false,
  destructive = false,
  success = false,
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
  primary?: boolean;
  destructive?: boolean;
  success?: boolean;
}) {
  let styles = `
    border-[var(--color-border)]
    text-[var(--color-text-muted)]
    hover:bg-[var(--color-primary-soft)]
    hover:text-[var(--color-primary)]
    focus-visible:ring-[var(--color-primary)]/20
  `;

  if (primary) {
    styles = `
      border-[var(--color-primary)]
      bg-[var(--color-primary)]
      text-white
      hover:opacity-90
      focus-visible:ring-[var(--color-primary)]/30
    `;
  }

  if (destructive) {
    styles = `
      border-red-500/20
      text-red-500
      hover:bg-red-500/10
      focus-visible:ring-red-500/20
    `;
  }

  if (success) {
    styles = `
      border-emerald-500/20
      text-emerald-600
      hover:bg-emerald-500/10
      focus-visible:ring-emerald-500/20
    `;
  }

  return (
    <motion.button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      whileTap={{ scale: 0.96 }}
      className={`
        inline-flex h-9 w-9
        items-center justify-center
        rounded-xl border
        transition-all
        focus-visible:outline-none
        focus-visible:ring-2
        ${styles}
      `}
    >
      {children}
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
            inline-flex rounded-full
            bg-emerald-500/10
            px-2 py-0.5
            text-[10px] font-semibold
            text-emerald-600
          `
          : `
            inline-flex rounded-full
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