import {
  Check,
  ChevronRight,
  Globe2,
  GraduationCap,
  School2,
} from "lucide-react";

import type { AcademicTemplate } from "../types/onboarding.types";

/**
 * The template API should return its suggested programs alongside
 * levels and terms. Keeping this optional makes the selector compatible
 * with templates that do not define department/program suggestions.
 */
type AcademicTemplateWithPrograms = AcademicTemplate & {
  programs?: Array<{
    id?: string;
    name: string;
    code: string;
    sequence?: number;
  }>;
};

interface AcademicTemplateStepProps {
  templates: AcademicTemplate[];
  loading: boolean;
  selectedCode: string;
  onChange: (code: string) => void;
}

export default function AcademicTemplateStep({
  templates,
  loading,
  selectedCode,
  onChange,
}: AcademicTemplateStepProps) {
  if (loading) {
    return (
      <div className="py-16">
        <div className="flex flex-col items-center justify-center text-center">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
          </div>

          <h3 className="text-sm font-semibold text-slate-900">
            Loading academic structures
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Preparing the available templates for your school.
          </p>
        </div>
      </div>
    );
  }

  if (templates.length === 0) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
        <h3 className="font-semibold text-amber-900">
          No academic templates available
        </h3>

        <p className="mt-1 text-sm leading-6 text-amber-700">
          There are currently no active academic structures available.
          Please contact your administrator.
        </p>
      </div>
    );
  }

  const templatesWithPrograms =
    templates as AcademicTemplateWithPrograms[];

  return (
    <section>
      <div className="mb-7">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
          <GraduationCap className="h-3.5 w-3.5" />
          Academic structure
        </div>

        <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
          Choose your academic structure
        </h2>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          Select the structure that best matches your school&apos;s curriculum.
          You can review and customise its levels, classes and suggested
          departments before completing onboarding.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {templatesWithPrograms.map((template) => {
          const selected = selectedCode === template.code;
          const suggestedPrograms = template.programs ?? [];

          const Icon =
            template.code === "AMERICAN"
              ? GraduationCap
              : template.code === "BRITISH"
                ? Globe2
                : School2;

          return (
            <button
              key={template.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(template.code)}
              className={[
                "group relative flex min-h-[290px] flex-col overflow-hidden rounded-2xl border p-6 text-left",
                "transition-all duration-300 ease-out",
                "focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2",
                selected
                  ? [
                      "border-blue-600",
                      "bg-gradient-to-br from-blue-50 via-white to-white",
                      "shadow-lg shadow-blue-100/70",
                      "ring-1 ring-blue-600/10",
                    ].join(" ")
                  : [
                      "border-slate-200",
                      "bg-white",
                      "hover:-translate-y-1",
                      "hover:border-blue-300",
                      "hover:shadow-xl hover:shadow-slate-200/60",
                    ].join(" "),
              ].join(" ")}
            >
              <div
                className={[
                  "pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full",
                  "bg-blue-100/70 blur-3xl",
                  "transition-opacity duration-500",
                  selected
                    ? "opacity-100"
                    : "opacity-0 group-hover:opacity-100",
                ].join(" ")}
              />

              <div
                className={[
                  "absolute right-5 top-5 flex h-8 w-8 items-center justify-center rounded-full",
                  "transition-all duration-300",
                  selected
                    ? "scale-100 bg-blue-600 text-white opacity-100"
                    : "scale-75 bg-slate-100 text-slate-400 opacity-0 group-hover:opacity-100",
                ].join(" ")}
              >
                <Check className="h-4 w-4" strokeWidth={2.5} />
              </div>

              <div
                className={[
                  "relative flex h-12 w-12 items-center justify-center rounded-xl",
                  "transition-all duration-300",
                  selected
                    ? "bg-blue-600 text-white shadow-md shadow-blue-200"
                    : "bg-slate-100 text-slate-700 group-hover:scale-110 group-hover:bg-blue-50 group-hover:text-blue-600",
                ].join(" ")}
              >
                <Icon className="h-6 w-6" strokeWidth={1.8} />
              </div>

              <div className="relative mt-5 flex flex-1 flex-col">
                <h3
                  className={[
                    "text-lg font-bold transition-colors duration-200",
                    selected
                      ? "text-blue-950"
                      : "text-slate-900 group-hover:text-blue-700",
                  ].join(" ")}
                >
                  {template.name}
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  {template.description ??
                    "Academic structure template for your school."}
                </p>

                <div className="mt-auto pt-6">
                  <div className="flex flex-wrap gap-2">
                    <span
                      className={[
                        "rounded-lg px-3 py-1.5 text-xs font-semibold",
                        selected
                          ? "bg-blue-100 text-blue-700"
                          : "bg-slate-100 text-slate-600",
                      ].join(" ")}
                    >
                      {template.levels.length} levels
                    </span>

                    <span
                      className={[
                        "rounded-lg px-3 py-1.5 text-xs font-semibold",
                        selected
                          ? "bg-blue-100 text-blue-700"
                          : "bg-slate-100 text-slate-600",
                      ].join(" ")}
                    >
                      {template.terms.length} terms
                    </span>

                    <span
                      className={[
                        "rounded-lg px-3 py-1.5 text-xs font-semibold",
                        selected
                          ? "bg-violet-100 text-violet-700"
                          : "bg-violet-50 text-violet-700",
                      ].join(" ")}
                    >
                      {suggestedPrograms.length > 0
                        ? `${suggestedPrograms.length} department suggestions`
                        : "No preset departments"}
                    </span>
                  </div>

                  {suggestedPrograms.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {suggestedPrograms.slice(0, 4).map((program) => (
                        <span
                          key={program.id ?? program.code}
                          className="rounded-md border border-slate-200 bg-white/80 px-2 py-1 text-[11px] font-medium text-slate-600"
                        >
                          {program.name}
                        </span>
                      ))}

                      {suggestedPrograms.length > 4 && (
                        <span className="px-1 py-1 text-[11px] font-medium text-slate-500">
                          +{suggestedPrograms.length - 4} more
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div
                className={[
                  "relative mt-5 flex items-center gap-1 text-xs font-semibold",
                  "transition-all duration-300",
                  selected
                    ? "translate-x-0 text-blue-600"
                    : "text-slate-400 group-hover:translate-x-1 group-hover:text-blue-600",
                ].join(" ")}
              >
                {selected ? "Selected" : "Select structure"}
                <ChevronRight className="h-3.5 w-3.5" />
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-6 flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5">
        <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white text-slate-500 shadow-sm">
          <GraduationCap className="h-3.5 w-3.5" />
        </div>

        <p className="text-xs leading-5 text-slate-500">
          Your selection provides the starting levels, classes, terms and any
          suggested departments for your school. You will be able to review
          and customise the suggestions before completing onboarding.
        </p>
      </div>
    </section>
  );
}
