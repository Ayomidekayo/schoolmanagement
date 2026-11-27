import {
  Hash,
  Layers3,
  Loader2,
  Save,
  SortAsc,
} from "lucide-react";

import {
  useEffect,
  useState,
  type FormEvent,
} from "react";
import type { AcademicClass, CreateAcademicClassInput } from "../../types/academic-class.types";



interface LevelOption {
  id: string;
  name: string;
  code: string;
}

interface Props {
  academicClass?: AcademicClass;
  levels: LevelOption[];

  loading?: boolean;

  onSubmit: (
    values: CreateAcademicClassInput,
  ) => void;

  onCancel: () => void;
}

export default function AcademicClassForm({
  academicClass,
  levels,
  loading = false,
  onSubmit,
  onCancel,
}: Props) {
  const [levelId, setLevelId] =
    useState(
      academicClass?.levelId ?? "",
    );

  const [name, setName] =
    useState(
      academicClass?.name ?? "",
    );

  const [code, setCode] =
    useState(
      academicClass?.code ?? "",
    );

  const [sequence, setSequence] =
    useState(
      academicClass?.sequence
        ? String(
            academicClass.sequence,
          )
        : "",
    );

  const [isActive, setIsActive] =
    useState(
      academicClass?.isActive ?? true,
    );

  useEffect(() => {
    if (!academicClass) return;

    setLevelId(
      academicClass.levelId,
    );

    setName(
      academicClass.name,
    );

    setCode(
      academicClass.code,
    );

    setSequence(
      academicClass.sequence
        ? String(
            academicClass.sequence,
          )
        : "",
    );

    setIsActive(
      academicClass.isActive,
    );
  }, [academicClass]);

  const canSubmit =
    levelId.trim() !== "" &&
    name.trim().length >= 2 &&
    code.trim() !== "" &&
    !loading;

  function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (!canSubmit) return;

    onSubmit({
      levelId,
      name: name.trim(),
      code: code.trim().toUpperCase(),

      ...(sequence
        ? {
            sequence:
              Number(sequence),
          }
        : {}),

      isActive,
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6"
    >
      <div className="grid gap-5 md:grid-cols-2">
        {/* Level */}
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-medium text-[var(--color-text)]">
            <Layers3 className="h-4 w-4 text-[var(--color-primary)]" />
            Level
          </label>

          <select
            value={levelId}
            onChange={(event) =>
              setLevelId(
                event.target.value,
              )
            }
            disabled={loading}
            className="h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)] outline-none transition focus:border-[var(--color-primary)]"
          >
            <option value="">
              Select level
            </option>

            {levels.map((level) => (
              <option
                key={level.id}
                value={level.id}
              >
                {level.name} ({level.code})
              </option>
            ))}
          </select>
        </div>

        {/* Name */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-[var(--color-text)]">
            Class name
          </label>

          <input
            value={name}
            onChange={(event) =>
              setName(
                event.target.value,
              )
            }
            placeholder="e.g. JSS 1"
            disabled={loading}
            className="h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)] outline-none transition placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)]"
          />
        </div>

        {/* Code */}
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-medium text-[var(--color-text)]">
            <Hash className="h-4 w-4 text-[var(--color-primary)]" />
            Class code
          </label>

          <input
            value={code}
            onChange={(event) =>
              setCode(
                event.target.value.toUpperCase(),
              )
            }
            placeholder="e.g. JSS1"
            disabled={loading}
            className="h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)] outline-none transition placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)]"
          />
        </div>

        {/* Sequence */}
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-medium text-[var(--color-text)]">
            <SortAsc className="h-4 w-4 text-[var(--color-primary)]" />
            Sequence
          </label>

          <input
            type="number"
            min={1}
            value={sequence}
            onChange={(event) =>
              setSequence(
                event.target.value,
              )
            }
            placeholder="Auto-generated"
            disabled={loading}
            className="h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)] outline-none transition placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)]"
          />
        </div>
      </div>

      {/* Active */}
      <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-[var(--color-border)] p-4">
        <input
          type="checkbox"
          checked={isActive}
          onChange={(event) =>
            setIsActive(
              event.target.checked,
            )
          }
          disabled={loading}
          className="h-4 w-4"
        />

        <div>
          <p className="text-sm font-medium text-[var(--color-text)]">
            Active class
          </p>

          <p className="text-xs text-[var(--color-text-muted)]">
            Students can be enrolled into
            active classes.
          </p>
        </div>
      </label>

      {/* Actions */}
      <div className="flex flex-col-reverse gap-3 border-t border-[var(--color-border)] pt-5 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="h-11 rounded-xl border border-[var(--color-border)] px-5 text-sm font-medium text-[var(--color-text)] transition hover:bg-[var(--color-primary-soft)]"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={!canSubmit}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}

          {academicClass
            ? "Save changes"
            : "Create class"}
        </button>
      </div>
    </form>
  );
}