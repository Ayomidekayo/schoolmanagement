import { motion, useReducedMotion } from "framer-motion";
import {
  BookOpenCheck,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  GraduationCap,
  Layers3,
  School,
  Sparkles,
} from "lucide-react";

import type { AcademicTemplate } from "../types/onboarding.types";

interface ReviewStepProps {
  template?: AcademicTemplate;
  sessionName: string;
  sessionStartDate: string;
  sessionEndDate: string;
  currentTermCode: string;
}

function formatDate(value: string): string {
  if (!value) return "Not set";
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function SummaryMetric({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div className="min-w-0 rounded-xl border border-[#eae5dc] bg-[#fffdfa] px-3 py-3 sm:px-4">
      <p className="text-xl font-bold tabular-nums text-[#173653] sm:text-2xl">
        {value}
      </p>
      <p className="mt-0.5 text-[10px] font-semibold leading-4 text-[#7b858d] sm:text-xs">
        {label}
      </p>
    </div>
  );
}

export default function ReviewStep({
  template,
  sessionName,
  sessionStartDate,
  sessionEndDate,
  currentTermCode,
}: ReviewStepProps) {
  const shouldReduceMotion = useReducedMotion();
  const currentAcademicPeriod = template?.terms.find(
    (term) => term.code === currentTermCode,
  );

  const levels = [...(template?.levels ?? [])].sort(
    (a, b) => a.sequence - b.sequence,
  );
  const classCount = levels.reduce(
    (total, level) => total + level.classes.length,
    0,
  );
  const sectionCount = levels.reduce(
    (total, level) =>
      total + level.classes.reduce(
        (classTotal, academicClass) =>
          classTotal + academicClass.sections.length,
        0,
      ),
    0,
  );

  const metrics = [
    { label: "Academic levels", value: levels.length },
    { label: "Classes", value: classCount },
    { label: "Sections", value: sectionCount },
    { label: "Terms", value: template?.terms.length ?? 0 },
  ];

  return (
    <motion.section
      initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: shouldReduceMotion ? 0 : 0.35, ease: "easeOut" }}
      className="mx-auto w-full min-w-0"
      aria-labelledby="review-setup-heading"
    >
      <div className="mb-6 flex items-start gap-3 sm:mb-8 sm:gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#173653] text-[#f5f0e7] shadow-lg shadow-[#173653]/15 sm:h-12 sm:w-12">
          <ClipboardCheck className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={1.8} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="mb-1.5 inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#a77d3d] sm:text-[11px]">
            <Sparkles className="h-3.5 w-3.5" />
            Final review
          </div>
          <h2
            id="review-setup-heading"
            className="text-xl font-bold tracking-tight text-[#173653] sm:text-2xl"
          >
            Review your school setup
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#66727d] sm:text-[15px]">
            Take a final look at the academic structure and calendar you have
            selected. You can still go back to make changes before creating
            your school setup.
          </p>
        </div>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
        {metrics.map((metric, index) => (
          <motion.div
            key={metric.label}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.25, delay: shouldReduceMotion ? 0 : index * 0.04 }}
          >
            <SummaryMetric {...metric} />
          </motion.div>
        ))}
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-3.5 lg:grid-cols-2 lg:gap-4">
        <article className="min-w-0 rounded-2xl border border-[#e9e3d8] bg-white p-4 shadow-[0_6px_22px_rgba(23,54,83,0.035)] sm:rounded-3xl sm:p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f5f0e7] text-[#9a743b]">
              <Layers3 className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#9a8a73]">
                Academic template
              </p>
              <h3 className="mt-1 break-words text-base font-bold text-[#173653] sm:text-lg">
                {template?.name || "Not selected"}
              </h3>
              {template?.description && (
                <p className="mt-1.5 text-xs leading-5 text-[#78818a] sm:text-sm">
                  {template.description}
                </p>
              )}
            </div>
          </div>
          {template && (
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-lg bg-[#f5f2ec] px-2.5 py-1.5 text-[11px] font-semibold text-[#536575]">
                {template.levels.length} levels
              </span>
              <span className="rounded-lg bg-[#f5f2ec] px-2.5 py-1.5 text-[11px] font-semibold text-[#536575]">
                {template.terms.length} terms
              </span>
              <span className="rounded-lg bg-[#f5f2ec] px-2.5 py-1.5 text-[11px] font-semibold text-[#536575]">
                {template.programs?.length ?? 0} programmes
              </span>
              <span className="rounded-lg bg-[#f5f2ec] px-2.5 py-1.5 text-[11px] font-semibold text-[#536575]">
                {template.subjects?.length ?? 0} subject suggestions
              </span>
            </div>
          )}
        </article>

        <article className="min-w-0 rounded-2xl border border-[#e9e3d8] bg-white p-4 shadow-[0_6px_22px_rgba(23,54,83,0.035)] sm:rounded-3xl sm:p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f5f0e7] text-[#9a743b]">
              <CalendarDays className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#9a8a73]">
                Academic session
              </p>
              <h3 className="mt-1 break-words text-base font-bold text-[#173653] sm:text-lg">
                {sessionName.trim() || "Not provided"}
              </h3>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9a8a73]">
                    Starts
                  </p>
                  <p className="mt-1 break-words text-xs font-semibold text-[#536575] sm:text-sm">
                    {formatDate(sessionStartDate)}
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9a8a73]">
                    Ends
                  </p>
                  <p className="mt-1 break-words text-xs font-semibold text-[#536575] sm:text-sm">
                    {formatDate(sessionEndDate)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </article>

        <article className="min-w-0 rounded-2xl border border-[#e9e3d8] bg-white p-4 shadow-[0_6px_22px_rgba(23,54,83,0.035)] sm:rounded-3xl sm:p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f5f0e7] text-[#9a743b]">
              <BookOpenCheck className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#9a8a73]">
                Current academic term
              </p>
              <h3 className="mt-1 break-words text-base font-bold text-[#173653] sm:text-lg">
                {currentAcademicPeriod?.name || "Not selected"}
              </h3>
              <p className="mt-1 text-xs leading-5 text-[#78818a]">
                {currentAcademicPeriod
                  ? `Term ${currentAcademicPeriod.sequence} will be marked as the current term.`
                  : "Select the current term before completing setup."}
              </p>
            </div>
          </div>
        </article>

        <article className="min-w-0 rounded-2xl border border-[#e9e3d8] bg-white p-4 shadow-[0_6px_22px_rgba(23,54,83,0.035)] sm:rounded-3xl sm:p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f5f0e7] text-[#9a743b]">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#9a8a73]">
                Academic structure
              </p>
              <p className="mt-1 text-sm font-semibold text-[#536575]">
                {levels.length} {levels.length === 1 ? "level" : "levels"} · {classCount} {classCount === 1 ? "class" : "classes"}
              </p>
              <p className="mt-1 text-xs leading-5 text-[#78818a]">
                {sectionCount} {sectionCount === 1 ? "section" : "sections"} will be created from this template.
              </p>
            </div>
          </div>
        </article>
      </div>

      {template && (
        <div className="mt-4 rounded-2xl border border-[#e9e3d8] bg-white p-4 sm:rounded-3xl sm:p-5">
          <div className="mb-4 flex items-center gap-2">
            <School className="h-4 w-4 text-[#9a743b]" />
            <h3 className="text-sm font-bold text-[#173653]">
              Levels and classes included
            </h3>
          </div>
          <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
            {levels.map((level) => (
              <div
                key={level.id}
                className="min-w-0 rounded-xl border border-[#eee9e0] bg-[#fffdfa] p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="min-w-0 break-words text-sm font-bold text-[#29445b]">
                    {level.name}
                  </p>
                  <span className="shrink-0 rounded-md bg-[#f5f0e7] px-2 py-1 text-[10px] font-semibold text-[#8e6b35]">
                    {level.classes.length} classes
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {level.classes
                    .slice()
                    .sort((a, b) => a.sequence - b.sequence)
                    .map((academicClass) => (
                      <span
                        key={academicClass.id}
                        className="max-w-full break-words rounded-lg border border-[#e8e3da] bg-white px-2.5 py-1.5 text-[10px] font-medium text-[#64727e] sm:text-[11px]"
                      >
                        {academicClass.name}
                      </span>
                    ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.3, delay: shouldReduceMotion ? 0 : 0.08 }}
        className="mt-5 flex items-start gap-3 rounded-2xl border border-[#e5dac6] bg-[#f8f5ee] p-4 sm:p-5"
      >
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#a77d3d]" />
        <div className="min-w-0">
          <p className="text-sm font-bold text-[#29445b]">
            Your setup is ready to be created
          </p>
          <p className="mt-1 text-xs leading-5 text-[#78818a] sm:text-sm">
            When you complete onboarding, SchoolOS will create the academic
            session, terms, levels, classes and sections from your selections.
            You can continue refining school settings from the dashboard.
          </p>
        </div>
      </motion.div>
    </motion.section>
  );
}
