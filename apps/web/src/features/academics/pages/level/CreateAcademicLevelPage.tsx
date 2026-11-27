import {
  ChevronLeft,
  Layers3,
} from 'lucide-react'
import { motion, type Variants } from 'framer-motion'
import { useNavigate } from 'react-router-dom'

import AcademicLevelForm from '../../components/level/AcademicLevelForm'

import {
  useCreateAcademicLevel,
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

export default function CreateAcademicLevelPage() {
  const navigate = useNavigate()

  const createMutation =
    useCreateAcademicLevel()

  async function handleSubmit(
    input: CreateAcademicLevelInput,
  ) {
    const response =
      await createMutation.mutateAsync(input)

    if (response.success) {
      navigate('/academics/levels')
    }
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
              Create Academic Level
            </h1>

            <p className="mt-1.5 max-w-2xl text-sm leading-6 text-[var(--color-text-muted)]">
              Add a new academic level to your
              school's academic structure.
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
          loading={createMutation.isPending}
          onSubmit={handleSubmit}
          onCancel={() =>
            navigate('/academics/levels')
          }
        />
      </motion.div>
    </div>
  )
}