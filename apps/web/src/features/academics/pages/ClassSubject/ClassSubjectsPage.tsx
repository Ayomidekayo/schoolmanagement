// import {
//   BookOpenCheck,
//   CheckCircle2,
//   Plus,
//   RefreshCw,
//   Search,
//   Users,
// } from "lucide-react";
// import { useMemo, useState } from "react";
// import { useNavigate, useSearchParams } from "react-router-dom";


// import { ClassSubjectTable } from "../../components/class-subject/ClassSubjectTable";
// import { ClassSubjectEmptyState } from "../../components/class-subject/ClassSubjectEmptyState";
// import { ClassSubjectErrorState } from "../../components/class-subject/ClassSubjectErrorState";

// import type { ClassSubjectListQuery } from "../../types/class-subject.types";
// import { useClassSubjects, useDeactivateClassSubject, useReactivateClassSubject } from "../../hooks/class-subject.hooks";
// import { ClassSubjectLoadingState } from "../../components/class-subject/ClassSubjectLoadingState";
// import ClassSubjectCard from "../../components/class-subject/ClassSubjectCard";

// const PAGE_SIZE = 12;

// export default function ClassSubjectsPage() {
//   const navigate = useNavigate();
//   const [searchParams] = useSearchParams();

//   const initialClassId = searchParams.get("classId") ?? undefined;

//   const [search, setSearch] = useState("");
//   const [status, setStatus] = useState<
//     "all" | "active" | "inactive"
//   >("active");

//   const [type, setType] = useState<
//     "all" | "compulsory" | "elective"
//   >("all");

//   const [page, setPage] = useState(1);

//   const query = useMemo<ClassSubjectListQuery>(
//     () => ({
//       search: search.trim() || undefined,
//       classId: initialClassId,
//       isActive:
//         status === "all" ? undefined : status === "active",
//       isCompulsory:
//         type === "all"
//           ? undefined
//           : type === "compulsory",
//       page,
//       limit: PAGE_SIZE,
//     }),
//     [search, initialClassId, status, type, page],
//   );

//   const { data, isLoading, isError, error, refetch } =
//     useClassSubjects(query);

//   const deactivateMutation = useDeactivateClassSubject();
//   const reactivateMutation = useReactivateClassSubject();

//   const assignments = data?.items ?? [];
//   const pagination = data?.pagination;

//   const activeCount = assignments.filter(
//     (item) => item.isActive,
//   ).length;

//   const compulsoryCount = assignments.filter(
//     (item) => item.isCompulsory,
//   ).length;

//   const assignedTeacherCount = assignments.filter(
//     (item) => item.teacher !== null,
//   ).length;

//   const handleStatusChange = (
//     value: "all" | "active" | "inactive",
//   ) => {
//     setStatus(value);
//     setPage(1);
//   };

//   const handleTypeChange = (
//     value: "all" | "compulsory" | "elective",
//   ) => {
//     setType(value);
//     setPage(1);
//   };

//   return (
//     <div className="mx-auto w-full max-w-[1600px] space-y-6">
//       {/* Header */}
//       <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
//         <div>
//           <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)]">
//             Academics
//           </p>

//           <h1 className="mt-2 text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
//             Class Subjects
//           </h1>

//           <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--color-text-muted)]">
//             Assign subjects to classes and connect each subject with the
//             teacher responsible for teaching it.
//           </p>
//         </div>

//         <button
//           type="button"
//           onClick={() => navigate("/classes/subjects/new")}
//           className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90"
//         >
//           <Plus className="h-4 w-4" />
//           Assign Subject
//         </button>
//       </div>

//       {/* KPIs */}
//       <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
//         <Kpi
//           label="Assignments"
//           value={pagination?.total ?? 0}
//           icon={BookOpenCheck}
//         />

//         <Kpi
//           label="Active"
//           value={activeCount}
//           icon={CheckCircle2}
//         />

//         <Kpi
//           label="Compulsory"
//           value={compulsoryCount}
//           icon={BookOpenCheck}
//         />

//         <Kpi
//           label="Teachers Assigned"
//           value={assignedTeacherCount}
//           icon={Users}
//         />
//       </div>

//       {/* Filters */}
//       <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm">
//         <div className="flex flex-col gap-3 lg:flex-row">
//           <div className="relative flex-1">
//             <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />

//             <input
//               value={search}
//               onChange={(event) => {
//                 setSearch(event.target.value);
//                 setPage(1);
//               }}
//               placeholder="Search class, subject or code..."
//               className="h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] pl-10 pr-4 text-sm text-[var(--color-text)] outline-none transition placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/10"
//             />
//           </div>

//           <select
//             value={status}
//             onChange={(event) =>
//               handleStatusChange(
//                 event.target.value as typeof status,
//               )
//             }
//             className="h-11 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)]"
//           >
//             <option value="active">Active</option>
//             <option value="inactive">Inactive</option>
//             <option value="all">All Statuses</option>
//           </select>

//           <select
//             value={type}
//             onChange={(event) =>
//               handleTypeChange(
//                 event.target.value as typeof type,
//               )
//             }
//             className="h-11 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)]"
//           >
//             <option value="all">All Types</option>
//             <option value="compulsory">Compulsory</option>
//             <option value="elective">Elective</option>
//           </select>

//           <button
//             type="button"
//             onClick={() => refetch()}
//             className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] px-4 text-sm font-semibold text-[var(--color-text)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
//           >
//             <RefreshCw className="h-4 w-4" />
//             Refresh
//           </button>
//         </div>
//       </div>

//       {/* Content */}
//       {isLoading ? (
//         <ClassSubjectLoadingState />
//       ) : isError ? (
//         <ClassSubjectErrorState
//           message={
//             error instanceof Error
//               ? error.message
//               : undefined
//           }
//           onRetry={() => refetch()}
//         />
//       ) : assignments.length === 0 ? (
//         <ClassSubjectEmptyState
//           onCreate={() =>
//             navigate("/classes/subjects/new")
//           }
//         />
//       ) : (
//         <>
//           {/* Mobile / tablet */}
//           <div className="grid gap-4 lg:hidden sm:grid-cols-2">
//             {assignments.map((item) => (
//               <ClassSubjectCard
//                 key={item.id}
//                 item={item}
//                 onView={() =>
//                   navigate(`/classes/subjects/${item.id}`)
//                 }
//                 onEdit={() =>
//                   navigate(
//                     `/classes/subjects/${item.id}/edit`,
//                   )
//                 }
//                 onDeactivate={() =>
//                   deactivateMutation.mutate(item.id)
//                 }
//                 onReactivate={() =>
//                   reactivateMutation.mutate(item.id)
//                 }
//               />
//             ))}
//           </div>

//           {/* Desktop */}
//           <div className="hidden lg:block">
//             <ClassSubjectTable
//               items={assignments}
//               onView={(item) =>
//                 navigate(`/classes/subjects/${item.id}`)
//               }
//               onEdit={(item) =>
//                 navigate(
//                   `/classes/subjects/${item.id}/edit`,
//                 )
//               }
//               onDeactivate={(item) =>
//                 deactivateMutation.mutate(item.id)
//               }
//               onReactivate={(item) =>
//                 reactivateMutation.mutate(item.id)
//               }
//             />
//           </div>

//           {/* Pagination */}
//           {pagination && pagination.totalPages > 1 && (
//             <div className="flex items-center justify-between rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 shadow-sm">
//               <p className="text-sm text-[var(--color-text-muted)]">
//                 Page {pagination.page} of{" "}
//                 {pagination.totalPages}
//               </p>

//               <div className="flex gap-2">
//                 <button
//                   type="button"
//                   disabled={pagination.page <= 1}
//                   onClick={() =>
//                     setPage((value) => value - 1)
//                   }
//                   className="rounded-xl border border-[var(--color-border)] px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40"
//                 >
//                   Previous
//                 </button>

//                 <button
//                   type="button"
//                   disabled={
//                     pagination.page >=
//                     pagination.totalPages
//                   }
//                   onClick={() =>
//                     setPage((value) => value + 1)
//                   }
//                   className="rounded-xl border border-[var(--color-border)] px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40"
//                 >
//                   Next
//                 </button>
//               </div>
//             </div>
//           )}
//         </>
//       )}
//     </div>
//   );
// }

// function Kpi({
//   label,
//   value,
//   icon: Icon,
// }: {
//   label: string;
//   value: number;
//   icon: typeof BookOpenCheck;
// }) {
//   return (
//     <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm">
//       <div className="flex items-center justify-between">
//         <span className="text-sm text-[var(--color-text-muted)]">
//           {label}
//         </span>

//         <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
//           <Icon className="h-4 w-4" />
//         </div>
//       </div>

//       <p className="mt-4 text-2xl font-bold text-[var(--color-text)]">
//         {value}
//       </p>
//     </div>
//   );
// }
import {
  BookOpenCheck,
  CheckCircle2,
  GraduationCap,
  Plus,
  RefreshCw,
  Search,
} from "lucide-react";
import {
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";

import { useAcademicClassById } from "../../hooks/academic-class.hooks";
import ClassSubjectCard from "../../components/class-subject/ClassSubjectCard";
import { ClassSubjectTable } from "../../components/class-subject/ClassSubjectTable";
import { ClassSubjectEmptyState } from "../../components/class-subject/ClassSubjectEmptyState";
import { ClassSubjectErrorState } from "../../components/class-subject/ClassSubjectErrorState";
import { ClassSubjectLoadingState } from "../../components/class-subject/ClassSubjectLoadingState";

import type { ClassSubjectListQuery } from "../../types/class-subject.types";
import {
  useClassSubjects,
  useDeactivateClassSubject,
  useReactivateClassSubject,
} from "../../hooks/class-subject.hooks";

const PAGE_SIZE = 12;
const SEARCH_DEBOUNCE_MS = 250;

type StatusFilter = "all" | "active" | "inactive";
type SubjectTypeFilter = "all" | "compulsory" | "elective";

export default function ClassSubjectsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { classId: routeClassId } = useParams<{ classId?: string }>();
  const [searchParams] = useSearchParams();

  // Class-specific route takes precedence. The query-string fallback
  // preserves compatibility with the existing global assignment page.
  const classId =
    routeClassId ?? searchParams.get("classId") ?? undefined;
  const isClassScoped = Boolean(routeClassId);

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("active");
  const [type, setType] = useState<SubjectTypeFilter>("all");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, SEARCH_DEBOUNCE_MS);

    return () => window.clearTimeout(timeout);
  }, [searchInput]);

  // Reset pagination and filters when moving between different classes.
  useEffect(() => {
    setSearchInput("");
    setDebouncedSearch("");
    setStatus("active");
    setType("all");
    setPage(1);
  }, [classId]);

  const query = useMemo<ClassSubjectListQuery>(
    () => ({
      search: debouncedSearch || undefined,
      classId,
      isActive: status === "all" ? undefined : status === "active",
      isCompulsory:
        type === "all" ? undefined : type === "compulsory",
      page,
      limit: PAGE_SIZE,
    }),
    [debouncedSearch, classId, status, type, page],
  );

  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useClassSubjects(query);

  // Only load class metadata for the class-scoped page.
  const {
    data: academicClass,
    isLoading: isClassLoading,
    isError: isClassError,
    refetch: refetchClass,
  } = useAcademicClassById(isClassScoped ? classId ?? "" : "");

  const deactivateMutation = useDeactivateClassSubject();
  const reactivateMutation = useReactivateClassSubject();

  const assignments = data?.items ?? [];
  const pagination = data?.pagination;

  const activeOnPage = assignments.filter((item) => item.isActive).length;
  const compulsoryOnPage = assignments.filter(
    (item) => item.isCompulsory,
  ).length;

  const returnTo = location.pathname + location.search;
  const createPath = classId
    ? `/classes/${encodeURIComponent(classId)}/subjects/new`
    : "/classes/subjects/new";
  const overviewPath = classId
    ? `/classes/${encodeURIComponent(classId)}`
    : "/classes";

  function openAssignment(path: string) {
    navigate(path, {
      state: { returnTo },
    });
  }

  function handleStatusChange(value: StatusFilter) {
    setStatus(value);
    setPage(1);
  }

  function handleTypeChange(value: SubjectTypeFilter) {
    setType(value);
    setPage(1);
  }

  const pageTitle = isClassScoped
    ? `${academicClass?.name ?? "Class"} Subjects`
    : "Class Subjects";

  if (isClassScoped && isClassError) {
    return (
      <ClassSubjectErrorState
        message="Unable to load this class. Check that it exists and that you have access to it."
        onRetry={() => void refetchClass()}
      />
    );
  }

  return (
    <main className="mx-auto w-full max-w-[1600px] min-w-0 space-y-5 pb-8 sm:space-y-6">
      {/* Header and class context */}
      <header className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          {isClassScoped && (
            <button
              type="button"
              onClick={() => navigate(overviewPath)}
              className="mb-3 inline-flex min-h-9 items-center gap-2 text-sm font-medium text-[var(--color-text-muted)] transition hover:text-[var(--color-primary)]"
            >
              <span aria-hidden="true">←</span>
              Back to {academicClass?.name ?? "Class overview"}
            </button>
          )}

          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)]">
            Academics {isClassScoped ? "/ Classes / Subjects" : "/ Class Subjects"}
          </p>

          <div className="mt-1 flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
              {pageTitle}
            </h1>
            {isClassScoped && academicClass && (
              <span className="rounded-full bg-[var(--color-primary-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--color-primary)]">
                {academicClass.code}
              </span>
            )}
          </div>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--color-text-muted)]">
            {isClassScoped
              ? "Manage the subjects offered by this class. Teacher responsibilities are managed separately under teaching assignments."
              : "Manage subject assignments across classes. Select a class to see its specific subject assignments."}
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate(createPath)}
          disabled={isClassScoped && (isClassLoading || !academicClass)}
          className="inline-flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          Assign Subject
        </button>
      </header>

      {/* Summary */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Kpi
          label="Total assignments"
          value={pagination?.total ?? 0}
          icon={BookOpenCheck}
          helper="Matching your current filters"
        />
        <Kpi
          label="Active on this page"
          value={activeOnPage}
          icon={CheckCircle2}
          helper={`Up to ${PAGE_SIZE} records shown`}
        />
        <Kpi
          label="Compulsory on this page"
          value={compulsoryOnPage}
          icon={GraduationCap}
          helper="Among the displayed assignments"
        />
      </section>

      {/* Filters */}
      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 shadow-sm sm:p-4">
        <div className="grid min-w-0 grid-cols-1 gap-3 md:grid-cols-[minmax(0,1fr)_auto_auto_auto]">
          <div className="relative min-w-0">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />
            <input
              type="search"
              value={searchInput}
              onChange={(event) => {
                setSearchInput(event.target.value);
                setPage(1);
              }}
              placeholder={
                isClassScoped
                  ? "Search subjects or codes..."
                  : "Search class, subject or code..."
              }
              aria-label="Search class subject assignments"
              className="h-11 w-full min-w-0 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] pl-10 pr-4 text-sm text-[var(--color-text)] outline-none transition placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/10"
            />
          </div>

          <select
            value={status}
            onChange={(event) =>
              handleStatusChange(event.target.value as StatusFilter)
            }
            aria-label="Filter by assignment status"
            className="h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)] md:w-36"
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="all">All statuses</option>
          </select>

          <select
            value={type}
            onChange={(event) =>
              handleTypeChange(event.target.value as SubjectTypeFilter)
            }
            aria-label="Filter by subject type"
            className="h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)] md:w-40"
          >
            <option value="all">All types</option>
            <option value="compulsory">Compulsory</option>
            <option value="elective">Elective</option>
          </select>

          <button
            type="button"
            onClick={() => void refetch()}
            disabled={isFetching}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] px-4 text-sm font-semibold text-[var(--color-text)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] disabled:cursor-wait disabled:opacity-60 md:w-auto"
          >
            <RefreshCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>

        {isFetching && !isLoading && (
          <p className="mt-2 text-xs text-[var(--color-text-muted)]" role="status">
            Updating assignments…
          </p>
        )}
      </section>

      {/* Results */}
      {isLoading || (isClassScoped && isClassLoading) ? (
        <ClassSubjectLoadingState />
      ) : isError ? (
        <ClassSubjectErrorState
          message={
            error instanceof Error
              ? error.message
              : "Unable to load class subject assignments."
          }
          onRetry={() => void refetch()}
        />
      ) : assignments.length === 0 ? (
        <ClassSubjectEmptyState onCreate={() => navigate(createPath)} />
      ) : (
        <>
          {/* Compact cards on mobile and tablet */}
          <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:hidden">
            {assignments.map((item) => (
              <ClassSubjectCard
                key={item.id}
                item={item}
                onView={() =>
                  openAssignment(`/classes/subjects/${item.id}`)
                }
                onEdit={() =>
                  openAssignment(
                    `/classes/subjects/${item.id}/edit`,
                  )
                }
                onDeactivate={() => deactivateMutation.mutate(item.id)}
                onReactivate={() => reactivateMutation.mutate(item.id)}
              />
            ))}
          </div>

          {/* Full table on desktop */}
          <div className="hidden min-w-0 lg:block">
            <div className="overflow-x-auto rounded-2xl">
              <ClassSubjectTable
                items={assignments}
                onView={(item) =>
                  openAssignment(`/classes/subjects/${item.id}`)
                }
                onEdit={(item) =>
                  openAssignment(
                    `/classes/subjects/${item.id}/edit`,
                  )
                }
                onDeactivate={(item) =>
                  deactivateMutation.mutate(item.id)
                }
                onReactivate={(item) =>
                  reactivateMutation.mutate(item.id)
                }
              />
            </div>
          </div>

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <nav
              aria-label="Class subject assignment pagination"
              className="flex flex-col gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 shadow-sm sm:flex-row sm:items-center sm:justify-between"
            >
              <p className="text-sm text-[var(--color-text-muted)]">
                Page {pagination.page} of {pagination.totalPages}
                <span className="ml-2">· {pagination.total} assignments</span>
              </p>

              <div className="grid grid-cols-2 gap-2 sm:flex">
                <button
                  type="button"
                  disabled={pagination.page <= 1 || isFetching}
                  onClick={() => setPage((value) => Math.max(1, value - 1))}
                  className="min-h-10 rounded-xl border border-[var(--color-border)] px-4 text-sm font-medium text-[var(--color-text)] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={
                    pagination.page >= pagination.totalPages || isFetching
                  }
                  onClick={() =>
                    setPage((value) =>
                      Math.min(pagination.totalPages, value + 1),
                    )
                  }
                  className="min-h-10 rounded-xl border border-[var(--color-border)] px-4 text-sm font-medium text-[var(--color-text)] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </nav>
          )}
        </>
      )}
    </main>
  );
}

function Kpi({
  label,
  value,
  icon: Icon,
  helper,
}: {
  label: string;
  value: number;
  icon: typeof BookOpenCheck;
  helper: string;
}) {
  return (
    <div className="min-w-0 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-[var(--color-text-muted)]">{label}</span>
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
          <Icon className="h-4 w-4" />
        </div>
      </div>
      <p className="mt-3 text-2xl font-bold text-[var(--color-text)]">
        {value.toLocaleString()}
      </p>
      <p className="mt-1 text-xs text-[var(--color-text-muted)]">{helper}</p>
    </div>
  );
}
