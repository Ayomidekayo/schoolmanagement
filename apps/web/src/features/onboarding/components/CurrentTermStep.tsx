import { motion, useReducedMotion } from "framer-motion";
import {
  Check,
  ClipboardCheck,
  Info,
  Sparkles,
} from "lucide-react";

import type { AcademicTemplateTerm } from "../types/onboarding.types";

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
  const shouldReduceMotion = useReducedMotion();
  const selectedTerm = terms.find((term) => term.code === selectedCode);

  return (
    <motion.section
      initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: shouldReduceMotion ? 0 : 0.35, ease: "easeOut" }}
      className="mx-auto w-full min-w-0"
      aria-labelledby="current-term-heading"
    >
      <div className="mb-6 flex items-start gap-3 sm:mb-8 sm:gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#173653] text-[#f5f0e7] shadow-lg shadow-[#173653]/15 sm:h-12 sm:w-12">
          <ClipboardCheck className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={1.8} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="mb-1.5 inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#a77d3d] sm:text-[11px]">
            <Sparkles className="h-3.5 w-3.5" />
            Academic calendar
          </div>
          <h2
            id="current-term-heading"
            className="text-xl font-bold tracking-tight text-[#173653] sm:text-2xl"
          >
            Select your current term
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#66727d] sm:text-[15px]">
            Choose the term your school is currently running. This helps
            SchoolOS set the right starting point for attendance, assessments
            and academic activities.
          </p>
        </div>
      </div>

      {terms.length === 0 ? (
        <div className="rounded-2xl border border-[#e9e3d8] bg-white p-5 text-sm text-[#66727d] sm:p-6">
          No academic terms were returned by the selected template. Go back and
          choose another template, or contact your platform administrator.
        </div>
      ) : (
        <>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-medium text-[#78818a]">
              {terms.length} {terms.length === 1 ? "term" : "terms"} available
            </p>
            {selectedTerm && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e8dfcf] bg-[#f8f5ee] px-3 py-1.5 text-[11px] font-semibold text-[#8e6b35]">
                <Check className="h-3.5 w-3.5" />
                {selectedTerm.name} selected
              </span>
            )}
          </div>

          <div className="grid min-w-0 grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-3 lg:gap-4">
            {terms
              .slice()
              .sort((a, b) => a.sequence - b.sequence)
              .map((term, index) => {
                const selected = selectedCode === term.code;

                return (
                  <motion.button
                    key={term.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onChange(term.code)}
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: shouldReduceMotion ? 0 : 0.28,
                      delay: shouldReduceMotion ? 0 : Math.min(index * 0.045, 0.18),
                    }}
                    whileHover={shouldReduceMotion ? undefined : { y: -3 }}
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.985 }}
                    className={[
                      "group relative flex min-h-[116px] min-w-0 flex-col justify-between overflow-hidden rounded-2xl border p-4 text-left outline-none transition-colors duration-200 sm:min-h-[132px] sm:p-5",
                      "focus-visible:ring-4 focus-visible:ring-[#d5ad63]/25",
                      selected
                        ? "border-[#c49a57] bg-[#fbf7ee] shadow-[0_8px_24px_rgba(23,54,83,0.08)]"
                        : "border-[#e8e3da] bg-white hover:border-[#cfc1a8] hover:bg-[#fffdfa]",
                    ].join(" ")}
                  >
                    <div className="pointer-events-none absolute -right-9 -top-9 h-24 w-24 rounded-full bg-[#d5ad63]/10 blur-2xl" />

                    <div className="relative flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div
                          className={[
                            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold transition-colors",
                            selected
                              ? "bg-[#173653] text-[#f5f0e7]"
                              : "bg-[#f2f0eb] text-[#62717e] group-hover:bg-[#f5f0e7] group-hover:text-[#173653]",
                          ].join(" ")}
                        >
                          {String(term.sequence).padStart(2, "0")}
                        </div>
                        <div className="min-w-0">
                          <h3 className="break-words text-sm font-bold text-[#173653] sm:text-[15px]">
                            {term.name}
                          </h3>
                          <p className="mt-1 text-xs text-[#879099]">
                            Academic term {term.sequence}
                          </p>
                        </div>
                      </div>

                      <div
                        className={[
                          "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors",
                          selected
                            ? "border-[#173653] bg-[#173653] text-white"
                            : "border-[#dedbd4] bg-white text-transparent",
                        ].join(" ")}
                      >
                        <Check className="h-3.5 w-3.5" strokeWidth={2.7} />
                      </div>
                    </div>

                    <div className="relative mt-4 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-[#8a939a]">
                        {selected ? "Current term" : "Choose this term"}
                      </span>
                      {selected && (
                        <span className="h-1.5 w-1.5 rounded-full bg-[#d5ad63]" />
                      )}
                    </div>
                  </motion.button>
                );
              })}
          </div>
        </>
      )}

      <div className="mt-5 flex items-start gap-3 rounded-2xl border border-[#e9e3d8] bg-white/80 p-4 sm:mt-6 sm:p-5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#f5f0e7] text-[#9a743b]">
          <Info className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[#29445b]">
            You can configure term dates later
          </p>
          <p className="mt-1 text-xs leading-5 text-[#78818a] sm:text-sm">
            SchoolOS creates the terms from your selected academic template.
            You can add exact start and end dates after onboarding, so you do
            not need every date at this stage.
          </p>
        </div>
      </div>
    </motion.section>
  );
}
