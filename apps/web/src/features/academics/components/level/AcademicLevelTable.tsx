import { Eye, Pencil, Power, PowerOff } from 'lucide-react'

import type { AcademicLevel } from '../../types/academic-level.types'

interface AcademicLevelTableProps {
  levels: AcademicLevel[]
  onView: (id: string) => void
  onEdit: (id: string) => void
  onDeactivate: (id: string) => void
  onReactivate: (id: string) => void
}

export function AcademicLevelTable({
  levels,
  onView,
  onEdit,
  onDeactivate,
  onReactivate,
}: AcademicLevelTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px]">
          <thead>
            <tr className="border-b border-[var(--color-border)] bg-[var(--color-primary-soft)]">
              <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                Level
              </th>

              <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                Code
              </th>

              <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                Classes
              </th>

              <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                Sequence
              </th>

              <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                Status
              </th>

              <th className="px-5 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[var(--color-border)]">
            {levels.map((level) => (
              <tr
                key={level.id}
                className="transition hover:bg-[var(--color-primary-soft)]/40"
              >
                <td className="px-5 py-4">
                  <div>
                    <p className="text-sm font-semibold text-[var(--color-text)]">
                      {level.name}
                    </p>

                    <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                      Academic level
                    </p>
                  </div>
                </td>

                <td className="px-5 py-4">
                  <span className="rounded-lg bg-[var(--color-primary-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--color-primary)]">
                    {level.code}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <span className="text-sm font-medium text-[var(--color-text)]">
                    {level._count?.classes ?? 0}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <span className="text-sm text-[var(--color-text-muted)]">
                    {level.sequence}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                      level.isActive
                        ? 'bg-emerald-500/10 text-emerald-600'
                        : 'bg-red-500/10 text-red-600'
                    }`}
                  >
                    {level.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onView(level.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border)] px-3 py-2 text-xs font-semibold text-[var(--color-text-muted)] transition hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-text)]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View
                    </button>

                    <button
                      type="button"
                      onClick={() => onEdit(level.id)}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-text-muted)] transition hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-text)]"
                      aria-label={`Edit ${level.name}`}
                    >
                      <Pencil className="h-4 w-4" />
                    </button>

                    {level.isActive ? (
                      <button
                        type="button"
                        onClick={() => onDeactivate(level.id)}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-500/20 text-red-500 transition hover:bg-red-500/10"
                        aria-label={`Deactivate ${level.name}`}
                      >
                        <PowerOff className="h-4 w-4" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onReactivate(level.id)}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-500/20 text-emerald-600 transition hover:bg-emerald-500/10"
                        aria-label={`Reactivate ${level.name}`}
                      >
                        <Power className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}