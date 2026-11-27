import { Eye, Pencil, Power, PowerOff } from "lucide-react";
import { motion } from "framer-motion";

import type { ClassSubject } from "../../types/class-subject.types";

interface ClassSubjectTableProps {
  items: ClassSubject[];
  onView: (item: ClassSubject) => void;
  onEdit: (item: ClassSubject) => void;
  onDeactivate: (item: ClassSubject) => void;
  onReactivate: (item: ClassSubject) => void;
}

// function getTeacherName(item: ClassSubject) {
//   if (!item.teacher) return "Not assigned";

//   return [
//     item.teacher.firstName,
//     item.teacher.middleName,
//     item.teacher.lastName,
//   ]
//     .filter(Boolean)
//     .join(" ");
// }
function getTeacherName(item: ClassSubject) {
  const currentAssignments =
    item.currentTeacherAssignments ?? [];

  if (currentAssignments.length > 0) {
    return currentAssignments
      .map((assignment) =>
        [
          assignment.staff.firstName,
          assignment.staff.middleName,
          assignment.staff.lastName,
        ]
          .filter(Boolean)
          .join(" "),
      )
      .join(", ");
  }

  // Backward compatibility for legacy teacher records.
  if (item.teacher) {
    return [
      item.teacher.firstName,
      item.teacher.middleName,
      item.teacher.lastName,
    ]
      .filter(Boolean)
      .join(" ");
  }

  return "Not assigned";
}
export function ClassSubjectTable({
  items,
  onView,
  onEdit,
  onDeactivate,
  onReactivate,
}: ClassSubjectTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-[900px] w-full">
          <thead>
            <tr className="border-b border-[var(--color-border)] bg-[var(--color-primary-soft)]/25">
              <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
                Class
              </th>

              <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
                Subject
              </th>

              <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
                Teacher
              </th>

              <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
                Type
              </th>

              <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
                Status
              </th>

              <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
                Actions
              </th>
            </tr>
          </thead>

          <tbody>
            {items.map((item, index) => (
              <motion.tr
                key={item.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.16, delay: index * 0.02 }}
                className="border-b border-[var(--color-border)] last:border-b-0 hover:bg-[var(--color-primary-soft)]/10"
              >
                <td className="px-5 py-4">
                  <div>
                    <p className="font-semibold text-[var(--color-text)]">
                      {item.class.name}
                    </p>

                    <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                      {item.class.level.name} · {item.class.code}
                    </p>
                  </div>
                </td>

                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-xs font-bold text-[var(--color-primary)]">
                      {item.subject.code.slice(0, 3)}
                    </div>

                    <div>
                      <p className="font-medium text-[var(--color-text)]">
                        {item.subject.name}
                      </p>

                      <p className="text-xs text-[var(--color-text-muted)]">
                        {item.subject.code}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="px-5 py-4">
                  <div>
                    <p className="text-sm font-medium text-[var(--color-text)]">
                      {getTeacherName(item)}
                    </p>

                {item.currentTeacherAssignments?.length ? (
  <p className="text-xs text-[var(--color-text-muted)]">
    {item.currentTeacherAssignments
      .map((assignment) => assignment.staff.staffNumber)
      .join(", ")}
  </p>
) : item.teacher ? (
  <p className="text-xs text-[var(--color-text-muted)]">
    {item.teacher.staffNumber}
  </p>
) : null}
                  </div>
                </td>

                <td className="px-5 py-4">
                  <span
                    className={[
                      "inline-flex rounded-lg px-2.5 py-1 text-xs font-semibold",
                      item.isCompulsory
                        ? "bg-[var(--color-primary-soft)] text-[var(--color-primary)]"
                        : "bg-slate-500/10 text-slate-600",
                    ].join(" ")}
                  >
                    {item.isCompulsory ? "Compulsory" : "Elective"}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <span
                    className={[
                      "inline-flex rounded-lg px-2.5 py-1 text-xs font-semibold",
                      item.isActive
                        ? "bg-emerald-500/10 text-emerald-600"
                        : "bg-red-500/10 text-red-600",
                    ].join(" ")}
                  >
                    {item.isActive ? "Active" : "Inactive"}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onView(item)}
                      className="inline-flex items-center gap-2 rounded-xl bg-[var(--color-primary)] px-3 py-2 text-xs font-semibold text-white transition hover:opacity-90"
                    >
                      <Eye className="h-4 w-4" />
                      View
                    </button>

                    <button
                      type="button"
                      onClick={() => onEdit(item)}
                      className="rounded-xl border border-[var(--color-border)] p-2 text-[var(--color-text-muted)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                      aria-label="Edit assignment"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        item.isActive
                          ? onDeactivate(item)
                          : onReactivate(item)
                      }
                      className={[
                        "rounded-xl p-2 transition",
                        item.isActive
                          ? "text-red-500 hover:bg-red-500/10"
                          : "text-emerald-600 hover:bg-emerald-500/10",
                      ].join(" ")}
                      aria-label={
                        item.isActive
                          ? "Deactivate assignment"
                          : "Reactivate assignment"
                      }
                    >
                      {item.isActive ? (
                        <PowerOff className="h-4 w-4" />
                      ) : (
                        <Power className="h-4 w-4" />
                      )}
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