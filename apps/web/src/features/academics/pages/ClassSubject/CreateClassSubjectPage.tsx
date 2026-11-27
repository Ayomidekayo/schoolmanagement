import {
  ArrowLeft,
  BookOpen,
  BookOpenCheck,
  CheckCircle2,
  GraduationCap,
  Layers3,
  Plus,
  Save,
} from "lucide-react";

import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";

import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";

import { useAcademicLevels } from "../../hooks/academic-level.hooks";
import {
  useAcademicClasses,
  useAcademicClassById,
} from "../../hooks/academic-class.hooks";
import { useAcademicSubjects } from "../../hooks/academic-subject.hooks";
import { useAcademicPrograms } from "../../hooks/useAcademicPlacementOptions";
import { useCreateClassSubject } from "../../hooks/class-subject.hooks";

type DepartmentScope = "" | "ALL" | "SPECIFIC";

export default function CreateClassSubjectPage() {
  const navigate = useNavigate();
  const { classId: routeClassId } = useParams<{ classId?: string }>();
  const [searchParams] = useSearchParams();

  // A path parameter takes precedence. The query parameter keeps the
  // global assignment route compatible with existing links.
  const contextualClassId =
    routeClassId ?? searchParams.get("classId") ?? "";
  const isClassScoped = Boolean(contextualClassId);

  const [levelId, setLevelId] = useState("");
  const [selectedClassId, setSelectedClassId] = useState(contextualClassId);
  const [subjectId, setSubjectId] = useState("");
  const [isCompulsory, setIsCompulsory] = useState(true);

  // When a class uses departments, the administrator must explicitly choose
  // whether this subject applies to every department or one specific one.
  const [departmentScope, setDepartmentScope] = useState<DepartmentScope>("");
  const [programId, setProgramId] = useState("");

  const { data: levelsData, isLoading: isLoadingLevels } =
    useAcademicLevels({ isActive: true, page: 1, limit: 100 });

  const { data: classesData, isLoading: isLoadingClasses } =
    useAcademicClasses({
      levelId: levelId || undefined,
      isActive: true,
      page: 1,
      limit: 100,
    });

  const {
    data: selectedClass,
    isLoading: isLoadingSelectedClass,
    isError: selectedClassError,
  } = useAcademicClassById(contextualClassId);

  const { data: subjectsData, isLoading: isLoadingSubjects } =
    useAcademicSubjects({ isActive: true, page: 1, limit: 100 });

  const assignmentClassId = isClassScoped ? contextualClassId : selectedClassId;

  // Department options are class-specific. This hook is disabled until a
  // class has been selected, and the backend remains authoritative on save.
  const {
    data: programs = [],
    isLoading: isLoadingPrograms,
    isError: programsError,
    refetch: refetchPrograms,
  } = useAcademicPrograms(assignmentClassId || undefined);

  // Clear department-specific state whenever the effective class changes,
  // including when React Router reuses this page for another class URL.
  useEffect(() => {
    setDepartmentScope("");
    setProgramId("");
  }, [assignmentClassId]);

  const createMutation = useCreateClassSubject();

  const levels = levelsData?.items ?? [];
  const classes = classesData?.items ?? [];
  const subjects = subjectsData?.items ?? [];

  const currentClass = useMemo(() => {
    if (isClassScoped) return selectedClass ?? null;
    return classes.find((item) => item.id === selectedClassId) ?? null;
  }, [isClassScoped, selectedClass, classes, selectedClassId]);

  const isLoading =
    isLoadingSubjects ||
    (isClassScoped
      ? isLoadingSelectedClass
      : isLoadingLevels || isLoadingClasses);

  const returnPath = isClassScoped
    ? `/classes/${encodeURIComponent(contextualClassId)}/subjects`
    : "/classes/subjects";

  const backLabel = isClassScoped
    ? `Back to ${currentClass?.name ?? "Class Subjects"}`
    : "Back to Class Subject Assignments";

  function resetDepartmentSelection() {
    setDepartmentScope("");
    setProgramId("");
  }

  function handleLevelChange(value: string) {
    setLevelId(value);
    setSelectedClassId("");
    resetDepartmentSelection();
  }

  function handleClassChange(value: string) {
    setSelectedClassId(value);
    resetDepartmentSelection();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    // Never allow stale local state to override the class in the URL.
    const classForAssignment = isClassScoped
      ? contextualClassId
      : selectedClassId;

    if (!classForAssignment || !subjectId) return;

    // If this class has mapped departments, require an explicit scope.
    if (programs.length > 0 && !departmentScope) return;
    if (programs.length > 0 && departmentScope === "SPECIFIC" && !programId) return;
    if (programsError || isLoadingPrograms) return;

    const selectedProgramId =
      programs.length === 0 || departmentScope === "ALL"
        ? null
        : programId;

    createMutation.mutate(
      {
        classId: classForAssignment,
        subjectId,
        programId: selectedProgramId,
        isCompulsory,
        isActive: true,
      },
      {
        onSuccess: () => {
          navigate(returnPath, { replace: true });
        },
      },
    );
  }

  if (isLoading) {
    return (
      <main className="mx-auto w-full max-w-4xl space-y-6 pb-8">
        <div className="h-10 w-48 animate-pulse rounded-xl bg-[var(--color-border)]" />
        <div className="space-y-2">
          <div className="h-8 w-56 animate-pulse rounded-lg bg-[var(--color-border)]" />
          <div className="h-4 w-80 max-w-full animate-pulse rounded-lg bg-[var(--color-border)]" />
        </div>
        <div className="h-96 animate-pulse rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]" />
      </main>
    );
  }

  if (isClassScoped && (selectedClassError || !selectedClass)) {
    return (
      <main className="mx-auto w-full max-w-3xl space-y-5">
        <Link
          to={`/classes/${encodeURIComponent(contextualClassId)}`}
          className={BACK_LINK_CLASS}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Class Overview
        </Link>

        <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 text-center shadow-sm sm:p-8">
          <GraduationCap className="mx-auto h-10 w-10 text-[var(--color-text-muted)]" />
          <h2 className="mt-4 text-lg font-semibold text-[var(--color-text)]">
            Class not found
          </h2>
          <p className="mt-2 text-sm text-[var(--color-text-muted)]">
            This class may have been removed or is unavailable.
          </p>
          <Link
            to="/classes"
            className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--color-primary)] px-5 text-sm font-semibold text-white transition hover:opacity-90"
          >
            View all classes
          </Link>
        </section>
      </main>
    );
  }

  const hasDepartmentOptions = programs.length > 0;
  const isDepartmentChoiceValid =
    !hasDepartmentOptions ||
    departmentScope === "ALL" ||
    (departmentScope === "SPECIFIC" && Boolean(programId));
  const canSubmit =
    Boolean(assignmentClassId) &&
    Boolean(subjectId) &&
    isDepartmentChoiceValid &&
    !isLoadingPrograms &&
    !programsError &&
    !createMutation.isPending;

  return (
    <main className="mx-auto w-full max-w-4xl space-y-6 pb-8">
      <div>
        <Link to={returnPath} className={BACK_LINK_CLASS}>
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--color-background)] transition group-hover:bg-[var(--color-primary-soft)]">
            <ArrowLeft className="h-4 w-4" />
          </span>
          <span>{backLabel}</span>
        </Link>
      </div>

      <header>
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-primary)]">
          <BookOpen className="h-4 w-4" />
          <span>Academics</span>
          <span className="text-[var(--color-text-muted)]">/</span>
          <span>Class Subjects</span>
          {currentClass && (
            <>
              <span className="text-[var(--color-text-muted)]">/</span>
              <span className="max-w-[180px] truncate text-[var(--color-text-muted)]">
                {currentClass.name}
              </span>
            </>
          )}
        </div>

        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
          Assign Subject
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--color-text-muted)]">
          Add a subject from your school catalogue to a class and define which
          departments should study it, where applicable. Teacher responsibilities
          are assigned separately for each academic session.
        </p>
      </header>

      {currentClass && (
        <section className="flex items-center gap-3 rounded-2xl border border-[var(--color-primary)]/20 bg-[var(--color-primary-soft)] p-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--color-surface)] text-[var(--color-primary)]">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-[var(--color-text-muted)]">
              Assigning subject to
            </p>
            <p className="truncate text-sm font-bold text-[var(--color-text)]">
              {currentClass.name}
            </p>
            <p className="text-xs text-[var(--color-text-muted)]">
              {currentClass.level.name} · {currentClass.code}
            </p>
          </div>
          <CheckCircle2 className="ml-auto h-5 w-5 shrink-0 text-[var(--color-primary)]" />
        </section>
      )}

      <form
        onSubmit={handleSubmit}
        className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm"
      >
        <div className="border-b border-[var(--color-border)] px-5 py-5 sm:px-7">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
              <BookOpenCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-semibold text-[var(--color-text)]">
                Assignment Details
              </h2>
              <p className="text-xs text-[var(--color-text-muted)]">
                Configure the class, subject and department applicability.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-6 p-5 sm:p-7">
          {!isClassScoped && (
            <section>
              <SectionHeading
                icon={<Layers3 className="h-4 w-4" />}
                title="Class Selection"
                description="Choose the academic level and class. Department options will load after the class is selected."
              />
              <div className="mt-4 grid gap-5 sm:grid-cols-2">
                <Field label="Academic Level" required>
                  <select
                    value={levelId}
                    onChange={(event) => handleLevelChange(event.target.value)}
                    className={INPUT_CLASS}
                    required
                  >
                    <option value="">Select academic level</option>
                    {levels.map((level) => (
                      <option key={level.id} value={level.id}>
                        {level.name}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Class" required>
                  <select
                    value={selectedClassId}
                    onChange={(event) => handleClassChange(event.target.value)}
                    disabled={!levelId}
                    className={INPUT_CLASS}
                    required
                  >
                    <option value="">Select class</option>
                    {classes.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name} ({item.code})
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
            </section>
          )}

          <section>
            <SectionHeading
              icon={<BookOpen className="h-4 w-4" />}
              title="Subject Selection"
              description="Select an active subject from your school's subject catalogue."
            />
            <div className="mt-4">
              <Field label="Subject" required>
                <select
                  value={subjectId}
                  onChange={(event) => setSubjectId(event.target.value)}
                  className={INPUT_CLASS}
                  required
                >
                  <option value="">Select subject</option>
                  {subjects.map((subject) => (
                    <option key={subject.id} value={subject.id}>
                      {subject.name} ({subject.code})
                    </option>
                  ))}
                </select>
              </Field>

              <div className="mt-3 flex flex-col gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs leading-5 text-[var(--color-text-muted)]">
                  Can't find the subject? Add it to the subject catalogue first.
                </p>
                <Link
                  to={`/subjects/new?returnTo=${encodeURIComponent(`${returnPath}/new`)}`}
                  className="inline-flex min-h-9 shrink-0 items-center gap-1.5 self-start rounded-lg px-2 text-xs font-semibold text-[var(--color-primary)] transition hover:bg-[var(--color-primary-soft)] sm:self-auto"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Create Subject
                </Link>
              </div>
            </div>
          </section>

          {assignmentClassId && (
            <section>
              <SectionHeading
                icon={<Layers3 className="h-4 w-4" />}
                title="Department Applicability"
                description="Choose whether this subject is available to every department or only one department in this class."
              />

              {isLoadingPrograms ? (
                <div className="mt-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-4 text-sm text-[var(--color-text-muted)]">
                  Loading departments configured for this class…
                </div>
              ) : programsError ? (
                <div
                  role="alert"
                  className="mt-4 flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900/50 dark:bg-red-950/20 sm:flex-row sm:items-center sm:justify-between"
                >
                  <p className="text-sm text-red-700 dark:text-red-300">
                    Unable to load departments for this class. Retry before saving.
                  </p>
                  <button
                    type="button"
                    onClick={() => void refetchPrograms()}
                    className="inline-flex min-h-9 items-center justify-center rounded-lg border border-red-200 px-3 text-xs font-semibold text-red-700 dark:border-red-900/60 dark:text-red-300"
                  >
                    Try again
                  </button>
                </div>
              ) : hasDepartmentOptions ? (
                <div className="mt-4 space-y-3">
                  <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[var(--color-border)] p-4 transition hover:border-[var(--color-primary)]/40">
                    <input
                      type="radio"
                      name="department-scope"
                      value="ALL"
                      checked={departmentScope === "ALL"}
                      onChange={() => {
                        setDepartmentScope("ALL");
                        setProgramId("");
                      }}
                      className="mt-1 h-4 w-4 accent-[var(--color-primary)]"
                    />
                    <span>
                      <span className="block text-sm font-semibold text-[var(--color-text)]">
                        All departments
                      </span>
                      <span className="mt-1 block text-xs leading-5 text-[var(--color-text-muted)]">
                        This subject is available to students in every department mapped to this class.
                      </span>
                    </span>
                  </label>

                  <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[var(--color-border)] p-4 transition hover:border-[var(--color-primary)]/40">
                    <input
                      type="radio"
                      name="department-scope"
                      value="SPECIFIC"
                      checked={departmentScope === "SPECIFIC"}
                      onChange={() => setDepartmentScope("SPECIFIC")}
                      className="mt-1 h-4 w-4 accent-[var(--color-primary)]"
                    />
                    <span>
                      <span className="block text-sm font-semibold text-[var(--color-text)]">
                        One specific department
                      </span>
                      <span className="mt-1 block text-xs leading-5 text-[var(--color-text-muted)]">
                        Use this when the subject is part of only one department's curriculum.
                      </span>
                    </span>
                  </label>

                  {departmentScope === "SPECIFIC" && (
                    <div className="rounded-xl border border-[var(--color-primary)]/25 bg-[var(--color-primary-soft)]/40 p-4">
                      <Field label="Department / Program" required>
                        <select
                          value={programId}
                          onChange={(event) => setProgramId(event.target.value)}
                          className={INPUT_CLASS}
                          required
                        >
                          <option value="">Select department</option>
                          {programs.map((program) => (
                            <option key={program.id} value={program.id}>
                              {program.name} ({program.code})
                            </option>
                          ))}
                        </select>
                      </Field>
                    </div>
                  )}
                </div>
              ) : (
                <div className="mt-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-4">
                  <p className="text-sm font-semibold text-[var(--color-text)]">
                    This class has no departments configured
                  </p>
                  <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">
                    The subject will apply to the whole class. You do not need to select a department.
                  </p>
                </div>
              )}
            </section>
          )}

          <section>
            <SectionHeading
              icon={<CheckCircle2 className="h-4 w-4" />}
              title="Subject Requirements"
              description="Set whether this subject is compulsory for the selected class and department scope."
            />
            <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-[var(--color-border)] p-4 transition hover:border-[var(--color-primary)]/40">
              <input
                type="checkbox"
                checked={isCompulsory}
                onChange={(event) => setIsCompulsory(event.target.checked)}
                className="mt-1 h-4 w-4 shrink-0 accent-[var(--color-primary)]"
              />
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-[var(--color-text)]">
                  Compulsory subject
                </span>
                <span className="mt-1 block text-xs leading-5 text-[var(--color-text-muted)]">
                  Students in the selected class and department scope are expected to study and participate in this subject.
                </span>
              </span>
            </label>
          </section>

          <aside className="rounded-xl border border-[var(--color-primary)]/20 bg-[var(--color-primary-soft)]/50 p-4">
            <p className="text-sm font-semibold text-[var(--color-text)]">
              Teacher assignment
            </p>
            <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">
              Assign the subject first. Then choose the teacher from Teaching Assignments. The teacher assignment will inherit this class, subject and department automatically.
            </p>
          </aside>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-[var(--color-border)] bg-[var(--color-background)]/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <Link
            to={returnPath}
            aria-disabled={createMutation.isPending}
            className={`${CANCEL_LINK_CLASS} ${createMutation.isPending ? "pointer-events-none opacity-50" : ""}`}
          >
            <ArrowLeft className="h-4 w-4" />
            Cancel · {isClassScoped ? currentClass?.name ?? "Class" : "Assignments"}
          </Link>

          <button
            type="submit"
            disabled={!canSubmit}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-6 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]/30 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {createMutation.isPending ? "Saving assignment…" : "Save Assignment"}
          </button>
        </div>
      </form>
    </main>
  );
}

const INPUT_CLASS = `
  h-11 w-full rounded-xl border border-[var(--color-border)]
  bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)]
  outline-none transition focus:border-[var(--color-primary)]
  focus:ring-2 focus:ring-[var(--color-primary)]/10
  disabled:cursor-not-allowed disabled:opacity-50
`;

const BACK_LINK_CLASS = `
  group inline-flex min-h-10 items-center gap-2 rounded-xl
  border border-[var(--color-border)] bg-[var(--color-surface)]
  px-3 py-1.5 text-sm font-semibold text-[var(--color-text)]
  shadow-sm transition hover:border-[var(--color-primary)]/40
  hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary)]
  focus-visible:outline-none focus-visible:ring-2
  focus-visible:ring-[var(--color-primary)]/30
`;

const CANCEL_LINK_CLASS = `
  inline-flex min-h-11 items-center justify-center gap-2 rounded-xl
  border border-[var(--color-border)] bg-[var(--color-surface)]
  px-4 text-sm font-semibold text-[var(--color-text-muted)]
  transition hover:border-[var(--color-primary)]/40
  hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary)]
  focus-visible:outline-none focus-visible:ring-2
  focus-visible:ring-[var(--color-primary)]/30
`;

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <label className="block min-w-0">
      <span className="mb-2 block text-sm font-medium text-[var(--color-text)]">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </span>
      {children}
    </label>
  );
}

function SectionHeading({
  icon,
  title,
  description,
}: {
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div>
      <div className="flex items-center gap-2 text-[var(--color-primary)]">
        {icon}
        <h3 className="text-sm font-semibold text-[var(--color-text)]">
          {title}
        </h3>
      </div>
      <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">
        {description}
      </p>
    </div>
  );
}
