// src/features/teachers/pages/TeacherDetailsPage.tsx

import {
  ArrowLeft,
  CalendarDays,
  GraduationCap,
  Mail,
  Phone,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import {
  useNavigate,
  useParams,
} from "react-router-dom";
import { useTeacherById } from "../hooks/useTeachers";


function getFullName(
  teacher: {
    firstName: string;
    middleName: string | null;
    lastName: string;
  },
) {
  return [
    teacher.firstName,
    teacher.middleName,
    teacher.lastName,
  ]
    .filter(Boolean)
    .join(" ");
}

function getInitials(
  teacher: {
    firstName: string;
    lastName: string;
  },
) {
  return `${teacher.firstName.charAt(
    0,
  )}${teacher.lastName.charAt(
    0,
  )}`.toUpperCase();
}

function formatDate(
  value: string | null,
) {
  if (!value) {
    return "Not provided";
  }

  return new Intl.DateTimeFormat(
    "en-NG",
    {
      day: "numeric",
      month: "long",
      year: "numeric",
    },
  ).format(new Date(value));
}

function statusClass(
  status: string,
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

export default function TeacherDetailsPage() {
  const navigate =
    useNavigate();

  const { id = "" } =
    useParams<{
      id: string;
    }>();

  const {
    data: teacher,
    isLoading,
    isError,
  } = useTeacherById(id);

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-[1200px] animate-pulse space-y-5">
        <div className="h-8 w-24 rounded bg-slate-200 dark:bg-slate-800" />

        <div className="h-48 rounded-2xl bg-slate-200 dark:bg-slate-800" />

        <div className="grid gap-5 md:grid-cols-2">
          <div className="h-56 rounded-2xl bg-slate-200 dark:bg-slate-800" />
          <div className="h-56 rounded-2xl bg-slate-200 dark:bg-slate-800" />
        </div>
      </div>
    );
  }

  if (isError || !teacher) {
    return (
      <div className="mx-auto w-full max-w-[900px] py-12 text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400">
          <UserRound size={25} />
        </div>

        <h2 className="mt-5 text-lg font-bold text-slate-950 dark:text-white">
          Teacher not found
        </h2>

        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          The teacher may have been
          removed or you may no longer
          have access to this record.
        </p>

        <button
          type="button"
          onClick={() =>
            navigate("/teachers")
          }
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft size={16} />
          Back to Teachers
        </button>
      </div>
    );
  }

  const fullName =
    getFullName(teacher);

  // The assignment tables are the source of truth. Do not read the
  // deprecated Staff._count.classSubjects relationship here.
  type TeacherAssignmentView = {
    classAssignments?: Array<{
      id: string;
      isClassTeacher: boolean;
      isActive: boolean;
      academicSession?: { id: string; name: string } | null;
      academicClass?: {
        id: string;
        name: string;
        code: string;
      } | null;
    }>;
    subjectAssignments?: Array<{
      id: string;
      isActive: boolean;
      academicSession?: { id: string; name: string } | null;
      classSubject?: {
        isActive: boolean;
        class?: { id: string; name: string; code: string } | null;
        subject?: { id: string; name: string; code: string } | null;
      } | null;
    }>;
  };

  const assignmentView = teacher as typeof teacher & TeacherAssignmentView;
  const classAssignments = assignmentView.classAssignments ?? [];
  const subjectAssignments = assignmentView.subjectAssignments ?? [];

  const activeClassAssignments = classAssignments.filter(
    (assignment) => assignment.isActive,
  );
  const activeClassTeacherAssignments = activeClassAssignments.filter(
    (assignment) => assignment.isClassTeacher,
  );
  const activeSubjectAssignments = subjectAssignments.filter(
    (assignment) =>
      assignment.isActive &&
      assignment.classSubject?.isActive !== false,
  );
  const activeTeachingAssignmentCount =
    activeClassAssignments.length + activeSubjectAssignments.length;

  return (
    <div className="mx-auto w-full max-w-[1200px] space-y-5">
      {/* BACK */}
      <button
        type="button"
        onClick={() =>
          navigate("/teachers")
        }
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-slate-950 dark:text-slate-400 dark:hover:text-white"
      >
        <ArrowLeft size={16} />
        Teachers
      </button>

      {/* PROFILE HERO */}
      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <div className="h-24 bg-[var(--color-primary)]/10 sm:h-32" />

        <div className="px-5 pb-6 sm:px-7">
          <div className="-mt-10 flex flex-col gap-5 sm:-mt-12 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
              {teacher.user
                ?.profilePhotoUrl ? (
                <img
                  src={
                    teacher.user
                      .profilePhotoUrl
                  }
                  alt={fullName}
                  className="h-20 w-20 rounded-2xl border-4 border-white object-cover shadow-md dark:border-slate-950 sm:h-24 sm:w-24"
                />
              ) : (
                <div className="grid h-20 w-20 place-items-center rounded-2xl border-4 border-white bg-[var(--color-primary)]/10 text-xl font-bold text-[var(--color-primary)] shadow-md dark:border-slate-950 sm:h-24 sm:w-24">
                  {getInitials(teacher)}
                </div>
              )}

              <div className="pb-1">
                <h1 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
                  {fullName}
                </h1>

                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>
                    {teacher.staffNumber}
                  </span>

                  <span>•</span>

                  <span>
                    Teacher
                  </span>
                </div>
              </div>
            </div>

            <span
              className={`w-fit rounded-full px-3 py-1.5 text-xs font-semibold ${statusClass(
                teacher.status,
              )}`}
            >
              {teacher.status
                .charAt(0)
                .toUpperCase() +
                teacher.status
                  .slice(1)
                  .toLowerCase()}
            </span>
          </div>
        </div>
      </section>

      {/* SUMMARY */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
              <GraduationCap size={19} />
            </div>

            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Teaching assignments
              </p>

              <p className="mt-1 text-xl font-bold text-slate-950 dark:text-white">
                {activeTeachingAssignmentCount.toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
              <ShieldCheck size={19} />
            </div>

            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                School account
              </p>

              <p className="mt-1 text-sm font-bold text-slate-950 dark:text-white">
                {teacher.userId
                  ? "Connected"
                  : "Not connected"}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
              <CalendarDays size={19} />
            </div>

            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Employment date
              </p>

              <p className="mt-1 text-sm font-bold text-slate-950 dark:text-white">
                {formatDate(
                  teacher.employmentDate,
                )}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* INFORMATION */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <div className="mb-5">
            <h2 className="text-base font-bold text-slate-950 dark:text-white">
              Contact information
            </h2>

            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Teacher contact details.
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="grid h-9 w-9 place-items-center rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <Mail size={16} />
              </div>

              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Email
                </p>

                <p className="mt-0.5 truncate text-sm font-medium text-slate-800 dark:text-slate-200">
                  {teacher.email ||
                    "Not provided"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="grid h-9 w-9 place-items-center rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <Phone size={16} />
              </div>

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Phone
                </p>

                <p className="mt-0.5 text-sm font-medium text-slate-800 dark:text-slate-200">
                  {teacher.phone ||
                    "Not provided"}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <div className="mb-5">
            <h2 className="text-base font-bold text-slate-950 dark:text-white">
              SchoolOS account
            </h2>

            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Account connection status.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
                <UserRound size={18} />
              </div>

              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {teacher.user
                    ? `${teacher.user.firstName} ${teacher.user.lastName}`
                    : "No account linked"}
                </p>

                <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">
                  {teacher.user?.email ??
                    "This teacher has not activated a SchoolOS account yet."}
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* ASSIGNMENTS PLACEHOLDER */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-950 dark:text-white">
              Teaching assignments
            </h2>

            <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
              This teacher currently has{" "}
              <strong>{activeClassAssignments.length}</strong>{" "}
              active class assignment{activeClassAssignments.length === 1 ? "" : "s"}, including{" "}
              <strong>{activeClassTeacherAssignments.length}</strong>{" "}
              class teacher role{activeClassTeacherAssignments.length === 1 ? "" : "s"}, and{" "}
              <strong>{activeSubjectAssignments.length}</strong>{" "}
              active subject teacher assignment{activeSubjectAssignments.length === 1 ? "" : "s"}.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              navigate(
                `/teaching-assignments?teacherId=${teacher.id}`,
              )
            }
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
          >
            <GraduationCap size={16} />
            View assignments
          </button>
        </div>
      </section>
    </div>
  );
}