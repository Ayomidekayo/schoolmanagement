import {
  BookOpen,
  CalendarDays,
  CheckCircle2,
  GraduationCap,
  Info,
  Layers3,
  LockKeyhole,
  Network,
  School,
  Users,
} from "lucide-react";

import type { ReactNode } from "react";
import type { SchoolOnboardingSummary } from "../types/onboarding-summary.types";

interface CompletedOnboardingSummaryProps {
  data: SchoolOnboardingSummary;
  onGoToDashboard: () => void;
}

function humanize(value: string | null | undefined) {
  if (!value?.trim()) return "Not provided";

  return value
    .replace(/[_-]+/g, " ")
    .toLocaleLowerCase()
    .replace(/\b\w/g, (character) => character.toLocaleUpperCase());
}

function formatDate(value: string | null | undefined) {
  if (!value) return "Not provided";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not provided";

  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function SummaryCard({
  icon,
  label,
  value,
  detail,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  detail?: string;
}) {
  return (
    <div className="min-w-0 rounded-2xl border border-[#E8E2D8] bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#F5F1E9] text-[#173653]">
          {icon}
        </span>
        <span>{label}</span>
      </div>
      <p className="mt-3 break-words text-base font-bold text-[#173653] sm:text-lg">
        {value}
      </p>
      {detail ? (
        <p className="mt-1 break-words text-xs leading-5 text-slate-500">
          {detail}
        </p>
      ) : null}
    </div>
  );
}

export default function CompletedOnboardingSummary({
  data,
  onGoToDashboard,
}: CompletedOnboardingSummaryProps) {
  const configuration = data.configuration;
  const template = configuration?.academicTemplate;
  const classCount = data.levels.reduce(
    (total, level) => total + level.classes.length,
    0,
  );
  const sectionCount = data.levels.reduce(
    (total, level) =>
      total + level.classes.reduce((classTotal, item) => classTotal + item.sections.length, 0),
    0,
  );
  const currentTerm = data.academicSession?.terms.find((term) => term.isCurrent);

  return (
    <div className="min-h-screen bg-[#F4F3EF] px-3 py-5 text-[#172B3D] sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto w-full max-w-6xl">
        <header className="flex flex-col gap-5 rounded-[26px] border border-[#E6E0D5] bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div className="flex min-w-0 items-start gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#173653] text-white shadow-sm">
              <School className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A47C39]">
                  SchoolOS · School setup
                </p>
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
                  <CheckCircle2 className="h-3 w-3" /> Completed
                </span>
              </div>
              <h1 className="mt-1 text-xl font-bold tracking-tight text-[#173653] sm:text-2xl">
                Your school setup
              </h1>
              <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500 sm:text-sm">
                This is the academic configuration currently saved for your school.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onGoToDashboard}
            className="inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[#173653] px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#21496B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D5AD63] focus-visible:ring-offset-2 sm:w-auto"
          >
            Go to dashboard
          </button>
        </header>

        <section className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            icon={<Layers3 className="h-4 w-4" />}
            label="Academic levels"
            value={String(data.levels.length)}
          />
          <SummaryCard
            icon={<GraduationCap className="h-4 w-4" />}
            label="Classes"
            value={String(classCount)}
          />
          <SummaryCard
            icon={<Users className="h-4 w-4" />}
            label="Sections"
            value={configuration?.sectionEnabled ? String(sectionCount) : "Not used"}
            detail={configuration?.sectionEnabled ? "Configured class groups" : "Students are grouped by class"}
          />
          <SummaryCard
            icon={<BookOpen className="h-4 w-4" />}
            label="Subjects"
            value={String(data.subjects.length)}
          />
        </section>

        <section className="mt-5 grid gap-4 xl:grid-cols-[0.95fr_1.05fr]">
          <div className="min-w-0 rounded-3xl border border-[#E6E0D5] bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-2">
              <School className="h-4 w-4 text-[#A47C39]" />
              <h2 className="text-sm font-bold text-[#173653]">School profile</h2>
            </div>
            <dl className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="min-w-0">
                <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">School type</dt>
                <dd className="mt-1 break-words text-sm font-semibold text-slate-800">{humanize(configuration?.schoolType)}</dd>
              </div>
              <div className="min-w-0">
                <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">Education system</dt>
                <dd className="mt-1 break-words text-sm font-semibold text-slate-800">{humanize(configuration?.educationSystem)}</dd>
              </div>
              <div className="min-w-0">
                <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">Academic template</dt>
                <dd className="mt-1 break-words text-sm font-semibold text-slate-800">{template?.name ?? "Not available"}</dd>
                {template?.code ? <dd className="mt-0.5 text-xs text-slate-500">{template.code}</dd> : null}
              </div>
              <div className="min-w-0">
                <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">Academic period</dt>
                <dd className="mt-1 break-words text-sm font-semibold text-slate-800">{humanize(configuration?.academicPeriodLabel)}</dd>
              </div>
              <div className="min-w-0">
                <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">Level terminology</dt>
                <dd className="mt-1 break-words text-sm font-semibold text-slate-800">{configuration?.levelLabel || "Level"}</dd>
              </div>
              <div className="min-w-0">
                <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">Department terminology</dt>
                <dd className="mt-1 break-words text-sm font-semibold text-slate-800">
                  {configuration?.programEnabled ? configuration.programLabel || "Department" : "Disabled"}
                </dd>
              </div>
            </dl>
          </div>

          <div className="min-w-0 rounded-3xl border border-[#E6E0D5] bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-[#A47C39]" />
              <h2 className="text-sm font-bold text-[#173653]">Academic session</h2>
            </div>
            {data.academicSession ? (
              <>
                <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="break-words text-lg font-bold text-[#173653]">{data.academicSession.name}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {formatDate(data.academicSession.startDate)} – {formatDate(data.academicSession.endDate)}
                    </p>
                  </div>
                  {currentTerm ? (
                    <span className="shrink-0 rounded-full bg-[#F5F0E7] px-3 py-1.5 text-[10px] font-bold text-[#795B2D]">
                      Current: {currentTerm.name}
                    </span>
                  ) : null}
                </div>
                <div className="mt-5 grid gap-2 sm:grid-cols-3">
                  {data.academicSession.terms.map((term) => (
                    <div key={term.id} className={`min-w-0 rounded-xl border p-3 ${term.isCurrent ? "border-[#D5AD63] bg-[#FBF8F1]" : "border-slate-200 bg-slate-50"}`}>
                      <p className="break-words text-xs font-bold text-slate-800">{term.name}</p>
                      <p className="mt-1 text-[10px] text-slate-500">Term {term.sequence}</p>
                      {(term.startDate || term.endDate) ? (
                        <p className="mt-1 text-[10px] leading-4 text-slate-500">
                          {formatDate(term.startDate)} – {formatDate(term.endDate)}
                        </p>
                      ) : null}
                      {term.isCurrent ? <p className="mt-2 text-[10px] font-bold text-[#8B672F]">Current term</p> : null}
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="mt-4 text-sm text-slate-500">No current academic session was returned.</p>
            )}
          </div>
        </section>

        <section className="mt-5 rounded-3xl border border-[#E6E0D5] bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Layers3 className="h-4 w-4 text-[#A47C39]" />
                <h2 className="text-sm font-bold text-[#173653]">Academic structure</h2>
              </div>
              <p className="mt-1 text-xs leading-5 text-slate-500">Levels, classes and the section configuration saved for your school.</p>
            </div>
            <span className="rounded-full bg-[#F5F0E7] px-3 py-1.5 text-[10px] font-bold text-[#795B2D]">
              {configuration?.sectionEnabled ? "Sections enabled" : "Whole-class structure"}
            </span>
          </div>

          {data.levels.length ? (
            <div className="mt-5 grid gap-4 xl:grid-cols-2">
              {data.levels.map((level) => (
                <div key={level.id} className="min-w-0 rounded-2xl border border-slate-200 p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="break-words text-sm font-bold text-[#173653]">{level.name}</h3>
                      <p className="mt-0.5 text-[10px] font-medium uppercase tracking-wide text-slate-400">{level.code}</p>
                    </div>
                    <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-600">{level.classes.length} classes</span>
                  </div>
                  <div className="mt-4 space-y-2">
                    {level.classes.map((academicClass) => (
                      <div key={academicClass.id} className="min-w-0 rounded-xl bg-[#F8F7F4] p-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="break-words text-xs font-semibold text-slate-800">{academicClass.name}</p>
                            <p className="mt-0.5 text-[10px] text-slate-500">{academicClass.code}</p>
                          </div>
                          {configuration?.sectionEnabled ? (
                            <span className="shrink-0 text-[10px] font-medium text-slate-500">{academicClass.sections.length} sections</span>
                          ) : null}
                        </div>
                        {configuration?.sectionEnabled && academicClass.sections.length ? (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {academicClass.sections.map((section) => (
                              <span key={section.id} className="rounded-lg border border-[#E6E0D5] bg-white px-2 py-1 text-[10px] font-semibold text-slate-600">
                                {section.name} <span className="text-slate-400">({section.code})</span>
                              </span>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-500">No academic levels were returned.</p>
          )}
        </section>

        <section className="mt-5 grid gap-5 xl:grid-cols-2">
          <div className="min-w-0 rounded-3xl border border-[#E6E0D5] bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-2">
              <Network className="h-4 w-4 text-[#A47C39]" />
              <h2 className="text-sm font-bold text-[#173653]">{configuration?.programLabel?.trim() || "Departments"}</h2>
            </div>
            {!configuration?.programEnabled ? (
              <p className="mt-4 text-sm text-slate-500">Academic departments are disabled for this school.</p>
            ) : data.programs.length ? (
              <div className="mt-4 space-y-3">
                {data.programs.map((program) => (
                  <div key={program.id} className="min-w-0 rounded-2xl border border-slate-200 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="break-words text-sm font-semibold text-slate-800">{program.name}</p>
                      <span className="rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-500">{program.code}</span>
                    </div>
                    {program.description ? <p className="mt-1 text-xs leading-5 text-slate-500">{program.description}</p> : null}
                    <p className="mt-3 text-[10px] font-bold uppercase tracking-wide text-slate-400">Assigned classes</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {program.classes.length ? program.classes.map((item) => (
                        <span key={item.id} className="rounded-lg bg-[#F5F1E9] px-2.5 py-1.5 text-[10px] font-semibold text-[#795B2D]">{item.name}</span>
                      )) : <span className="text-xs text-slate-500">No class mapping</span>}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm text-slate-500">No departments were configured.</p>
            )}
          </div>

          <div className="min-w-0 rounded-3xl border border-[#E6E0D5] bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-[#A47C39]" />
              <h2 className="text-sm font-bold text-[#173653]">Subjects and allocations</h2>
            </div>
            {data.subjects.length ? (
              <div className="mt-4 max-h-[34rem] space-y-3 overflow-y-auto pr-1">
                {data.subjects.map((subject) => (
                  <div key={subject.id} className="min-w-0 rounded-2xl border border-slate-200 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="break-words text-sm font-semibold text-slate-800">{subject.name}</p>
                        <p className="mt-0.5 text-[10px] text-slate-500">{subject.code}</p>
                      </div>
                      <span className="shrink-0 rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-500">
                        {subject.isCompulsory ? "Compulsory default" : "Optional default"}
                      </span>
                    </div>
                    {subject.description ? <p className="mt-1 text-xs leading-5 text-slate-500">{subject.description}</p> : null}
                    <div className="mt-3 space-y-1.5">
                      {subject.classMappings.map((mapping, index) => (
                        <div key={`${subject.id}-${mapping.classId}-${mapping.programId ?? "all"}-${index}`} className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-lg bg-[#F8F7F4] px-3 py-2">
                          <span className="break-words text-xs font-medium text-slate-700">{mapping.className} <span className="text-slate-400">({mapping.classCode})</span></span>
                          <span className="break-words text-[10px] text-slate-500">
                            {mapping.programName ?? "Whole class"} · {mapping.isCompulsory ? "Compulsory" : "Optional"}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm text-slate-500">No subjects were configured.</p>
            )}
          </div>
        </section>

        <section className="mt-5 rounded-3xl border border-[#DCCBAA] bg-[#FBF8F1] p-5 sm:p-6" aria-live="polite">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#9A7337] shadow-sm">
              <LockKeyhole className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-[#624A27]">Your setup is read-only</h2>
              <p className="mt-1 text-xs leading-5 text-[#6F6049] sm:text-sm">
                Your school has completed onboarding, so this original setup record is protected and cannot be reopened for editing. For changes to foundational choices such as the school profile or selected academic template, submit a request through your authorised school representative to the SchoolOS support team. Routine academic operations remain available through the relevant dashboard modules according to your account permissions.
              </p>
            </div>
          </div>
        </section>

        <p className="mt-5 flex items-center justify-center gap-2 px-2 text-center text-[10px] leading-5 text-slate-400 sm:text-xs">
          <Info className="h-3.5 w-3.5 shrink-0" />
          This page is a read-only record of the original onboarding configuration.
        </p>
      </div>
    </div>
  );
}
