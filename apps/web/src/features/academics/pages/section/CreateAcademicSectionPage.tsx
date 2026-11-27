import {
  ArrowLeft,
  Check,
  Layers3,
  Loader2,
  Save,
} from "lucide-react";

import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import {
  useAcademicClasses,
} from "../../hooks/academic-class.hooks";

import {
  useAcademicLevels,
} from "../../hooks/academic-level.hooks";

import {
  useCreateAcademicSection,
} from "../../hooks/academic-section.hooks";


export function CreateAcademicSectionPage() {
  const navigate = useNavigate();

  const [searchParams] =
    useSearchParams();

  const preselectedClassId =
    searchParams.get("classId") ?? "";

  const preselectedLevelId =
    searchParams.get("levelId") ?? "";


  // ============================================================
  // FORM STATE
  // ============================================================

  const [levelId, setLevelId] =
    useState(preselectedLevelId);

  const [classId, setClassId] =
    useState(preselectedClassId);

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
    levelId: levelId || undefined,
    isActive: true,
    page: 1,
    limit: 100,
  });

  const classes =
    classesData?.items ?? [];


  // ============================================================
  // CREATE
  // ============================================================

  const createMutation =
    useCreateAcademicSection();


  // ============================================================
  // SELECTED CLASS
  // ============================================================

  const selectedClass =
    useMemo(
      () =>
        classes.find(
          (academicClass) =>
            academicClass.id === classId,
        ),
      [classes, classId],
    );


  // ============================================================
  // HANDLE LEVEL CHANGE
  // ============================================================

  const handleLevelChange = (
    value: string,
  ) => {
    setLevelId(value);

    // Never keep a class selected
    // when its parent level changes.
    setClassId("");
  };


  // ============================================================
  // HANDLE CLASS CHANGE
  // ============================================================

  const handleClassChange = (
    value: string,
  ) => {
    setClassId(value);
  };


  // ============================================================
  // SUBMIT
  // ============================================================

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    setError(null);


    // ----------------------------------------------------------
    // Basic validation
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
        : undefined;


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
      capacityValue !== undefined &&
      (!Number.isInteger(capacityValue) ||
        capacityValue < 1)
    ) {
      setError(
        "Capacity must be a whole number greater than 0.",
      );

      return;
    }


    try {
      const response =
        await createMutation.mutateAsync({
          classId,
          name: name.trim(),
          code: code.trim().toUpperCase(),
          ...(sequenceValue !== undefined
            ? {
                sequence:
                  sequenceValue,
              }
            : {}),
          ...(capacityValue !== undefined
            ? {
                capacity:
                  capacityValue,
              }
            : {}),
          isActive,
        });


      const createdSection =
        response.data;


      if (createdSection?.id) {
        navigate(
          `/classes/sections/${createdSection.id}`,
        );

        return;
      }


      navigate("/classes/sections");
    } catch (mutationError) {
      setError(
        mutationError instanceof Error
          ? mutationError.message
          : "Unable to create section. Please try again.",
      );
    }
  };


  // ============================================================
  // PRESELECTED CLASS
  // ============================================================

  useEffect(() => {
    if (
      preselectedClassId &&
      !levelId &&
      classes.length > 0
    ) {
      const matchedClass =
        classes.find(
          (academicClass) =>
            academicClass.id ===
            preselectedClassId,
        );

      if (matchedClass) {
        setLevelId(
          matchedClass.levelId,
        );
      }
    }
  }, [
    preselectedClassId,
    levelId,
    classes,
  ]);


  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-10">

      {/* ======================================================
          HEADER
      ====================================================== */}

      <div className="flex items-start gap-3">

        <button
          type="button"
          onClick={() =>
            navigate(-1)
          }
          className="mt-1 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition hover:bg-muted hover:text-foreground"
          aria-label="Go back"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>

        <div>
          <p className="text-sm text-muted-foreground">
            Academics / Classes / Sections
          </p>

          <h1 className="mt-1 text-2xl font-semibold tracking-tight">
            Create Section
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Create a section within an academic
            class.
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
            STRUCTURE
        ==================================================== */}

        <section className="rounded-xl border border-border bg-card shadow-sm">

          <div className="border-b border-border p-5">
            <div className="flex items-center gap-3">

              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Layers3 className="h-4 w-4" />
              </div>

              <div>
                <h2 className="font-semibold">
                  Academic Structure
                </h2>

                <p className="text-sm text-muted-foreground">
                  Select where this section belongs.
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
                className="form-input"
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
                  handleClassChange(
                    event.target.value,
                  )
                }
                disabled={
                  !levelId ||
                  classesLoading
                }
                className="form-input"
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
                      {
                        academicClass.name
                      }{" "}
                      (
                      {
                        academicClass.code
                      }
                      )
                    </option>
                  ),
                )}
              </select>
            </FormField>

          </div>

        </section>


        {/* ====================================================
            SECTION DETAILS
        ==================================================== */}

        <section className="rounded-xl border border-border bg-card shadow-sm">

          <div className="border-b border-border p-5">
            <h2 className="font-semibold">
              Section Details
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              Define the section's identity and
              ordering.
            </p>
          </div>


          <div className="grid gap-5 p-5 md:grid-cols-2">

            {/* NAME */}

            <FormField
              label="Section Name"
              required
              hint="Example: Gold, A, Blue"
            >
              <input
                value={name}
                onChange={(event) =>
                  setName(
                    event.target.value,
                  )
                }
                placeholder="Enter section name"
                className="form-input"
              />
            </FormField>


            {/* CODE */}

            <FormField
              label="Section Code"
              required
              hint="A short unique code within the class."
            >
              <input
                value={code}
                onChange={(event) =>
                  setCode(
                    event.target.value
                      .toUpperCase(),
                  )
                }
                placeholder="Example: A"
                maxLength={50}
                className="form-input uppercase"
              />
            </FormField>


            {/* SEQUENCE */}

            <FormField
              label="Display Sequence"
              hint="Leave empty to assign the next available sequence automatically."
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
                placeholder="Auto"
                className="form-input"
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
                className="form-input"
              />
            </FormField>

          </div>

        </section>


        {/* ====================================================
            STATUS
        ==================================================== */}

        <section className="rounded-xl border border-border bg-card shadow-sm">

          <div className="flex items-center justify-between gap-4 p-5">

            <div>
              <h2 className="font-semibold">
                Section Status
              </h2>

              <p className="mt-1 text-sm text-muted-foreground">
                Active sections are available for
                normal school operations.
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
                  ? "bg-primary"
                  : "bg-muted-foreground/30"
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

        </section>


        {/* ====================================================
            SELECTED CLASS SUMMARY
        ==================================================== */}

        {selectedClass && (
          <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">

            <div className="flex items-start gap-3">

              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Check className="h-4 w-4" />
              </div>

              <div>
                <p className="text-sm font-medium">
                  Section will be created under
                </p>

                <p className="mt-1 text-sm text-muted-foreground">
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
            className="rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive"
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
              createMutation.isPending
            }
            className="inline-flex items-center justify-center rounded-lg border border-border px-4 py-2.5 text-sm font-medium transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={
              createMutation.isPending
            }
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {createMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Create Section
              </>
            )}
          </button>

        </div>

      </form>
    </div>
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
  children: React.ReactNode;
}) {
  return (
    <label className="block">

      <span className="mb-1.5 block text-sm font-medium">
        {label}

        {required && (
          <span className="ml-1 text-destructive">
            *
          </span>
        )}
      </span>

      {children}

      {hint && (
        <span className="mt-1.5 block text-xs text-muted-foreground">
          {hint}
        </span>
      )}

    </label>
  );
}