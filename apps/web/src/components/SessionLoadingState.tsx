import { motion } from "framer-motion";
import { itemVariants } from "../lib/animations";



export default function SessionLoadingState() {
  return (
    <motion.div
      variants={itemVariants}
      initial="hidden"
      animate="show"
      className="grid gap-3 md:grid-cols-2 xl:grid-cols-3"
    >
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="h-48 animate-pulse rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]"
        />
      ))}
    </motion.div>
  );
}