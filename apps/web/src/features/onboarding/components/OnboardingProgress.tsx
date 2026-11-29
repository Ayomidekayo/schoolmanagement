import { motion, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";

interface OnboardingProgressProps {
  currentStep: number;
  steps: string[];
}

export default function OnboardingProgress({
  currentStep,
  steps,
}: OnboardingProgressProps) {
  const shouldReduceMotion = useReducedMotion();
  const totalSteps = Math.max(steps.length, 1);
  const safeCurrentStep = Math.min(Math.max(currentStep, 1), totalSteps);
  const activeLabel = steps[safeCurrentStep - 1] ?? "Setup";
  const progress = (safeCurrentStep / totalSteps) * 100;

  return (
    <nav className="w-full min-w-0" aria-label="Onboarding progress">
      {/* Compact layout for phones and tablets */}
      <div className="rounded-2xl border border-[#e9e3d8] bg-white p-4 shadow-[0_4px_18px_rgba(23,54,83,0.04)] lg:hidden sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-[#a77d3d]">
              Your setup progress
            </p>
            <motion.p
              key={activeLabel}
              initial={shouldReduceMotion ? false : { opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
              className="mt-1 truncate text-sm font-bold text-[#173653] sm:text-base"
              aria-live="polite"
            >
              {activeLabel}
            </motion.p>
          </div>
          <div className="shrink-0 rounded-xl bg-[#f5f0e7] px-3 py-2 text-right">
            <p className="text-sm font-bold tabular-nums text-[#173653]">
              {String(safeCurrentStep).padStart(2, "0")}
              <span className="mx-1 text-[#b7a98f]">/</span>
              {String(totalSteps).padStart(2, "0")}
            </p>
            <p className="text-[9px] font-semibold uppercase tracking-wider text-[#94764b]">
              Steps
            </p>
          </div>
        </div>

        <div
          className="mt-4 h-2 overflow-hidden rounded-full bg-[#eeeae2]"
          role="progressbar"
          aria-label="Onboarding completion"
          aria-valuemin={0}
          aria-valuemax={totalSteps}
          aria-valuenow={safeCurrentStep}
          aria-valuetext={`Step ${safeCurrentStep} of ${totalSteps}: ${activeLabel}`}
        >
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-[#173653] via-[#294c67] to-[#d5ad63]"
            initial={false}
            animate={{ width: `${progress}%` }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.45, ease: "easeInOut" }}
          />
        </div>

        <div className="mt-2 flex items-center justify-between gap-2 text-[10px] font-medium text-[#899199]">
          <span>{safeCurrentStep === totalSteps ? "Final step" : "In progress"}</span>
          <span className="tabular-nums">{Math.round(progress)}% complete</span>
        </div>
      </div>

      {/* Full stepper for desktop */}
      <div className="hidden items-start lg:flex">
        {steps.map((label, index) => {
          const stepNumber = index + 1;
          const isActive = safeCurrentStep === stepNumber;
          const isCompleted = safeCurrentStep > stepNumber;

          return (
            <div
              key={`${stepNumber}-${label}`}
              className="flex min-w-0 flex-1 items-start"
            >
              <div className="flex min-w-0 flex-col items-center text-center">
                <motion.div
                  initial={false}
                  animate={{
                    scale: isActive ? 1.06 : 1,
                    backgroundColor: isCompleted || isActive ? "#173653" : "#ffffff",
                    borderColor: isCompleted || isActive ? "#173653" : "#dedbd4",
                    color: isCompleted || isActive ? "#ffffff" : "#9ca3af",
                  }}
                  transition={{ duration: shouldReduceMotion ? 0 : 0.22 }}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold shadow-sm"
                  aria-current={isActive ? "step" : undefined}
                >
                  {isCompleted ? (
                    <Check className="h-4 w-4" strokeWidth={2.8} />
                  ) : (
                    stepNumber
                  )}
                </motion.div>
                <span
                  className={[
                    "mt-2 max-w-[112px] break-words text-[11px] font-semibold leading-4",
                    isActive || isCompleted ? "text-[#173653]" : "text-[#a0a5a8]",
                  ].join(" ")}
                >
                  {label}
                </span>
              </div>

              {index < steps.length - 1 && (
                <div className="mx-2 mt-[19px] h-[2px] min-w-3 flex-1 overflow-hidden rounded-full bg-[#e9e5dc] xl:mx-4">
                  <motion.div
                    className="h-full rounded-full bg-[#d5ad63]"
                    initial={false}
                    animate={{ width: isCompleted ? "100%" : "0%" }}
                    transition={{ duration: shouldReduceMotion ? 0 : 0.35, ease: "easeOut" }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </nav>
  );
}
