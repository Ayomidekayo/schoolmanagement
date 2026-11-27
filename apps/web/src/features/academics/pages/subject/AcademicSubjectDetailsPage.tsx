import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Edit3,
  Layers3,
  Plus,
  RefreshCw,
  Users,
  XCircle,
} from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate, useParams } from "react-router-dom";

import { useAcademicSubjectById } from "../../hooks/academic-subject.hooks";
import { useClassSubjects } from "../../hooks/class-subject.hooks";

export default function AcademicSubjectDetailsPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const {
    data: subject,
    isLoading,
    isError,
    error,
  } = useAcademicSubjectById(id ?? "");

  // Load the actual class-subject allocations for this catalogue subject.
  // The list endpoint also attaches current-session teacher assignments.
  const classSubjectsQuery = useClassSubjects({
    subjectId: id ?? undefined,
    page: 1,
    limit: 100,
  });

  if (isLoading) {
    return <DetailsLoadingState />;
  }

  if (isError || !subject) {
    return (
      <DetailsErrorState
        message={
          error instanceof Error
            ? error.message
            : "Unable to load this subject."
        }
        onBack={() => navigate("/subjects")}
      />
    );
  }

  const classAssignments = classSubjectsQuery.data?.items ?? [];
  const classCount =
    classSubjectsQuery.data?.pagination.total ??
    subject._count?.classSubjects ??
    0;

  const assignedTeacherIds = new Set(
    classAssignments.flatMap((assignment) =>
      (assignment.currentTeacherAssignments ?? []).map(
        (teacherAssignment) => teacherAssignment.staff.id,
      ),
    ),
  );
  const teacherCount = assignedTeacherIds.size;

  function openClassAssignment() {
    navigate(
      `/academic/class-subjects/new?subjectId=${encodeURIComponent(subject.id)}`,
    );
  }

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="
        min-h-full
        bg-[var(--color-background)]
        px-4 py-5
        sm:px-6 sm:py-6
        lg:px-8 lg:py-8
      "
    >
      <div className="mx-auto w-full max-w-6xl">
        {/* HEADER */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="
            flex flex-col gap-4
            sm:flex-row
            sm:items-start
            sm:justify-between
          "
        >
          <div className="flex min-w-0 items-start gap-3">
            <button
              type="button"
              onClick={() => navigate("/subjects")}
              className="
                flex h-10 w-10 shrink-0
                items-center justify-center
                rounded-xl
                border border-[var(--color-border)]
                bg-[var(--color-surface)]
                text-[var(--color-text-muted)]
                shadow-sm
                transition
                hover:bg-[var(--color-primary-soft)]
                hover:text-[var(--color-primary)]
              "
            >
              <ArrowLeft className="h-4 w-4" />
            </button>

            <div className="min-w-0">
              <p className="
                text-xs font-semibold uppercase
                tracking-[0.16em]
                text-[var(--color-primary)]
              ">
                Academics / Subjects
              </p>

              <div className="mt-1 flex flex-wrap items-center gap-2">
                <h1 className="
                  text-2xl font-bold tracking-tight
                  text-[var(--color-text)]
                  sm:text-3xl
                ">
                  {subject.name}
                </h1>

                <StatusBadge isActive={subject.isActive} />
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="
                  rounded-lg
                  bg-[var(--color-primary-soft)]
                  px-2 py-1
                  text-xs font-semibold
                  text-[var(--color-primary)]
                ">
                  {subject.code}
                </span>

                <span className="
                  text-xs
                  text-[var(--color-text-muted)]
                ">
                  {subject.isCompulsory
                    ? "Compulsory subject"
                    : "Elective subject"}
                </span>
              </div>
            </div>
          </div>

          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            <motion.button
              type="button"
              onClick={openClassAssignment}
              whileTap={{ scale: 0.98 }}
              disabled={!subject.isActive}
              title={
                !subject.isActive
                  ? "Activate this subject before assigning it to a class."
                  : undefined
              }
              className="
                inline-flex h-10 w-full items-center justify-center gap-2
                rounded-xl border border-[var(--color-primary)]/25
                bg-[var(--color-primary-soft)] px-4
                text-sm font-semibold text-[var(--color-primary)]
                shadow-sm transition hover:opacity-90
                disabled:cursor-not-allowed disabled:opacity-50
                sm:w-auto
              "
            >
              <Plus className="h-4 w-4" />
              Assign to Class
            </motion.button>

            <motion.button
              type="button"
              onClick={() =>
                navigate(`/subjects/${subject.id}/edit`)
              }
              whileTap={{ scale: 0.98 }}
              className="
                inline-flex h-10 w-full items-center justify-center gap-2
                rounded-xl bg-[var(--color-primary)] px-4
                text-sm font-semibold text-white shadow-sm
                transition hover:opacity-90 sm:w-auto
              "
            >
              <Edit3 className="h-4 w-4" />
              Edit Subject
            </motion.button>
          </div>
        </motion.div>

        {/* OVERVIEW */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="
            mt-6
            grid grid-cols-2 gap-3
            lg:grid-cols-4
          "
        >
          <StatCard
            label="Status"
            value={subject.isActive ? "Active" : "Inactive"}
            icon={
              subject.isActive ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : (
                <XCircle className="h-4 w-4" />
              )
            }
            tone={subject.isActive ? "success" : "danger"}
          />

          <StatCard
            label="Subject Type"
            value={subject.isCompulsory ? "Core" : "Elective"}
            icon={<BookOpen className="h-4 w-4" />}
          />

          <StatCard
            label="Class Assignments"
            value={classCount.toLocaleString()}
            icon={<Layers3 className="h-4 w-4" />}
          />

          <StatCard
            label="Current Teachers"
            value={teacherCount.toLocaleString()}
            icon={<Users className="h-4 w-4" />}
          />
        </motion.div>

        {/* CONTENT */}
        <div className="
          mt-5
          grid grid-cols-1 gap-5
          lg:grid-cols-3
        ">
          {/* SUBJECT INFORMATION */}
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="
              lg:col-span-2
              rounded-2xl
              border border-[var(--color-border)]
              bg-[var(--color-surface)]
              shadow-sm
            "
          >
            <div className="
              border-b border-[var(--color-border)]
              px-5 py-4
              sm:px-6
            ">
              <h2 className="
                text-sm font-semibold
                text-[var(--color-text)]
              ">
                Subject Information
              </h2>

              <p className="
                mt-1 text-xs
                text-[var(--color-text-muted)]
              ">
                Core information about this academic subject.
              </p>
            </div>

            <div className="space-y-5 p-5 sm:p-6">
              <InfoRow
                label="Subject Name"
                value={subject.name}
              />

              <InfoRow
                label="Subject Code"
                value={subject.code}
              />

              <InfoRow
                label="Subject Type"
                value={
                  subject.isCompulsory
                    ? "Compulsory"
                    : "Elective"
                }
              />

              <div>
                <p className="
                  text-xs font-medium
                  text-[var(--color-text-muted)]
                ">
                  Description
                </p>

                <p className="
                  mt-2
                  text-sm leading-7
                  text-[var(--color-text)]
                ">
                  {subject.description ||
                    "No description has been provided for this subject."}
                </p>
              </div>
            </div>
          </motion.section>

          {/* ACADEMIC ASSIGNMENTS */}
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="
              rounded-2xl
              border border-[var(--color-border)]
              bg-[var(--color-surface)]
              shadow-sm
            "
          >
            <div className="
              border-b border-[var(--color-border)]
              px-5 py-4
            ">
              <h2 className="
                text-sm font-semibold
                text-[var(--color-text)]
              ">
                Academic Assignments
              </h2>

              <p className="
                mt-1 text-xs
                text-[var(--color-text-muted)]
              ">
                Where this subject is currently used.
              </p>
            </div>

            <div className="p-5">
              <AssignmentItem
                icon={<Layers3 className="h-4 w-4" />}
                label="Class Assignments"
                value={classCount}
              />

              <AssignmentItem
                icon={<Users className="h-4 w-4" />}
                label="Current Teachers"
                value={teacherCount}
              />

              <div className="
                mt-5
                rounded-xl
                bg-[var(--color-primary-soft)]/40
                p-4
              ">
                <p className="
                  text-xs font-semibold
                  text-[var(--color-primary)]
                ">
                  Next academic step
                </p>

                <p className="
                  mt-1 text-xs leading-5
                  text-[var(--color-text-muted)]
                ">
                  {classCount === 0
                    ? "This subject has not been assigned to a class yet. Start by choosing the classes and departments that should study it."
                    : "Review the classes using this subject and check which allocations currently have teachers assigned."}
                </p>
                <button
                  type="button"
                  onClick={openClassAssignment}
                  disabled={!subject.isActive}
                  className="
                    mt-3 inline-flex min-h-9 items-center gap-2
                    rounded-lg bg-[var(--color-primary)]
                    px-3 text-xs font-semibold text-white
                    transition hover:opacity-90
                    disabled:cursor-not-allowed disabled:opacity-50
                  "
                >
                  <Plus className="h-3.5 w-3.5" />
                  Assign to another class
                </button>
              </div>
            </div>
          </motion.section>
        </div>

        {/* CLASS ASSIGNMENTS */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18 }}
          className="
            mt-5 overflow-hidden rounded-2xl
            border border-[var(--color-border)]
            bg-[var(--color-surface)] shadow-sm
          "
        >
          <div className="
            flex flex-col gap-3 border-b border-[var(--color-border)]
            px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6
          ">
            <div>
              <h2 className="text-sm font-semibold text-[var(--color-text)]">
                Class Assignments
              </h2>
              <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                Classes and departments where {subject.name} is currently offered.
              </p>
            </div>
            <button
              type="button"
              onClick={openClassAssignment}
              disabled={!subject.isActive}
              className="
                inline-flex min-h-10 items-center justify-center gap-2
                self-start rounded-xl bg-[var(--color-primary)]
                px-4 text-xs font-semibold text-white
                transition hover:opacity-90
                disabled:cursor-not-allowed disabled:opacity-50
                sm:self-auto
              "
            >
              <Plus className="h-4 w-4" />
              Assign to Class
            </button>
          </div>

          <div className="p-4 sm:p-6">
            {classSubjectsQuery.isLoading ? (
              <div className="flex items-center gap-3 rounded-xl bg-[var(--color-background)] p-5 text-sm text-[var(--color-text-muted)]">
                <RefreshCw className="h-4 w-4 animate-spin" />
                Loading class assignments…
              </div>
            ) : classSubjectsQuery.isError ? (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900/50 dark:bg-red-950/20"
              >
                <p className="text-sm font-semibold text-red-700 dark:text-red-300">
                  Unable to load class assignments
                </p>
                <p className="mt-1 text-xs leading-5 text-red-600 dark:text-red-400">
                  {classSubjectsQuery.error instanceof Error
                    ? classSubjectsQuery.error.message
                    : "Please try again."}
                </p>
                <button
                  type="button"
                  onClick={() => void classSubjectsQuery.refetch()}
                  className="mt-3 inline-flex min-h-9 items-center gap-2 rounded-lg border border-red-200 bg-white px-3 text-xs font-semibold text-red-700 dark:border-red-900/50 dark:bg-transparent dark:text-red-300"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Retry
                </button>
              </div>
            ) : classAssignments.length === 0 ? (
              <div className="
                rounded-xl border border-dashed border-[var(--color-border)]
                bg-[var(--color-background)] px-5 py-8 text-center
              ">
                <Layers3 className="mx-auto h-9 w-9 text-[var(--color-text-muted)]" />
                <h3 className="mt-3 text-sm font-semibold text-[var(--color-text)]">
                  This subject has not been assigned to a class yet
                </h3>
                <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-[var(--color-text-muted)]">
                  Assign it to a class first. You can then review its department applicability and current teacher assignments here.
                </p>
                <button
                  type="button"
                  onClick={openClassAssignment}
                  disabled={!subject.isActive}
                  className="mt-4 inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 text-xs font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Plus className="h-4 w-4" />
                  Assign to Class
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {classAssignments.map((assignment) => {
                  const currentTeachers =
                    assignment.currentTeacherAssignments ?? [];
                  const teacherNames = currentTeachers.map((entry) =>
                    [
                      entry.staff.firstName,
                      entry.staff.middleName,
                      entry.staff.lastName,
                    ]
                      .filter(Boolean)
                      .join(" "),
                  );

                  return (
                    <article
                      key={assignment.id}
                      className="
                        rounded-xl border border-[var(--color-border)]
                        bg-[var(--color-background)] p-4
                      "
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm font-semibold text-[var(--color-text)]">
                              {assignment.class.level.name} · {assignment.class.name}
                            </h3>
                            <span className="
                              rounded-full bg-[var(--color-primary-soft)]
                              px-2 py-0.5 text-[10px] font-semibold
                              text-[var(--color-primary)]
                            ">
                              {assignment.class.code}
                            </span>
                            <span className={`
                              rounded-full px-2 py-0.5 text-[10px] font-semibold
                              ${assignment.isActive
                                ? "bg-emerald-500/10 text-emerald-600"
                                : "bg-slate-500/10 text-slate-500"}
                            `}>
                              {assignment.isActive ? "Active" : "Inactive"}
                            </span>
                          </div>

                          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[var(--color-text-muted)]">
                            <span>
                              {assignment.program?.name ?? "Whole class / All departments"}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>
                              {assignment.isCompulsory ? "Compulsory" : "Elective"}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => navigate(`/classes/${assignment.class.id}`)}
                          className="
                            inline-flex min-h-9 shrink-0 items-center justify-center
                            gap-2 self-start rounded-lg border
                            border-[var(--color-border)] bg-[var(--color-surface)]
                            px-3 text-xs font-semibold text-[var(--color-text-muted)]
                            transition hover:border-[var(--color-primary)]/40
                            hover:text-[var(--color-primary)]
                          "
                        >
                          View Class
                        </button>
                      </div>

                      <div className="mt-3 border-t border-[var(--color-border)] pt-3">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
                          Current subject teacher{currentTeachers.length === 1 ? "" : "s"}
                        </p>
                        {currentTeachers.length > 0 ? (
                          <div className="mt-2 flex flex-wrap gap-2">
                            {currentTeachers.map((entry) => (
                              <span
                                key={entry.id}
                                className="
                                  inline-flex items-center gap-1.5 rounded-lg
                                  bg-[var(--color-primary-soft)] px-2.5 py-1.5
                                  text-xs font-medium text-[var(--color-primary)]
                                "
                              >
                                <Users className="h-3.5 w-3.5" />
                                {[
                                  entry.staff.firstName,
                                  entry.staff.middleName,
                                  entry.staff.lastName,
                                ].filter(Boolean).join(" ")}
                                <span className="text-[var(--color-text-muted)]">
                                  · {entry.staff.staffNumber}
                                </span>
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                            No current teacher assigned to this class-subject allocation.
                          </p>
                        )}
                      </div>
                    </article>
                  );
                })}

                {classSubjectsQuery.data?.pagination.totalPages &&
                  classSubjectsQuery.data.pagination.totalPages > 1 && (
                    <p className="text-xs text-[var(--color-text-muted)]">
                      Showing the first {classAssignments.length} allocations. This subject has{" "}
                      {classSubjectsQuery.data.pagination.total} total allocations.
                    </p>
                  )}
              </div>
            )}
          </div>
        </motion.section>

        {/* SYSTEM INFORMATION */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="
            mt-5
            rounded-2xl
            border border-[var(--color-border)]
            bg-[var(--color-surface)]
            p-5
            shadow-sm
            sm:p-6
          "
        >
          <h2 className="
            text-sm font-semibold
            text-[var(--color-text)]
          ">
            Record Information
          </h2>

          <div className="
            mt-4
            grid grid-cols-1 gap-4
            sm:grid-cols-2
          ">
            <InfoRow
              label="Created"
              value={formatDate(subject.createdAt)}
            />

            <InfoRow
              label="Last Updated"
              value={formatDate(subject.updatedAt)}
            />
          </div>
        </motion.section>
      </div>
    </motion.main>
  );
}

function StatCard({
  label,
  value,
  icon,
  tone,
  muted = false,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  tone?: "success" | "danger";
  muted?: boolean;
}) {
  return (
    <div className="
      rounded-2xl
      border border-[var(--color-border)]
      bg-[var(--color-surface)]
      p-4
      shadow-sm
    ">
      <div className="flex items-center justify-between gap-2">
        <p className="
          text-xs
          text-[var(--color-text-muted)]
        ">
          {label}
        </p>

        <span
          className={`
            flex h-8 w-8 items-center justify-center
            rounded-lg
            ${
              tone === "success"
                ? "bg-emerald-500/10 text-emerald-600"
                : tone === "danger"
                  ? "bg-red-500/10 text-red-600"
                  : "bg-[var(--color-primary-soft)] text-[var(--color-primary)]"
            }
          `}
        >
          {icon}
        </span>
      </div>

      <p
        className={`
          mt-3 text-lg font-bold
          ${
            muted
              ? "text-[var(--color-text-muted)]"
              : "text-[var(--color-text)]"
          }
        `}
      >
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
  value: string;
}) {
  return (
    <div>
      <p className="
        text-xs font-medium
        text-[var(--color-text-muted)]
      ">
        {label}
      </p>

      <p className="
        mt-1 text-sm font-medium
        text-[var(--color-text)]
      ">
        {value}
      </p>
    </div>
  );
}

function AssignmentItem({
  icon,
  label,
  value,
  muted = false,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  muted?: boolean;
}) {
  return (
    <div className="
      flex items-center justify-between
      border-b border-[var(--color-border)]
      py-3
      last:border-b-0
    ">
      <div className="flex items-center gap-3">
        <span className="
          flex h-8 w-8
          items-center justify-center
          rounded-lg
          bg-[var(--color-primary-soft)]
          text-[var(--color-primary)]
        ">
          {icon}
        </span>

        <span className="
          text-sm
          text-[var(--color-text)]
        ">
          {label}
        </span>
      </div>

      <span
        className={`
          text-sm font-bold
          ${
            muted
              ? "text-[var(--color-text-muted)]"
              : "text-[var(--color-text)]"
          }
        `}
      >
        {value}
      </span>
    </div>
  );
}

function StatusBadge({
  isActive,
}: {
  isActive: boolean;
}) {
  return (
    <span
      className={
        isActive
          ? `
            rounded-full
            bg-emerald-500/10
            px-2 py-0.5
            text-[10px] font-semibold
            text-emerald-600
          `
          : `
            rounded-full
            bg-red-500/10
            px-2 py-0.5
            text-[10px] font-semibold
            text-red-600
          `
      }
    >
      {isActive ? "Active" : "Inactive"}
    </span>
  );
}

function DetailsLoadingState() {
  return (
    <main className="
      min-h-full
      bg-[var(--color-background)]
      px-4 py-6
      sm:px-6
      lg:px-8
    ">
      <div className="mx-auto max-w-6xl">
        <div className="
          h-10 w-64
          animate-pulse
          rounded-lg
          bg-[var(--color-primary-soft)]
        " />

        <div className="
          mt-6
          grid grid-cols-2 gap-3
          lg:grid-cols-4
        ">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="
                h-28
                animate-pulse
                rounded-2xl
                bg-[var(--color-surface)]
              "
            />
          ))}
        </div>

        <div className="
          mt-5 h-80
          animate-pulse
          rounded-2xl
          bg-[var(--color-surface)]
        " />
      </div>
    </main>
  );
}

function DetailsErrorState({
  message,
  onBack,
}: {
  message: string;
  onBack: () => void;
}) {
  return (
    <main className="
      min-h-full
      bg-[var(--color-background)]
      px-4 py-8
    ">
      <div className="
        mx-auto max-w-lg
        rounded-2xl
        border border-red-500/15
        bg-[var(--color-surface)]
        p-8 text-center
        shadow-sm
      ">
        <h2 className="
          text-lg font-semibold
          text-[var(--color-text)]
        ">
          Unable to load subject
        </h2>

        <p className="
          mt-2 text-sm leading-6
          text-[var(--color-text-muted)]
        ">
          {message}
        </p>

        <button
          type="button"
          onClick={onBack}
          className="
            mt-5 h-10 rounded-xl
            bg-[var(--color-primary)]
            px-4
            text-sm font-semibold
            text-white
          "
        >
          Back to Subjects
        </button>
      </div>
    </main>
  );
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}