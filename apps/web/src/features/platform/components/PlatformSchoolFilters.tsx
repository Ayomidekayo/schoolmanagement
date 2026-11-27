import {
  Filter,
  Search,
  X,
} from "lucide-react";

export type SchoolStatusFilter =
  | ""
  | "ACTIVE"
  | "SUSPENDED";

interface PlatformSchoolFiltersProps {
  search: string;
  status: SchoolStatusFilter;
  hasFilters: boolean;

  onSearchChange: (
    value: string,
  ) => void;

  onStatusChange: (
    value: SchoolStatusFilter,
  ) => void;

  onSearch: () => void;
  onClear: () => void;
}

export function PlatformSchoolFilters({
  search,
  status,
  hasFilters,
  onSearchChange,
  onStatusChange,
  onSearch,
  onClear,
}: PlatformSchoolFiltersProps) {
  return (
    <div
      className="
        rounded-2xl
        border border-slate-200
        bg-white
        p-4
        shadow-sm
        dark:border-slate-800
        dark:bg-slate-900
      "
    >
      <div className="flex flex-col gap-3 lg:flex-row">
        {/* Search */}
        <div className="relative min-w-0 flex-1">
          <Search
            size={17}
            className="
              absolute
              left-3.5
              top-1/2
              -translate-y-1/2
              text-slate-400
            "
          />

          <input
            value={search}
            onChange={(event) =>
              onSearchChange(
                event.target.value,
              )
            }
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                onSearch();
              }
            }}
            placeholder="Search schools by name or slug..."
            className="
              h-11
              w-full
              rounded-xl
              border border-slate-200
              bg-slate-50
              pl-10
              pr-4
              text-sm
              outline-none
              transition
              placeholder:text-slate-400
              focus:border-[var(--color-primary)]
              focus:bg-white
              dark:border-slate-800
              dark:bg-slate-950
              dark:focus:bg-slate-950
            "
          />
        </div>

        {/* Status */}
        <div className="relative">
          <Filter
            size={16}
            className="
              pointer-events-none
              absolute
              left-3.5
              top-1/2
              -translate-y-1/2
              text-slate-400
            "
          />

          <select
            value={status}
            onChange={(event) =>
              onStatusChange(
                event.target
                  .value as SchoolStatusFilter,
              )
            }
            className="
              h-11
              w-full
              min-w-[170px]
              appearance-none
              rounded-xl
              border border-slate-200
              bg-slate-50
              pl-10
              pr-9
              text-sm
              outline-none
              transition
              focus:border-[var(--color-primary)]
              dark:border-slate-800
              dark:bg-slate-950
            "
          >
            <option value="">
              All statuses
            </option>

            <option value="ACTIVE">
              Active
            </option>

            <option value="SUSPENDED">
              Suspended
            </option>
          </select>
        </div>

        <button
          type="button"
          onClick={onSearch}
          className="
            inline-flex
            h-11
            items-center
            justify-center
            gap-2
            rounded-xl
            bg-[var(--color-secondary)]
            px-5
            text-sm
            font-semibold
            text-white
            transition
            hover:opacity-90
            dark:bg-white
            dark:text-slate-950
          "
        >
          <Search size={16} />
          Search
        </button>
      </div>

      {hasFilters && (
        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Filters are currently applied.
          </p>

          <button
            type="button"
            onClick={onClear}
            className="
              inline-flex
              items-center
              gap-1.5
              text-xs
              font-semibold
              text-slate-600
              hover:text-slate-950
              dark:text-slate-400
              dark:hover:text-white
            "
          >
            <X size={14} />
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}