import { motion, type Variants } from "framer-motion";
import {
  ArrowLeft,
  BookOpen,
  Edit3,
  Layers3,
  Users,
  GraduationCap,
  UserRound,
} from "lucide-react";
import {
  useNavigate,
  useParams,
} from "react-router-dom";

import {
  useAcademicClassById,
} from "../../hooks/academic-class.hooks";
import { useClassSubjects } from "../../hooks/class-subject.hooks";
import { useStudents } from "../../../students/hooks/student.hooks";

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
    },
  },
};

const itemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 10,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.25,
      ease: "easeOut",
    },
  },
};

export default function AcademicClassDetailsPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const classId = id ?? "";
  const {
    data: academicClass,
    isLoading,
    isError,
  } = useAcademicClassById(classId);

  // Load the real related records as well as the aggregate counts.
  // These use the existing class-subject and student directory APIs.
  const classSubjectsQuery = useClassSubjects({
    classId,
    isActive: true,
    page: 1,
    limit: 100,
  });
  const classStudentsQuery = useStudents({
    classId,
    page: 1,
    limit: 8,
  });

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <p className="text-sm text-[var(--color-text-muted)]">
          Loading class...
        </p>
      </div>
    );
  }

  if (isError || !academicClass) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center text-center">
        <p className="text-sm text-[var(--color-text-muted)]">
          Unable to load this academic class.
        </p>

        <button
          type="button"
          onClick={() => navigate("/classes")}
          className="mt-4 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-medium text-white"
        >
          Back to Classes
        </button>
      </div>
    );
  }

  const sections =
    academicClass._count?.sections ?? 0;

  const subjects =
    academicClass._count?.classSubjects ?? 0;

  const students =
    classStudentsQuery.data?.pagination.total ??
    academicClass._count?.enrollments ?? 0;
  const classSubjects = classSubjectsQuery.data?.items ?? [];
  const classStudents = classStudentsQuery.data?.items ?? [];

  const openClassSections = () => {
    const params = new URLSearchParams({
      levelId: academicClass.level.id,
      classId: academicClass.id,
    });
    navigate(`/classes/sections?${params.toString()}`);
  };

  const fullName = (student: {
    firstName: string;
    middleName?: string | null;
    lastName: string;
  }) => [student.firstName, student.middleName, student.lastName]
    .filter(Boolean)
    .join(" ");

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* Header */}
      <motion.div
        variants={itemVariants}
      >
        <button
          type="button"
          onClick={() => navigate("/classes")}
          className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-[var(--color-text-muted)] transition hover:text-[var(--color-primary)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Classes
        </button>

        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
              <GraduationCap className="h-7 w-7" />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
                  {academicClass.name}
                </h1>

                <span
                  className={[
                    "rounded-full px-2.5 py-1 text-xs font-medium",
                    academicClass.isActive
                      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
                      : "bg-slate-100 text-slate-600 dark:bg-slate-500/10 dark:text-slate-400",
                  ].join(" ")}
                >
                  {academicClass.isActive
                    ? "Active"
                    : "Inactive"}
                </span>
              </div>

              <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                {academicClass.level.name} ·{" "}
                {academicClass.code}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              navigate(
                `/classes/${academicClass.id}/edit`,
              )
            }
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] px-4 py-2.5 text-sm font-medium text-[var(--color-text)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
          >
            <Edit3 className="h-4 w-4" />
            Edit Class
          </button>
        </div>
      </motion.div>

      {/* Overview */}
      <motion.div
        variants={itemVariants}
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <StatCard
          label="Level"
          value={academicClass.level.name}
          icon={<Layers3 className="h-5 w-5" />}
        />

        <StatCard
          label="Sections"
          value={sections}
          icon={<BookOpen className="h-5 w-5" />}
        />

        <StatCard
          label="Students"
          value={students}
          icon={<Users className="h-5 w-5" />}
        />

        <StatCard
          label="Subjects"
          value={subjects}
          icon={<BookOpen className="h-5 w-5" />}
        />
      </motion.div>

      {/* Information */}
      <motion.div
        variants={itemVariants}
        className="grid gap-6 lg:grid-cols-2"
      >
        <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
          <div className="border-b border-[var(--color-border)] p-5">
            <h2 className="font-semibold text-[var(--color-text)]">
              Class Information
            </h2>

            <p className="mt-1 text-sm text-[var(--color-text-muted)]">
              Basic configuration for this class.
            </p>
          </div>

          <div className="divide-y divide-[var(--color-border)]">
            <InfoRow
              label="Class name"
              value={academicClass.name}
            />

            <InfoRow
              label="Class code"
              value={academicClass.code}
            />

            <InfoRow
              label="Academic level"
              value={academicClass.level.name}
            />

            <InfoRow
              label="Level code"
              value={academicClass.level.code}
            />

            <InfoRow
              label="Display sequence"
              value={
                academicClass.sequence ?? "Automatic"
              }
            />

            <InfoRow
              label="Status"
              value={
                academicClass.isActive
                  ? "Active"
                  : "Inactive"
              }
            />
          </div>
        </section>

        <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
          <div className="border-b border-[var(--color-border)] p-5">
            <h2 className="font-semibold text-[var(--color-text)]">
              Academic Structure
            </h2>

            <p className="mt-1 text-sm text-[var(--color-text-muted)]">
              Continue managing this class's academic
              relationships.
            </p>
          </div>

          <div className="space-y-3 p-5">
            <StructureAction
              icon={<Layers3 className="h-5 w-5" />}
              title="Sections"
              description={`${sections} section${
                sections === 1 ? "" : "s"
              } configured`}
              onClick={openClassSections}
            />

            <StructureAction
              icon={<BookOpen className="h-5 w-5" />}
              title="Subjects"
              description={`${subjects} subject assignment${
                subjects === 1 ? "" : "s"
              }`}
              onClick={() =>
                navigate(
                  `/classes/${academicClass.id}/subjects`,
                )
              }
            />

            <StructureAction
              icon={<UserRound className="h-5 w-5" />}
              title="Students"
              description={`${students} enrollment${
                students === 1 ? "" : "s"
              }`}
              onClick={() =>
                navigate(
                  `/classes/${academicClass.id}/students`,
                )
              }
            />
            <StructureAction
  icon={<Users className="h-5 w-5" />}
  title="Teachers"
  description="View class teachers and subject teachers"
  onClick={() =>
    navigate(
      `/classes/${academicClass.id}/teachers`,
    )
  }
/>

  <StructureAction
  icon={<Users className="h-5 w-5" />}
  title="Timetable"
  description="View the published timetable or manage this class's schedule"
  onClick={() =>
    navigate(
      `/academic/timetable/builder?scope=CLASS&classId=${encodeURIComponent(academicClass.id)}`,
    )
  }
/>

<StructureAction
  icon={<Users className="h-5 w-5" />}
  title="Attendance"
  description="Manage attendance across this class's sections"
  onClick={() =>
    navigate(
      `/classes/${academicClass.id}/attendance`,
    )
  }
/>
          </div>
        </section>
      </motion.div>

      {/* Related records: actual subject assignments and enrolled students. */}
      <div className="grid gap-6 xl:grid-cols-2">
        <section className="min-w-0 overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
          <div className="flex items-center justify-between gap-3 border-b border-[var(--color-border)] p-4 sm:p-5">
            <div>
              <h2 className="font-semibold text-[var(--color-text)]">Class subjects</h2>
              <p className="mt-1 text-xs text-[var(--color-text-muted)]">Active subject assignments linked to this class.</p>
            </div>
            <span className="rounded-full bg-[var(--color-primary-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--color-primary)]">
              {classSubjectsQuery.data?.pagination.total ?? subjects}
            </span>
          </div>
          {classSubjectsQuery.isLoading ? (
            <div className="space-y-3 p-4" aria-label="Loading class subjects">
              {[0, 1, 2].map((item) => <div key={item} className="h-14 animate-pulse rounded-xl bg-[var(--color-primary-soft)]/70" />)}
            </div>
          ) : classSubjectsQuery.isError ? (
            <div className="p-5 text-sm text-rose-600">Unable to load this class's subject assignments. Refresh the page and try again.</div>
          ) : classSubjects.length === 0 ? (
            <div className="p-6 text-center">
              <BookOpen className="mx-auto h-7 w-7 text-[var(--color-text-muted)]" />
              <p className="mt-2 text-sm font-medium text-[var(--color-text)]">No active subjects assigned</p>
              <p className="mt-1 text-xs text-[var(--color-text-muted)]">Assign subjects to this class to make them available for timetable and examinations.</p>
            </div>
          ) : (
            <div className="divide-y divide-[var(--color-border)]">
              {classSubjects.map((item) => (
                <div key={item.id} className="flex min-w-0 items-center justify-between gap-3 px-4 py-3.5 sm:px-5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[var(--color-text)]">{item.subject.name}</p>
                    <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">{item.subject.code}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">Active</span>
                </div>
              ))}
            </div>
          )}
          <div className="border-t border-[var(--color-border)] p-3 sm:px-5">
            <button type="button" onClick={() => navigate(`/classes/${academicClass.id}/subjects`)} className="text-sm font-semibold text-[var(--color-primary)] hover:underline">Manage class subjects</button>
          </div>
        </section>

        <section className="min-w-0 overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
          <div className="flex items-center justify-between gap-3 border-b border-[var(--color-border)] p-4 sm:p-5">
            <div>
              <h2 className="font-semibold text-[var(--color-text)]">Students in {academicClass.name}</h2>
              <p className="mt-1 text-xs text-[var(--color-text-muted)]">Student records returned for this class.</p>
            </div>
            <span className="rounded-full bg-[var(--color-primary-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--color-primary)]">
              {classStudentsQuery.data?.pagination.total ?? students}
            </span>
          </div>
          {classStudentsQuery.isLoading ? (
            <div className="space-y-3 p-4" aria-label="Loading class students">
              {[0, 1, 2].map((item) => <div key={item} className="h-14 animate-pulse rounded-xl bg-[var(--color-primary-soft)]/70" />)}
            </div>
          ) : classStudentsQuery.isError ? (
            <div className="p-5 text-sm text-rose-600">Unable to load students for this class. Refresh the page and try again.</div>
          ) : classStudents.length === 0 ? (
            <div className="p-6 text-center">
              <Users className="mx-auto h-7 w-7 text-[var(--color-text-muted)]" />
              <p className="mt-2 text-sm font-medium text-[var(--color-text)]">No students found for this class</p>
              <p className="mt-1 text-xs text-[var(--color-text-muted)]">Students appear here after they have an enrolment in this class.</p>
            </div>
          ) : (
            <div className="divide-y divide-[var(--color-border)]">
              {classStudents.map((student) => (
                <button key={student.id} type="button" onClick={() => navigate(`/students/${student.id}`)} className="flex w-full min-w-0 items-center gap-3 px-4 py-3 text-left transition hover:bg-[var(--color-primary-soft)]/30 sm:px-5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary-soft)] text-xs font-bold text-[var(--color-primary)]">
                    {`${student.firstName?.[0] ?? ""}${student.lastName?.[0] ?? ""}`.toUpperCase()}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-[var(--color-text)]">{fullName(student)}</span>
                    <span className="mt-0.5 block truncate text-xs text-[var(--color-text-muted)]">{student.admissionNumber}</span>
                  </span>
                  <span className="shrink-0 text-xs font-medium text-[var(--color-primary)]">View</span>
                </button>
              ))}
            </div>
          )}
          <div className="border-t border-[var(--color-border)] p-3 sm:px-5">
            <button type="button" onClick={() => navigate(`/classes/${academicClass.id}/students`)} className="text-sm font-semibold text-[var(--color-primary)] hover:underline">View class student directory</button>
          </div>
        </section>
      </div>
    </motion.div>
  );
}

function StatCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: string | number;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-[var(--color-text-muted)]">
          {label}
        </span>

        <span className="rounded-xl bg-[var(--color-primary-soft)] p-2 text-[var(--color-primary)]">
          {icon}
        </span>
      </div>

      <p className="mt-4 text-xl font-bold text-[var(--color-text)]">
        {value}
      </p>
    </div>
  );
}

function InfoRow({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="flex items-center justify-between gap-4 px-5 py-4">
      <span className="text-sm text-[var(--color-text-muted)]">
        {label}
      </span>

      <span className="text-right text-sm font-medium text-[var(--color-text)]">
        {value}
      </span>
    </div>
  );
}

function StructureAction({
  icon,
  title,
  description,
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-4 rounded-xl border border-[var(--color-border)] p-4 text-left transition hover:border-[var(--color-primary)] hover:bg-[var(--color-primary-soft)]/40"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
        {icon}
      </span>

      <span className="min-w-0">
        <span className="block text-sm font-semibold text-[var(--color-text)]">
          {title}
        </span>

        <span className="mt-0.5 block text-xs text-[var(--color-text-muted)]">
          {description}
        </span>
      </span>
    </button>
  );
}