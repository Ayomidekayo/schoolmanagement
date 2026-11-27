import {
  ArrowLeft,
  Check,
  Layers3,
  Loader2,
  Save,
} from "lucide-react";

import {
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  useNavigate,
  useParams,
} from "react-router-dom";
import { motion } from "framer-motion";
import {
  useAcademicClasses,
} from "../../hooks/academic-class.hooks";

import {
  useAcademicLevels,
} from "../../hooks/academic-level.hooks";

import {
  useAcademicSectionById,
  useUpdateAcademicSection,
} from "../../hooks/academic-section.hooks";

import type {
  UpdateAcademicSectionInput,
} from "../../types/academic-section.types";


const INPUT_CLASS =
  "mt-0 h-10 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)] outline-none transition-all placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/20 disabled:cursor-not-allowed disabled:opacity-50";


export function EditAcademicSectionPage() {
  const navigate = useNavigate();

  const { id } = useParams<{
    id: string;
  }>();


  // ============================================================
  // SECTION
  // ============================================================

  const {
    data: section,
    isLoading: sectionLoading,
    isError: sectionError,
    refetch: refetchSection,
  } = useAcademicSectionById(
    id ?? "",
  );


  // ============================================================
  // FORM STATE
  // ============================================================

  const [levelId, setLevelId] =
    useState("");

  const [classId, setClassId] =
    useState("");

  const [name, setName] =
    useState("");

  const [code, setCode] =
    useState("");

  const [sequence, setSequence] =
    useState("");

  const [capacity, setCapacity] =
    useState("");

  const [isActive, setIsActive] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  const [initialized, setInitialized] =
    useState(false);


  // ============================================================
  // LEVELS
  // ============================================================

  const {
    data: levelsData,
    isLoading: levelsLoading,
  } = useAcademicLevels({
    isActive: true,
    page: 1,
    limit: 100,
  });

  const levels =
    levelsData?.items ?? [];


  // ============================================================
  // CLASSES
  // ============================================================

  const {
    data: classesData,
    isLoading: classesLoading,
  } = useAcademicClasses({
    levelId:
      levelId || undefined,
    isActive: true,
    page: 1,
    limit: 100,
  });

  const classes =
    classesData?.items ?? [];


  // ============================================================
  // UPDATE
  // ============================================================

  const updateMutation =
    useUpdateAcademicSection();


  // ============================================================
  // INITIALIZE FORM
  // ============================================================

  useEffect(() => {
    if (!section || initialized) {
      return;
    }

    setClassId(section.classId);

    setLevelId(
      section.class.level.id,
    );

    setName(section.name);

    setCode(section.code);

    setSequence(
      section.sequence?.toString() ?? "",
    );

    setCapacity(
      section.capacity?.toString() ?? "",
    );

    setIsActive(section.isActive);

    setInitialized(true);
  }, [
    section,
    initialized,
  ]);


  // ============================================================
  // SELECTED CLASS
  // ============================================================

  const selectedClass =
    useMemo(
      () =>
        classes.find(
          (academicClass) =>
            academicClass.id ===
            classId,
        ),
      [classes, classId],
    );


  // ============================================================
  // LEVEL CHANGE
  // ============================================================

  const handleLevelChange = (
    value: string,
  ) => {
    setLevelId(value);

    // Changing level invalidates
    // the currently selected class.
    setClassId("");
  };


  // ============================================================
  // SUBMIT
  // ============================================================

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    setError(null);


    if (!id) {
      setError(
        "Section ID is missing.",
      );

      return;
    }


    // ----------------------------------------------------------
    // Validation
    // ----------------------------------------------------------

    if (!levelId) {
      setError(
        "Please select an academic level.",
      );

      return;
    }

    if (!classId) {
      setError(
        "Please select an academic class.",
      );

      return;
    }

    if (!name.trim()) {
      setError(
        "Please enter a section name.",
      );

      return;
    }

    if (!code.trim()) {
      setError(
        "Please enter a section code.",
      );

      return;
    }


    // ----------------------------------------------------------
    // Numeric values
    // ----------------------------------------------------------

    const sequenceValue =
      sequence.trim()
        ? Number(sequence)
        : undefined;

    const capacityValue =
      capacity.trim()
        ? Number(capacity)
        : null;


    if (
      sequenceValue !== undefined &&
      (!Number.isInteger(sequenceValue) ||
        sequenceValue < 1)
    ) {
      setError(
        "Sequence must be a whole number greater than 0.",
      );

      return;
    }


    if (
      capacityValue !== null &&
      (!Number.isInteger(capacityValue) ||
        capacityValue < 1)
    ) {
      setError(
        "Capacity must be a whole number greater than 0.",
      );

      return;
    }


    const input: UpdateAcademicSectionInput =
      {
        classId,
        name: name.trim(),
        code: code.trim().toUpperCase(),
        sequence: sequenceValue,
        capacity: capacityValue,
        isActive,
      };


    try {
      const response =
        await updateMutation.mutateAsync({
          id,
          input,
        });

      const updatedSection =
        response.data;

      if (updatedSection?.id) {
        navigate(
          `/classes/sections/${updatedSection.id}`,
          {
            replace: true,
          },
        );

        return;
      }

      navigate(
        `/classes/sections/${id}`,
        {
          replace: true,
        },
      );
    } catch (mutationError) {
      setError(
        mutationError instanceof Error
          ? mutationError.message
          : "Unable to update section. Please try again.",
      );
    }
  };


  // ============================================================
  // LOADING
  // ============================================================

  if (
    sectionLoading ||
    !initialized
  ) {
    return (
      <SectionEditLoadingState />
    );
  }


  // ============================================================
  // ERROR
  // ============================================================

  if (
    sectionError ||
    !section
  ) {
    return (
      <div className="flex min-h-[420px] items-center justify-center px-4">
        <div className="max-w-md text-center">

          <h2 className="text-lg font-semibold">
            Unable to load section
          </h2>

          <p className="mt-2 text-sm text-[var(--color-text-muted)]">
            The section could not be loaded.
            Please try again.
          </p>

          <div className="mt-5 flex justify-center gap-2">

            <button
              type="button"
              onClick={() =>
                refetchSection()
              }
              className="rounded-lg bg-[var(--color-primary)] px-4 py-2.5 text-sm font-medium text-[var(--color-primary)]-foreground"
            >
              Try again
            </button>

            <button
              type="button"
              onClick={() =>
                navigate(-1)
              }
              className="rounded-lg border border-[var(--color-border)] px-4 py-2.5 text-sm font-medium"
            >
              Go back
            </button>

          </div>
        </div>
      </div>
    );
  }


  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="mx-auto max-w-4xl space-y-6 pb-10"
    >

      {/* ======================================================
          HEADER
      ====================================================== */}

      <div className="flex items-start gap-3">

        <button
          type="button"
          onClick={() =>
            navigate(-1)
          }
          className="mt-1 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)] shadow-sm transition hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-text)]"
          aria-label="Go back"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>

        <div className="min-w-0">

          <p className="text-sm text-[var(--color-text-muted)]">
            Academics / Classes / Sections
          </p>

          <div className="mt-1 flex flex-wrap items-center gap-2">

            <h1 className="text-2xl font-semibold tracking-tight">
              Edit {section.name}
            </h1>

            <StatusBadge
              isActive={section.isActive}
            />

          </div>

          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            Update the section's academic
            structure and configuration.
          </p>

        </div>

      </div>


      {/* ======================================================
          FORM
      ====================================================== */}

      <form
        onSubmit={handleSubmit}
        className="space-y-6"
      >

        {/* ====================================================
            ACADEMIC STRUCTURE
        ==================================================== */}

        <motion.section
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm"
        >

          <div className="border-b border-[var(--color-border)] p-5">

            <div className="flex items-center gap-3">

              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                <Layers3 className="h-4 w-4" />
              </div>

              <div>
                <h2 className="font-semibold">
                  Academic Structure
                </h2>

                <p className="text-sm text-[var(--color-text-muted)]">
                  Change where this section belongs.
                </p>
              </div>

            </div>

          </div>


          <div className="grid gap-5 p-5 md:grid-cols-2">

            {/* LEVEL */}

            <FormField
              label="Academic Level"
              required
            >
              <select
                value={levelId}
                onChange={(event) =>
                  handleLevelChange(
                    event.target.value,
                  )
                }
                disabled={levelsLoading}
                className={INPUT_CLASS}
              >
                <option value="">
                  {levelsLoading
                    ? "Loading levels..."
                    : "Select academic level"}
                </option>

                {levels.map(
                  (level) => (
                    <option
                      key={level.id}
                      value={level.id}
                    >
                      {level.name} (
                      {level.code})
                    </option>
                  ),
                )}
              </select>
            </FormField>


            {/* CLASS */}

            <FormField
              label="Academic Class"
              required
              hint={
                levelId
                  ? undefined
                  : "Select a level first."
              }
            >
              <select
                value={classId}
                onChange={(event) =>
                  setClassId(
                    event.target.value,
                  )
                }
                disabled={
                  !levelId ||
                  classesLoading
                }
                className={INPUT_CLASS}
              >
                <option value="">
                  {classesLoading
                    ? "Loading classes..."
                    : levelId
                      ? "Select academic class"
                      : "Select level first"}
                </option>

                {classes.map(
                  (academicClass) => (
                    <option
                      key={
                        academicClass.id
                      }
                      value={
                        academicClass.id
                      }
                    >
                      {academicClass.name} (
                      {academicClass.code})
                    </option>
                  ),
                )}
              </select>
            </FormField>

          </div>

        </motion.section>


        {/* ====================================================
            SECTION DETAILS
        ==================================================== */}

        <motion.section
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm"
        >

          <div className="border-b border-[var(--color-border)] p-5">

            <h2 className="font-semibold">
              Section Details
            </h2>

            <p className="mt-1 text-sm text-[var(--color-text-muted)]">
              Update the section's identity,
              ordering and capacity.
            </p>

          </div>


          <div className="grid gap-5 p-5 md:grid-cols-2">

            {/* NAME */}

            <FormField
              label="Section Name"
              required
            >
              <input
                value={name}
                onChange={(event) =>
                  setName(
                    event.target.value,
                  )
                }
                placeholder="Enter section name"
                maxLength={100}
                className={INPUT_CLASS}
              />
            </FormField>


            {/* CODE */}

            <FormField
              label="Section Code"
              required
            >
              <input
                value={code}
                onChange={(event) =>
                  setCode(
                    event.target.value.toUpperCase(),
                  )
                }
                placeholder="Example: A"
                maxLength={50}
                className={`${INPUT_CLASS} uppercase`}
              />
            </FormField>


            {/* SEQUENCE */}

            <FormField
              label="Display Sequence"
              hint="Leave empty if this section should not have a fixed sequence."
            >
              <input
                type="number"
                min={1}
                step={1}
                value={sequence}
                onChange={(event) =>
                  setSequence(
                    event.target.value,
                  )
                }
                placeholder="Optional"
                className={INPUT_CLASS}
              />
            </FormField>


            {/* CAPACITY */}

            <FormField
              label="Capacity"
              hint="Optional maximum number of students."
            >
              <input
                type="number"
                min={1}
                step={1}
                value={capacity}
                onChange={(event) =>
                  setCapacity(
                    event.target.value,
                  )
                }
                placeholder="e.g. 30"
                className={INPUT_CLASS}
              />
            </FormField>

          </div>

        </motion.section>


        {/* ====================================================
            STATUS
        ==================================================== */}

        <motion.section
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm"
        >

          <div className="flex items-center justify-between gap-4 p-5">

            <div>
              <h2 className="font-semibold">
                Section Status
              </h2>

              <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                Inactive sections remain in the
                system but are unavailable for normal
                operations.
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={isActive}
              onClick={() =>
                setIsActive(
                  (current) =>
                    !current,
                )
              }
              className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                isActive
                  ? "bg-[var(--color-primary)]"
                  : "bg-[var(--color-primary-soft)]-foreground/30"
              }`}
            >
              <span
                className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition ${
                  isActive
                    ? "left-[22px]"
                    : "left-0.5"
                }`}
              />
            </button>

          </div>

        </motion.section>


        {/* ====================================================
            CURRENT STRUCTURE
        ==================================================== */}

        {selectedClass && (
          <div className="rounded-xl border border-[var(--color-primary)]/20 bg-[var(--color-primary-soft)]/50 p-4">

            <div className="flex items-start gap-3">

              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                <Check className="h-4 w-4" />
              </div>

              <div className="min-w-0">

                <p className="text-sm font-medium">
                  Section location
                </p>

                <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                  {selectedClass.level.name}
                  {" → "}
                  {selectedClass.name}
                  {" "}
                  ({selectedClass.code})
                </p>

              </div>

            </div>

          </div>
        )}


        {/* ====================================================
            ERROR
        ==================================================== */}

        {error && (
          <div
            role="alert"
            className="rounded-lg border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-600"
          >
            {error}
          </div>
        )}


        {/* ====================================================
            ACTIONS
        ==================================================== */}

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">

          <button
            type="button"
            onClick={() =>
              navigate(-1)
            }
            disabled={
              updateMutation.isPending
            }
            className="inline-flex items-center justify-center rounded-lg border border-[var(--color-border)] px-4 py-2.5 text-sm font-medium transition hover:bg-[var(--color-primary-soft)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={
              updateMutation.isPending
            }
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--color-primary)] px-5 py-2.5 text-sm font-medium text-[var(--color-primary)]-foreground shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {updateMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Changes
              </>
            )}
          </button>

        </div>

      </form>
    </motion.div>
  );
}


// ============================================================
// FORM FIELD
// ============================================================

function FormField({
  label,
  required,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">

      <span className="mb-1.5 block text-sm font-semibold text-[var(--color-text)]">
        {label}

        {required && (
          <span className="ml-1 text-destructive">
            *
          </span>
        )}
      </span>

      {children}

      {hint && (
        <span className="mt-1.5 block text-xs text-[var(--color-text-muted)]">
          {hint}
        </span>
      )}

    </label>
  );
}


// ============================================================
// STATUS BADGE
// ============================================================

function StatusBadge({
  isActive,
}: {
  isActive: boolean;
}) {
  return (
    <span
      className={
        isActive
          ? "inline-flex rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400"
          : "inline-flex rounded-full bg-red-500/10 px-2.5 py-1 text-xs font-semibold text-red-600 dark:text-red-400"
      }
    >
      {isActive ? "Active" : "Inactive"}
    </span>
  );
}


// ============================================================
// LOADING
// ============================================================

function SectionEditLoadingState() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-10">

      <div className="space-y-2">
        <div className="h-4 w-40 animate-pulse rounded bg-[var(--color-primary-soft)]" />
        <div className="h-8 w-56 animate-pulse rounded bg-[var(--color-primary-soft)]" />
        <div className="h-4 w-80 max-w-full animate-pulse rounded bg-[var(--color-primary-soft)]" />
      </div>

      <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <div className="h-6 w-48 animate-pulse rounded bg-[var(--color-primary-soft)]" />

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <div className="h-10 animate-pulse rounded-lg bg-[var(--color-primary-soft)]" />
          <div className="h-10 animate-pulse rounded-lg bg-[var(--color-primary-soft)]" />
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <div className="h-6 w-40 animate-pulse rounded bg-[var(--color-primary-soft)]" />

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <div className="h-10 animate-pulse rounded-lg bg-[var(--color-primary-soft)]" />
          <div className="h-10 animate-pulse rounded-lg bg-[var(--color-primary-soft)]" />
          <div className="h-10 animate-pulse rounded-lg bg-[var(--color-primary-soft)]" />
          <div className="h-10 animate-pulse rounded-lg bg-[var(--color-primary-soft)]" />
        </div>
      </div>

    </div>
  );
}