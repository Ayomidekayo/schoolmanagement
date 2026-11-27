
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  UserRound,
  Users,
  X,
} from "lucide-react";
import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";

import { api } from "../../../lib/api";
import { useAcademicClassById } from "../../academics/hooks/academic-class.hooks";
import { useClassSubjects } from "../../academics/hooks/class-subject.hooks";
import { useStaff } from "../../staff/hooks/staff.hooks";

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

interface TeacherSummary {
  id: string;
  staffNumber: string;
  firstName: string;
  middleName?: string | null;
  lastName: string;
  email?: string | null;
  phone?: string | null;
  status: string;
}

interface TeacherOption extends TeacherSummary {}

interface ClassSubjectOption {
  id: string;
  subject: {
    id: string;
    name: string;
    code: string;
  };
  program?: {
    id: string;
    name: string;
    code: string;
  } | null;
}

interface PaginatedItems<T> {
  items: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

interface ClassTeacherAssignment {
  id: string;
  staffId: string;
  isClassTeacher: boolean;
  isActive: boolean;
  validFrom: string;
  validUntil: string | null;
  staff: TeacherSummary;
  academicSession: { id: string; name: string };
}

interface SubjectTeacherAssignment {
  id: string;
  staffId: string;
  isActive: boolean;
  validFrom: string;
  validUntil: string | null;
  staff: TeacherSummary;
  academicSession: { id: string; name: string };
  classSubject: {
    id: string;
    isActive: boolean;
    program?: { id: string; name: string; code: string } | null;
    subject: { id: string; name: string; code: string };
    class: { id: string; name: string; code: string };
  };
}

interface ClassTeachingAssignments {
  classTeacherAssignments: PaginatedItems<ClassTeacherAssignment> | null;
  subjectTeacherAssignments: PaginatedItems<SubjectTeacherAssignment> | null;
}

type AssignmentType = "CLASS_TEACHER" | "SUBJECT_TEACHER";
type CreateAssignmentInput =
  | {
      assignmentType: "CLASS_TEACHER";
      teacherId: string;
      classId: string;
      validFrom?: string;
      validUntil?: string;
    }
  | {
      assignmentType: "SUBJECT_TEACHER";
      teacherId: string;
      classId: string;
      classSubjectId: string;
      validFrom?: string;
      validUntil?: string;
    };

const PAGE_SIZE = 50;
const SEARCH_DEBOUNCE_MS = 300;

const inputClass =
  "h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[var(--color-primary)]/10 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100";

function teacherName(teacher: TeacherSummary): string {
  return [teacher.firstName, teacher.middleName, teacher.lastName]
    .filter(Boolean)
    .join(" ");
}

function formatDate(value: string | null | undefined): string {
  if (!value) return "Not set";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not set";
  return new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function toLocalDateInputValue(date = new Date()): string {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

export default function ClassTeachersPage() {
  const { classId = "" } = useParams<{ classId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const returnTo =
    typeof location.state?.returnTo === "string"
      ? location.state.returnTo
      : `/classes/${classId}`;

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [dialogType, setDialogType] = useState<AssignmentType | null>(null);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timeout);
  }, [searchInput]);

  const classQuery = useAcademicClassById(classId);

  const classTeacherQuery = useQuery({
    queryKey: ["class-teaching-assignments", classId, "class-teacher", debouncedSearch],
    enabled: Boolean(classId),
    queryFn: async () => {
      const params = new URLSearchParams({
        classId,
        assignmentType: "CLASS_TEACHER",
        isActive: "true",
        page: "1",
        limit: "1",
      });
      if (debouncedSearch) params.set("search", debouncedSearch);

      const response = await api<ApiResponse<ClassTeachingAssignments>>(
        `/teaching-assignments?${params.toString()}`,
        { method: "GET", auth: true },
      );
      return response.data;
    },
    staleTime: 30_000,
  });

  const subjectTeachersQuery = useQuery({
    queryKey: ["class-teaching-assignments", classId, "subject-teachers", page, PAGE_SIZE, debouncedSearch],
    enabled: Boolean(classId),
    queryFn: async () => {
      const params = new URLSearchParams({
        classId,
        assignmentType: "SUBJECT_TEACHER",
        isActive: "true",
        page: String(page),
        limit: String(PAGE_SIZE),
      });
      if (debouncedSearch) params.set("search", debouncedSearch);

      const response = await api<ApiResponse<ClassTeachingAssignments>>(
        `/teaching-assignments?${params.toString()}`,
        { method: "GET", auth: true },
      );
      return response.data;
    },
    staleTime: 30_000,
  });

  // These existing data hooks supply eligible teachers and the active
  // class-subject offerings. The backend remains authoritative on submit.
  const teachersQuery = useStaff({
    staffType: "TEACHER",
    status: "ACTIVE",
    page: 1,
    limit: 100,
  });

  const classSubjectsQuery = useClassSubjects({
    classId,
    isActive: true,
    page: 1,
    limit: 100,
  });

  const createMutation = useMutation({
    mutationFn: async (input: CreateAssignmentInput) =>
      api<ApiResponse<ClassTeacherAssignment | SubjectTeacherAssignment>>(
        "/teaching-assignments",
        {
          method: "POST",
          auth: true,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        },
      ),
    onSuccess: async () => {
      setDialogType(null);
      setActionError("");
      await queryClient.invalidateQueries({
        queryKey: ["class-teaching-assignments", classId],
      });
    },
    onError: (error) => {
      setActionError(errorMessage(error, "Unable to create this assignment."));
    },
  });

  const deactivateMutation = useMutation({
    mutationFn: async ({ id }: { id: string; assignmentType: AssignmentType }) =>
      api<ApiResponse<unknown>>(`/teaching-assignments/${encodeURIComponent(id)}`, {
        method: "DELETE",
        auth: true,
      }),
    onSuccess: async () => {
      setActionError("");
      await queryClient.invalidateQueries({
        queryKey: ["class-teaching-assignments", classId],
      });
    },
    onError: (error) => {
      setActionError(errorMessage(error, "Unable to end this assignment."));
    },
  });

  const classInfo = classQuery.data;
  const classTeacherData = classTeacherQuery.data?.classTeacherAssignments;
  const subjectTeacherData = subjectTeachersQuery.data?.subjectTeacherAssignments;
  const classTeacherAssignments = classTeacherData?.items ?? [];
  const subjectTeacherAssignments = subjectTeacherData?.items ?? [];
  const classTeacherTotal = classTeacherData?.pagination.total ?? 0;
  const subjectTeacherPagination = subjectTeacherData?.pagination;
  const teachers = teachersQuery.data?.items ?? [];
  const classSubjects = classSubjectsQuery.data?.items ?? [];
  const activeSessionName =
    classTeacherAssignments[0]?.academicSession.name ??
    subjectTeacherAssignments[0]?.academicSession.name ??
    "Current academic session";

  const isLoading =
    classQuery.isLoading || classTeacherQuery.isLoading || subjectTeachersQuery.isLoading;
  const assignmentsError = classTeacherQuery.error ?? subjectTeachersQuery.error;
  const hasAssignmentsError = classTeacherQuery.isError || subjectTeachersQuery.isError;
  const isAssignmentsFetching = classTeacherQuery.isFetching || subjectTeachersQuery.isFetching;
  const fullError = errorMessage(
    assignmentsError,
    "Unable to load teaching assignments for this class.",
  );

  function openDialog(type: AssignmentType) {
    setActionError("");
    setDialogType(type);
  }

  function handleDeactivate(id: string, type: AssignmentType, name: string) {
    const confirmed = window.confirm(
      `End the ${type === "CLASS_TEACHER" ? "class teacher" : "subject teacher"} assignment for ${name}? This preserves the assignment history.`,
    );
    if (!confirmed) return;
    deactivateMutation.mutate({ id, assignmentType: type });
  }

  async function handleCreate(input: CreateAssignmentInput) {
    setActionError("");
    await createMutation.mutateAsync(input);
  }

  if (isLoading) {
    return <ClassTeachersLoadingState />;
  }

  if (classQuery.isError || !classInfo) {
    return (
      <main className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <GraduationCap className="mx-auto h-10 w-10 text-slate-400" />
        <h1 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
          Class not found
        </h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          The class could not be loaded or is unavailable.
        </p>
        <Link
          to="/classes"
          className="mt-5 inline-flex min-h-10 items-center justify-center rounded-xl bg-[var(--color-primary)] px-4 text-sm font-semibold text-white"
        >
          Back to Classes
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-[1400px] space-y-6 pb-8">
      <Link
        to={returnTo}
        className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]/30 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300"
      >
        <ArrowLeft size={16} />
        Back to {classInfo.name}
      </Link>

      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--color-primary)]">
            Class Directory / Teaching Assignments
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
              {classInfo.name} Teachers
            </h1>
            <span className="rounded-full bg-[var(--color-primary)]/10 px-2.5 py-1 text-xs font-semibold text-[var(--color-primary)]">
              {classInfo.code}
            </span>
          </div>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
            Manage the teacher responsible for this class and the teachers assigned to each subject.
          </p>
          <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
            <CalendarDays size={14} className="text-[var(--color-primary)]" />
            {activeSessionName}
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={() => openDialog("CLASS_TEACHER")}
            disabled={classTeacherTotal > 0 || teachersQuery.isLoading}
            title={classTeacherTotal > 0 ? "End the current class teacher assignment before assigning another teacher." : undefined}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
          >
            <Plus size={16} />
            Assign Class Teacher
          </button>
          <button
            type="button"
            onClick={() => openDialog("SUBJECT_TEACHER")}
            disabled={teachersQuery.isLoading || classSubjectsQuery.isLoading || classSubjects.length === 0}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus size={16} />
            Assign Subject Teacher
          </button>
        </div>
      </header>

      <section className="grid gap-4 sm:grid-cols-2">
        <SummaryCard
          label="Class Teacher"
          value={classTeacherTotal}
          helper={classTeacherTotal ? "Currently assigned" : "No active class teacher"}
          icon={<GraduationCap size={19} />}
        />
        <SummaryCard
          label="Subject Assignments"
          value={subjectTeacherPagination?.total ?? 0}
          helper="Active teacher-to-subject allocations"
          icon={<BookOpen size={19} />}
        />
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-950 sm:p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative min-w-0 flex-1">
            <Search
              size={17}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search teachers, staff numbers or subjects..."
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[var(--color-primary)]/10 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              void classTeacherQuery.refetch();
              void subjectTeachersQuery.refetch();
            }}
            disabled={isAssignmentsFetching}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-900"
          >
            <RefreshCw size={15} className={isAssignmentsFetching ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </section>

      {(actionError || hasAssignmentsError) && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 p-4 dark:border-red-900/50 dark:bg-red-950/20"
        >
          <p className="text-sm font-semibold text-red-800 dark:text-red-300">
            {hasAssignmentsError ? "Unable to load teaching assignments" : "Action could not be completed"}
          </p>
          <p className="mt-1 text-sm text-red-700 dark:text-red-400">
            {hasAssignmentsError ? fullError : actionError}
          </p>
          {hasAssignmentsError && (
            <button
              type="button"
              onClick={() => {
                void classTeacherQuery.refetch();
                void subjectTeachersQuery.refetch();
              }}
              className="mt-3 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-700 dark:border-red-900/50 dark:bg-transparent dark:text-red-300"
            >
              Try again
            </button>
          )}
        </div>
      )}

      {!hasAssignmentsError && (
        <div className="grid items-start gap-5 xl:grid-cols-2">
          <AssignmentSection
            title="Class Teacher"
            description="The teacher responsible for the overall administration and coordination of this class."
            empty="No class teacher is currently assigned. Use Assign Class Teacher to make an assignment."
            icon={<Users size={18} />}
          >
            {classTeacherAssignments.map((assignment) => (
              <TeacherAssignmentCard
                key={assignment.id}
                teacher={assignment.staff}
                label="Class Teacher"
                session={assignment.academicSession.name}
                validFrom={assignment.validFrom}
                validUntil={assignment.validUntil}
                onView={() =>
                  navigate(`/teachers/${assignment.staff.id}`, {
                    state: { returnTo: window.location.pathname },
                  })
                }
                onDeactivate={() =>
                  handleDeactivate(
                    assignment.id,
                    "CLASS_TEACHER",
                    teacherName(assignment.staff),
                  )
                }
                isDeactivating={deactivateMutation.isPending && deactivateMutation.variables?.id === assignment.id}
              />
            ))}
          </AssignmentSection>

          <AssignmentSection
            title="Subject Teachers"
            description="Teachers responsible for individual subjects offered by this class."
            empty="No subject teachers have been assigned for the current academic session."
            icon={<BookOpen size={18} />}
          >
            {subjectTeacherAssignments.map((assignment) => (
              <TeacherAssignmentCard
                key={assignment.id}
                teacher={assignment.staff}
                label={assignment.classSubject.subject.name}
                session={`${assignment.classSubject.subject.code} · ${assignment.classSubject.program?.name ?? "All departments"} · ${assignment.academicSession.name}`}
                validFrom={assignment.validFrom}
                validUntil={assignment.validUntil}
                onView={() =>
                  navigate(`/teachers/${assignment.staff.id}`, {
                    state: { returnTo: window.location.pathname },
                  })
                }
                onDeactivate={() =>
                  handleDeactivate(
                    assignment.id,
                    "SUBJECT_TEACHER",
                    `${teacherName(assignment.staff)} (${assignment.classSubject.subject.name})`,
                  )
                }
                isDeactivating={deactivateMutation.isPending && deactivateMutation.variables?.id === assignment.id}
              />
            ))}
          </AssignmentSection>
        </div>
      )}

      {!hasAssignmentsError && subjectTeacherPagination && subjectTeacherPagination.totalPages > 1 && (
        <nav
          aria-label="Subject teacher assignment pagination"
          className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-950"
        >
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Page {subjectTeacherPagination.page} of {subjectTeacherPagination.totalPages}
            <span className="ml-2">· {subjectTeacherPagination.total} assignments</span>
          </p>
          <div className="grid grid-cols-2 gap-2 sm:flex">
            <button
              type="button"
              disabled={page <= 1 || isAssignmentsFetching}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              className="inline-flex min-h-10 items-center justify-center gap-1 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-200"
            >
              <ChevronLeft size={16} /> Previous
            </button>
            <button
              type="button"
              disabled={page >= subjectTeacherPagination.totalPages || isAssignmentsFetching}
              onClick={() => setPage((current) => Math.min(subjectTeacherPagination.totalPages, current + 1))}
              className="inline-flex min-h-10 items-center justify-center gap-1 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-200"
            >
              Next <ChevronRight size={16} />
            </button>
          </div>
        </nav>
      )}

      {dialogType && (
        <AssignmentDialog
          type={dialogType}
          classId={classId}
          className={classInfo.name}
          teachers={teachers as TeacherOption[]}
          subjects={classSubjects as ClassSubjectOption[]}
          isLoadingTeachers={teachersQuery.isLoading}
          isLoadingSubjects={classSubjectsQuery.isLoading}
          isSaving={createMutation.isPending}
          error={actionError}
          onClose={() => {
            if (!createMutation.isPending) setDialogType(null);
          }}
          onSubmit={handleCreate}
        />
      )}
    </main>
  );
}

function ClassTeachersLoadingState() {
  return (
    <main className="mx-auto w-full max-w-6xl space-y-5">
      <div className="h-5 w-32 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
      <div className="h-28 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="h-64 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
        <div className="h-64 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
      </div>
    </main>
  );
}

function SummaryCard({
  label,
  value,
  helper,
  icon,
}: {
  label: string;
  value: number;
  helper: string;
  icon: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-950 dark:text-white">{value.toLocaleString()}</p>
          <p className="mt-1 text-xs text-slate-400">{helper}</p>
        </div>
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)]">{icon}</div>
      </div>
    </div>
  );
}

function AssignmentSection({
  title,
  description,
  empty,
  icon,
  children,
}: {
  title: string;
  description: string;
  empty: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  const hasChildren = Array.isArray(children)
    ? children.length > 0
    : Boolean(children);

  return (
    <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="border-b border-slate-100 px-5 py-4 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)]">{icon}</div>
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">{title}</h2>
            <p className="mt-0.5 text-xs leading-5 text-slate-500 dark:text-slate-400">{description}</p>
          </div>
        </div>
      </div>
      <div className="space-y-3 p-4 sm:p-5">
        {hasChildren ? (
          children
        ) : (
          <div className="rounded-xl border border-dashed border-slate-200 px-4 py-9 text-center dark:border-slate-800">
            <Users className="mx-auto h-8 w-8 text-slate-300 dark:text-slate-700" />
            <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-500 dark:text-slate-400">{empty}</p>
          </div>
        )}
      </div>
    </section>
  );
}

function TeacherAssignmentCard({
  teacher,
  label,
  session,
  validFrom,
  validUntil,
  onView,
  onDeactivate,
  isDeactivating,
}: {
  teacher: TeacherSummary;
  label: string;
  session: string;
  validFrom: string;
  validUntil: string | null;
  onView: () => void;
  onDeactivate: () => void;
  isDeactivating: boolean;
}) {
  const initials = [teacher.firstName, teacher.lastName]
    .map((part) => part?.[0] ?? "")
    .join("")
    .toUpperCase();

  return (
    <article className="rounded-xl border border-slate-200 p-4 transition hover:border-slate-300 hover:shadow-sm dark:border-slate-800 dark:hover:border-slate-700">
      <div className="flex min-w-0 items-start gap-3">
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[var(--color-primary)]/10 text-sm font-bold text-[var(--color-primary)]">
          {initials || <UserRound size={18} />}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{teacherName(teacher)}</p>
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">Active</span>
          </div>
          <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">{teacher.staffNumber}{teacher.email ? ` · ${teacher.email}` : ""}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="max-w-full truncate rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">{label}</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">{session}</span>
          </div>
          <p className="mt-2 text-[11px] text-slate-400">
            From {formatDate(validFrom)} · {validUntil ? `Until ${formatDate(validUntil)}` : "No end date"}
          </p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
        <button
          type="button"
          onClick={onView}
          className="inline-flex min-h-9 items-center justify-center rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] dark:border-slate-700 dark:text-slate-200"
        >
          View profile
        </button>
        <button
          type="button"
          onClick={onDeactivate}
          disabled={isDeactivating}
          className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-red-200 px-3 text-xs font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-50 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/30"
        >
          {isDeactivating && <Loader2 size={13} className="animate-spin" />}
          End assignment
        </button>
      </div>
    </article>
  );
}

function AssignmentDialog({
  type,
  classId,
  className,
  teachers,
  subjects,
  isLoadingTeachers,
  isLoadingSubjects,
  isSaving,
  error,
  onClose,
  onSubmit,
}: {
  type: AssignmentType;
  classId: string;
  className: string;
  teachers: TeacherOption[];
  subjects: ClassSubjectOption[];
  isLoadingTeachers: boolean;
  isLoadingSubjects: boolean;
  isSaving: boolean;
  error: string;
  onClose: () => void;
  onSubmit: (input: CreateAssignmentInput) => Promise<void>;
}) {
  const [teacherId, setTeacherId] = useState("");
  const [classSubjectId, setClassSubjectId] = useState("");
  const [validFrom, setValidFrom] = useState(toLocalDateInputValue());
  const [validUntil, setValidUntil] = useState("");
  const [formError, setFormError] = useState("");
  const [teacherSearch, setTeacherSearch] = useState("");

  const filteredTeachers = useMemo(() => {
    const term = teacherSearch.trim().toLowerCase();
    if (!term) return teachers;
    return teachers.filter((teacher) =>
      [teacher.firstName, teacher.middleName, teacher.lastName, teacher.staffNumber, teacher.email]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(term),
    );
  }, [teachers, teacherSearch]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    if (!teacherId) {
      setFormError("Select a teacher to continue.");
      return;
    }
    if (type === "SUBJECT_TEACHER" && !classSubjectId) {
      setFormError("Select a class-subject allocation to continue.");
      return;
    }
    if (validUntil && validFrom && validUntil < validFrom) {
      setFormError("The end date cannot be earlier than the start date.");
      return;
    }

    const base = {
      teacherId,
      classId,
      ...(validFrom ? { validFrom } : {}),
      ...(validUntil ? { validUntil } : {}),
    };

    const input: CreateAssignmentInput = type === "CLASS_TEACHER"
      ? { ...base, assignmentType: "CLASS_TEACHER" }
      : { ...base, assignmentType: "SUBJECT_TEACHER", classSubjectId };

    try {
      await onSubmit(input);
    } catch (submitError) {
      setFormError(errorMessage(submitError, "Unable to create this assignment."));
    }
  }

  const optionsLoading = isLoadingTeachers || (type === "SUBJECT_TEACHER" && isLoadingSubjects);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/55 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSaving) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="assignment-dialog-title"
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-white shadow-2xl dark:bg-slate-950 sm:rounded-3xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-5 dark:border-slate-800 sm:px-6">
          <div className="flex items-start gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
              {type === "CLASS_TEACHER" ? <GraduationCap size={19} /> : <BookOpen size={19} />}
            </div>
            <div>
              <h2 id="assignment-dialog-title" className="text-base font-bold text-slate-950 dark:text-white">
                {type === "CLASS_TEACHER" ? "Assign Class Teacher" : "Assign Subject Teacher"}
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{className} · Current academic session</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            aria-label="Close dialog"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6">
          {formError || error ? (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/20 dark:text-red-300">
              {formError || error}
            </div>
          ) : null}

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200" htmlFor="teacher-search">
              Find teacher
            </label>
            <div className="relative">
              <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                id="teacher-search"
                value={teacherSearch}
                onChange={(event) => setTeacherSearch(event.target.value)}
                placeholder="Search name or staff number"
                className={`${inputClass} pl-10`}
              />
            </div>
            <label className="mb-1.5 mt-4 block text-sm font-semibold text-slate-700 dark:text-slate-200" htmlFor="teacher-id">
              Teacher <span className="text-red-500">*</span>
            </label>
            <select
              id="teacher-id"
              value={teacherId}
              onChange={(event) => setTeacherId(event.target.value)}
              className={inputClass}
              required
              disabled={isLoadingTeachers || teachers.length === 0}
            >
              <option value="">{isLoadingTeachers ? "Loading teachers…" : teachers.length ? "Select a teacher" : "No active teachers found"}</option>
              {filteredTeachers.map((teacher) => (
                <option key={teacher.id} value={teacher.id}>
                  {teacherName(teacher)} · {teacher.staffNumber}
                </option>
              ))}
            </select>
            {!isLoadingTeachers && teachers.length > 0 && filteredTeachers.length === 0 && (
              <p className="mt-1.5 text-xs text-amber-600 dark:text-amber-400">No teachers match your search.</p>
            )}
          </div>

          {type === "SUBJECT_TEACHER" && (
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200" htmlFor="class-subject-id">
                Class subject <span className="text-red-500">*</span>
              </label>
              <select
                id="class-subject-id"
                value={classSubjectId}
                onChange={(event) => setClassSubjectId(event.target.value)}
                className={inputClass}
                required
                disabled={isLoadingSubjects || subjects.length === 0}
              >
                <option value="">{isLoadingSubjects ? "Loading class-subject allocations…" : subjects.length ? "Select a class-subject allocation" : "No active class-subject allocations for this class"}</option>
                {subjects.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.subject.name} ({item.subject.code})
                    {item.program ? ` — ${item.program.name}` : " — All departments"}
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">Choose the exact class-subject allocation. Department-specific allocations are shown separately.</p>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200" htmlFor="valid-from">
                Start date
              </label>
              <input
                id="valid-from"
                type="date"
                value={validFrom}
                onChange={(event) => setValidFrom(event.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200" htmlFor="valid-until">
                End date <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <input
                id="valid-until"
                type="date"
                min={validFrom || undefined}
                value={validUntil}
                onChange={(event) => setValidUntil(event.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 dark:border-blue-900/50 dark:bg-blue-950/20">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-blue-700 dark:text-blue-400" />
              <p className="text-xs leading-5 text-blue-900 dark:text-blue-300">
                The current academic session is applied automatically by the server. Assignment history remains attached to this session.
              </p>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 dark:border-slate-800 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-900"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving || optionsLoading || !teacherId || (type === "SUBJECT_TEACHER" && !classSubjectId)}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
              {isSaving ? "Saving assignment…" : "Save assignment"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
