import { motion } from "framer-motion";

const skeletonVariants = {
  hidden: {
    opacity: 0,
  },

  visible: {
    opacity: 1,
    transition: {
      duration: 0.2,
    },
  },
};

export default function AcademicSubjectLoadingState() {
  return (
    <motion.div
      variants={skeletonVariants}
      initial="hidden"
      animate="visible"
      className="
        grid grid-cols-1 gap-4
        sm:grid-cols-2
        lg:grid-cols-3
        xl:grid-cols-4
      "
      aria-label="Loading subjects"
    >
      {Array.from({ length: 8 }).map((_, index) => (
        <div
          key={index}
          className="
            rounded-2xl
            border border-[var(--color-border)]
            bg-[var(--color-surface)]
            p-4
            shadow-sm
          "
        >
          {/* HEADER SKELETON */}
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1 space-y-3">
              <div
                className="
                  h-4 w-32
                  animate-pulse
                  rounded-md
                  bg-[var(--color-primary-soft)]
                "
              />

              <div
                className="
                  h-6 w-16
                  animate-pulse
                  rounded-lg
                  bg-[var(--color-primary-soft)]
                "
              />
            </div>

            <div
              className="
                h-10 w-10 shrink-0
                animate-pulse
                rounded-xl
                bg-[var(--color-primary-soft)]
              "
            />
          </div>

          {/* DESCRIPTION SKELETON */}
          <div className="mt-4 space-y-2">
            <div
              className="
                h-3 w-full
                animate-pulse
                rounded
                bg-[var(--color-primary-soft)]
              "
            />

            <div
              className="
                h-3 w-3/4
                animate-pulse
                rounded
                bg-[var(--color-primary-soft)]
              "
            />
          </div>

          {/* METRICS SKELETON */}
          <div className="mt-4 grid grid-cols-2 gap-2">
            <div
              className="
                h-16
                animate-pulse
                rounded-xl
                bg-[var(--color-primary-soft)]/50
              "
            />

            <div
              className="
                h-16
                animate-pulse
                rounded-xl
                bg-[var(--color-primary-soft)]/30
              "
            />
          </div>

          {/* ACTIONS SKELETON */}
          <div
            className="
              mt-4
              flex gap-2
              border-t border-[var(--color-border)]
              pt-4
            "
          >
            <div
              className="
                h-10 flex-1
                animate-pulse
                rounded-xl
                bg-[var(--color-primary-soft)]
              "
            />

            <div
              className="
                h-10 w-10
                animate-pulse
                rounded-xl
                bg-[var(--color-primary-soft)]
              "
            />

            <div
              className="
                h-10 w-10
                animate-pulse
                rounded-xl
                bg-[var(--color-primary-soft)]
              "
            />
          </div>
        </div>
      ))}
    </motion.div>
  );
}