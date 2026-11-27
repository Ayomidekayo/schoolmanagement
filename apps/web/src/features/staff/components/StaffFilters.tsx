// src/features/staff/components/StaffFilters.tsx

import type {
  StaffStatus,
  StaffType,
} from "../types/staff.types";

interface StaffFiltersProps {
  search: string;
  staffType?: StaffType;
  status?: StaffStatus;
  onSearchChange: (value: string) => void;
  onTypeChange: (value?: StaffType) => void;
  onStatusChange: (value?: StaffStatus) => void;
}

export default function StaffFilters({
  search,
  staffType,
  status,
  onSearchChange,
  onTypeChange,
  onStatusChange,
}: StaffFiltersProps) {
  const inputClass =
    "w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--color-primary)]";

  return (
    <div className="grid gap-3 md:grid-cols-[1fr_200px_180px]">
      <input
        value={search}
        onChange={(e) =>
          onSearchChange(e.target.value)
        }
        placeholder="Search staff..."
        className={inputClass}
      />

      <select
        value={staffType ?? ""}
        onChange={(e) =>
          onTypeChange(
            (e.target.value ||
              undefined) as StaffType | undefined,
          )
        }
        className={inputClass}
      >
        <option value="">All staff types</option>
        <option value="TEACHER">Teachers</option>
        <option value="ADMINISTRATIVE">
          Administrative
        </option>
        <option value="ACCOUNTING">Accounting</option>
        <option value="SUPPORT">Support</option>
        <option value="OTHER">Other</option>
      </select>

      <select
        value={status ?? ""}
        onChange={(e) =>
          onStatusChange(
            (e.target.value ||
              undefined) as StaffStatus | undefined,
          )
        }
        className={inputClass}
      >
        <option value="">All statuses</option>
        <option value="ACTIVE">Active</option>
        <option value="INACTIVE">Inactive</option>
        <option value="SUSPENDED">Suspended</option>
        <option value="LEFT">Left</option>
      </select>
    </div>
  );
}