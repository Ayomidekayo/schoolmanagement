import {
  Eye,
  GraduationCap,
  Mail,
  Phone,
} from "lucide-react";

import type { Teacher } from "../types/teacher.types";

interface TeacherTableProps {
  teachers: Teacher[];
  isLoading: boolean;
  onView: (teacher: Teacher) => void;
}

function getFullName(teacher: Teacher): string {
  return [teacher.firstName, teacher.middleName, teacher.lastName]
    .filter(Boolean)
    .join(" ");
}

function getInitials(teacher: Teacher): string {
  const first = teacher.firstName?.trim().charAt(0) ?? "";
  const last = teacher.lastName?.trim().charAt(0) ?? "";
  return `${first}${last}`.toUpperCase() || "T";
}

function statusClass(status: Teacher["status"]): string {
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

function statusLabel(status: Teacher["status"]): string {
  const value = String(status ?? "UNKNOWN");
  return value.charAt(0) + value.slice(1).toLowerCase();
}

function LoadingState() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="hidden md:block">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="flex animate-pulse items-center gap-5 border-b border-slate-100 px-6 py-5 last:border-0 dark:border-slate-800"
          >
            <div className="h-11 w-11 rounded-full bg-slate-200 dark:bg-slate-800" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-44 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-3 w-28 rounded bg-slate-200 dark:bg-slate-800" />
            </div>
            <div className="h-4 w-24 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-7 w-20 rounded-full bg-slate-200 dark:bg-slate-800" />
            <div className="h-9 w-20 rounded-lg bg-slate-200 dark:bg-slate-800" />
          </div>
        ))}
      </div>
      <div className="space-y-3 p-4 md:hidden">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="animate-pulse rounded-xl border border-slate-200 p-4 dark:border-slate-800"
          >
            <div className="flex gap-3">
              <div className="h-11 w-11 rounded-full bg-slate-200 dark:bg-slate-800" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-36 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-3 w-24 rounded bg-slate-200 dark:bg-slate-800" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center dark:border-slate-700 dark:bg-slate-950">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
        <GraduationCap size={26} />
      </div>
      <h3 className="mt-5 text-base font-bold text-slate-950 dark:text-white">
        No teachers found
      </h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500 dark:text-slate-400">
        There are no teachers matching the current search or filter.
      </p>
    </div>
  );
}

function AssignmentInfo() {
  return (
    <span className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
      <GraduationCap size={14} />
      View on profile
    </span>
  );
}

export default function TeacherTable({
  teachers,
  isLoading,
  onView,
}: TeacherTableProps) {
  if (isLoading) return <LoadingState />;
  if (!teachers.length) return <EmptyState />;

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
      {/* MOBILE */}
      <div className="divide-y divide-slate-100 md:hidden dark:divide-slate-800">
        {teachers.map((teacher) => {
          const fullName = getFullName(teacher);

          return (
            <article key={teacher.id} className="p-4">
              <div className="flex items-start gap-3">
                {teacher.user?.profilePhotoUrl ? (
                  <img
                    src={teacher.user.profilePhotoUrl}
                    alt={fullName}
                    className="h-12 w-12 shrink-0 rounded-full object-cover"
                  />
                ) : (
                  <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[var(--color-primary)]/10 text-sm font-bold text-[var(--color-primary)]">
                    {getInitials(teacher)}
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => onView(teacher)}
                        className="truncate text-left text-sm font-bold text-slate-950 hover:text-[var(--color-primary)] dark:text-white"
                      >
                        {fullName}
                      </button>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {teacher.staffNumber}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusClass(teacher.status)}`}
                    >
                      {statusLabel(teacher.status)}
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-1 gap-2 text-xs text-slate-500 dark:text-slate-400">
                    {teacher.email && (
                      <div className="flex min-w-0 items-center gap-2">
                        <Mail size={14} className="shrink-0" />
                        <span className="truncate">{teacher.email}</span>
                      </div>
                    )}
                    {teacher.phone && (
                      <div className="flex items-center gap-2">
                        <Phone size={14} className="shrink-0" />
                        <span>{teacher.phone}</span>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs text-slate-400">Teaching responsibilities</p>
                      <div className="mt-1">
                        <AssignmentInfo />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onView(teacher)}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]/30 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <Eye size={14} />
                      View profile
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* DESKTOP */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[900px] text-left">
          <thead className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/60">
            <tr>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Teacher</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Staff No.</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Contact</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Teaching responsibilities</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Status</th>
              <th className="px-6 py-4 text-right text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {teachers.map((teacher) => {
              const fullName = getFullName(teacher);

              return (
                <tr
                  key={teacher.id}
                  className="transition hover:bg-slate-50/80 dark:hover:bg-slate-900/50"
                >
                  <td className="px-6 py-4">
                    <button
                      type="button"
                      onClick={() => onView(teacher)}
                      className="flex items-center gap-3 text-left"
                    >
                      {teacher.user?.profilePhotoUrl ? (
                        <img
                          src={teacher.user.profilePhotoUrl}
                          alt={fullName}
                          className="h-11 w-11 rounded-full object-cover"
                        />
                      ) : (
                        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[var(--color-primary)]/10 text-sm font-bold text-[var(--color-primary)]">
                          {getInitials(teacher)}
                        </div>
                      )}
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-white">{fullName}</p>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Teacher</p>
                      </div>
                    </button>
                  </td>

                  <td className="px-6 py-4 text-sm font-medium text-slate-700 dark:text-slate-300">
                    {teacher.staffNumber}
                  </td>

                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      {teacher.email && (
                        <p className="flex max-w-[220px] items-center gap-2 truncate text-xs text-slate-500 dark:text-slate-400">
                          <Mail size={13} className="shrink-0" />
                          <span className="truncate">{teacher.email}</span>
                        </p>
                      )}
                      {teacher.phone && (
                        <p className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <Phone size={13} />
                          {teacher.phone}
                        </p>
                      )}
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    <AssignmentInfo />
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusClass(teacher.status)}`}
                    >
                      {statusLabel(teacher.status)}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => onView(teacher)}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]/30 dark:border-slate-700 dark:text-slate-200"
                    >
                      <Eye size={14} />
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
