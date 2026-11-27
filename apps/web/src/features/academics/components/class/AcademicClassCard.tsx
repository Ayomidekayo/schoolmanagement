import { Edit3, Eye, Users } from "lucide-react";

import type { AcademicClass } from "../../types/academic-class.types";

interface AcademicClassCardProps {
  academicClass: AcademicClass;
  onView: (academicClass: AcademicClass) => void;
  onEdit: (academicClass: AcademicClass) => void;
  onDeactivate: (academicClass: AcademicClass) => void;
  onReactivate: (academicClass: AcademicClass) => void;
}

export default function AcademicClassCard({
  academicClass,
  onView,
  onEdit,
  onDeactivate,
  onReactivate,
}: AcademicClassCardProps) {
  const sections = academicClass._count?.sections ?? 0;
  const students = academicClass._count?.enrollments ?? 0;

  return (
    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate font-semibold text-[var(--color-text)]">
              {academicClass.name}
            </h3>

            <span
              className={[
                "rounded-full px-2 py-1 text-[10px] font-medium",
                academicClass.isActive
                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
                  : "bg-slate-100 text-slate-600 dark:bg-slate-500/10 dark:text-slate-400",
              ].join(" ")}
            >
              {academicClass.isActive ? "Active" : "Inactive"}
            </span>
          </div>

          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            {academicClass.level?.name}
          </p>
        </div>

        <span className="shrink-0 rounded-lg border border-[var(--color-border)] px-2.5 py-1 text-xs font-semibold text-[var(--color-text)]">
          {academicClass.code}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        <div className="rounded-xl bg-[var(--color-primary-soft)] p-3">
          <p className="text-[11px] text-[var(--color-text-muted)]">
            Sequence
          </p>
          <p className="mt-1 font-semibold text-[var(--color-text)]">
            {academicClass.sequence ?? "—"}
          </p>
        </div>

        <div className="rounded-xl bg-[var(--color-primary-soft)] p-3">
          <p className="text-[11px] text-[var(--color-text-muted)]">
            Sections
          </p>
          <p className="mt-1 font-semibold text-[var(--color-text)]">
            {sections}
          </p>
        </div>

        <div className="rounded-xl bg-[var(--color-primary-soft)] p-3">
          <p className="text-[11px] text-[var(--color-text-muted)]">
            Students
          </p>
          <p className="mt-1 flex items-center gap-1 font-semibold text-[var(--color-text)]">
            <Users className="h-3.5 w-3.5" />
            {students}
          </p>
        </div>
      </div>

      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={() => onView(academicClass)}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] px-3 py-2.5 text-sm font-medium text-[var(--color-text)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
        >
          <Eye className="h-4 w-4" />
          View
        </button>

        <button
          type="button"
          onClick={() => onEdit(academicClass)}
          className="rounded-xl border border-[var(--color-border)] px-3 py-2.5 text-[var(--color-text-muted)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
        >
          <Edit3 className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() =>
            academicClass.isActive
              ? onDeactivate(academicClass)
              : onReactivate(academicClass)
          }
          className="rounded-xl border border-[var(--color-border)] px-3 py-2.5 text-sm text-[var(--color-text-muted)] transition hover:text-[var(--color-text)]"
        >
          {academicClass.isActive ? "Deactivate" : "Reactivate"}
        </button>
      </div>
    </div>
  );
}