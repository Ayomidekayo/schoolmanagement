import {
  Edit3,
  Power,
  Eye,
  UserRound,
} from "lucide-react";
import type { AcademicClassSubject } from "../../types/academic-class-subject.types";

interface Props {
  assignments: AcademicClassSubject[];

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

export default function AcademicClassSubjectTable({
  assignments,
  onView,
  onEdit,
  onDeactivate,
  onReactivate,
  isActionPending = false,
}: Props) {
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
        <table className="w-full min-w-[850px]">
          <thead>
            <tr className="border-b border-[var(--color-border)] bg-[var(--color-primary-soft)]/30">
              <th className="px-5 py-3 text-left text-xs font-semibold text-[var(--color-text-muted)]">
                Subject
              </th>

              <th className="px-5 py-3 text-left text-xs font-semibold text-[var(--color-text-muted)]">
                Class
              </th>

              <th className="px-5 py-3 text-left text-xs font-semibold text-[var(--color-text-muted)]">
                Teacher
              </th>

              <th className="px-5 py-3 text-left text-xs font-semibold text-[var(--color-text-muted)]">
                Type
              </th>

              <th className="px-5 py-3 text-left text-xs font-semibold text-[var(--color-text-muted)]">
                Status
              </th>

              <th className="px-5 py-3 text-right text-xs font-semibold text-[var(--color-text-muted)]">
                Actions
              </th>
            </tr>
          </thead>

          <tbody>
            {assignments.map((item) => {
              const teacherName = item.teacher
                ? `${item.teacher.firstName} ${item.teacher.lastName}`
                : "Not assigned";

              return (
                <tr
                  key={item.id}
                  className="
                    border-b
                    border-[var(--color-border)]
                    last:border-b-0
                    transition
                    hover:bg-[var(--color-primary-soft)]/20
                  "
                >
                  <td className="px-5 py-4">
                    <div>
                      <p className="text-sm font-semibold text-[var(--color-text)]">
                        {item.subject.name}
                      </p>

                      <span className="mt-1 inline-flex rounded-md bg-[var(--color-primary-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--color-primary)]">
                        {item.subject.code}
                      </span>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <div>
                      <p className="text-sm font-medium text-[var(--color-text)]">
                        {item.class.name}
                      </p>

                      <p className="text-xs text-[var(--color-text-muted)]">
                        {item.class.level.name}
                      </p>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <UserRound className="h-4 w-4 text-[var(--color-text-muted)]" />

                      <span className="text-sm text-[var(--color-text)]">
                        {teacherName}
                      </span>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <span className="rounded-lg bg-[var(--color-primary-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--color-primary)]">
                      {item.isCompulsory
                        ? "Compulsory"
                        : "Elective"}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`
                        rounded-full
                        px-2.5 py-1
                        text-xs font-semibold
                        ${
                          item.isActive
                            ? "bg-emerald-500/10 text-emerald-600"
                            : "bg-red-500/10 text-red-600"
                        }
                      `}
                    >
                      {item.isActive
                        ? "Active"
                        : "Inactive"}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => onView(item)}
                        disabled={isActionPending}
                        className="
                          flex h-9 w-9
                          items-center justify-center
                          rounded-xl
                          text-[var(--color-text-muted)]
                          transition
                          hover:bg-[var(--color-primary-soft)]
                          hover:text-[var(--color-primary)]
                          disabled:cursor-not-allowed
                          disabled:opacity-50
                        "
                        aria-label="View assignment"
                      >
                        <Eye className="h-4 w-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onEdit(item)}
                        disabled={isActionPending}
                        className="
                          flex h-9 w-9
                          items-center justify-center
                          rounded-xl
                          text-[var(--color-text-muted)]
                          transition
                          hover:bg-[var(--color-primary-soft)]
                          hover:text-[var(--color-primary)]
                          disabled:cursor-not-allowed
                          disabled:opacity-50
                        "
                        aria-label="Edit assignment"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          item.isActive
                            ? onDeactivate(item)
                            : onReactivate(item)
                        }
                        disabled={isActionPending}
                        className={`
                          flex h-9 w-9
                          items-center justify-center
                          rounded-xl
                          transition
                          disabled:cursor-not-allowed
                          disabled:opacity-50
                          ${
                            item.isActive
                              ? "text-red-600 hover:bg-red-500/10"
                              : "text-emerald-600 hover:bg-emerald-500/10"
                          }
                        `}
                        aria-label={
                          item.isActive
                            ? "Deactivate"
                            : "Reactivate"
                        }
                      >
                        <Power className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}