import {
  ArrowLeft,
  BookOpen,
  Layers3,
  Pencil,
  Users,
} from 'lucide-react'
import {
  motion,
  type Variants,
} from 'framer-motion'
import { useNavigate, useParams } from 'react-router-dom'

import {
  useAcademicLevelById,
} from '../../hooks/academic-level.hooks'

const itemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 10,
  },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.28,
      ease: 'easeOut',
    },
  },
}

export default function AcademicLevelDetailsPage() {
  const navigate = useNavigate()

  const { id = '' } = useParams<{
    id: string
  }>()

  const {
    data: level,
    isLoading,
    isError,
    refetch,
  } = useAcademicLevelById(id)

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-[1200px] space-y-5">
        <div className="animate-pulse space-y-5">
          <div className="h-5 w-32 rounded bg-[var(--color-border)]" />

          <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
            <div className="h-8 w-64 rounded bg-[var(--color-border)]" />

            <div className="mt-3 h-4 w-80 max-w-full rounded bg-[var(--color-border)]" />

            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              <div className="h-24 rounded-xl bg-[var(--color-border)]" />
              <div className="h-24 rounded-xl bg-[var(--color-border)]" />
              <div className="h-24 rounded-xl bg-[var(--color-border)]" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (isError || !level) {
    return (
      <div className="mx-auto flex w-full max-w-[700px] flex-col items-center justify-center rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-16 text-center shadow-sm">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10">
          <Layers3 className="h-5 w-5 text-red-500" />
        </div>

        <h2 className="mt-4 text-base font-semibold text-[var(--color-text)]">
          Unable to load academic level
        </h2>

        <p className="mt-1 max-w-md text-sm text-[var(--color-text-muted)]">
          We couldn't load this academic level.
          Please try again.
        </p>

        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => refetch()}
            className="h-10 rounded-xl bg-[var(--color-primary)] px-4 text-sm font-semibold text-white transition hover:opacity-90"
          >
            Try again
          </button>

          <button
            type="button"
            onClick={() =>
              navigate('/academics/levels')
            }
            className="h-10 rounded-xl border border-[var(--color-border)] px-4 text-sm font-semibold text-[var(--color-text-muted)] transition hover:bg-[var(--color-primary-soft)]"
          >
            Back to levels
          </button>
        </div>
      </div>
    )
  }

  const classCount = level._count?.classes ?? 0

  return (
    <div className="mx-auto w-full max-w-[1200px] space-y-5">
      {/* Back */}

      <motion.div
        variants={itemVariants}
        initial="hidden"
        animate="show"
      >
        <button
          type="button"
          onClick={() =>
            navigate('/academics/levels')
          }
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-text-muted)] transition hover:text-[var(--color-text)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Academic Levels
        </button>
      </motion.div>

      {/* Header */}

      <motion.section
        variants={itemVariants}
        initial="hidden"
        animate="show"
        className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm sm:p-6"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-primary-soft)]">
              <Layers3 className="h-6 w-6 text-[var(--color-primary)]" />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
                  {level.name}
                </h1>

                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                    level.isActive
                      ? 'bg-emerald-500/10 text-emerald-600'
                      : 'bg-red-500/10 text-red-600'
                  }`}
                >
                  {level.isActive
                    ? 'Active'
                    : 'Inactive'}
                </span>
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-[var(--color-primary-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--color-primary)]">
                  {level.code}
                </span>

                <span className="text-sm text-[var(--color-text-muted)]">
                  Sequence {level.sequence}
                </span>
              </div>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--color-text-muted)]">
                Manage classes and academic structure
                under this level.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              navigate(
                `/academics/levels/${level.id}/edit`,
              )
            }
            className="inline-flex h-10 w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] px-4 text-sm font-semibold text-[var(--color-text-muted)] transition hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-text)] sm:w-auto"
          >
            <Pencil className="h-4 w-4" />
            Edit level
          </button>
        </div>

        {/* Summary */}

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-[var(--color-border)] p-4">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-[var(--color-primary)]" />

              <span className="text-xs font-medium text-[var(--color-text-muted)]">
                Classes
              </span>
            </div>

            <p className="mt-2 text-2xl font-bold text-[var(--color-text)]">
              {classCount}
            </p>
          </div>

          <div className="rounded-xl border border-[var(--color-border)] p-4">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-[var(--color-primary)]" />

              <span className="text-xs font-medium text-[var(--color-text-muted)]">
                Status
              </span>
            </div>

            <p className="mt-2 text-base font-bold text-[var(--color-text)]">
              {level.isActive
                ? 'Available'
                : 'Inactive'}
            </p>
          </div>

          <div className="rounded-xl border border-[var(--color-border)] p-4">
            <div className="flex items-center gap-2">
              <Layers3 className="h-4 w-4 text-[var(--color-primary)]" />

              <span className="text-xs font-medium text-[var(--color-text-muted)]">
                Sequence
              </span>
            </div>

            <p className="mt-2 text-2xl font-bold text-[var(--color-text)]">
              #{level.sequence}
            </p>
          </div>
        </div>
      </motion.section>

      {/* Classes */}

      <motion.section
        variants={itemVariants}
        initial="hidden"
        animate="show"
        className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm"
      >
        <div className="flex flex-col gap-3 border-b border-[var(--color-border)] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <h2 className="text-base font-semibold text-[var(--color-text)]">
              Classes
            </h2>

            <p className="mt-1 text-sm text-[var(--color-text-muted)]">
              Classes configured under {level.name}.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              navigate(
                `/academics/classes/new?levelId=${level.id}`,
              )
            }
            className="inline-flex h-10 w-full items-center justify-center rounded-xl bg-[var(--color-primary)] px-4 text-sm font-semibold text-white transition hover:opacity-90 sm:w-auto"
          >
            Add class
          </button>
        </div>

        <div className="p-5 sm:p-6">
          {classCount === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--color-border)] px-6 py-12 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--color-primary-soft)]">
                <BookOpen className="h-5 w-5 text-[var(--color-primary)]" />
              </div>

              <h3 className="mt-4 text-sm font-semibold text-[var(--color-text)]">
                No classes yet
              </h3>

              <p className="mt-1 max-w-md text-sm text-[var(--color-text-muted)]">
                Create the first class under this
                academic level.
              </p>

              <button
                type="button"
                onClick={() =>
                  navigate(
                    `/academics/classes/new?levelId=${level.id}`,
                  )
                }
                className="mt-4 h-10 rounded-xl border border-[var(--color-border)] px-4 text-sm font-semibold text-[var(--color-text)] transition hover:bg-[var(--color-primary-soft)]"
              >
                Create class
              </button>
            </div>
          ) : (
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-primary-soft)]/30 p-4">
              <p className="text-sm font-medium text-[var(--color-text)]">
                {classCount}{' '}
                {classCount === 1
                  ? 'class'
                  : 'classes'}{' '}
                configured
              </p>

              <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">
                The class list will be displayed here
                once the Academic Class module is
                connected.
              </p>

              <button
                type="button"
                onClick={() =>
                  navigate(
                    `/academics/classes?levelId=${level.id}`,
                  )
                }
                className="mt-3 inline-flex h-9 items-center rounded-lg border border-[var(--color-border)] px-3 text-xs font-semibold text-[var(--color-text)] transition hover:bg-[var(--color-surface)]"
              >
                View classes
              </button>
            </div>
          )}
        </div>
      </motion.section>
    </div>
  )
}