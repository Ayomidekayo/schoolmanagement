import { CalendarDays, Plus, SearchX } from 'lucide-react'
import { motion } from 'framer-motion'

import { itemVariants } from '../../../../lib/animations'

interface SessionEmptyStateProps {
  hasSearch: boolean
  onCreate: () => void
}

export default function SessionEmptyState({
  hasSearch,
  onCreate,
}: SessionEmptyStateProps) {
  return (
    <motion.div
      variants={itemVariants}
      initial="hidden"
      animate="show"
      className="rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-12 text-center sm:py-16"
    >
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-primary-soft)]">
        {hasSearch ? (
          <SearchX className="h-5 w-5 text-[var(--color-primary)]" />
        ) : (
          <CalendarDays className="h-5 w-5 text-[var(--color-primary)]" />
        )}
      </div>

      <h3 className="mt-4 text-base font-bold text-[var(--color-text)]">
        {hasSearch ? 'No sessions found' : 'No academic sessions yet'}
      </h3>

      <p className="mx-auto mt-1.5 max-w-md text-sm leading-6 text-[var(--color-text-muted)]">
        {hasSearch
          ? 'Try adjusting your search or filter to find another academic session.'
          : "Create your school's first academic session to start managing terms and academic periods."}
      </p>

      {!hasSearch && (
        <button
          type="button"
          onClick={onCreate}
          className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 text-sm font-semibold text-white transition hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          Create session
        </button>
      )}
    </motion.div>
  )
}
