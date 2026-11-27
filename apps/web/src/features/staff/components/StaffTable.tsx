// src/features/staff/components/StaffTable.tsx

import {
  Eye,
  MoreHorizontal,
  Pencil,
  Trash2,
  UserCheck,
} from "lucide-react";
import type { Staff } from "../types/staff.types";



interface StaffTableProps {
  staff: Staff[];
  isLoading: boolean;
  onView: (staff: Staff) => void;
  onEdit: (staff: Staff) => void;
  onDelete: (staff: Staff) => void;
}

function getStaffTypeLabel(
  type: Staff["staffType"],
) {
  const labels = {
    TEACHER: "Teacher",
    ADMINISTRATIVE: "Administrative",
    ACCOUNTING: "Accounting",
    SUPPORT: "Support",
    OTHER: "Other",
  };

  return labels[type];
}

function getStatusLabel(
  status: Staff["status"],
) {
  return (
    status.charAt(0) +
    status.slice(1).toLowerCase()
  );
}

function getStatusClass(
  status: Staff["status"],
) {
  switch (status) {
    case "ACTIVE":
      return "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400";

    case "SUSPENDED":
      return "bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400";

    case "LEFT":
      return "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400";

    default:
      return "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300";
  }
}

function getInitials(staff: Staff) {
  return `${staff.firstName.charAt(0)}${staff.lastName.charAt(0)}`.toUpperCase();
}

function getFullName(staff: Staff) {
  return [
    staff.firstName,
    staff.middleName,
    staff.lastName,
  ]
    .filter(Boolean)
    .join(" ");
}

export default function StaffTable({
  staff,
  isLoading,
  onView,
  onEdit,
  onDelete,
}: StaffTableProps) {
  if (isLoading) {
    return (
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <div className="hidden md:block">
          {Array.from({ length: 6 }).map(
            (_, index) => (
              <div
                key={index}
                className="flex animate-pulse items-center gap-6 border-b border-slate-100 px-6 py-5 last:border-0 dark:border-slate-800"
              >
                <div className="h-10 w-10 rounded-full bg-slate-200 dark:bg-slate-800" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-40 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-3 w-28 rounded bg-slate-200 dark:bg-slate-800" />
                </div>
                <div className="h-4 w-20 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-6 w-20 rounded-full bg-slate-200 dark:bg-slate-800" />
              </div>
            ),
          )}
        </div>

        <div className="space-y-3 p-4 md:hidden">
          {Array.from({ length: 4 }).map(
            (_, index) => (
              <div
                key={index}
                className="animate-pulse rounded-xl border border-slate-200 p-4 dark:border-slate-800"
              >
                <div className="h-4 w-32 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="mt-3 h-3 w-48 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="mt-3 h-6 w-20 rounded-full bg-slate-200 dark:bg-slate-800" />
              </div>
            ),
          )}
        </div>
      </div>
    );
  }

  if (!staff.length) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-slate-100 dark:bg-slate-900">
          <UserCheck
            size={22}
            className="text-slate-400"
          />
        </div>

        <h3 className="mt-4 font-semibold text-slate-900 dark:text-white">
          No staff found
        </h3>

        <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
          Try adjusting your search or filters,
          or add your first staff member.
        </p>
      </div>
    );
  }

  return (
    <>
      {/* MOBILE */}
      <div className="space-y-3 md:hidden">
        {staff.map((member) => (
          <div
            key={member.id}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-950"
          >
            <div className="flex items-start justify-between gap-3">
              <button
                type="button"
                onClick={() => onView(member)}
                className="flex min-w-0 items-center gap-3 text-left"
              >
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[var(--color-primary)]/10 text-sm font-bold text-[var(--color-primary)]">
                  {getInitials(member)}
                </div>

                <div className="min-w-0">
                  <p className="truncate font-semibold text-slate-900 dark:text-white">
                    {getFullName(member)}
                  </p>

                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {member.email || "No email"}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onView(member)}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <MoreHorizontal size={18} />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
              <div>
                <p className="text-[11px] uppercase tracking-wide text-slate-400">
                  Staff No.
                </p>

                <p className="mt-1 text-sm font-medium">
                  {member.staffNumber}
                </p>
              </div>

              <div>
                <p className="text-[11px] uppercase tracking-wide text-slate-400">
                  Type
                </p>

                <p className="mt-1 text-sm font-medium">
                  {getStaffTypeLabel(member.staffType)}
                </p>
              </div>

              <div>
                <p className="text-[11px] uppercase tracking-wide text-slate-400">
                  Status
                </p>

                <span
                  className={`mt-1 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${getStatusClass(member.status)}`}
                >
                  {getStatusLabel(member.status)}
                </span>
              </div>

              <div>
                <p className="text-[11px] uppercase tracking-wide text-slate-400">
                  Account
                </p>

                <p className="mt-1 text-sm">
                  {member.userId ? (
                    <span className="text-emerald-600">
                      Activated
                    </span>
                  ) : (
                    <span className="text-slate-500">
                      Not activated
                    </span>
                  )}
                </p>
              </div>
            </div>

            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => onView(member)}
                className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <Eye
                  size={14}
                  className="mr-1 inline"
                />
                View
              </button>

              <button
                type="button"
                onClick={() => onEdit(member)}
                className="flex-1 rounded-lg bg-[var(--color-primary)] px-3 py-2 text-xs font-semibold text-white transition hover:opacity-90"
              >
                <Pencil
                  size={14}
                  className="mr-1 inline"
                />
                Edit
              </button>

              <button
                type="button"
                onClick={() => onDelete(member)}
                className="grid h-9 w-9 place-items-center rounded-lg border border-red-200 text-red-600 hover:bg-red-50 dark:border-red-900/50 dark:hover:bg-red-950/30"
              >
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* TABLE — TABLET / DESKTOP */}
      <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:block dark:border-slate-800 dark:bg-slate-950">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/60">
              <tr>
                <TableHeader>Staff</TableHeader>
                <TableHeader>Staff No.</TableHeader>
                <TableHeader>Type</TableHeader>
                <TableHeader>Status</TableHeader>
                <TableHeader>Account</TableHeader>
                <TableHeader>Action</TableHeader>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {staff.map((member) => (
                <tr
                  key={member.id}
                  className="transition hover:bg-slate-50 dark:hover:bg-slate-900/50"
                >
                  <td className="px-6 py-4">
                    <button
                      type="button"
                      onClick={() => onView(member)}
                      className="flex items-center gap-3 text-left"
                    >
                      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[var(--color-primary)]/10 text-sm font-bold text-[var(--color-primary)]">
                        {getInitials(member)}
                      </div>

                      <div className="min-w-0">
                        <p className="font-medium text-slate-900 dark:text-white">
                          {getFullName(member)}
                        </p>

                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {member.email || "No email"}
                        </p>
                      </div>
                    </button>
                  </td>

                  <td className="px-6 py-4 text-sm font-medium">
                    {member.staffNumber}
                  </td>

                  <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">
                    {getStaffTypeLabel(member.staffType)}
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${getStatusClass(member.status)}`}
                    >
                      {getStatusLabel(member.status)}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-sm">
                    {member.userId ? (
                      <span className="text-emerald-600">
                        Activated
                      </span>
                    ) : (
                      <span className="text-slate-500">
                        Not activated
                      </span>
                    )}
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onView(member)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                      >
                        <Eye size={14} />
                        View
                      </button>

                      <button
                        type="button"
                        onClick={() => onEdit(member)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-primary)] px-3 py-2 text-xs font-semibold text-white transition hover:opacity-90"
                      >
                        <Pencil size={14} />
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => onDelete(member)}
                        className="grid h-9 w-9 place-items-center rounded-lg border border-red-200 text-red-600 transition hover:bg-red-50 dark:border-red-900/50 dark:hover:bg-red-950/30"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

function TableHeader({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
      {children}
    </th>
  );
}