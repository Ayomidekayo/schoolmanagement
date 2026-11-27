// src/features/teachers/components/TeacherFilters.tsx

import {
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";

import type {
  TeacherListQuery,
  TeacherStatus,
} from "../types/teacher.types";

interface TeacherFiltersProps {
  search: string;
  status?: TeacherStatus;

  onSearchChange: (
    value: string,
  ) => void;

  onStatusChange: (
    value: string,
  ) => void;

  onClear: () => void;
}

export default function TeacherFilters({
  search,
  status,
  onSearchChange,
  onStatusChange,
  onClear,
}: TeacherFiltersProps) {
  const hasFilters =
    Boolean(search.trim()) ||
    Boolean(status);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search
            size={18}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="search"
            value={search}
            onChange={(event) =>
              onSearchChange(
                event.target.value,
              )
            }
            placeholder="Search by name, email or staff number..."
            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[var(--color-primary)] focus:bg-white focus:ring-2 focus:ring-[var(--color-primary)]/10 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:bg-slate-900"
          />
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <SlidersHorizontal
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <select
              value={status ?? ""}
              onChange={(event) =>
                onStatusChange(
                  event.target.value,
                )
              }
              className="h-11 min-w-[150px] appearance-none rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-9 text-sm font-medium text-slate-700 outline-none focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/10 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value="">
                All statuses
              </option>

              <option value="ACTIVE">
                Active
              </option>

              <option value="INACTIVE">
                Inactive
              </option>

              <option value="SUSPENDED">
                Suspended
              </option>

              <option value="LEFT">
                Left
              </option>
            </select>
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={onClear}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              title="Clear filters"
            >
              <X size={17} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}