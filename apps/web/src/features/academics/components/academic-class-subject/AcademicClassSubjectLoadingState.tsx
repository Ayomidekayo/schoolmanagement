import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";

export default function AcademicClassSubjectLoadingState() {
  return (
    <div className="space-y-4">
      {/* Desktop/tablet skeleton */}
      <div className="hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm lg:block">
        <div className="overflow-hidden">
          <div className="grid grid-cols-[1.4fr_1.2fr_1.2fr_0.8fr_0.8fr_140px] gap-4 border-b border-[var(--color-border)] px-5 py-4">
            {Array.from({ length: 6 }).map(
              (_, index) => (
                <div
                  key={index}
                  className="h-3 animate-pulse rounded bg-[var(--color-primary-soft)]"
                />
              ),
            )}
          </div>

          {Array.from({ length: 6 }).map(
            (_, rowIndex) => (
              <div
                key={rowIndex}
                className="grid grid-cols-[1.4fr_1.2fr_1.2fr_0.8fr_0.8fr_140px] items-center gap-4 border-b border-[var(--color-border)] px-5 py-5 last:border-b-0"
              >
                {Array.from({ length: 6 }).map(
                  (_, columnIndex) => (
                    <div
                      key={columnIndex}
                      className={`h-4 animate-pulse rounded bg-[var(--color-primary-soft)] ${
                        columnIndex === 5
                          ? "w-24"
                          : "w-full"
                      }`}
                    />
                  ),
                )}
              </div>
            ),
          )}
        </div>
      </div>

      {/* Mobile/tablet skeleton cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:hidden">
        {Array.from({ length: 6 }).map(
          (_, index) => (
            <motion.div
              key={index}
              initial={{
                opacity: 0.5,
              }}
              animate={{
                opacity: 1,
              }}
              transition={{
                duration: 0.8,
                repeat: Infinity,
                repeatType: "reverse",
              }}
              className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex min-w-0 flex-1 gap-3">
                  <div className="h-11 w-11 shrink-0 rounded-xl bg-[var(--color-primary-soft)]" />

                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="h-4 w-2/3 rounded bg-[var(--color-primary-soft)]" />

                    <div className="h-3 w-1/3 rounded bg-[var(--color-primary-soft)]" />
                  </div>
                </div>

                <div className="h-6 w-16 rounded-full bg-[var(--color-primary-soft)]" />
              </div>

              <div className="mt-5 space-y-3">
                <div className="h-10 rounded-xl bg-[var(--color-primary-soft)]" />

                <div className="h-10 rounded-xl bg-[var(--color-primary-soft)]" />
              </div>

              <div className="mt-5 flex gap-2">
                <div className="h-9 flex-1 rounded-xl bg-[var(--color-primary-soft)]" />

                <div className="h-9 w-10 rounded-xl bg-[var(--color-primary-soft)]" />
              </div>
            </motion.div>
          ),
        )}
      </div>

      <div className="flex items-center justify-center gap-2 py-2 text-xs text-[var(--color-text-muted)]">
        <Loader2 className="h-4 w-4 animate-spin text-[var(--color-primary)]" />

        Loading subject assignments...
      </div>
    </div>
  );
}