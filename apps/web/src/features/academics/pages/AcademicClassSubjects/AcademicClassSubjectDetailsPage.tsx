
import {
  ArrowLeft,
  BookOpen,
  BookOpenCheck,
  CheckCircle2,
  Clock3,
  GraduationCap,
  Pencil,
  RefreshCw,
  ShieldCheck,
  UserRound,
  XCircle,
  Power,
  PowerOff,
} from "lucide-react";

import { motion, type Variants } from "framer-motion";
import { useNavigate, useParams } from "react-router-dom";

import {
  useAcademicClassSubject,
  useDeactivateAcademicClassSubject,
  useReactivateAcademicClassSubject,
} from "../../hooks/academic-class-subject.hooks";

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.22, ease: "easeOut" },
  },
};

export default function AcademicClassSubjectDetailsPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const {
    data: response,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useAcademicClassSubject(id ?? "");

  const deactivateMutation = useDeactivateAcademicClassSubject();
  const reactivateMutation = useReactivateAcademicClassSubject();

  // The detail endpoint returns { success, message, data }.
  const assignment = response?.data;

  const isActionPending =
    deactivateMutation.isPending || reactivateMutation.isPending;

  const handleStatusChange = async () => {
    if (!assignment || isActionPending) return;

    try {
      if (assignment.isActive) {
        await deactivateMutation.mutateAsync(assignment.id);
      } else {
        await reactivateMutation.mutateAsync(assignment.id);
      }
    } catch {
      // The mutation hook displays the error through toast.
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-[var(--color-border)] border-t-[var(--color-primary)]" />
          <p className="text-sm text-[var(--color-text-muted)]">
            Loading subject assignment...
          </p>
        </div>
      </div>
    );
  }

  if (isError || !assignment) {
    return (
      <div className="mx-auto flex min-h-[400px] max-w-xl flex-col items-center justify-center rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 text-center shadow-sm">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-500/10 text-red-600">
          <XCircle className="h-6 w-6" />
        </div>

        <h1 className="mt-4 text-lg font-semibold text-[var(--color-text)]">
          Unable to load assignment
        </h1>

        <p className="mt-2 text-sm leading-6 text-[var(--color-text-muted)]">
          {error instanceof Error
            ? error.message
            : "The class-subject assignment could not be found."}
        </p>

        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 text-sm font-semibold text-white disabled:opacity-50"
          >
            <RefreshCw
              className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
            />
            Retry
          </button>

          <button
            type="button"
            onClick={() => navigate("/academic/class-subjects")}
            className="h-10 rounded-xl border border-[var(--color-border)] px-4 text-sm font-semibold text-[var(--color-text)]"
          >
            Back to Assignments
          </button>
        </div>
      </div>
    );
  }

  const teacherName = assignment.teacher
    ? [
        assignment.teacher.firstName,
        assignment.teacher.middleName,
        assignment.teacher.lastName,
      ]
        .filter(Boolean)
        .join(" ")
    : null;

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="mx-auto w-full max-w-[1600px] space-y-6"
    >
      {/* Navigation */}
      <motion.div variants={itemVariants}>
        <button
          type="button"
          onClick={() => navigate("/academic/class-subjects")}
          className="inline-flex items-center gap-2 text-sm font-medium text-[var(--color-text-muted)] transition hover:text-[var(--color-primary)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Class Subjects
        </button>
      </motion.div>

      {/* Header */}
      <motion.section
        variants={itemVariants}
        className="flex flex-col gap-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm sm:p-6 lg:flex-row lg:items-center lg:justify-between"
      >
        <div className="flex min-w-0 items-start gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
            <BookOpenCheck className="h-7 w-7" />
          </div>

          <div className="min-w-0">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)]">
                Academics
              </span>

              <span
                className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                  assignment.isActive
                    ? "bg-emerald-500/10 text-emerald-600"
                    : "bg-red-500/10 text-red-600"
                }`}
              >
                {assignment.isActive ? "Active" : "Inactive"}
              </span>

              {assignment.isDeleted && (
                <span className="rounded-full bg-red-500/10 px-2.5 py-1 text-xs font-medium text-red-600">
                  Archived
                </span>
              )}
            </div>

            <h1 className="break-words text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
              {assignment.subject.name}
            </h1>

            <p className="mt-1 text-sm text-[var(--color-text-muted)]">
              {assignment.class.name} ({assignment.class.code})
              {" · "}
              {assignment.subject.code}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={() =>
              navigate(`/academic/class-subjects/${assignment.id}/edit`)
            }
            disabled={assignment.isDeleted || isActionPending}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] px-4 text-sm font-semibold text-[var(--color-text)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Pencil className="h-4 w-4" />
            Edit Assignment
          </button>

          <button
            type="button"
            onClick={handleStatusChange}
            disabled={assignment.isDeleted || isActionPending}
            className={`inline-flex h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
              assignment.isActive
                ? "border border-red-500/20 text-red-600 hover:bg-red-500/10"
                : "bg-emerald-600 text-white hover:bg-emerald-700"
            }`}
          >
            {assignment.isActive ? (
              <PowerOff className="h-4 w-4" />
            ) : (
              <Power className="h-4 w-4" />
            )}

            {isActionPending
              ? "Updating..."
              : assignment.isActive
                ? "Deactivate"
                : "Reactivate"}
          </button>
        </div>
      </motion.section>

      {/* Summary cards */}
      <motion.div
        variants={itemVariants}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          label="Academic Class"
          value={assignment.class.name}
          description={`Code: ${assignment.class.code}`}
          icon={GraduationCap}
        />

        <StatCard
          label="Academic Level"
          value={assignment.class.level.name}
          description={`Code: ${assignment.class.level.code}`}
          icon={BookOpen}
        />

        <StatCard
          label="Assigned Teacher"
          value={teacherName ?? "Not assigned"}
          description={
            assignment.teacher
              ? `Staff No.: ${assignment.teacher.staffNumber}`
              : "A teacher can be assigned later"
          }
          icon={UserRound}
        />

        <StatCard
          label="Subject Requirement"
          value={assignment.isCompulsory ? "Compulsory" : "Elective"}
          description={
            assignment.isCompulsory
              ? "Expected for students in this class"
              : "Optional subject for this class"
          }
          icon={ShieldCheck}
        />
      </motion.div>

      {/* Details */}
      <motion.div
        variants={itemVariants}
        className="grid gap-6 xl:grid-cols-2"
      >
        <section className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
          <SectionHeader
            title="Assignment Information"
            description="Details of this class-subject relationship."
          />

          <div className="divide-y divide-[var(--color-border)]">
            <InfoRow
              label="Subject name"
              value={assignment.subject.name}
            />
            <InfoRow
              label="Subject code"
              value={assignment.subject.code}
            />
            <InfoRow
              label="Academic class"
              value={assignment.class.name}
            />
            <InfoRow
              label="Class code"
              value={assignment.class.code}
            />
            <InfoRow
              label="Academic level"
              value={assignment.class.level.name}
            />
            <InfoRow
              label="Level code"
              value={assignment.class.level.code}
            />
            <InfoRow
              label="Requirement"
              value={assignment.isCompulsory ? "Compulsory" : "Elective"}
            />
            <InfoRow
              label="Assignment status"
              value={assignment.isActive ? "Active" : "Inactive"}
            />
          </div>
        </section>

        <div className="space-y-6">
          {/* Teacher */}
          <section className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
            <SectionHeader
              title="Teacher Assignment"
              description="The staff member responsible for teaching this subject."
            />

            <div className="p-5">
              {assignment.teacher ? (
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                    <UserRound className="h-6 w-6" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="break-words font-semibold text-[var(--color-text)]">
                      {teacherName}
                    </p>

                    <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                      {assignment.teacher.staffNumber}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <span className="rounded-full bg-[var(--color-primary-soft)] px-2.5 py-1 text-xs font-medium text-[var(--color-primary)]">
                        {assignment.teacher.staffType.replaceAll("_", " ")}
                      </span>

                      <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600">
                        {assignment.teacher.status.replaceAll("_", " ")}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600">
                    <UserRound className="h-5 w-5" />
                  </div>

                  <div className="flex-1">
                    <p className="text-sm font-semibold text-[var(--color-text)]">
                      No teacher assigned
                    </p>
                    <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                      You can assign an active teacher by editing this assignment.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      navigate(`/academic/class-subjects/${assignment.id}/edit`)
                    }
                    disabled={assignment.isDeleted}
                    className="h-9 shrink-0 rounded-xl border border-[var(--color-border)] px-3 text-sm font-medium text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] disabled:opacity-50"
                  >
                    Assign Teacher
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* Status */}
          <section className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
            <SectionHeader
              title="Availability & Audit"
              description="Current availability and record timestamps."
            />

            <div className="divide-y divide-[var(--color-border)]">
              <div className="flex items-start gap-3 p-5">
                {assignment.isActive ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                ) : (
                  <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                )}

                <div>
                  <p className="text-sm font-semibold text-[var(--color-text)]">
                    {assignment.isActive
                      ? "Assignment is active"
                      : "Assignment is inactive"}
                  </p>
                  <p className="mt-1 text-sm leading-5 text-[var(--color-text-muted)]">
                    {assignment.isActive
                      ? "This relationship is currently marked as available."
                      : "This relationship is not currently active."}
                  </p>
                </div>
              </div>

              <InfoRow
                label="Created"
                value={formatDate(assignment.createdAt)}
              />
              <InfoRow
                label="Last updated"
                value={formatDate(assignment.updatedAt)}
              />
              <InfoRow
                label="Assignment ID"
                value={assignment.id}
              />
            </div>
          </section>
        </div>
      </motion.div>
    </motion.div>
  );
}

function StatCard({
  label,
  value,
  description,
  icon: Icon,
}: {
  label: string;
  value: string;
  description: string;
  icon: typeof BookOpen;
}) {
  return (
    <div className="min-w-0 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-sm text-[var(--color-text-muted)]">{label}</p>
          <p className="mt-3 break-words text-lg font-bold text-[var(--color-text)]">
            {value}
          </p>
          <p className="mt-1 break-words text-xs leading-5 text-[var(--color-text-muted)]">
            {description}
          </p>
        </div>

        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
          <Icon className="h-5 w-5" />
        </span>
      </div>
    </div>
  );
}

function SectionHeader({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="border-b border-[var(--color-border)] p-5">
      <h2 className="font-semibold text-[var(--color-text)]">{title}</h2>
      <p className="mt-1 text-sm leading-5 text-[var(--color-text-muted)]">
        {description}
      </p>
    </div>
  );
}

function InfoRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex flex-col gap-1 px-5 py-4 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
      <span className="text-sm text-[var(--color-text-muted)]">
        {label}
      </span>
      <span className="break-all text-left text-sm font-medium text-[var(--color-text)] sm:max-w-[65%] sm:text-right">
        {value}
      </span>
    </div>
  );
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}
