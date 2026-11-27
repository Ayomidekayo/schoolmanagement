import {
  BookOpen,
  Plus,
  SearchX,
} from "lucide-react";
import { motion } from "framer-motion";

interface AcademicSubjectEmptyStateProps {
  hasFilters?: boolean;
  onClearFilters?: () => void;
  onCreate?: () => void;
}

export default function AcademicSubjectEmptyState({
  hasFilters = false,
  onClearFilters,
  onCreate,
}: AcademicSubjectEmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.22,
        ease: "easeOut",
      }}
      className="
        rounded-2xl
        border border-[var(--color-border)]
        bg-[var(--color-surface)]
        px-5 py-12
        shadow-sm
        sm:px-8
      "
    >
      <div className="mx-auto flex max-w-md flex-col items-center text-center">
        <div
          className="
            flex h-14 w-14
            items-center justify-center
            rounded-2xl
            bg-[var(--color-primary-soft)]
            text-[var(--color-primary)]
          "
        >
          {hasFilters ? (
            <SearchX className="h-6 w-6" />
          ) : (
            <BookOpen className="h-6 w-6" />
          )}
        </div>

        <h3 className="
          mt-5
          text-base font-semibold
          text-[var(--color-text)]
        ">
          {hasFilters
            ? "No subjects found"
            : "No subjects yet"}
        </h3>

        <p className="
          mt-2
          text-sm leading-6
          text-[var(--color-text-muted)]
        ">
          {hasFilters
            ? "We couldn't find any subjects matching your current search or filters."
            : "Create your first subject to start organizing the academic structure of your school."}
        </p>

        <div className="
          mt-6
          flex w-full flex-col gap-2
          sm:w-auto sm:flex-row
        ">
          {hasFilters && onClearFilters && (
            <motion.button
              type="button"
              onClick={onClearFilters}
              whileTap={{ scale: 0.98 }}
              className="
                inline-flex h-10
                items-center justify-center
                rounded-xl
                border border-[var(--color-border)]
                px-4
                text-sm font-semibold
                text-[var(--color-text)]
                transition-colors
                hover:bg-[var(--color-primary-soft)]
                hover:text-[var(--color-primary)]
              "
            >
              Clear filters
            </motion.button>
          )}

          {!hasFilters && onCreate && (
            <motion.button
              type="button"
              onClick={onCreate}
              whileTap={{ scale: 0.98 }}
              className="
                inline-flex h-10
                items-center justify-center gap-2
                rounded-xl
                bg-[var(--color-primary)]
                px-4
                text-sm font-semibold
                text-white
                shadow-sm
                transition-all
                hover:opacity-90
                hover:shadow-md
                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-[var(--color-primary)]/30
              "
            >
              <Plus className="h-4 w-4" />
              Add Subject
            </motion.button>
          )}
        </div>
      </div>
    </motion.div>
  );
}