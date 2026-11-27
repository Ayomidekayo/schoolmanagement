import {
  Check,
  ClipboardCheck,
  Info,
} from "lucide-react";

import type {
  AcademicTemplateTerm,
} from "../types/onboarding.types";

interface CurrentTermStepProps {
  terms: AcademicTemplateTerm[];
  selectedCode: string;
  onChange: (code: string) => void;
}

export default function CurrentTermStep({
  terms,
  selectedCode,
  onChange,
}: CurrentTermStepProps) {
  return (
    <section>
      {/* Header */}
      <div className="mb-8">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
          <ClipboardCheck className="h-6 w-6" />
        </div>

        <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
          Select your current term
        </h2>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          Select the academic term your school is
          currently in. You can configure the exact
          term dates later.
        </p>
      </div>

      {/* Terms */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {terms.map((term) => {
          const selected =
            selectedCode === term.code;

          return (
            <button
              key={term.id}
              type="button"
              onClick={() => onChange(term.code)}
              className={[
                "group rounded-2xl border p-5 text-left transition-all duration-200",
                selected
                  ? "border-blue-500 bg-blue-50 ring-4 ring-blue-500/10"
                  : "border-slate-200 bg-white hover:border-blue-200 hover:bg-slate-50 hover:shadow-sm",
              ].join(" ")}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div
                    className={[
                      "flex h-10 w-10 items-center justify-center rounded-xl text-sm font-bold",
                      selected
                        ? "bg-blue-600 text-white"
                        : "bg-slate-100 text-slate-600",
                    ].join(" ")}
                  >
                    {term.sequence}
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      {term.name}
                    </h3>

                    <p className="mt-1 text-xs text-slate-400">
                      Academic term {term.sequence}
                    </p>
                  </div>
                </div>

                {selected && (
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white">
                    <Check className="h-4 w-4" />
                  </div>
                )}
              </div>

              {selected && (
                <p className="mt-4 text-xs font-medium text-blue-700">
                  This will be your current term.
                </p>
              )}
            </button>
          );
        })}
      </div>

      {/* Information */}
      <div className="mt-6 flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-slate-500 shadow-sm">
          <Info className="h-4 w-4" />
        </div>

        <div>
          <p className="text-sm font-semibold text-slate-800">
            You can configure term dates later
          </p>

          <p className="mt-1 text-xs leading-5 text-slate-500">
            SchoolOS will create the terms from your
            selected academic template. You do not need
            to know the exact dates to complete
            onboarding.
          </p>
        </div>
      </div>
    </section>
  );
}