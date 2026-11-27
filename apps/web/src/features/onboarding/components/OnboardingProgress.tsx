import {
  Check,
} from "lucide-react";

interface OnboardingProgressProps {
  currentStep: number;
  steps: string[];
}

export default function OnboardingProgress({
  currentStep,
  steps,
}: OnboardingProgressProps) {
  return (
    <div className="w-full">
      <div className="flex items-center">
        {steps.map((label, index) => {
          const stepNumber = index + 1;
          const isActive = currentStep === stepNumber;
          const isCompleted = currentStep > stepNumber;

          return (
            <div
              key={label}
              className="flex min-w-0 flex-1 items-center"
            >
              {/* Step */}
              <div className="flex shrink-0 flex-col items-center">
                <div
                  className={[
                    "flex h-10 w-10 items-center justify-center rounded-full border-2",
                    "text-sm font-bold transition-all duration-300",
                    isCompleted
                      ? "border-blue-600 bg-blue-600 text-white shadow-md shadow-blue-100"
                      : isActive
                        ? "border-blue-600 bg-white text-blue-600 shadow-md shadow-blue-100"
                        : "border-slate-200 bg-white text-slate-400",
                  ].join(" ")}
                >
                  {isCompleted ? (
                    <Check
                      className="h-4 w-4"
                      strokeWidth={2.5}
                    />
                  ) : (
                    stepNumber
                  )}
                </div>

                <span
                  className={[
                    "mt-2 hidden text-xs font-semibold transition-colors duration-300 sm:block",
                    isActive || isCompleted
                      ? "text-slate-900"
                      : "text-slate-400",
                  ].join(" ")}
                >
                  {label}
                </span>
              </div>

              {/* Connector */}
              {index < steps.length - 1 && (
                <div className="mx-2 mb-5 h-[2px] flex-1 overflow-hidden rounded-full bg-slate-200 sm:mx-4">
                  <div
                    className={[
                      "h-full rounded-full bg-blue-600 transition-all duration-500 ease-out",
                      isCompleted
                        ? "w-full"
                        : "w-0",
                    ].join(" ")}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Mobile step label */}
      <div className="mt-3 text-center sm:hidden">
        <p className="text-xs font-semibold text-blue-600">
          Step {currentStep} of {steps.length}
        </p>

        <p className="mt-0.5 text-sm font-medium text-slate-900">
          {steps[currentStep - 1]}
        </p>
      </div>
    </div>
  );
}