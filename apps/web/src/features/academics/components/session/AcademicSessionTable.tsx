import {
  CalendarDays,
  Eye,
} from "lucide-react";

import type { AcademicSession } from "../../types/academic.types";

interface AcademicSessionTableProps {
  sessions: AcademicSession[];
  onView: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void | Promise<void>;
}

function formatDate(
  date: string | null | undefined,
): string {
  if (!date) {
    return "Not set";
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Invalid date";
  }

  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsedDate);
}

function StatusBadge({
  isCurrent,
  isActive,
}: {
  isCurrent: boolean;
  isActive: boolean;
}) {
  if (isCurrent) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-primary-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--color-primary)]">
        <span className="h-1.5 w-1.5 rounded-full bg-current" />
        Current
      </span>
    );
  }

  if (isActive) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
        <span className="h-1.5 w-1.5 rounded-full bg-current" />
        Active
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-500/10 px-2.5 py-1 text-[11px] font-semibold text-[var(--color-text-muted)]">
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      Inactive
    </span>
  );
}

export function AcademicSessionTable({
  sessions,
  onView,
}: AcademicSessionTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px]">
          <thead>
            <tr className="border-b border-[var(--color-border)] bg-[var(--color-primary-soft)]/30">
              <th className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-text-muted)]">
                Academic Session
              </th>

              <th className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-text-muted)]">
                Period
              </th>

              <th className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-text-muted)]">
                Terms
              </th>

              <th className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-text-muted)]">
                Status
              </th>

              <th className="px-5 py-3.5 text-right text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-text-muted)]">
                Action
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[var(--color-border)]">
            {sessions.map((session) => {
              const termCount =
                session._count?.terms ??
                session.terms?.length ??
                0;

              return (
                <tr
                  key={session.id}
                  className="group transition-colors hover:bg-[var(--color-primary-soft)]/20"
                >
                  {/* Session */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)]">
                        <CalendarDays className="h-4.5 w-4.5 text-[var(--color-primary)]" />
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[var(--color-text)]">
                          {session.name}
                        </p>

                        {session.campus && (
                          <p className="mt-0.5 truncate text-xs text-[var(--color-text-muted)]">
                            {session.campus.name}
                          </p>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Period */}
                  <td className="px-5 py-4">
                    <div className="text-sm font-medium text-[var(--color-text)]">
                      {formatDate(session.startDate)}
                    </div>

                    <div className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                      to {formatDate(session.endDate)}
                    </div>
                  </td>

                  {/* Terms */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-[var(--color-primary-soft)] px-2 text-xs font-semibold text-[var(--color-primary)]">
                        {termCount}
                      </span>

                      <span className="text-xs text-[var(--color-text-muted)]">
                        {termCount === 1
                          ? "term"
                          : "terms"}
                      </span>
                    </div>
                  </td>

                  {/* Status */}
                  <td className="px-5 py-4">
                    <StatusBadge
                      isCurrent={session.isCurrent}
                      isActive={session.isActive}
                    />
                  </td>

                  {/* Action */}
                  <td className="px-5 py-4 text-right">
                    <button
                      type="button"
                      onClick={() =>
                        onView(session.id)
                      }
                      className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-xs font-semibold text-[var(--color-text)] transition-all hover:border-[var(--color-primary)]/30 hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary)] active:scale-[0.97]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View
                    </button>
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

export default AcademicSessionTable;