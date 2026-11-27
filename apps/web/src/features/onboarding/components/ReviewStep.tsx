import {
  CalendarDays,
  CheckCircle2,
  Layers3,
  ClipboardCheck,
} from "lucide-react";

import type {
  AcademicTemplate,
} from "../types/onboarding.types";

interface ReviewStepProps {
  template?: AcademicTemplate;
  sessionName: string;
  sessionStartDate: string;
  sessionEndDate: string;
  currentTermCode: string;
}

export default function ReviewStep({
  template,
  sessionName,
  sessionStartDate,
  sessionEndDate,
  currentTermCode,
}: ReviewStepProps) {
  const currentAcademicPeriod = template?.terms.find(
    (term) => term.code === currentTermCode,
  );

  return (
    <section>
      {/* Header */}
      <div className="mb-8">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="h-6 w-6" />
        </div>

        <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
          Review your setup
        </h2>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          Review your academic setup before completing
          your school onboarding.
        </p>
      </div>

      <div className="space-y-6">
        {/* Academic Template */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Layers3 className="h-5 w-5" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
                Academic template
              </p>

              <h3 className="mt-1 text-base font-bold text-slate-900">
                {template?.name || "Not selected"}
              </h3>

              {template?.description && (
                <p className="mt-1 text-sm leading-6 text-slate-500">
                  {template.description}
                </p>
              )}

              {template && (
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                    {template.levels.length} levels
                  </span>

                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                    {template.terms.length} academic periods
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Academic Session */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <CalendarDays className="h-5 w-5" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
                Academic session
              </p>

              <h3 className="mt-1 text-base font-bold text-slate-900">
                {sessionName || "Not provided"}
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                {sessionStartDate || "Start date not set"}
                {" → "}
                {sessionEndDate || "End date not set"}
              </p>
            </div>
          </div>
        </div>

        {/* Current Academic Period */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
              <ClipboardCheck className="h-5 w-5" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
                Current academic period
              </p>

              <h3 className="mt-1 text-base font-bold text-slate-900">
                {currentAcademicPeriod?.name || "Not selected"}
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                {currentAcademicPeriod
                  ? `Academic period ${currentAcademicPeriod.sequence}`
                  : "Please select your current academic period"}
              </p>
            </div>
          </div>
        </div>

        {/* Academic Structure */}
        {template && (
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
              Academic structure
            </p>

            <div className="mt-4 space-y-2">
              {template.levels
                .sort((a, b) => a.sequence - b.sequence)
                .map((level) => (
                  <div
                    key={level.id}
                    className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3"
                  >
                    <span className="text-sm font-medium text-slate-700">
                      {level.name}
                    </span>

                    <span className="text-xs text-slate-400">
                      {level.code}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Final Notice */}
        <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-5">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />

            <div>
              <p className="text-sm font-semibold text-emerald-950">
                Ready to complete setup
              </p>

              <p className="mt-1 text-xs leading-5 text-emerald-700">
                SchoolOS will create your academic
                session, academic periods, and academic
                levels from the structure you selected.
                You can configure exact academic-period
                dates and continue setting up your school
                afterward.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}