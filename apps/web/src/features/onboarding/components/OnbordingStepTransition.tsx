import { useEffect, useRef, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

interface OnboardingStepTransitionProps {
  step: number;
  children: ReactNode;
  className?: string;
}

/**
 * Wrap the conditional step content in OnboardingPage with this component.
 * It detects forward/backward movement and animates the step accordingly.
 */
export default function OnboardingStepTransition({
  step,
  children,
  className = "",
}: OnboardingStepTransitionProps) {
  const shouldReduceMotion = useReducedMotion();
  const previousStep = useRef(step);
  const direction = step >= previousStep.current ? 1 : -1;

  useEffect(() => {
    previousStep.current = step;
  }, [step]);

  const variants = {
    enter: (movement: number) => ({
      opacity: 0,
      x: shouldReduceMotion ? 0 : movement > 0 ? 18 : -18,
    }),
    center: {
      opacity: 1,
      x: 0,
    },
    exit: (movement: number) => ({
      opacity: 0,
      x: shouldReduceMotion ? 0 : movement > 0 ? -18 : 18,
    }),
  };

  return (
    <div className={`min-w-0 overflow-hidden ${className}`}>
      <AnimatePresence mode="wait" initial={false} custom={direction}>
        <motion.div
          key={step}
          custom={direction}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{
            duration: shouldReduceMotion ? 0 : 0.24,
            ease: "easeInOut",
          }}
          className="w-full min-w-0"
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
