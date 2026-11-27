import {
  BookOpen,
  Edit3,
  GraduationCap,
  Power,
  UserRound,
} from "lucide-react";

import { motion } from "framer-motion";

import type { AcademicClassSubject } from "../../types/academic-class-subject.types";

interface Props {
  assignment: AcademicClassSubject;

  onView: (
    item: AcademicClassSubject,
  ) => void;

  onEdit: (
    item: AcademicClassSubject,
  ) => void;

  onDeactivate: (
    item: AcademicClassSubject,
  ) => void;

  onReactivate: (
    item: AcademicClassSubject,
  ) => void;

  isActionPending?: boolean;
}

export default function AcademicClassSubjectCard({
  assignment,
  onView,
  onEdit,
  onDeactivate,
  onReactivate,
  isActionPending = false,
}: Props) {
  const teacherName =
    assignment.teacher
      ? [
          assignment.teacher.firstName,
          assignment.teacher.lastName,
        ]
          .filter(Boolean)
          .join(" ")
      : "No teacher assigned";

  return (
    <motion.article
      initial={{
        opacity: 0,
        y: 8,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      whileHover={{
        y: -2,
      }}
      transition={{
        duration: 0.2,
      }}
      className="
        group
        rounded-2xl
        border border-[var(--color-border)]
        bg-[var(--color-surface)]
        p-4
        shadow-sm
        transition-shadow
        hover:shadow-md
      "
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className="
              flex h-11 w-11 shrink-0
              items-center justify-center
              rounded-xl
              bg-[var(--color-primary-soft)]
              text-[var(--color-primary)]
            "
          >
            <BookOpen className="h-5 w-5" />
          </div>

          <div className="min-w-0">
            <button
              type="button"
              onClick={() => onView(assignment)}
              disabled={isActionPending}
              className="
                block max-w-full truncate
                text-left text-sm font-bold
                text-[var(--color-text)]
                transition-colors
                hover:text-[var(--color-primary)]
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
            >
              {assignment.subject.name}
            </button>

            <div className="mt-1 flex items-center gap-2">
              <span
                className="
                  rounded-md
                  bg-[var(--color-primary-soft)]
                  px-2 py-0.5
                  text-[10px] font-bold
                  text-[var(--color-primary)]
                "
              >
                {assignment.subject.code}
              </span>

              <span className="text-xs text-[var(--color-text-muted)]">
                {assignment.class.code}
              </span>
            </div>
          </div>
        </div>

        <span
          className={`
            shrink-0
            rounded-full
            px-2.5 py-1
            text-[10px]
            font-semibold
            ${
              assignment.isActive
                ? "bg-emerald-500/10 text-emerald-600"
                : "bg-red-500/10 text-red-600"
            }
          `}
        >
          {assignment.isActive
            ? "Active"
            : "Inactive"}
        </span>
      </div>

      {/* Class */}
      <div
        className="
          mt-4
          rounded-xl
          border border-[var(--color-border)]
          bg-[var(--color-primary-soft)]/20
          p-3
        "
      >
        <div className="flex items-center gap-2">
          <GraduationCap
            className="
              h-4 w-4
              text-[var(--color-primary)]
            "
          />

          <div className="min-w-0">
            <p className="text-[10px] font-medium uppercase tracking-wide text-[var(--color-text-muted)]">
              Class
            </p>

            <p className="truncate text-sm font-semibold text-[var(--color-text)]">
              {assignment.class.name}
            </p>
          </div>
        </div>
      </div>

      {/* Details */}
      <div className="mt-4 space-y-3">
        <div className="flex items-center gap-3">
          <UserRound
            className="
              h-4 w-4 shrink-0
              text-[var(--color-text-muted)]
            "
          />

          <div className="min-w-0">
            <p className="text-[10px] text-[var(--color-text-muted)]">
              Teacher
            </p>

            <p className="truncate text-sm font-medium text-[var(--color-text)]">
              {teacherName}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-[var(--color-text-muted)]">
            Subject type
          </span>

          <span
            className="
              rounded-lg
              bg-[var(--color-primary-soft)]
              px-2.5 py-1
              text-xs font-semibold
              text-[var(--color-primary)]
            "
          >
            {assignment.isCompulsory
              ? "Compulsory"
              : "Elective"}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div
        className="
          mt-4
          flex items-center gap-2
          border-t border-[var(--color-border)]
          pt-4
        "
      >
        {/* View */}
        <button
          type="button"
          onClick={() => onView(assignment)}
          disabled={isActionPending}
          className="
            h-10 flex-1
            rounded-xl
            bg-[var(--color-primary)]
            px-3
            text-xs font-semibold
            text-white
            shadow-sm
            transition
            hover:opacity-90
            active:scale-[0.98]
            disabled:cursor-not-allowed
            disabled:opacity-50
          "
        >
          View
        </button>

        {/* Edit */}
        <button
          type="button"
          onClick={() => onEdit(assignment)}
          disabled={isActionPending}
          aria-label="Edit assignment"
          className="
            flex h-10 w-10
            items-center justify-center
            rounded-xl
            border border-[var(--color-border)]
            text-[var(--color-text-muted)]
            transition
            hover:bg-[var(--color-primary-soft)]
            hover:text-[var(--color-primary)]
            disabled:cursor-not-allowed
            disabled:opacity-50
          "
        >
          <Edit3 className="h-4 w-4" />
        </button>

        {/* Deactivate / Reactivate */}
        <button
          type="button"
          onClick={() =>
            assignment.isActive
              ? onDeactivate(assignment)
              : onReactivate(assignment)
          }
          disabled={isActionPending}
          aria-label={
            assignment.isActive
              ? "Deactivate assignment"
              : "Reactivate assignment"
          }
          className={`
            flex h-10 w-10
            items-center justify-center
            rounded-xl
            border
            transition
            disabled:cursor-not-allowed
            disabled:opacity-50
            ${
              assignment.isActive
                ? "border-red-200 text-red-600 hover:bg-red-50 dark:border-red-900/40 dark:hover:bg-red-950/30"
                : "border-emerald-200 text-emerald-600 hover:bg-emerald-50 dark:border-emerald-900/40 dark:hover:bg-emerald-950/30"
            }
          `}
        >
          <Power className="h-4 w-4" />
        </button>
      </div>
    </motion.article>
  );
}