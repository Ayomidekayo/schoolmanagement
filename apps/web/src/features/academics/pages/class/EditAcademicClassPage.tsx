import { useEffect, useMemo, useState } from "react";
import { motion, type Variants } from "framer-motion";
import {
  ArrowLeft,
  BookOpen,
  Save,
} from "lucide-react";
import {
  useNavigate,
  useParams,
} from "react-router-dom";

import { useAcademicLevels } from "../../hooks/academic-level.hooks";
import {
  useAcademicClassById,
  useUpdateAcademicClass,
} from "../../hooks/academic-class.hooks";

import type {
  UpdateAcademicClassInput,
} from "../../types/academic-class.types";

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
    },
  },
};

const itemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 12,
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

interface FormValues {
  levelId: string;
  name: string;
  code: string;
  sequence: string;
  isActive: boolean;
}

export default function EditAcademicClassPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const [form, setForm] = useState<FormValues>({
    levelId: "",
    name: "",
    code: "",
    sequence: "",
    isActive: true,
  });

  const [errors, setErrors] = useState<
    Partial<Record<keyof FormValues, string>>
  >({});

  const {
    data: academicClass,
    isLoading: classLoading,
    isError: classError,
  } = useAcademicClassById(id ?? "");

  const {
    data: levelsData,
    isLoading: levelsLoading,
    isError: levelsError,
  } = useAcademicLevels({
    isActive: true,
    page: 1,
    limit: 100,
  });

  const updateMutation = useUpdateAcademicClass();

  const levels = levelsData?.items ?? [];

  const sortedLevels = useMemo(
    () =>
      [...levels].sort(
        (a, b) => a.sequence - b.sequence,
      ),
    [levels],
  );

  useEffect(() => {
    if (!academicClass) return;

    setForm({
      levelId: academicClass.levelId,
      name: academicClass.name,
      code: academicClass.code,
      sequence:
        academicClass.sequence !== null
          ? String(academicClass.sequence)
          : "",
      isActive: academicClass.isActive,
    });
  }, [academicClass]);

  const updateField = <K extends keyof FormValues>(
    field: K,
    value: FormValues[K],
  ) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setErrors((current) => ({
      ...current,
      [field]: undefined,
    }));
  };

  const validate = () => {
    const nextErrors: Partial<
      Record<keyof FormValues, string>
    > = {};

    if (!form.levelId) {
      nextErrors.levelId = "Select an academic level.";
    }

    if (!form.name.trim()) {
      nextErrors.name = "Class name is required.";
    }

    if (!form.code.trim()) {
      nextErrors.code = "Class code is required.";
    }

    if (form.sequence.trim()) {
      const sequence = Number(form.sequence);

      if (
        !Number.isInteger(sequence) ||
        sequence < 1
      ) {
        nextErrors.sequence =
          "Sequence must be a whole number greater than 0.";
      }
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!id || !validate()) return;

    const input: UpdateAcademicClassInput = {
      levelId: form.levelId,
      name: form.name.trim(),
      code: form.code.trim().toUpperCase(),
      isActive: form.isActive,
      sequence: form.sequence.trim()
        ? Number(form.sequence)
        : undefined,
    };

    updateMutation.mutate(
      {
        id,
        input,
      },
      {
        onSuccess: () => {
          navigate(`/classes/${id}`);
        },
      },
    );
  };

  if (classLoading) {
    return <PageState message="Loading class..." />;
  }

  if (classError || !academicClass) {
    return (
      <PageState
        message="Unable to load this academic class."
        action={
          <button
            type="button"
            onClick={() => navigate("/classes")}
            className="rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-medium text-white"
          >
            Back to Classes
          </button>
        }
      />
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="mx-auto max-w-4xl space-y-6"
    >
      <motion.div
        variants={itemVariants}
      >
        <button
          type="button"
          onClick={() =>
            navigate(`/classes/${academicClass.id}`)
          }
          className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-[var(--color-text-muted)] transition hover:text-[var(--color-primary)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Class
        </button>

        <div className="flex items-center gap-2 text-sm text-[var(--color-text-muted)]">
          <span>Academics</span>
          <span>/</span>
          <span>Classes</span>
          <span>/</span>
          <span>Edit</span>
        </div>

        <h1 className="mt-1 text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
          Edit Academic Class
        </h1>

        <p className="mt-1 text-sm text-[var(--color-text-muted)]">
          Update the structure and configuration of this class.
        </p>
      </motion.div>

      <motion.form
        variants={itemVariants}
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm"
      >
        <div className="border-b border-[var(--color-border)] p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
              <BookOpen className="h-5 w-5" />
            </div>

            <div>
              <h2 className="font-semibold text-[var(--color-text)]">
                Class Information
              </h2>

              <p className="text-sm text-[var(--color-text-muted)]">
                Make changes to this academic class.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-6 p-5 sm:p-6">
          <div>
            <label
              htmlFor="levelId"
              className="mb-2 block text-sm font-medium text-[var(--color-text)]"
            >
              Academic Level
              <span className="ml-1 text-red-500">*</span>
            </label>

            <select
              id="levelId"
              value={form.levelId}
              onChange={(event) =>
                updateField(
                  "levelId",
                  event.target.value,
                )
              }
              disabled={levelsLoading}
              className={[
                "h-11 w-full rounded-xl border bg-transparent px-3 text-sm text-[var(--color-text)] outline-none transition",
                "focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/10",
                errors.levelId
                  ? "border-red-400"
                  : "border-[var(--color-border)]",
              ].join(" ")}
            >
              <option value="">
                {levelsLoading
                  ? "Loading levels..."
                  : "Select academic level"}
              </option>

              {sortedLevels.map((level) => (
                <option
                  key={level.id}
                  value={level.id}
                >
                  {level.name} ({level.code})
                </option>
              ))}
            </select>

            {errors.levelId && (
              <FieldError message={errors.levelId} />
            )}

            {levelsError && (
              <p className="mt-2 text-xs text-red-500">
                Unable to load academic levels.
              </p>
            )}
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-medium text-[var(--color-text)]"
              >
                Class Name
                <span className="ml-1 text-red-500">*</span>
              </label>

              <input
                id="name"
                type="text"
                value={form.name}
                onChange={(event) =>
                  updateField(
                    "name",
                    event.target.value,
                  )
                }
                className={[
                  "h-11 w-full rounded-xl border bg-transparent px-3 text-sm text-[var(--color-text)] outline-none transition",
                  "focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/10",
                  errors.name
                    ? "border-red-400"
                    : "border-[var(--color-border)]",
                ].join(" ")}
              />

              {errors.name && (
                <FieldError message={errors.name} />
              )}
            </div>

            <div>
              <label
                htmlFor="code"
                className="mb-2 block text-sm font-medium text-[var(--color-text)]"
              >
                Class Code
                <span className="ml-1 text-red-500">*</span>
              </label>

              <input
                id="code"
                type="text"
                value={form.code}
                onChange={(event) =>
                  updateField(
                    "code",
                    event.target.value
                      .toUpperCase()
                      .replace(/\s+/g, "-"),
                  )
                }
                className={[
                  "h-11 w-full rounded-xl border bg-transparent px-3 text-sm uppercase text-[var(--color-text)] outline-none transition",
                  "focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/10",
                  errors.code
                    ? "border-red-400"
                    : "border-[var(--color-border)]",
                ].join(" ")}
              />

              {errors.code && (
                <FieldError message={errors.code} />
              )}
            </div>
          </div>

          <div className="max-w-sm">
            <label
              htmlFor="sequence"
              className="mb-2 block text-sm font-medium text-[var(--color-text)]"
            >
              Display Sequence
            </label>

            <input
              id="sequence"
              type="number"
              min={1}
              step={1}
              value={form.sequence}
              onChange={(event) =>
                updateField(
                  "sequence",
                  event.target.value,
                )
              }
              className={[
                "h-11 w-full rounded-xl border bg-transparent px-3 text-sm text-[var(--color-text)] outline-none transition",
                "focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/10",
                errors.sequence
                  ? "border-red-400"
                  : "border-[var(--color-border)]",
              ].join(" ")}
            />

            {errors.sequence && (
              <FieldError message={errors.sequence} />
            )}
          </div>

          <div className="rounded-xl border border-[var(--color-border)] p-4">
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(event) =>
                  updateField(
                    "isActive",
                    event.target.checked,
                  )
                }
                className="mt-0.5 h-4 w-4 accent-[var(--color-primary)]"
              />

              <span>
                <span className="block text-sm font-medium text-[var(--color-text)]">
                  Active class
                </span>

                <span className="mt-1 block text-xs text-[var(--color-text-muted)]">
                  Active classes can be used for academic
                  operations and student enrollment.
                </span>
              </span>
            </label>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-[var(--color-border)] p-5 sm:flex-row sm:justify-end sm:p-6">
          <button
            type="button"
            onClick={() =>
              navigate(`/classes/${academicClass.id}`)
            }
            disabled={updateMutation.isPending}
            className="rounded-xl border border-[var(--color-border)] px-5 py-2.5 text-sm font-medium text-[var(--color-text)] transition hover:border-[var(--color-primary)] disabled:opacity-60"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={
              updateMutation.isPending ||
              levelsLoading
            }
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Save className="h-4 w-4" />

            {updateMutation.isPending
              ? "Saving..."
              : "Save Changes"}
          </button>
        </div>
      </motion.form>
    </motion.div>
  );
}

function FieldError({
  message,
}: {
  message: string;
}) {
  return (
    <p className="mt-1.5 text-xs text-red-500">
      {message}
    </p>
  );
}

function PageState({
  message,
  action,
}: {
  message: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center">
      <p className="text-sm text-[var(--color-text-muted)]">
        {message}
      </p>

      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}