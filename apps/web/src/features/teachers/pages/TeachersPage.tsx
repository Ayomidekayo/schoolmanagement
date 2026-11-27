import {
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  RefreshCw,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import TeacherFilters from "../components/TeacherFilters";
import TeacherStats from "../components/TeacherStats";
import TeacherTable from "../components/TeachersTable";
import { useTeachers } from "../hooks/useTeachers";
import type { TeacherListQuery, TeacherStatus } from "../types/teacher.types";

const PAGE_SIZE = 20;

export default function TeachersPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<TeacherStatus>();
  const [page, setPage] = useState(1);

  const query = useMemo<TeacherListQuery>(
    () => ({
      search: search.trim() || undefined,
      status,
      page,
      limit: PAGE_SIZE,
    }),
    [search, status, page],
  );

  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useTeachers(query);

  // Defensive response handling: the directory must remain renderable
  // while the request is loading or if the API returns an unexpected shape.
  const teachers = Array.isArray(data?.items) ? data.items : [];
  const pagination = data?.pagination;
  const total = Number.isFinite(pagination?.total)
    ? pagination!.total
    : 0;
  const totalPages = pagination?.totalPages ?? 0;

  function handleSearchChange(value: string) {
    setSearch(value);
    setPage(1);
  }

  function handleStatusChange(value: string) {
    setStatus(value ? (value as TeacherStatus) : undefined);
    setPage(1);
  }

  function clearFilters() {
    setSearch("");
    setStatus(undefined);
    setPage(1);
  }

  function handleViewTeacher(teacher: { id: string }) {
    navigate(`/teachers/${teacher.id}`);
  }

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-6">
      <section className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[var(--color-primary)]" />
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--color-primary)]">
              People
            </p>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
            Teachers
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
            View and manage teachers in your school. Class-teacher and
            subject-teacher responsibilities are maintained separately through
            session-aware teaching assignments.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void refetch()}
          disabled={isFetching}
          className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]/30 lg:self-auto dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-900"
        >
          <RefreshCw size={16} className={isFetching ? "animate-spin" : ""} />
          Refresh
        </button>
      </section>

      <TeacherStats teachers={teachers} total={total} />

      <TeacherFilters
        search={search}
        status={status}
        onSearchChange={handleSearchChange}
        onStatusChange={handleStatusChange}
        onClear={clearFilters}
      />

      {isError && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 p-5 dark:border-red-900/50 dark:bg-red-950/20"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-bold text-red-800 dark:text-red-300">
                Unable to load teachers
              </p>
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {error instanceof Error
                  ? error.message
                  : "Something went wrong while loading the teacher directory."}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void refetch()}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 dark:border-red-900/50 dark:bg-transparent dark:text-red-300"
            >
              Try again
            </button>
          </div>
        </div>
      )}

      {!isError && (
        <TeacherTable
          teachers={teachers}
          isLoading={isLoading}
          onView={handleViewTeacher}
        />
      )}

      {!isLoading && !isError && pagination && total > 0 && (
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-4 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-950">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Showing{" "}
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {(pagination.page - 1) * pagination.limit + 1}
            </span>{" "}
            to{" "}
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {Math.min(pagination.page * pagination.limit, total)}
            </span>{" "}
            of <span className="font-semibold text-slate-800 dark:text-slate-200">{total}</span> teachers
          </p>

          <div className="flex items-center justify-between gap-2 sm:justify-end">
            <button
              type="button"
              disabled={page <= 1 || isFetching}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <ChevronLeft size={15} />
              Previous
            </button>
            <span className="px-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
              {page} / {Math.max(totalPages, 1)}
            </span>
            <button
              type="button"
              disabled={page >= totalPages || isFetching}
              onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Next
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      )}

      {!isLoading && !isError && teachers.length > 0 && (
        <div className="flex items-center gap-3 rounded-2xl border border-[var(--color-primary)]/15 bg-[var(--color-primary)]/5 px-5 py-4">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
            <GraduationCap size={18} />
          </div>
          <p className="text-xs leading-5 text-slate-600 dark:text-slate-300">
            Each teacher has one staff profile. Their class-teacher and
            subject-teacher responsibilities are recorded as separate
            assignments for the relevant academic session.
          </p>
        </div>
      )}
    </div>
  );
}
