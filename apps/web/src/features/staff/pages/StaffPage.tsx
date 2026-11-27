import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Search,
  Users,
  UserCheck,
  GraduationCap,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import StaffTable from "../components/StaffTable";
import DeleteStaffModal from "../components/DeleteStaffModal";

import {
  useDeleteStaff,
  useStaff,
} from "../hooks/staff.hooks";

import type {
  Staff,
  StaffListQuery,
} from "../types/staff.types";

const PAGE_SIZE = 20;

export default function StaffPage() {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [staffType, setStaffType] =
    useState<StaffListQuery["staffType"]>();
  const [status, setStatus] =
    useState<StaffListQuery["status"]>();
  const [page, setPage] = useState(1);

  // Staff selected for deletion
  const [staffToDelete, setStaffToDelete] =
    useState<Staff | null>(null);

  const query = useMemo<StaffListQuery>(
    () => ({
      search: search.trim() || undefined,
      staffType,
      status,
      page,
      limit: PAGE_SIZE,
    }),
    [search, staffType, status, page],
  );

  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useStaff(query);

  const deleteMutation = useDeleteStaff();

  const staff = data?.items ?? [];
  const pagination = data?.pagination;

  const activeCount = staff.filter(
    (member) => member.status === "ACTIVE",
  ).length;

  const teacherCount = staff.filter(
    (member) => member.staffType === "TEACHER",
  ).length;

  const activatedCount = staff.filter(
    (member) => Boolean(member.userId),
  ).length;

  function handleSearchChange(value: string) {
    setSearch(value);
    setPage(1);
  }

  function handleTypeChange(value: string) {
    setStaffType(
      value
        ? (value as StaffListQuery["staffType"])
        : undefined,
    );

    setPage(1);
  }

  function handleStatusChange(value: string) {
    setStatus(
      value
        ? (value as StaffListQuery["status"])
        : undefined,
    );

    setPage(1);
  }

  function openDeleteModal(member: Staff) {
    setStaffToDelete(member);
  }

  function closeDeleteModal() {
    if (deleteMutation.isPending) return;

    setStaffToDelete(null);
  }

  async function handleDelete() {
    if (!staffToDelete) return;

    try {
      await deleteMutation.mutateAsync(
        staffToDelete.id,
      );

      setStaffToDelete(null);

      // Refresh current page after deletion.
      await refetch();
    } catch {
      // Error toast is already handled by useDeleteStaff.
    }
  }

  const totalPages = pagination?.totalPages ?? 0;

  return (
    <>
      <div className="mx-auto w-full max-w-[1600px] space-y-6">
        {/* HEADER */}
        <section className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[var(--color-primary)]" />

              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--color-primary)]">
                People
              </p>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
              Staff Directory
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
              Manage teachers, administrators, accounting
              personnel, support staff, and other employees
              across your school.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/staff/new")}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/30 sm:w-auto"
          >
            <Plus size={18} />
            Add Staff
          </button>
        </section>

        {/* STAT CARDS */}
        <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          <StatCard
            icon={<Users size={19} />}
            label="Total Staff"
            value={
              pagination?.total !== undefined
                ? pagination.total.toLocaleString()
                : "—"
            }
          />

          <StatCard
            icon={<UserCheck size={19} />}
            label="Active"
            value={
              pagination
                ? activeCount.toLocaleString()
                : "—"
            }
            hint="On this page"
          />

          <StatCard
            icon={<GraduationCap size={19} />}
            label="Teachers"
            value={
              pagination
                ? teacherCount.toLocaleString()
                : "—"
            }
            hint="On this page"
          />

          <StatCard
            icon={<ShieldCheck size={19} />}
            label="Accounts"
            value={
              pagination
                ? activatedCount.toLocaleString()
                : "—"
            }
            hint="Activated on this page"
          />
        </section>

        {/* FILTERS */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <div className="flex flex-col gap-3 xl:flex-row">
            <div className="relative min-w-0 flex-1">
              <Search
                size={18}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="search"
                value={search}
                onChange={(event) =>
                  handleSearchChange(event.target.value)
                }
                placeholder="Search by name, email or staff number..."
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[var(--color-primary)]/10 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              />
            </div>

            <select
              value={staffType ?? ""}
              onChange={(event) =>
                handleTypeChange(event.target.value)
              }
              className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-700 outline-none transition focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[var(--color-primary)]/10 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 xl:w-52"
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
              onChange={(event) =>
                handleStatusChange(event.target.value)
              }
              className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-700 outline-none transition focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[var(--color-primary)]/10 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 xl:w-44"
            >
              <option value="">All statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
              <option value="SUSPENDED">Suspended</option>
              <option value="LEFT">Left</option>
            </select>

            <button
              type="button"
              onClick={() => void refetch()}
              disabled={isFetching}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-900"
            >
              <RefreshCw
                size={16}
                className={
                  isFetching ? "animate-spin" : ""
                }
              />
              Refresh
            </button>
          </div>

          {isFetching && !isLoading && (
            <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--color-primary)]" />
              Updating staff directory...
            </div>
          )}
        </section>

        {/* ERROR */}
        {isError && (
          <section className="rounded-2xl border border-red-200 bg-red-50 p-5 dark:border-red-900/50 dark:bg-red-950/20">
            <h2 className="font-semibold text-red-700 dark:text-red-400">
              Unable to load staff
            </h2>

            <p className="mt-1 text-sm text-red-600 dark:text-red-400">
              {error instanceof Error
                ? error.message
                : "Something went wrong while loading the staff directory."}
            </p>

            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-4 inline-flex items-center gap-2 rounded-lg border border-red-300 px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950/40"
            >
              <RefreshCw size={15} />
              Try again
            </button>
          </section>
        )}

        {/* TABLE */}
        {!isError && (
          <StaffTable
            staff={staff}
            isLoading={isLoading}
            onView={(member) =>
              navigate(`/staff/${member.id}`)
            }
            onEdit={(member) =>
              navigate(`/staff/${member.id}/edit`)
            }
            onDelete={openDeleteModal}
          />
        )}

        {/* PAGINATION */}
        {!isLoading &&
          pagination &&
          pagination.total > 0 && (
            <section className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-950">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Showing{" "}
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {(pagination.page - 1) *
                    pagination.limit +
                    1}
                </span>{" "}
                to{" "}
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {Math.min(
                    pagination.page * pagination.limit,
                    pagination.total,
                  )}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {pagination.total}
                </span>{" "}
                staff
              </p>

              <div className="flex items-center justify-between gap-2 sm:justify-end">
                <button
                  type="button"
                  disabled={pagination.page <= 1}
                  onClick={() =>
                    setPage((current) =>
                      Math.max(1, current - 1),
                    )
                  }
                  className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:hover:bg-slate-800"
                  aria-label="Previous page"
                >
                  <ChevronLeft size={17} />
                </button>

                <span className="min-w-20 text-center text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Page {pagination.page} of{" "}
                  {Math.max(totalPages, 1)}
                </span>

                <button
                  type="button"
                  disabled={
                    pagination.page >= totalPages
                  }
                  onClick={() =>
                    setPage((current) =>
                      Math.min(totalPages, current + 1),
                    )
                  }
                  className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:hover:bg-slate-800"
                  aria-label="Next page"
                >
                  <ChevronRight size={17} />
                </button>
              </div>
            </section>
          )}
      </div>

      {/* DELETE MODAL */}
      <DeleteStaffModal
        open={Boolean(staffToDelete)}
        staffName={
          staffToDelete
            ? [
                staffToDelete.firstName,
                staffToDelete.middleName,
                staffToDelete.lastName,
              ]
                .filter(Boolean)
                .join(" ")
            : ""
        }
        isDeleting={deleteMutation.isPending}
        onCancel={closeDeleteModal}
        onConfirm={() => void handleDelete()}
      />
    </>
  );
}

function StatCard({
  icon,
  label,
  value,
  hint,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-950 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
          {icon}
        </div>

        <span className="hidden text-xs text-slate-400 sm:block">
          School-wide
        </span>
      </div>

      <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
        {label}
      </p>

      <p className="mt-1 text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
        {value}
      </p>

      {hint && (
        <p className="mt-1 text-[11px] text-slate-400">
          {hint}
        </p>
      )}
    </div>
  );
}