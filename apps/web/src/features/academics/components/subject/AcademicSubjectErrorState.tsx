import {
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { motion } from "framer-motion";

interface AcademicSubjectErrorStateProps {
  message?: string;
  onRetry: () => void;
}

export default function AcademicSubjectErrorState({
  message = "Unable to load subjects. Please try again.",
  onRetry,
}: AcademicSubjectErrorStateProps) {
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
        border border-red-500/15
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
            bg-red-500/10
            text-red-500
          "
        >
          <AlertCircle className="h-6 w-6" />
        </div>

        <h3 className="
          mt-5
          text-base font-semibold
          text-[var(--color-text)]
        ">
          Something went wrong
        </h3>

        <p className="
          mt-2
          text-sm leading-6
          text-[var(--color-text-muted)]
        ">
          {message}
        </p>

        <motion.button
          type="button"
          onClick={onRetry}
          whileTap={{ scale: 0.98 }}
          className="
            mt-6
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
          <RefreshCw className="h-4 w-4" />
          Try again
        </motion.button>
      </div>
    </motion.div>
  );
}