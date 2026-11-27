import { AlertCircle, RefreshCw } from 'lucide-react'
import { motion } from 'framer-motion'

import { itemVariants } from '../../../../lib/animations'

interface SessionErrorStateProps {
  onRetry: () => void
}

export default function SessionErrorState({ onRetry }: SessionErrorStateProps) {
  return (
    <motion.div
      variants={itemVariants}
      initial="hidden"
      animate="show"
      className="rounded-2xl border border-red-200 bg-[var(--color-surface)] px-5 py-12 text-center dark:border-red-900/50"
    >
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 dark:bg-red-950/30">
        <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
      </div>

      <h3 className="mt-4 text-base font-bold text-[var(--color-text)]">
        Unable to load sessions
      </h3>

      <p className="mx-auto mt-1.5 max-w-md text-sm text-[var(--color-text-muted)]">
        Something went wrong while loading the academic sessions. Please try
        again.
      </p>

      <button
        type="button"
        onClick={onRetry}
        className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--color-border)] px-4 text-sm font-semibold text-[var(--color-text)] transition hover:bg-[var(--color-primary-soft)]"
      >
        <RefreshCw className="h-4 w-4" />
        Try again
      </button>
    </motion.div>
  )
}
