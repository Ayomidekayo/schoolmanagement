import { useMemo, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Bell,
  Check,
  ChevronDown,
  Loader2,
  ShieldCheck,
  UserCheck,
  UsersRound,
} from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";

import {
  useLinkParentToStudent,
  useParent,
} from "../hooks/useParents";
import {
  useStudents,

} from "../../students/hooks/student.hooks";
import type { StudentListQuery } from "../../students/types/student.types";

type Relationship =
  | "FATHER"
  | "MOTHER"
  | "GUARDIAN"
  | "GRANDFATHER"
  | "GRANDMOTHER"
  | "UNCLE"
  | "AUNT"
  | "SIBLING"
  | "OTHER";

interface FormState {
  studentId: string;
  relationship: Relationship | "";
  isPrimary: boolean;
  isEmergency: boolean;
  canPickup: boolean;
  receivesAlerts: boolean;
}

const initialForm: FormState = {
  studentId: "",
  relationship: "",
  isPrimary: false,
  isEmergency: false,
  canPickup: true,
  receivesAlerts: true,
};

const relationshipOptions: Array<{
  value: Relationship;
  label: string;
}> = [
  { value: "FATHER", label: "Father" },
  { value: "MOTHER", label: "Mother" },
  { value: "GUARDIAN", label: "Guardian" },
  { value: "GRANDFATHER", label: "Grandfather" },
  { value: "GRANDMOTHER", label: "Grandmother" },
  { value: "UNCLE", label: "Uncle" },
  { value: "AUNT", label: "Aunt" },
  { value: "SIBLING", label: "Sibling" },
  { value: "OTHER", label: "Other" },
];

export default function LinkParentStudentPage() {
  const { id: parentId } = useParams<{
    id: string;
  }>();

  const navigate = useNavigate();

  const {
    data: parent,
    isLoading: isParentLoading,
    isError: isParentError,
    error: parentError,
  } = useParent(parentId ?? "");

  const linkMutation =
    useLinkParentToStudent();

  const [form, setForm] =
    useState<FormState>(initialForm);

  const [errors, setErrors] = useState<{
    studentId?: string;
    relationship?: string;
  }>({});

  /*
   * We deliberately load active students only.
   * A parent should not be newly linked to an inactive student.
   */
  const studentQuery = useMemo<StudentListQuery>(
    () => ({
      status: "ACTIVE",
      page: 1,
      limit: 100,
    }),
    [],
  );

  const {
    data: studentsData,
    isLoading: isStudentsLoading,
    isError: isStudentsError,
  } = useStudents(studentQuery);

  const students = studentsData?.items ?? [];

  /*
   * Students already linked to this parent should not
   * appear as selectable options.
   */
  const linkedStudentIds = useMemo(() => {
    return new Set(
      (parent?.students ?? []).map(
        (relationship) =>
          relationship.student.id,
      ),
    );
  }, [parent]);

  const availableStudents = useMemo(() => {
    return students.filter(
      (student) =>
        !linkedStudentIds.has(student.id),
    );
  }, [students, linkedStudentIds]);

  const selectedStudent = availableStudents.find(
    (student) =>
      student.id === form.studentId,
  );

  function updateField<K extends keyof FormState>(
    field: K,
    value: FormState[K],
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    if (
      field === "studentId" &&
      errors.studentId
    ) {
      setErrors((current) => ({
        ...current,
        studentId: undefined,
      }));
    }

    if (
      field === "relationship" &&
      errors.relationship
    ) {
      setErrors((current) => ({
        ...current,
        relationship: undefined,
      }));
    }
  }

  function validate() {
    const nextErrors: {
      studentId?: string;
      relationship?: string;
    } = {};

    if (!form.studentId) {
      nextErrors.studentId =
        "Please select a student.";
    }

    if (!form.relationship) {
      nextErrors.relationship =
        "Please select the relationship.";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  }

  function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (!parentId || !validate()) {
      return;
    }

    if (!form.relationship) {
      return;
    }

    linkMutation.mutate(
      {
        parentId,
        input: {
          studentId: form.studentId,
          relationship: form.relationship,
          isPrimary: form.isPrimary,
          isEmergency: form.isEmergency,
          canPickup: form.canPickup,
          receivesAlerts: form.receivesAlerts,
        },
      },
      {
        onSuccess: () => {
          navigate(`/parents/${parentId}`);
        },
      },
    );
  }

  if (isParentLoading) {
    return <LinkStudentSkeleton />;
  }

  if (isParentError || !parent) {
    return (
      <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
        <Link
          to="/parents"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to parents
        </Link>

        <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-6 dark:border-red-900/50 dark:bg-red-950/30">
          <div className="flex gap-3">
            <AlertCircle className="h-5 w-5 shrink-0 text-red-600 dark:text-red-400" />

            <div>
              <h2 className="text-sm font-semibold text-red-900 dark:text-red-200">
                Unable to load parent
              </h2>

              <p className="mt-1 text-sm text-red-700 dark:text-red-300">
                {parentError instanceof Error
                  ? parentError.message
                  : "The parent record could not be loaded."}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-8">
      {/* ==================================================
          HEADER
      =================================================== */}

      <div className="mb-6">
        <Link
          to={`/parents/${parent.id}`}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to parent
        </Link>

        <div className="mt-5 flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
            <UsersRound className="h-5 w-5" />
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)]">
              People
            </p>

            <h1 className="mt-0.5 text-xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-2xl">
              Link Student
            </h1>

            <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
              Connect a student to{" "}
              <span className="font-medium text-slate-700 dark:text-slate-200">
                {parent.firstName} {parent.lastName}
              </span>
              .
            </p>
          </div>
        </div>
      </div>

      {/* ==================================================
          ERROR
      =================================================== */}

      {linkMutation.isError && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300"
        >
          <p className="font-semibold">
            Unable to link student
          </p>

          <p className="mt-1">
            {linkMutation.error instanceof Error
              ? linkMutation.error.message
              : "Something went wrong. Please try again."}
          </p>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-5"
      >
        {/* ==================================================
            PARENT SUMMARY
        =================================================== */}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <div className="p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary)]/10 font-bold text-[var(--color-primary)]">
                {getInitials(
                  parent.firstName,
                  parent.lastName,
                )}
              </div>

              <div className="min-w-0">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
                  Parent / Guardian
                </p>

                <h2 className="mt-0.5 truncate text-sm font-semibold text-slate-950 dark:text-white">
                  {parent.firstName}{" "}
                  {parent.lastName}
                </h2>

                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {parent.phone}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ==================================================
            STUDENT SELECTION
        =================================================== */}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <SectionHeader
            icon={<UserCheck className="h-4 w-4" />}
            title="Select Student"
            description="Choose the active student who should be linked to this parent."
          />

          <div className="p-5 sm:p-6">
            {isStudentsLoading ? (
              <div className="h-11 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-900" />
            ) : isStudentsError ? (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
                Unable to load students.
              </div>
            ) : availableStudents.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-5 dark:border-slate-800 dark:bg-slate-900/60">
                <div className="flex gap-3">
                  <UsersRound className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" />

                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      No available students
                    </p>

                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                      All active students may already be
                      linked to this parent, or there are
                      currently no active students in the
                      school.
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <SelectField
                label="Student"
                required
                value={form.studentId}
                onChange={(value) =>
                  updateField(
                    "studentId",
                    value,
                  )
                }
                error={errors.studentId}
              >
                <option value="">
                  Select a student
                </option>

                {availableStudents.map(
                  (student) => (
                    <option
                      key={student.id}
                      value={student.id}
                    >
                      {student.firstName}{" "}
                      {student.middleName
                        ? `${student.middleName} `
                        : ""}
                      {student.lastName} —{" "}
                      {student.admissionNumber}
                    </option>
                  ),
                )}
              </SelectField>
            )}

            {selectedStudent && (
              <div className="mt-4 rounded-xl border border-[var(--color-primary)]/20 bg-[var(--color-primary)]/5 p-4 dark:border-[var(--color-primary)]/25 dark:bg-[var(--color-primary)]/10">
                <div className="flex gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-sm font-bold text-[var(--color-primary)] shadow-sm dark:bg-slate-900">
                    {getInitials(
                      selectedStudent.firstName,
                      selectedStudent.lastName,
                    )}
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-950 dark:text-white">
                      {selectedStudent.firstName}{" "}
                      {selectedStudent.lastName}
                    </p>

                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Admission No.{" "}
                      {selectedStudent.admissionNumber}
                    </p>

                    {selectedStudent.enrollments?.[0] && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {selectedStudent
                          .enrollments[0]
                          .class?.name && (
                          <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                            {
                              selectedStudent
                                .enrollments[0]
                                .class.name
                            }
                          </span>
                        )}

                        {selectedStudent
                          .enrollments[0]
                          .section?.name && (
                          <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                            Section{" "}
                            {
                              selectedStudent
                                .enrollments[0]
                                .section.name
                            }
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ==================================================
            RELATIONSHIP
        =================================================== */}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <SectionHeader
            icon={<UsersRound className="h-4 w-4" />}
            title="Relationship"
            description="Define how this parent or guardian is related to the student."
          />

          <div className="p-5 sm:p-6">
            <SelectField
              label="Relationship to student"
              required
              value={form.relationship}
              onChange={(value) =>
                updateField(
                  "relationship",
                  value as Relationship | "",
                )
              }
              error={errors.relationship}
            >
              <option value="">
                Select relationship
              </option>

              {relationshipOptions.map(
                (option) => (
                  <option
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </option>
                ),
              )}
            </SelectField>
          </div>
        </section>

        {/* ==================================================
            ACCESS & RESPONSIBILITIES
        =================================================== */}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <SectionHeader
            icon={<ShieldCheck className="h-4 w-4" />}
            title="Relationship Permissions"
            description="Control how this parent can participate in the student's school experience."
          />

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            <ToggleRow
              title="Primary parent"
              description="Mark this person as the primary parent or guardian for the student."
              checked={form.isPrimary}
              onChange={(checked) =>
                updateField(
                  "isPrimary",
                  checked,
                )
              }
            />

            <ToggleRow
              title="Emergency contact"
              description="Allow this person to be treated as an emergency contact for the student."
              checked={form.isEmergency}
              onChange={(checked) =>
                updateField(
                  "isEmergency",
                  checked,
                )
              }
            />

            <ToggleRow
              title="Can pick up student"
              description="Allow this parent or guardian to pick up the student from school."
              checked={form.canPickup}
              onChange={(checked) =>
                updateField(
                  "canPickup",
                  checked,
                )
              }
            />

            <ToggleRow
              title="Receive school alerts"
              description="Send relevant school notifications and student-related alerts to this parent."
              checked={form.receivesAlerts}
              onChange={(checked) =>
                updateField(
                  "receivesAlerts",
                  checked,
                )
              }
            />
          </div>
        </section>

        {/* ==================================================
            INFORMATION NOTICE
        =================================================== */}

        <div className="rounded-2xl border border-[var(--color-primary)]/20 bg-[var(--color-primary)]/5 p-5 dark:border-[var(--color-primary)]/25 dark:bg-[var(--color-primary)]/10">
          <div className="flex gap-3">
            <Bell className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-primary)]" />

            <div>
              <p className="text-sm font-semibold text-slate-950 dark:text-white">
                Relationship settings can be changed later
              </p>

              <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
                These settings belong to the relationship
                between this parent and this particular
                student. They do not change the parent's
                general profile.
              </p>
            </div>
          </div>
        </div>

        {/* ==================================================
            ACTIONS
        =================================================== */}

        <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-end">
          <Link
            to={`/parents/${parent.id}`}
            className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={
              linkMutation.isPending ||
              availableStudents.length === 0
            }
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {linkMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Linking student...
              </>
            ) : (
              <>
                <Check className="h-4 w-4" />
                Link Student
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

/* =========================================================
   SECTION HEADER
========================================================= */

function SectionHeader({
  icon,
  title,
  description,
}: {
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800 sm:px-6">
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
          {icon}
        </div>

        <div>
          <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
            {title}
          </h2>

          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   SELECT FIELD
========================================================= */

function SelectField({
  label,
  value,
  onChange,
  children,
  required,
  error,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
  required?: boolean;
  error?: string;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
        {label}

        {required && (
          <span className="ml-1 text-red-500">
            *
          </span>
        )}
      </label>

      <div className="relative">
        <select
          value={value}
          onChange={(event) =>
            onChange(event.target.value)
          }
          aria-invalid={Boolean(error)}
          className={[
            "h-11 w-full appearance-none rounded-xl border bg-white px-3 pr-10 text-sm text-slate-900 outline-none transition",
            "focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/15",
            "dark:border-slate-700 dark:bg-slate-900 dark:text-white",
            error
              ? "border-red-300 dark:border-red-800"
              : "border-slate-200",
          ].join(" ")}
        >
          {children}
        </select>

        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      </div>

      {error && (
        <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}

/* =========================================================
   TOGGLE
========================================================= */

function ToggleRow({
  title,
  description,
  checked,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 px-5 py-4 transition hover:bg-slate-50 dark:hover:bg-slate-900/50 sm:px-6">
      <div className="min-w-0">
        <p className="text-sm font-medium text-slate-900 dark:text-white">
          {title}
        </p>

        <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500 dark:text-slate-400">
          {description}
        </p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={[
          "relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition",
          checked
            ? "bg-[var(--color-primary)]"
            : "bg-slate-300 dark:bg-slate-700",
        ].join(" ")}
      >
        <span
          className={[
            "absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform",
            checked
              ? "translate-x-6"
              : "translate-x-1",
          ].join(" ")}
        />
      </button>
    </label>
  );
}

/* =========================================================
   SKELETON
========================================================= */

function LinkStudentSkeleton() {
  return (
    <div className="mx-auto w-full max-w-5xl animate-pulse px-4 py-6 sm:px-6 lg:px-8">
      <div className="h-5 w-32 rounded bg-slate-200 dark:bg-slate-800" />

      <div className="mt-5 flex items-center gap-3">
        <div className="h-10 w-10 rounded-xl bg-slate-200 dark:bg-slate-800" />

        <div className="space-y-2">
          <div className="h-3 w-14 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-6 w-40 rounded bg-slate-200 dark:bg-slate-800" />
        </div>
      </div>

      <div className="mt-6 space-y-5">
        <SkeletonSection />
        <SkeletonSection />
        <SkeletonSection />
      </div>
    </div>
  );
}

function SkeletonSection() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-950">
      <div className="h-5 w-44 rounded bg-slate-200 dark:bg-slate-800" />

      <div className="mt-6 h-11 rounded-xl bg-slate-100 dark:bg-slate-900" />
    </div>
  );
}

/* =========================================================
   HELPERS
========================================================= */

function getInitials(
  firstName: string,
  lastName: string,
) {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}