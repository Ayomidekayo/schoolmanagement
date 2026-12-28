


import {
  ArrowLeft,
  BookOpen,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  GraduationCap,
  Layers3,
  Loader2,
  RefreshCw,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import {
  type FormEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  useNavigate,
  useParams,
} from "react-router-dom";

import {
  useCreateEnrollment,
  useEnrollments,
  useStudentEnrollments,
  useUpdateEnrollment,
} from "../hooks/useEnrollments";

import { useStudent } from "../hooks/student.hooks";
import { useSchoolConfiguration } from "../hooks/useSchoolConfiguration";

import type {
  Enrollment,
} from "../api/enrollment.api";
import { useAcademicClasses, useAcademicPrograms, useAcademicSections, useAcademicTerms } from "../hooks/useAcademicPlacement";
import type { AcademicClass, AcademicProgram, AcademicSection } from "../api/academic-placement.api";

type SelectOption = {
  id: string;
  name: string;
  code?: string;
};

function SelectField({
  id,
  label,
  value,
  onChange,
  placeholder,
  options,
  disabled = false,
  loading = false,
  required = false,
  hint,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  options: SelectOption[];
  disabled?: boolean;
  loading?: boolean;
  required?: boolean;
  hint?: string;
}) {
  return (
    <div className="min-w-0 space-y-2">
      <label
        htmlFor={id}
        className="block text-sm font-semibold text-slate-700 dark:text-slate-200"
      >
        {label}
        {required && <span className="ml-1 text-rose-500">*</span>}
      </label>

      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          disabled={disabled || loading}
          required={required}
          className="
            h-12 w-full appearance-none rounded-xl
            border border-[var(--color-border)] bg-[var(--color-surface)]
            px-3.5 pr-11 text-base text-[var(--color-text)]
            shadow-sm outline-none transition
            hover:border-slate-300
            focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[var(--color-primary)]/15
            disabled:cursor-not-allowed disabled:bg-slate-50
            disabled:text-slate-400
            dark:border-[var(--color-border)] dark:bg-[var(--color-surface)]
            dark:text-[var(--color-text)] dark:hover:border-[var(--color-primary)]/50
            dark:disabled:bg-[var(--color-surface-muted)]
            sm:text-sm
          "
        >
          <option value="">
            {loading ? "Loading options…" : placeholder}
          </option>
          {options.map((option) => (
            <option key={option.id} value={option.id}>
              {option.name}{option.code ? ` (${option.code})` : ""}
            </option>
          ))}
        </select>

        {loading ? (
          <Loader2 className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-slate-400" />
        ) : (
          <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        )}
      </div>

      {hint && (
        <p className="text-xs leading-5 text-slate-500 dark:text-slate-400">
          {hint}
        </p>
      )}
    </div>
  );
}

function ContextCard({
  sessionName,
  termName,
  periodLabel,
}: {
  sessionName?: string;
  termName?: string;
  periodLabel: string;
}) {
  return (
    <section className="rounded-2xl border border-[var(--color-primary)]/20 bg-[var(--color-primary-soft)] p-4 dark:border-[var(--color-primary)]/30 dark:bg-[var(--color-primary-soft)] sm:p-5">
      <div className="mb-3 flex items-center gap-2">
        <ShieldCheck className="h-4 w-4 text-[var(--color-primary)]" />
        <h2 className="text-sm font-semibold text-[var(--color-text)]">
          Current academic period
        </h2>
        <span className="ml-auto rounded-full bg-[var(--color-surface)]/80 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[var(--color-primary)]">
          Automatically set
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="min-w-0 rounded-xl border border-[var(--color-primary)]/15 bg-[var(--color-surface)]/80 p-3 dark:border-[var(--color-primary)]/20 dark:bg-[var(--color-surface)]/60">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Academic session
          </p>
          <p className="mt-1 break-words text-sm font-semibold text-slate-900 dark:text-white">
            {sessionName || "Not available"}
          </p>
        </div>
        <div className="min-w-0 rounded-xl border border-[var(--color-primary)]/15 bg-[var(--color-surface)]/80 p-3 dark:border-[var(--color-primary)]/20 dark:bg-[var(--color-surface)]/60">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {periodLabel}
          </p>
          <p className="mt-1 break-words text-sm font-semibold text-slate-900 dark:text-white">
            {termName || "Not available"}
          </p>
        </div>
      </div>
      <p className="mt-3 text-xs leading-5 text-[var(--color-text-muted)]">
        These values are provided by the school's academic settings and cannot be changed from this placement form.
      </p>
    </section>
  );
}

function LoadingState() {
  return (
    <div className="flex min-h-[55vh] items-center justify-center px-4">
      <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-sm text-slate-600 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
        <Loader2 className="h-5 w-5 animate-spin text-[var(--color-primary)]" />
        Loading student placement…
      </div>
    </div>
  );
}

export default function StudentEnrollmentPage() {
  const navigate = useNavigate();
  const { id: studentId } = useParams<{ id: string }>();

  const {
    data: student,
    isLoading: studentLoading,
    isError: studentError,
  } = useStudent(studentId);

  const {
    data: configuration,
    isLoading: configurationLoading,
  } = useSchoolConfiguration();

  const {
    data: classes = [],
    isLoading: classesLoading,
  } = useAcademicClasses();

  const {
    data: studentEnrollmentData,
    isLoading: enrollmentLoading,
    isError: enrollmentError,
    error: enrollmentQueryError,
    refetch: refetchEnrollments,
  } = useStudentEnrollments(studentId);

  const existingEnrollment: Enrollment | null =
    studentEnrollmentData?.enrollments?.[0] ?? null;

  const currentContext = studentEnrollmentData?.academicContext;

  // Keep the current-period record separate from the preceding period.
  // The previous placement is only a suggestion for a new period enrollment.
  const { data: academicTerms = [], isLoading: academicTermsLoading } =
    useAcademicTerms(currentContext?.academicSessionId);

  const currentAcademicTerm = academicTerms.find(
    (term) => term.id === currentContext?.termId,
  );

  const previousAcademicTerm = currentAcademicTerm
    ? academicTerms
        .filter((term) => term.sequence < currentAcademicTerm.sequence)
        .sort((a, b) => b.sequence - a.sequence)[0]
    : undefined;

  const {
    data: previousPeriodEnrollmentData,
    isLoading: previousPeriodEnrollmentLoading,
  } = useEnrollments(
    {
      studentId,
      academicSessionId: currentContext?.academicSessionId,
      termId: previousAcademicTerm?.id,
      page: 1,
      limit: 1,
    },
    Boolean(studentId && currentContext?.academicSessionId && previousAcademicTerm?.id),
  );

  const previousPeriodCandidate =
    previousPeriodEnrollmentData?.enrollments?.[0] ?? null;

  const previousPeriodEnrollment =
    previousPeriodCandidate &&
    (previousPeriodCandidate.status === "ACTIVE" ||
      previousPeriodCandidate.status === "COMPLETED")
      ? previousPeriodCandidate
      : null;

  const [classId, setClassId] = useState("");
  const [programId, setProgramId] = useState("");
  const [sectionId, setSectionId] = useState("");

  const hydratedEnrollmentId = useRef<string | null>(null);

  const programsEnabled = configuration?.programEnabled === true;
  const sectionsEnabled = (configuration as (typeof configuration & { sectionEnabled?: boolean }) | undefined)?.sectionEnabled ?? true;

  const {
    data: programs = [],
    isLoading: programsLoading,
  } = useAcademicPrograms(classId, programsEnabled);

  const {
    data: sections = [],
    isLoading: sectionsLoading,
  } = useAcademicSections(sectionsEnabled ? classId : undefined);

  const createMutation = useCreateEnrollment();
  const updateMutation = useUpdateEnrollment();

  const isEditing = existingEnrollment?.status === "ACTIVE";
  const isBlockedByExistingRecord =
    Boolean(existingEnrollment) && existingEnrollment?.status !== "ACTIVE";

  useEffect(() => {
    const placementToPrefill = existingEnrollment ?? previousPeriodEnrollment;

    if (!placementToPrefill) {
      if (!previousPeriodEnrollmentLoading && !enrollmentLoading) {
        hydratedEnrollmentId.current = null;
        setClassId("");
        setProgramId("");
        setSectionId("");
      }
      return;
    }

    const hydrationKey = `${currentContext?.academicSessionId ?? ""}:${currentContext?.termId ?? ""}:${placementToPrefill.id}`;
    if (hydratedEnrollmentId.current === hydrationKey) return;

    setClassId(placementToPrefill.classId);
    setProgramId(placementToPrefill.programId ?? "");
    setSectionId(
      sectionsEnabled ? (placementToPrefill.sectionId ?? "") : "",
    );
    hydratedEnrollmentId.current = hydrationKey;
  }, [
    existingEnrollment,
    previousPeriodEnrollment,
    previousPeriodEnrollmentLoading,
    enrollmentLoading,
    currentContext?.academicSessionId,
    currentContext?.termId,
    sectionsEnabled,
  ]);

  const classOptions = useMemo< SelectOption[]>(
    () => (classes as AcademicClass[]).map((item) => ({
      id: item.id,
      name: item.name,
      code: item.code,
    })),
    [classes],
  );

  const programOptions = useMemo<SelectOption[]>(
    () => (programs as AcademicProgram[]).map((item) => ({
      id: item.id,
      name: item.name,
      code: item.code,
    })),
    [programs],
  );

  const sectionOptions = useMemo<SelectOption[]>(
    () => (sections as AcademicSection[]).map((item) => ({
      id: item.id,
      name: item.name,
      code: item.code,
    })),
    [sections],
  );

  const selectedClass = classOptions.find((item) => item.id === classId);
  const selectedProgram = programOptions.find((item) => item.id === programId);
  const selectedSection = sectionOptions.find((item) => item.id === sectionId);

  const programLabel = configuration?.programLabel?.trim() || "Department";
  const hasProgramOptions = programsEnabled && Boolean(classId) &&
    (programsLoading || programOptions.length > 0 || Boolean(programId));

  const programMappingUnavailable =
    programsEnabled &&
    Boolean(programId) &&
    !programsLoading &&
    !programOptions.some((item) => item.id === programId);

  const isPending = createMutation.isPending || updateMutation.isPending;
  const canSubmit =
    Boolean(studentId) &&
    Boolean(classId) &&
    (!sectionsEnabled || Boolean(sectionId)) &&
    Boolean(currentContext?.academicSessionId) &&
    Boolean(currentContext?.termId) &&
    !enrollmentLoading &&
    !classesLoading &&
    !(sectionsEnabled && Boolean(classId) && sectionsLoading) &&
    !enrollmentError &&
    !(programsEnabled && Boolean(classId) && programsLoading) &&
    !isBlockedByExistingRecord &&
    !programMappingUnavailable &&
    !isPending;

  function handleClassChange(nextClassId: string) {
    setClassId(nextClassId);
    setProgramId("");
    setSectionId("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!canSubmit || !studentId) return;

    try {
      if (isEditing && existingEnrollment) {
        // Updating an existing placement should not restart the onboarding flow.
        await updateMutation.mutateAsync({
          enrollmentId: existingEnrollment.id,
          input: {
            classId,
            sectionId: sectionsEnabled ? sectionId : null,
            ...(programsEnabled
              ? { programId: programId || null }
              : classId !== existingEnrollment.classId
                ? { programId: null }
                : {}),
          },
        });

        navigate(`/students/${studentId}`);
        return;
      }

      // A first placement continues the student setup journey to parents/guardians.
      await createMutation.mutateAsync({
        studentId,
        classId,
        sectionId: sectionsEnabled ? sectionId : null,
        ...(programsEnabled
          ? { programId: programId || null }
          : {}),
      });

      if (previousPeriodEnrollment) {
        // This student already completed the initial setup; this is a new
        // period enrollment, not a new student-registration journey.
        navigate(`/students/${studentId}`);
      } else {
        navigate(`/students/${studentId}/parents/link`, {
          state: { source: "enrollment" },
        });
      }
    } catch {
      // Mutation hooks own toast feedback; keep the form mounted on error.
    }
  }

  const fullName = student
    ? [student.firstName, student.middleName, student.lastName]
        .filter(Boolean)
        .join(" ")
    : "Student";

  if (studentLoading || configurationLoading || enrollmentLoading || academicTermsLoading || (previousAcademicTerm && previousPeriodEnrollmentLoading)) {
    return <LoadingState />;
  }

  if (studentError || !student) {
    return (
      <div className="mx-auto flex min-h-[55vh] max-w-xl flex-col items-center justify-center px-4 text-center">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-300">
          <UserRound className="h-6 w-6" />
        </div>
        <h1 className="text-lg font-semibold text-slate-900 dark:text-white">
          Student record unavailable
        </h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          We could not load this student's profile. Return to the student list and try again.
        </p>
        <button
          type="button"
          onClick={() => navigate("/students")}
          className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white dark:bg-white dark:text-slate-900"
        >
          Back to students
        </button>
      </div>
    );
  }

  const mutationError = createMutation.error ?? updateMutation.error;

  return (
    <div className="min-h-full bg-[var(--color-background)] pb-[calc(6.5rem+env(safe-area-inset-bottom))] text-[var(--color-text)] sm:pb-10">
      <div className="mx-auto w-full max-w-6xl px-3 py-4 sm:px-6 sm:py-7 lg:px-8 lg:py-9">
        <header className="mb-5 flex items-start gap-3 sm:mb-7">
          <button
            type="button"
            onClick={() => navigate(`/students/${studentId}`)}
            aria-label="Back to student profile"
            className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-[var(--color-primary)]/15 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>

          <div className="min-w-0 flex-1">
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[var(--color-primary-soft)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--color-primary)]">
                Academic records
              </span>
              {isEditing && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                  <Check className="h-3 w-3" /> Existing placement
                </span>
              )}
            </div>
            <h1 className="break-words text-xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-2xl">
              {isEditing ? "Update academic placement" : previousPeriodEnrollment ? `Re-enroll for this ${configuration?.academicPeriodLabel?.toLowerCase() || "academic period"}` : "Assign academic placement"}
            </h1>
            <p className="mt-1 max-w-2xl text-sm leading-5 text-slate-500 dark:text-slate-400">
              Manage this student's placement for the current {configuration?.academicPeriodLabel?.toLowerCase() || "academic period"}.
            </p>
            <button
              type="button"
              onClick={() => navigate("/enrollments/bulk")}
              className="mt-3 inline-flex min-h-9 items-center gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-xs font-semibold text-[var(--color-primary)] transition hover:bg-[var(--color-primary-soft)]"
            >
              <Layers3 className="h-3.5 w-3.5" />
              Bulk re-enrol a class
            </button>
          </div>
        </header>

        <section className="mb-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:mb-6 sm:p-5">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-slate-100 text-lg font-bold text-slate-700 dark:bg-slate-800 dark:text-white sm:h-14 sm:w-14">
              {student.profilePhotoUrl ? (
                <img
                  src={student.profilePhotoUrl}
                  alt={fullName}
                  className="h-full w-full object-cover"
                />
              ) : (
                student.firstName.charAt(0).toUpperCase()
              )}
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="truncate text-base font-semibold text-slate-950 dark:text-white sm:text-lg">
                {fullName}
              </h2>
              <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                <span>
                  Admission No:{" "}
                  <strong className="font-semibold text-slate-700 dark:text-slate-300">
                    {student.admissionNumber}
                  </strong>
                </span>
                <span className="hidden sm:inline">·</span>
                <span>Student ID: {student.id.slice(0, 8)}</span>
              </div>
            </div>
          </div>
        </section>

        {enrollmentError && (
          <section className="mb-5 flex flex-col gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 dark:border-rose-900/60 dark:bg-rose-950/30 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-rose-800 dark:text-rose-200">
                We could not verify the student's existing enrollment.
              </p>
              <p className="mt-1 text-xs leading-5 text-rose-700 dark:text-rose-300">
                To prevent duplicate records, placement is disabled until this lookup succeeds.
                {enrollmentQueryError instanceof Error ? ` ${enrollmentQueryError.message}` : ""}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void refetchEnrollments()}
              className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-rose-200 bg-white px-3 text-sm font-semibold text-rose-700 dark:border-rose-800 dark:bg-slate-900 dark:text-rose-200"
            >
              <RefreshCw className="h-4 w-4" />
              Retry
            </button>
          </section>
        )}

        {currentContext && (
          <div className="mb-5 sm:mb-6">
            <ContextCard
              sessionName={currentContext.academicSessionName}
              termName={currentContext.termName}
              periodLabel={configuration?.academicPeriodLabel || "Term"}
            />
          </div>
        )}

        {isBlockedByExistingRecord && existingEnrollment && (
          <section className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900/60 dark:bg-amber-950/30">
            <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">
              An enrollment record already exists for this academic period.
            </p>
            <p className="mt-1 text-sm leading-5 text-amber-800 dark:text-amber-300">
              Its status is <strong>{existingEnrollment.status}</strong>. This page will not create a duplicate.
              Have an authorized administrator review the record before changing its status.
            </p>
          </section>
        )}

        <div className="grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1fr)_290px] lg:gap-6">
          <form
            id="student-placement-form"
            onSubmit={handleSubmit}
            className="min-w-0 overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-card)]"
          >
            <div className="border-b border-slate-100 p-4 dark:border-slate-800 sm:p-6">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-semibold text-slate-950 dark:text-white">
                    Placement details
                  </h2>
                  <p className="mt-1 text-sm leading-5 text-slate-500 dark:text-slate-400">
                    {isEditing
                      ? "Review or update the student's existing placement."
                      : "Confirm the student's class and placement for the current academic period."}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-5 p-4 sm:space-y-6 sm:p-6 lg:p-7">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <SelectField
                  id="placement-class"
                  label="Class"
                  value={classId}
                  onChange={handleClassChange}
                  placeholder="Choose a class"
                  options={classOptions}
                  loading={classesLoading}
                  required
                  disabled={isBlockedByExistingRecord}
                  hint={previousPeriodEnrollment && !existingEnrollment ? "Carried forward from the immediately preceding academic period. You can adjust it before saving." : "Select the student's class for this academic period."}
                />

                {hasProgramOptions && (
                  <SelectField
                    id="placement-program"
                    label={programLabel}
                    value={programId}
                    onChange={setProgramId}
                    placeholder={`Choose ${programLabel.toLowerCase()}`}
                    options={programOptions}
                    loading={programsLoading}
                    disabled={isBlockedByExistingRecord || !classId || programsLoading}
                    hint={`Only ${programLabel.toLowerCase()} mapped to the selected class are shown.`}
                  />
                )}

                {sectionsEnabled ? (
                  <SelectField
                    id="placement-section"
                    label="Section"
                    value={sectionId}
                    onChange={setSectionId}
                    placeholder={classId ? "Choose a section" : "Choose a class first"}
                    options={sectionOptions}
                    loading={sectionsLoading}
                    required
                    disabled={!classId || isBlockedByExistingRecord}
                    hint="Sections are filtered by the selected class."
                  />
                ) : (
                  <div className="flex min-w-0 flex-col justify-center rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-950">
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                      Class-based placement
                    </p>
                    <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                      This school does not use class sections. The student will be enrolled directly in the selected class.
                    </p>
                  </div>
                )}
              </div>

              {programsEnabled && classId && !programsLoading && programOptions.length === 0 && !existingEnrollment?.programId && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300">
                  No {programLabel.toLowerCase()} has been mapped to this class. You can continue without selecting one.
                </div>
              )}

              {programMappingUnavailable && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
                  The student's saved {programLabel.toLowerCase()} is no longer mapped to this class. Choose another mapped {programLabel.toLowerCase()} or contact the academic administrator to correct the mapping.
                </div>
              )}

              {(classId || sectionId || programId) && (
                <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
                  <div className="mb-3 flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Placement preview
                    </h3>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="min-w-0">
                      <p className="text-[11px] uppercase tracking-wide text-slate-400">Class</p>
                      <p className="mt-1 break-words text-sm font-semibold text-slate-800 dark:text-slate-200">
                        {selectedClass?.name || "Not selected"}
                      </p>
                    </div>
                    {hasProgramOptions && (
                      <div className="min-w-0">
                        <p className="text-[11px] uppercase tracking-wide text-slate-400">{programLabel}</p>
                        <p className="mt-1 break-words text-sm font-semibold text-slate-800 dark:text-slate-200">
                          {selectedProgram?.name || "Not selected"}
                        </p>
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-[11px] uppercase tracking-wide text-slate-400">
                        {sectionsEnabled ? "Section" : "Organisation"}
                      </p>
                      <p className="mt-1 break-words text-sm font-semibold text-slate-800 dark:text-slate-200">
                        {sectionsEnabled ? (selectedSection?.name || "Not selected") : "Whole class"}
                      </p>
                    </div>
                  </div>
                </section>
              )}

              {mutationError && (
                <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300">
                  {mutationError instanceof Error
                    ? mutationError.message
                    : "Unable to save this placement. Please try again."}
                </div>
              )}

              {!currentContext && !enrollmentError && (
                <div role="alert" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
                  The current academic session and term could not be confirmed. Check the school's academic settings before assigning a student.
                </div>
              )}

              <div className="hidden border-t border-slate-100 pt-5 sm:flex sm:items-center sm:justify-end sm:gap-3 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => navigate(`/students/${studentId}`)}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!canSubmit}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-6 text-sm font-semibold text-[var(--color-primary-foreground)] shadow-sm transition hover:bg-[var(--color-primary-hover)] focus:outline-none focus:ring-4 focus:ring-[var(--color-primary)]/20 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )}
                  {isPending ? "Saving…" : isEditing ? "Save placement changes" : previousPeriodEnrollment ? "Create new period enrollment" : "Assign placement"}
                </button>
              </div>
            </div>
          </form>

          <aside className="space-y-4">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                <BookOpen className="h-5 w-5" />
              </div>
              <h3 className="font-semibold text-slate-950 dark:text-white">
                About placement
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                Placement determines the class and, where enabled, section where this student appears for attendance, teaching, assessments and other academic activities.
              </p>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="space-y-4">
                <div className="flex gap-3">
                  <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                  <div>
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">School-scoped records</p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">The backend validates the selected class and, where enabled, section and department against this school.</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Layers3 className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                  <div>
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">Academic history</p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">Updates in the same period retain the same enrollment record. Period transfers preserve the previous record.</p>
                  </div>
                </div>
              </div>
            </section>
          </aside>
        </div>
      </div>

      {/* Mobile-first sticky action tray; respects iOS/Android safe areas. */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--color-border)] bg-[var(--color-surface)]/95 px-3 pt-3 shadow-[0_-8px_24px_rgb(15_23_42/0.08)] backdrop-blur-xl sm:hidden"
        style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
      >
        <div className="mx-auto flex max-w-6xl gap-2">
          <button
            type="button"
            onClick={() => navigate(`/students/${studentId}`)}
            className="min-h-12 flex-1 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="student-placement-form"
            disabled={!canSubmit}
            className="min-h-12 flex-[1.5] rounded-xl bg-[var(--color-primary)] px-3 text-sm font-semibold text-[var(--color-primary-foreground)] shadow-sm transition hover:bg-[var(--color-primary-hover)] focus:outline-none focus:ring-4 focus:ring-[var(--color-primary)]/20 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPending
              ? "Saving…"
              : isEditing
                ? "Save changes"
                : "Assign placement"}
          </button>
        </div>
      </div>
    </div>
  );
}
