import { motion, type Variants } from "framer-motion";
import { Edit3, Eye, MoreHorizontal } from "lucide-react";

import type { AcademicClass } from "../../types/academic-class.types";

interface AcademicClassTableProps {
  classes: AcademicClass[];
  onView: (academicClass: AcademicClass) => void;
  onEdit: (academicClass: AcademicClass) => void;
  onDeactivate: (academicClass: AcademicClass) => void;
  onReactivate: (academicClass: AcademicClass) => void;
}

const rowVariants: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.2,
      ease: "easeOut",
    },
  },
};

export default function AcademicClassTable({
  classes,
  onView,
  onEdit,
  onDeactivate,
  onReactivate,
}: AcademicClassTableProps) {
  return (
    <div className="hidden overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm md:block">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px]">
          <thead>
            <tr className="border-b border-[var(--color-border)] bg-[var(--color-primary-soft)]">
              <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                Class
              </th>

              <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                Level
              </th>

              <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                Code
              </th>

              <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                Sequence
              </th>

              <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                Sections
              </th>

              <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                Students
              </th>

              <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                Status
              </th>

              <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                Actions
              </th>
            </tr>
          </thead>

          <tbody>
            {classes.map((academicClass, index) => (
              <motion.tr
                key={academicClass.id}
                variants={rowVariants}
                initial="hidden"
                animate="visible"
                transition={{ delay: index * 0.03 }}
                className="border-b border-[var(--color-border)] last:border-b-0 hover:bg-[var(--color-primary-soft)]/40"
              >
                <td className="px-5 py-4">
                  <div>
                    <p className="font-medium text-[var(--color-text)]">
                      {academicClass.name}
                    </p>

                    <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                      {academicClass.level?.name}
                    </p>
                  </div>
                </td>

                <td className="px-5 py-4">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-[var(--color-text)]">
                      {academicClass.level?.name}
                    </span>

                    <span className="rounded-md bg-[var(--color-primary-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--color-primary)]">
                      {academicClass.level?.code}
                    </span>
                  </div>
                </td>

                <td className="px-5 py-4">
                  <span className="rounded-lg border border-[var(--color-border)] px-2.5 py-1 text-xs font-semibold text-[var(--color-text)]">
                    {academicClass.code}
                  </span>
                </td>

                <td className="px-5 py-4 text-sm text-[var(--color-text-muted)]">
                  {academicClass.sequence ?? "—"}
                </td>

                <td className="px-5 py-4 text-sm font-medium text-[var(--color-text)]">
                  {academicClass._count?.sections ?? 0}
                </td>

                <td className="px-5 py-4 text-sm font-medium text-[var(--color-text)]">
                  {academicClass._count?.enrollments ?? 0}
                </td>

                <td className="px-5 py-4">
                  <span
                    className={[
                      "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium",
                      academicClass.isActive
                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
                        : "bg-slate-100 text-slate-600 dark:bg-slate-500/10 dark:text-slate-400",
                    ].join(" ")}
                  >
                    {academicClass.isActive ? "Active" : "Inactive"}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onView(academicClass)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border)] px-3 py-2 text-xs font-medium text-[var(--color-text)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View
                    </button>

                    <button
                      type="button"
                      onClick={() => onEdit(academicClass)}
                      aria-label={`Edit ${academicClass.name}`}
                      className="rounded-lg border border-[var(--color-border)] p-2 text-[var(--color-text-muted)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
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
                      aria-label={
                        academicClass.isActive
                          ? `Deactivate ${academicClass.name}`
                          : `Reactivate ${academicClass.name}`
                      }
                      className="rounded-lg border border-[var(--color-border)] p-2 text-[var(--color-text-muted)] transition hover:text-[var(--color-text)]"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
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