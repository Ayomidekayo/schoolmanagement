import {
  BookOpen,
  Eye,
  GraduationCap,
  Pencil,
  Power,
  PowerOff,
  UserRound,
} from "lucide-react";
import { motion } from "framer-motion";

import type { ClassSubject } from "../../types/class-subject.types";

interface ClassSubjectCardProps {
  item: ClassSubject;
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

function StatusBadge({
  active,
}: {
  active: boolean;
}) {
  return (
    <span
      className={
        active
          ? "inline-flex rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400"
          : "inline-flex rounded-full bg-red-500/10 px-2.5 py-1 text-xs font-medium text-red-600 dark:text-red-400"
      }
    >
      {active ? "Active" : "Inactive"}
    </span>
  );
}

function getTeacherName(teacher: {
  firstName: string;
  middleName?: string | null;
  lastName: string;
}) {
  return [
    teacher.firstName,
    teacher.middleName,
    teacher.lastName,
  ]
    .filter(Boolean)
    .join(" ");
}

export default function ClassSubjectCard({
  item,
  onView,
  onEdit,
  onDeactivate,
  onReactivate,
}: ClassSubjectCardProps) {
  const currentTeacherAssignments =
    item.currentTeacherAssignments ?? [];

  // Keep support for legacy records, but prefer session-based assignments.
  const hasCurrentTeachers =
    currentTeacherAssignments.length > 0;

  const hasLegacyTeacher = Boolean(item.teacher);

  return (
    <motion.article
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      whileHover={{
        y: -2,
        transition: {
          duration: 0.15,
        },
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
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <button
            type="button"
            onClick={onView}
            className="
              text-left
              text-base font-semibold
              text-[var(--color-text)]
              transition-colors
              hover:text-[var(--color-primary)]
              focus-visible:rounded-md
              focus-visible:outline-none
              focus-visible:ring-2
              focus-visible:ring-[var(--color-primary)]/20
            "
          >
            {item.class.name}
          </button>

          <p className="mt-1 text-xs text-[var(--color-text-muted)]">
            {item.class.level.name}
          </p>

          {item.program && (
            <span className="mt-2 inline-flex rounded-md bg-[var(--color-primary-soft)] px-2 py-1 text-[11px] font-semibold text-[var(--color-primary)]">
              {item.program.name}
            </span>
          )}
        </div>

        <StatusBadge active={item.isActive} />
      </div>

      {/* Subject */}
      <div className="mt-4 flex items-center gap-3">
        <div
          className="
            flex h-10 w-10 shrink-0
            items-center justify-center
            rounded-xl
            bg-[var(--color-primary-soft)]
            text-[var(--color-primary)]
          "
        >
          <BookOpen className="h-5 w-5" />
        </div>

        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-[var(--color-text)]">
            {item.subject.name}
          </p>

          <span
            className="
              mt-1 inline-flex
              rounded-md
              bg-[var(--color-primary-soft)]
              px-2 py-1
              text-[11px] font-semibold
              text-[var(--color-primary)]
            "
          >
            {item.subject.code}
          </span>
        </div>
      </div>

      {/* Teacher assignments */}
      <div className="mt-4 rounded-xl bg-[var(--color-primary-soft)]/40 p-3">
        <div className="flex items-center gap-2">
          <UserRound className="h-4 w-4 text-[var(--color-primary)]" />

          <span className="text-xs font-medium text-[var(--color-text-muted)]">
            {currentTeacherAssignments.length > 1
              ? "Assigned Teachers"
              : "Teacher"}
          </span>

          {hasCurrentTeachers && (
            <span className="ml-auto rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
              {currentTeacherAssignments.length}{" "}
              {currentTeacherAssignments.length === 1
                ? "Assigned"
                : "Assigned"}
            </span>
          )}
        </div>

        {hasCurrentTeachers ? (
          <div className="mt-2 space-y-3">
            {currentTeacherAssignments.map((assignment) => (
              <div
                key={assignment.id}
                className="min-w-0"
              >
                <p className="truncate text-sm font-semibold text-[var(--color-text)]">
                  {getTeacherName(assignment.staff)}
                </p>

                <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                  Staff No: {assignment.staff.staffNumber}
                </p>

                <p className="mt-0.5 text-[11px] text-[var(--color-text-muted)]">
                  {assignment.academicSession.name}
                </p>
              </div>
            ))}
          </div>
        ) : hasLegacyTeacher ? (
          <div className="mt-2">
            <p className="truncate text-sm font-semibold text-[var(--color-text)]">
              {getTeacherName(item.teacher!)}
            </p>

            <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
              Staff No: {item.teacher!.staffNumber}
            </p>
          </div>
        ) : (
          <p className="mt-2 text-sm font-semibold text-[var(--color-text)]">
            No teacher assigned
          </p>
        )}
      </div>

      {/* Metrics */}
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Metric
          icon={GraduationCap}
          label="Class"
          value={item.class.code}
        />

        <Metric
          label="Type"
          value={
            item.isCompulsory
              ? "Compulsory"
              : "Elective"
          }
        />
      </div>

      {/* Actions */}
      <div className="mt-4 flex items-center gap-2">
        <button
          type="button"
          onClick={onView}
          className="
            inline-flex h-10 flex-1
            items-center justify-center gap-2
            rounded-xl
            bg-[var(--color-primary)]
            px-4
            text-sm font-semibold
            text-white
            shadow-sm
            transition
            hover:opacity-90
            active:scale-[0.98]
            focus-visible:outline-none
            focus-visible:ring-2
            focus-visible:ring-[var(--color-primary)]/30
          "
        >
          <Eye className="h-4 w-4" />
          View
        </button>

        <IconButton
          label="Edit assignment"
          onClick={onEdit}
        >
          <Pencil className="h-4 w-4" />
        </IconButton>

        <IconButton
          label={
            item.isActive
              ? "Deactivate assignment"
              : "Reactivate assignment"
          }
          onClick={
            item.isActive
              ? onDeactivate
              : onReactivate
          }
          danger={item.isActive}
          success={!item.isActive}
        >
          {item.isActive ? (
            <PowerOff className="h-4 w-4" />
          ) : (
            <Power className="h-4 w-4" />
          )}
        </IconButton>
      </div>
    </motion.article>
  );
}

function Metric({
  icon: Icon,
  label,
  value,
}: {
  icon?: typeof GraduationCap;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
      <div className="flex items-center gap-1.5">
        {Icon && (
          <Icon className="h-3.5 w-3.5 text-[var(--color-primary)]" />
        )}

        <span className="text-[11px] font-medium text-[var(--color-text-muted)]">
          {label}
        </span>
      </div>

      <p className="mt-1 truncate text-xs font-semibold text-[var(--color-text)]">
        {value}
      </p>
    </div>
  );
}

function IconButton({
  children,
  label,
  onClick,
  danger,
  success,
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
  success?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`
        inline-flex h-10 w-10
        shrink-0 items-center justify-center
        rounded-xl
        border
        transition
        active:scale-[0.96]
        focus-visible:outline-none
        focus-visible:ring-2
        focus-visible:ring-[var(--color-primary)]/20
        ${
          danger
            ? "border-red-500/15 text-red-600 hover:bg-red-500/10"
            : success
              ? "border-emerald-500/15 text-emerald-600 hover:bg-emerald-500/10"
              : "border-[var(--color-border)] text-[var(--color-text-muted)] hover:border-[var(--color-primary)]/30 hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary)]"
        }
      `}
    >
      {children}
    </button>
  );
}