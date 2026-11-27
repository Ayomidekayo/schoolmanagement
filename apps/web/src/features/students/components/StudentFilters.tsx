import { Search, X } from "lucide-react";

import type {
  StudentListQuery,
  StudentStatus,
} from "../types/student.types";

interface Props {
  filters: StudentListQuery;
  onChange: (
    filters: StudentListQuery,
  ) => void;
}

const statuses: {
  value: StudentStatus;
  label: string;
}[] = [
  { value: "ACTIVE", label: "Active" },
  { value: "INACTIVE", label: "Inactive" },
  { value: "GRADUATED", label: "Graduated" },
  { value: "TRANSFERRED", label: "Transferred" },
  { value: "WITHDRAWN", label: "Withdrawn" },
];

export default function StudentFilters({
  filters,
  onChange,
}: Props) {
  const hasFilters =
    Boolean(filters.search) ||
    Boolean(filters.status);

  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-1 flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={filters.search ?? ""}
            onChange={(event) =>
              onChange({
                ...filters,
                search:
                  event.target.value || undefined,
                page: 1,
              })
            }
            placeholder="Search students..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-slate-400 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
          />
        </div>

        <select
          value={filters.status ?? ""}
          onChange={(event) =>
            onChange({
              ...filters,
              status:
                (event.target.value ||
                  undefined) as StudentStatus | undefined,
              page: 1,
            })
          }
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
        >
          <option value="">All statuses</option>

          {statuses.map((status) => (
            <option
              key={status.value}
              value={status.value}
            >
              {status.label}
            </option>
          ))}
        </select>
      </div>

      {hasFilters && (
        <button
          type="button"
          onClick={() =>
            onChange({
              page: 1,
              limit: filters.limit,
            })
          }
          className="inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <X size={16} />
          Clear
        </button>
      )}
    </div>
  );
}