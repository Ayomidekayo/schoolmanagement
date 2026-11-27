import {
  ArrowLeft,
  Layers3,
  Save,
  Sparkles,
} from 'lucide-react'

import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from 'react'

import type {
  AcademicLevel,
  CreateAcademicLevelInput,
} from '../../types/academic-level.types'

interface AcademicLevelFormProps {
  academicLevel?: AcademicLevel
  loading?: boolean
  onSubmit: (
    input: CreateAcademicLevelInput,
  ) => Promise<void>
  onCancel: () => void
}

/**
 * Generates a preview matching the backend's
 * automatic level-code generation logic.
 */
function generateCodePreview(name: string): string {
  return name
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 50)
}

export default function AcademicLevelForm({
  academicLevel,
  loading = false,
  onSubmit,
  onCancel,
}: AcademicLevelFormProps) {
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [sequence, setSequence] = useState('')
  const [isActive, setIsActive] = useState(true)

  const isEditing = Boolean(academicLevel)

  const generatedCode = useMemo(
    () => generateCodePreview(name),
    [name],
  )

  useEffect(() => {
    if (academicLevel) {
      setName(academicLevel.name)
      setCode(academicLevel.code)
      setSequence(String(academicLevel.sequence))
      setIsActive(academicLevel.isActive)
    } else {
      setName('')
      setCode('')
      setSequence('')
      setIsActive(true)
    }
  }, [academicLevel])

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()

    const input: CreateAcademicLevelInput = {
      name: name.trim(),
      isActive,
    }

    /**
     * During editing, allow the administrator
     * to modify the existing code and sequence.
     *
     * During creation, the backend generates both.
     */
    if (isEditing) {
      input.code = code.trim().toUpperCase()

      if (sequence.trim()) {
        input.sequence = Number(sequence)
      }
    }

    await onSubmit(input)
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6"
    >
      <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">

        {/* Header */}

        <div className="border-b border-[var(--color-border)] p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)]">
              <Layers3 className="h-5 w-5 text-[var(--color-primary)]" />
            </div>

            <div>
              <h2 className="text-base font-semibold text-[var(--color-text)]">
                {isEditing
                  ? 'Level information'
                  : 'Level details'}
              </h2>

              <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                {isEditing
                  ? 'Update the academic level information below.'
                  : 'Enter the name of the academic level you want to create.'}
              </p>
            </div>
          </div>
        </div>

        {/* Fields */}

        <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">

          {/* Name */}

          <div className="sm:col-span-2">
            <label
              htmlFor="level-name"
              className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
            >
              Level name <span className="text-red-500">*</span>
            </label>

            <input
              id="level-name"
              type="text"
              value={name}
              onChange={(event) =>
                setName(event.target.value)
              }
              placeholder="e.g. Primary"
              required
              minLength={2}
              maxLength={100}
              disabled={loading}
              className="h-11 w-full rounded-xl border border-[var(--color-border)] bg-transparent px-3.5 text-sm text-[var(--color-text)] outline-none transition placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[var(--color-primary-soft)] disabled:cursor-not-allowed disabled:opacity-60"
            />

            <p className="mt-1.5 text-xs text-[var(--color-text-muted)]">
              The name displayed throughout your school's academic management system.
            </p>
          </div>

          {/* Automatically generated code preview */}

          {!isEditing && (
            <div className="sm:col-span-2">
              <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-primary-soft)]/30 p-4">

                <div className="mb-2 flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[var(--color-primary)]" />

                  <span className="text-sm font-semibold text-[var(--color-text)]">
                    Generated level code
                  </span>

                  <span className="ml-auto rounded-full bg-[var(--color-primary-soft)] px-2.5 py-1 text-[10px] font-semibold text-[var(--color-primary)]">
                    AUTOMATIC
                  </span>
                </div>

                <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-3">
                  <span className="font-mono text-sm font-semibold tracking-wider text-[var(--color-text)]">
                    {generatedCode || 'CODE_PREVIEW'}
                  </span>
                </div>

                <p className="mt-2 text-xs leading-5 text-[var(--color-text-muted)]">
                  SchoolOS generates a unique code from the level name when you save. The preview may receive a suffix if the code already exists.
                </p>
              </div>
            </div>
          )}

          {/* Code editing */}

          {isEditing && (
            <div>
              <label
                htmlFor="level-code"
                className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
              >
                Code
              </label>

              <input
                id="level-code"
                type="text"
                value={code}
                onChange={(event) =>
                  setCode(
                    event.target.value
                      .toUpperCase()
                      .replace(/[^A-Z0-9_-]/g, ''),
                  )
                }
                placeholder="e.g. PRIMARY"
                required
                maxLength={50}
                disabled={loading}
                className="h-11 w-full rounded-xl border border-[var(--color-border)] bg-transparent px-3.5 text-sm font-medium uppercase text-[var(--color-text)] outline-none transition placeholder:normal-case placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[var(--color-primary-soft)] disabled:cursor-not-allowed disabled:opacity-60"
              />

              <p className="mt-1.5 text-xs text-[var(--color-text-muted)]">
                Unique technical identifier for this level.
              </p>
            </div>
          )}

          {/* Sequence editing */}

          {isEditing && (
            <div>
              <label
                htmlFor="level-sequence"
                className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
              >
                Display sequence
              </label>

              <input
                id="level-sequence"
                type="number"
                min={1}
                step={1}
                value={sequence}
                onChange={(event) =>
                  setSequence(event.target.value)
                }
                required
                disabled={loading}
                className="h-11 w-full rounded-xl border border-[var(--color-border)] bg-transparent px-3.5 text-sm text-[var(--color-text)] outline-none transition placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[var(--color-primary-soft)] disabled:cursor-not-allowed disabled:opacity-60"
              />

              <p className="mt-1.5 text-xs text-[var(--color-text-muted)]">
                Controls the display order of academic levels.
              </p>
            </div>
          )}

          {/* Automatic sequence information */}

          {!isEditing && (
            <div className="sm:col-span-2">
              <div className="flex items-start gap-3 rounded-xl border border-[var(--color-border)] p-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary-soft)]">
                  <Layers3 className="h-4 w-4 text-[var(--color-primary)]" />
                </div>

                <div>
                  <p className="text-sm font-semibold text-[var(--color-text)]">
                    Automatic display ordering
                  </p>

                  <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">
                    SchoolOS will automatically assign the next available display sequence when this level is created.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Active status */}

          <div className="sm:col-span-2">
            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-[var(--color-border)] p-4 transition hover:bg-[var(--color-primary-soft)]/40">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(event) =>
                  setIsActive(event.target.checked)
                }
                disabled={loading}
                className="h-4 w-4 rounded border-[var(--color-border)] accent-[var(--color-primary)]"
              />

              <span>
                <span className="block text-sm font-medium text-[var(--color-text)]">
                  Active level
                </span>

                <span className="mt-0.5 block text-xs text-[var(--color-text-muted)]">
                  Allow this level to be used when creating and managing classes.
                </span>
              </span>
            </label>
          </div>
        </div>

        {/* Actions */}

        <div className="flex flex-col-reverse gap-3 border-t border-[var(--color-border)] p-5 sm:flex-row sm:justify-end sm:p-6">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] px-5 text-sm font-semibold text-[var(--color-text-muted)] transition hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-text)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <ArrowLeft className="h-4 w-4" />
            Cancel
          </button>

          <button
            type="submit"
            disabled={
              loading ||
              name.trim().length < 2 ||
              (isEditing && !code.trim()) ||
              (!isEditing && !generatedCode)
            }
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Save className="h-4 w-4" />

            {loading
              ? 'Saving...'
              : isEditing
                ? 'Save changes'
                : 'Create level'}
          </button>
        </div>
      </div>
    </form>
  )
}