import { useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Mail,
  Phone,
  Plus,
  Search,
  UserRound,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";

import type { Parent } from "../api/parents.api";
import { useParents } from "../hooks/useParents";

export default function ParentsPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<
    "ACTIVE" | "INACTIVE" | ""
  >("");

  const includeInactive =
    status === "INACTIVE" ||
    status === "";

  const {
    data: parents = [],
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useParents(includeInactive);

  const filteredParents = useMemo(() => {
    const normalizedSearch =
      search.trim().toLowerCase();

    return parents.filter((parent) => {
      const matchesStatus =
        status === "" ||
        (status === "ACTIVE" &&
          parent.isActive) ||
        (status === "INACTIVE" &&
          !parent.isActive);

      if (!matchesStatus) {
        return false;
      }

      if (!normalizedSearch) {
        return true;
      }

      const fullName =
        `${parent.firstName} ${parent.lastName}`
          .toLowerCase();

      return (
        fullName.includes(normalizedSearch) ||
        parent.email
          ?.toLowerCase()
          .includes(normalizedSearch) ||
        parent.phone
          .toLowerCase()
          .includes(normalizedSearch) ||
        parent.students.some((relationship) =>
          `${relationship.student.firstName} ${relationship.student.lastName}`
            .toLowerCase()
            .includes(normalizedSearch),
        )
      );
    });
  }, [parents, search, status]);

  const totalParents = parents.length;

  const activeParents = parents.filter(
    (parent) => parent.isActive,
  ).length;

  const inactiveParents = parents.filter(
    (parent) => !parent.isActive,
  ).length;

  const totalLinkedStudents = parents.reduce(
    (total, parent) =>
      total + parent.students.length,
    0,
  );

  function handleSearchChange(value: string) {
    setSearch(value);
  }

  function handleStatusChange(value: string) {
    setStatus(
      value as "ACTIVE" | "INACTIVE" | "",
    );
  }

  return (
    <div className="mx-auto max-w-[1600px] space-y-6">
      {/* ==================================================
          PAGE HEADER
      =================================================== */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)]">
            People
          </p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
            Parents
          </h1>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Manage parents, guardians, and
            student relationships.
          </p>
        </div>

        <Link
          to="/parents/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90"
        >
          <Plus size={18} />
          Add Parent
        </Link>
      </div>

      {/* ==================================================
          SUMMARY
      =================================================== */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          icon={<Users size={20} />}
          label="Total Parents"
          value={totalParents.toLocaleString()}
        />

        <SummaryCard
          icon={<UserRound size={20} />}
          label="Active Parents"
          value={activeParents.toLocaleString()}
        />

        <SummaryCard
          icon={<UserRound size={20} />}
          label="Inactive Parents"
          value={inactiveParents.toLocaleString()}
        />

        <SummaryCard
          icon={<Users size={20} />}
          label="Linked Students"
          value={totalLinkedStudents.toLocaleString()}
        />
      </div>

      {/* ==================================================
          FILTERS
      =================================================== */}

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <div className="flex flex-col gap-3 lg:flex-row">
          {/* Search */}

          <div className="relative flex-1">
            <Search
              size={18}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              value={search}
              onChange={(event) =>
                handleSearchChange(
                  event.target.value,
                )
              }
              placeholder="Search by name, phone, email or student..."
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm outline-none transition focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/10 dark:border-slate-800 dark:bg-slate-900"
            />
          </div>

          {/* Status */}

          <select
            value={status}
            onChange={(event) =>
              handleStatusChange(
                event.target.value,
              )
            }
            className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/10 dark:border-slate-800 dark:bg-slate-900"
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
          </select>
        </div>

        {isFetching && !isLoading && (
          <p className="mt-3 text-xs text-slate-400">
            Updating results...
          </p>
        )}
      </div>

      {/* ==================================================
          ERROR
      =================================================== */}

      {isError && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5 dark:border-red-900/50 dark:bg-red-950/20">
          <h2 className="font-semibold text-red-700 dark:text-red-400">
            Unable to load parents
          </h2>

          <p className="mt-1 text-sm text-red-600 dark:text-red-400">
            {error instanceof Error
              ? error.message
              : "Something went wrong while loading parents."}
          </p>

          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-4 rounded-lg border border-red-300 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-100 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950/40"
          >
            Try again
          </button>
        </div>
      )}

      {/* ==================================================
          TABLE
      =================================================== */}

      {!isError && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/60">
                <tr>
                  <TableHeader>
                    Parent
                  </TableHeader>

                  <TableHeader>
                    Contact
                  </TableHeader>

                  <TableHeader>
                    Students
                  </TableHeader>

                  <TableHeader>
                    Relationship
                  </TableHeader>

                  <TableHeader>
                    Status
                  </TableHeader>

                  <TableHeader>
                    Action
                  </TableHeader>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {/* Loading */}

                {isLoading &&
                  Array.from({
                    length: 6,
                  }).map((_, index) => (
                    <SkeletonRow
                      key={index}
                    />
                  ))}

                {/* Empty */}

                {!isLoading &&
                  filteredParents.length ===
                    0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-6 py-16 text-center"
                      >
                        <div className="mx-auto flex max-w-sm flex-col items-center">
                          <div className="grid h-12 w-12 place-items-center rounded-full bg-slate-100 dark:bg-slate-900">
                            <Users
                              size={22}
                              className="text-slate-400"
                            />
                          </div>

                          <h3 className="mt-4 font-semibold">
                            No parents found
                          </h3>

                          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            {search || status
                              ? "Try adjusting your search or filters."
                              : "Add your first parent to get started."}
                          </p>

                          {!search &&
                            !status && (
                              <Link
                                to="/parents/new"
                                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-white"
                              >
                                <Plus size={16} />
                                Add Parent
                              </Link>
                            )}
                        </div>
                      </td>
                    </tr>
                  )}

                {/* Parents */}

                {!isLoading &&
                  filteredParents.map(
                    (parent) => (
                      <ParentRow
                        key={parent.id}
                        parent={parent}
                      />
                    ),
                  )}
              </tbody>
            </table>
          </div>

          {/* ==================================================
              RESULT FOOTER
          =================================================== */}

          {!isLoading &&
            filteredParents.length > 0 && (
              <div className="flex flex-col gap-3 border-t border-slate-200 px-6 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Showing{" "}
                  <span className="font-medium text-slate-700 dark:text-slate-200">
                    {filteredParents.length}
                  </span>{" "}
                  of{" "}
                  <span className="font-medium text-slate-700 dark:text-slate-200">
                    {parents.length}
                  </span>{" "}
                  parents
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled
                    className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:hover:bg-slate-800"
                  >
                    <ChevronLeft
                      size={17}
                    />
                  </button>

                  <span className="px-2 text-sm font-medium">
                    1 / 1
                  </span>

                  <button
                    type="button"
                    disabled
                    className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:hover:bg-slate-800"
                  >
                    <ChevronRight
                      size={17}
                    />
                  </button>
                </div>
              </div>
            )}
        </div>
      )}
    </div>
  );
}

/* ==========================================================
   PARENT ROW
========================================================== */

function ParentRow({
  parent,
}: {
  parent: Parent;
}) {
  const fullName = [
    parent.firstName,
    parent.lastName,
  ]
    .filter(Boolean)
    .join(" ");

  const primaryRelationship =
    parent.students.find(
      (relationship) =>
        relationship.isPrimary,
    )?.relationship ??
    parent.students[0]?.relationship;

  return (
    <tr className="transition hover:bg-slate-50 dark:hover:bg-slate-900/50">
      {/* Parent */}

      <td className="px-6 py-4">
        <div className="flex items-center gap-3">
          <ParentAvatar
            name={fullName}
          />

          <div className="min-w-0">
            <p className="truncate font-medium text-slate-900 dark:text-white">
              {fullName}
            </p>

            <p className="truncate text-xs text-slate-500">
              {parent.occupation ??
                "Parent / Guardian"}
            </p>
          </div>
        </div>
      </td>

      {/* Contact */}

      <td className="px-6 py-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
            <Phone
              size={14}
              className="shrink-0 text-slate-400"
            />

            <span>
              {parent.phone}
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Mail
              size={14}
              className="shrink-0 text-slate-400"
            />

            <span className="max-w-[220px] truncate">
              {parent.email ??
                "No email"}
            </span>
          </div>
        </div>
      </td>

      {/* Students */}

      <td className="px-6 py-4">
        <div className="flex items-center gap-2">
          <span className="inline-flex min-w-8 items-center justify-center rounded-lg bg-[var(--color-primary)]/10 px-2 py-1 text-xs font-semibold text-[var(--color-primary)]">
            {parent.students.length}
          </span>

          <span className="text-sm text-slate-600 dark:text-slate-300">
            {parent.students.length ===
            1
              ? "Student"
              : "Students"}
          </span>
        </div>
      </td>

      {/* Relationship */}

      <td className="px-6 py-4">
        {primaryRelationship ? (
          <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold capitalize text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            {formatRelationship(
              primaryRelationship,
            )}
          </span>
        ) : (
          <span className="text-sm text-slate-400">
            —
          </span>
        )}
      </td>

      {/* Status */}

      <td className="px-6 py-4">
        <StatusBadge
          isActive={parent.isActive}
        />
      </td>

      {/* Action */}

      <td className="px-6 py-4">
        <Link
          to={`/parents/${parent.id}`}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <Eye size={15} />
          View
        </Link>
      </td>
    </tr>
  );
}

/* ==========================================================
   SUMMARY CARD
========================================================== */

function SummaryCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="flex items-center justify-between">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
          {icon}
        </div>
      </div>

      <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
        {label}
      </p>

      <p className="mt-1 text-2xl font-bold tracking-tight">
        {value}
      </p>
    </div>
  );
}

/* ==========================================================
   TABLE HEADER
========================================================== */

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

/* ==========================================================
   SKELETON
========================================================== */

function SkeletonRow() {
  return (
    <tr>
      {Array.from({ length: 6 }).map(
        (_, index) => (
          <td
            key={index}
            className="px-6 py-5"
          >
            <div className="h-4 w-24 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
          </td>
        ),
      )}
    </tr>
  );
}

/* ==========================================================
   AVATAR
========================================================== */

function ParentAvatar({
  name,
}: {
  name: string;
}) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) =>
      part.charAt(0).toUpperCase(),
    )
    .join("");

  return (
    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--color-primary)]/10 text-sm font-bold text-[var(--color-primary)]">
      {initials || "P"}
    </div>
  );
}

/* ==========================================================
   STATUS
========================================================== */

function StatusBadge({
  isActive,
}: {
  isActive: boolean;
}) {
  return (
    <span
      className={[
        "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold",
        isActive
          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400"
          : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
      ].join(" ")}
    >
      {isActive
        ? "Active"
        : "Inactive"}
    </span>
  );
}

/* ==========================================================
   RELATIONSHIP FORMATTER
========================================================== */

function formatRelationship(
  relationship: string,
) {
  return relationship
    .toLowerCase()
    .replace(
      /(^|\s)\S/g,
      (letter) => letter.toUpperCase(),
    );
}