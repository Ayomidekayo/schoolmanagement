import {
  ChevronLeft,
  Layers3,
} from 'lucide-react'
import {
  motion,
  type Variants,
} from 'framer-motion'
import { useNavigate, useParams } from 'react-router-dom'

import AcademicLevelForm from '../../components/level/AcademicLevelForm'

import {
  useAcademicLevelById,
  useUpdateAcademicLevel,
} from '../../hooks/academic-level.hooks'

import type {
  CreateAcademicLevelInput,
} from '../../types/academic-level.types'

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

export default function EditAcademicLevelPage() {
  const navigate = useNavigate()

  const { id = '' } = useParams<{
    id: string
  }>()

  const {
    data,
    isLoading,
    isError,
    refetch,
  } = useAcademicLevelById(id)

  const updateMutation =
    useUpdateAcademicLevel()

  async function handleSubmit(
    input: CreateAcademicLevelInput,
  ) {
    if (!id) return

    const response =
      await updateMutation.mutateAsync({
        id,
        input: {
          name: input.name,
          code: input.code,
          sequence: input.sequence,
          isActive: input.isActive,
        },
      })

    if (response.success) {
      navigate('/academics/levels')
    }
  }

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-[1000px]">
        <div className="animate-pulse space-y-5">
          <div className="h-5 w-32 rounded bg-[var(--color-border)]" />

          <div>
            <div className="h-8 w-64 rounded bg-[var(--color-border)]" />

            <div className="mt-3 h-4 w-96 max-w-full rounded bg-[var(--color-border)]" />
          </div>

          <div className="h-[400px] rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]" />
        </div>
      </div>
    )
  }

  if (isError || !data) {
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

        <div className="mt-5 flex gap-2">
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
            Back
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-[1000px] space-y-5">
      {/* Header */}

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
          className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-text-muted)] transition hover:text-[var(--color-text)]"
        >
          <ChevronLeft className="h-4 w-4" />
          Academic Levels
        </button>

        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)]">
            <Layers3 className="h-5 w-5 text-[var(--color-primary)]" />
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)]">
              Academics
            </p>

            <h1 className="mt-1 text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
              Edit Academic Level
            </h1>

            <p className="mt-1.5 max-w-2xl text-sm leading-6 text-[var(--color-text-muted)]">
              Update the information for{' '}
              <span className="font-semibold text-[var(--color-text)]">
                {data.name}
              </span>
              .
            </p>
          </div>
        </div>
      </motion.div>

      {/* Form */}

      <motion.div
        variants={itemVariants}
        initial="hidden"
        animate="show"
      >
        <AcademicLevelForm
          academicLevel={data}
          loading={updateMutation.isPending}
          onSubmit={handleSubmit}
          onCancel={() =>
            navigate('/academics/levels')
          }
        />
      </motion.div>
    </div>
  )
}