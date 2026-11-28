import { useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Plus,
  Search,
  Users,
} from "lucide-react";
import { Link, useLocation, useParams, useSearchParams } from "react-router-dom";

import { useStudents } from "../hooks/student.hooks";
import type { Student, StudentListQuery } from "../api/students.api";
import Avatar from "../../../components/ui/Avatar";

const PAGE_SIZE = 20;

function getStudentName(student: Student): string {
  return [student.firstName, student.middleName, student.lastName]
    .filter(Boolean)
    .join(" ");
}

function getStudentEnrollment(student: Student, sectionId?: string) {
  const activeEnrollments = student.enrollments?.filter(
    (enrollment) => enrollment.status === "ACTIVE",
  ) ?? [];

  // In a section workspace, never display a different active section's
  // placement as though it belongs to the selected section.
  if (sectionId) {
    return activeEnrollments.find(
      (enrollment) => enrollment.sectionId === sectionId,
    ) ?? null;
  }

  return activeEnrollments[0] ?? student.enrollments?.[0] ?? null;
}

export default function StudentsPage() {
  // This parameter exists only on /classes/sections/:sectionId/students.
  // The global /students directory remains unfiltered.
  const { sectionId } = useParams<{ sectionId?: string }>();
  const [searchParams] = useSearchParams();
  const classId = searchParams.get("classId") || undefined;
  const location = useLocation();
  const canLoadStudents = !sectionId || Boolean(classId);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StudentListQuery["status"]>();
  const [page, setPage] = useState(1);

  const query = useMemo<StudentListQuery>(
    () => ({
      search: search.trim() || undefined,
      status,
      classId: sectionId ? classId : undefined,
      sectionId: sectionId || undefined,
      page,
      limit: PAGE_SIZE,
    }),
    [search, status, sectionId, classId, page],
  );

  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useStudents(query, { enabled: canLoadStudents });

  const students = data?.items ?? [];
  const pagination = data?.pagination;

  function handleSearchChange(value: string) {
    setSearch(value);
    setPage(1);
  }

  function handleStatusChange(value: string) {
    setStatus(
      value === "" ? undefined : (value as StudentListQuery["status"]),
    );
    setPage(1);
  }

  function handlePreviousPage() {
    setPage((current) => Math.max(1, current - 1));
  }

  function handleNextPage() {
    if (!pagination) return;
    setPage((current) => Math.min(pagination.totalPages, current + 1));
  }

  const hasFilters = Boolean(search.trim() || status);

  return (
    <main className="mx-auto w-full max-w-[1600px] space-y-5 pb-8 sm:space-y-6">
      {sectionId && (
        <Link
          to={`/classes/sections/${sectionId}`}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-[var(--color-primary)]/40 hover:bg-slate-50 hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]/30 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-900"
        >
          <ChevronLeft size={16} />
          Back to Section Overview
        </Link>
      )}

      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)]">
            People {sectionId ? "/ Section" : "/ Directory"}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
            {sectionId ? "Section Students" : "Students"}
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
            {sectionId
              ? "Students enrolled in this section for the selected academic period."
              : "Manage student records and academic enrollment."}
          </p>
        </div>

        <Link
          to="/students/new"
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 sm:w-auto"
        >
          <Plus size={18} />
          Add Student
        </Link>
      </header>

      {sectionId && !classId && (
        <section className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/20 dark:text-amber-300">
          <p className="font-semibold">Section context is incomplete</p>
          <p className="mt-1">
            This page needs the parent class ID to load the section roster.
            Return to the section overview and open Students from there.
          </p>
        </section>
      )}

      <section className="grid grid-cols-2 gap-3 sm:gap-4">
        <SummaryCard
          icon={<Users size={20} />}
          label="Total Students"
          value={pagination?.total !== undefined ? pagination.total.toLocaleString() : "—"}
        />
        <SummaryCard
          icon={<Users size={20} />}
          label="Current Page"
          value={pagination ? `${pagination.page} / ${pagination.totalPages || 1}` : "—"}
        />
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-950 sm:p-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative min-w-0 flex-1">
            <Search
              size={18}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => handleSearchChange(event.target.value)}
              placeholder="Search by name or admission number..."
              aria-label="Search students"
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm outline-none transition focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/10 dark:border-slate-800 dark:bg-slate-900"
            />
          </div>

          <select
            value={status ?? ""}
            onChange={(event) => handleStatusChange(event.target.value)}
            aria-label="Filter students by status"
            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm outline-none transition focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/10 dark:border-slate-800 dark:bg-slate-900 sm:w-48"
          >
            <option value="">All statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
            <option value="GRADUATED">Graduated</option>
            <option value="TRANSFERRED">Transferred</option>
            <option value="WITHDRAWN">Withdrawn</option>
          </select>
        </div>

        {isFetching && !isLoading && (
          <p className="mt-3 text-xs text-slate-400" aria-live="polite">
            Updating results...
          </p>
        )}
      </section>

      {isError && (
        <section className="rounded-2xl border border-red-200 bg-red-50 p-5 dark:border-red-900/50 dark:bg-red-950/20">
          <h2 className="font-semibold text-red-700 dark:text-red-400">
            Unable to load students
          </h2>
          <p className="mt-1 text-sm text-red-600 dark:text-red-400">
            {error instanceof Error
              ? error.message
              : "Something went wrong while loading students."}
          </p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-4 min-h-10 rounded-lg border border-red-300 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-100 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950/40"
          >
            Try again
          </button>
        </section>
      )}

      {!isError && (
        <>
          {/* Mobile: stacked cards, with no horizontal page scrolling. */}
          <div className="space-y-3 md:hidden">
            {isLoading &&
              Array.from({ length: 5 }).map((_, index) => (
                <div
                  key={index}
                  className="animate-pulse rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950"
                >
                  <div className="h-4 w-36 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="mt-3 h-3 w-24 rounded bg-slate-100 dark:bg-slate-900" />
                  <div className="mt-4 h-9 rounded-lg bg-slate-100 dark:bg-slate-900" />
                </div>
              ))}

            {!isLoading && students.length === 0 && (
              <EmptyStudentsState
                sectionScoped={Boolean(sectionId)}
                hasFilters={hasFilters}
              />
            )}

            {!isLoading &&
              students.map((student) => (
                <StudentMobileCard
                  key={student.id}
                  student={student}
                  sectionId={sectionId}
                  returnTo={`${location.pathname}${location.search}`}
                />
              ))}
          </div>

          {/* Desktop: full table. */}
          <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950 md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px] text-left">
                <thead className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/60">
                  <tr>
                    <TableHeader>Student</TableHeader>
                    <TableHeader>Admission No.</TableHeader>
                    <TableHeader>Class</TableHeader>
                    <TableHeader>Section</TableHeader>
                    <TableHeader>Status</TableHeader>
                    <TableHeader>Action</TableHeader>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {isLoading &&
                    Array.from({ length: 6 }).map((_, index) => (
                      <SkeletonRow key={index} />
                    ))}

                  {!isLoading && students.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-6 py-16 text-center">
                        <EmptyStudentsState
                          sectionScoped={Boolean(sectionId)}
                          hasFilters={hasFilters}
                        />
                      </td>
                    </tr>
                  )}

                  {!isLoading &&
                    students.map((student) => {
                      const enrollment = getStudentEnrollment(student, sectionId);
                      const fullName = getStudentName(student);

                      return (
                        <tr
                          key={student.id}
                          className="transition hover:bg-slate-50 dark:hover:bg-slate-900/50"
                        >
                          <td className="px-6 py-4">
                            <div className="flex min-w-0 items-center gap-3">
                              <Avatar
                                name={fullName}
                                src={student.profilePhotoUrl}
                                size="md"
                              />
                              <div className="min-w-0">
                                <p className="truncate font-medium text-slate-900 dark:text-white">
                                  {fullName}
                                </p>
                                <p className="truncate text-xs text-slate-500">
                                  {student.email ?? "No email"}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm font-medium">
                            {student.admissionNumber}
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">
                            {enrollment?.class?.name ?? "—"}
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">
                            {enrollment?.section?.name ?? "—"}
                          </td>
                          <td className="px-6 py-4">
                            <StatusBadge status={student.status} />
                          </td>
                          <td className="px-6 py-4">
                            <StudentViewLink
                              studentId={student.id}
                              returnTo={`${location.pathname}${location.search}`}
                            />
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>

          {!isLoading && students.length > 0 && pagination && (
            <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white px-3 py-3 dark:border-slate-800 dark:bg-slate-950 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <p className="text-center text-xs text-slate-500 dark:text-slate-400 sm:text-left sm:text-sm">
                Showing{" "}
                <span className="font-medium text-slate-700 dark:text-slate-200">
                  {(pagination.page - 1) * pagination.limit + 1}
                </span>{" "}
                to{" "}
                <span className="font-medium text-slate-700 dark:text-slate-200">
                  {Math.min(pagination.page * pagination.limit, pagination.total)}
                </span>{" "}
                of{" "}
                <span className="font-medium text-slate-700 dark:text-slate-200">
                  {pagination.total}
                </span>{" "}
                students
              </p>

              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handlePreviousPage}
                  disabled={pagination.page <= 1}
                  aria-label="Previous page"
                  className="grid h-10 w-10 place-items-center rounded-lg border border-slate-200 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:hover:bg-slate-800"
                >
                  <ChevronLeft size={17} />
                </button>
                <span className="min-w-16 text-center text-sm font-medium">
                  {pagination.page} / {Math.max(1, pagination.totalPages)}
                </span>
                <button
                  type="button"
                  onClick={handleNextPage}
                  disabled={pagination.page >= pagination.totalPages}
                  aria-label="Next page"
                  className="grid h-10 w-10 place-items-center rounded-lg border border-slate-200 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:hover:bg-slate-800"
                >
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </main>
  );
}

function StudentMobileCard({
  student,
  sectionId,
  returnTo,
}: {
  student: Student;
  sectionId?: string;
  returnTo: string;
}) {
  const enrollment = getStudentEnrollment(student, sectionId);
  const fullName = getStudentName(student);

  return (
    <article className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="flex min-w-0 items-start gap-3">
        <Avatar name={fullName} src={student.profilePhotoUrl} size="md" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <h2 className="break-words text-sm font-semibold text-slate-900 dark:text-white">
                {fullName}
              </h2>
              <p className="mt-0.5 break-all text-xs text-slate-500">
                {student.email ?? "No email"}
              </p>
            </div>
            <StatusBadge status={student.status} />
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-900/60">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            Admission No.
          </p>
          <p className="mt-1 break-all text-xs font-semibold text-slate-700 dark:text-slate-200">
            {student.admissionNumber}
          </p>
        </div>
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            Class / Section
          </p>
          <p className="mt-1 truncate text-xs font-semibold text-slate-700 dark:text-slate-200">
            {enrollment?.class?.name ?? "—"} / {enrollment?.section?.name ?? "—"}
          </p>
        </div>
      </div>

      <div className="mt-3">
        <StudentViewLink studentId={student.id} returnTo={returnTo} block />
      </div>
    </article>
  );
}

function StudentViewLink({
  studentId,
  returnTo,
  block = false,
}: {
  studentId: string;
  returnTo: string;
  block?: boolean;
}) {
  return (
    <Link
      to={`/students/${studentId}`}
      state={{ returnTo }}
      className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]/30 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 ${block ? "w-full" : ""}`}
    >
      <Eye size={15} />
      View student
    </Link>
  );
}

function EmptyStudentsState({
  sectionScoped,
  hasFilters,
}: {
  sectionScoped: boolean;
  hasFilters: boolean;
}) {
  return (
    <div className="mx-auto flex max-w-sm flex-col items-center py-8 text-center">
      <div className="grid h-12 w-12 place-items-center rounded-full bg-slate-100 dark:bg-slate-900">
        <Users size={22} className="text-slate-400" />
      </div>
      <h3 className="mt-4 font-semibold text-slate-900 dark:text-white">
        No students found
      </h3>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        {hasFilters
          ? "Try adjusting your search or status filter."
          : sectionScoped
            ? "No students are enrolled in this section for the selected academic period."
            : "Add your first student to get started."}
      </p>
      {!sectionScoped && !hasFilters && (
        <Link
          to="/students/new"
          className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-white"
        >
          <Plus size={16} />
          Add Student
        </Link>
      )}
    </div>
  );
}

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
    <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-950 sm:p-5">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
        {icon}
      </div>
      <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
        {label}
      </p>
      <p className="mt-1 text-xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-2xl">
        {value}
      </p>
    </div>
  );
}

function TableHeader({ children }: { children: React.ReactNode }) {
  return (
    <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
      {children}
    </th>
  );
}

function SkeletonRow() {
  return (
    <tr>
      {Array.from({ length: 6 }).map((_, index) => (
        <td key={index} className="px-6 py-5">
          <div className="h-4 w-24 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
        </td>
      ))}
    </tr>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    ACTIVE: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300",
    INACTIVE: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
    GRADUATED: "bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300",
    TRANSFERRED: "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300",
    WITHDRAWN: "bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300",
  };

  const label = status.charAt(0) + status.slice(1).toLowerCase();

  return (
    <span className={`inline-flex shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold ${styles[status] ?? "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"}`}>
      {label}
    </span>
  );
}
