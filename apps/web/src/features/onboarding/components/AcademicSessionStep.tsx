import {
  CalendarDays,
  Info,
} from "lucide-react";

interface AcademicSessionStepProps {
  sessionName: string;
  sessionStartDate: string;
  sessionEndDate: string;
  onSessionNameChange: (value: string) => void;
  onStartDateChange: (value: string) => void;
  onEndDateChange: (value: string) => void;
}

export default function AcademicSessionStep({
  sessionName,
  sessionStartDate,
  sessionEndDate,
  onSessionNameChange,
  onStartDateChange,
  onEndDateChange,
}: AcademicSessionStepProps) {
  return (
    <section>
      {/* Header */}
      <div className="mb-8">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
          <CalendarDays className="h-6 w-6" />
        </div>

        <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
          Set up your academic session
        </h2>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          Define the academic year your school will operate in.
          This session will become the foundation for your terms,
          classes, attendance, examinations and academic records.
        </p>
      </div>

      {/* Form */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Session name */}
        <div className="md:col-span-3">
          <label
            htmlFor="session-name"
            className="block text-sm font-semibold text-slate-800"
          >
            Academic session
          </label>

          <p className="mt-1 text-xs text-slate-400">
            Enter the name used by your school, for example
            2026/2027.
          </p>

          <input
            id="session-name"
            type="text"
            value={sessionName}
            onChange={(event) =>
              onSessionNameChange(
                event.target.value,
              )
            }
            placeholder="2026/2027"
            autoComplete="off"
            className="mt-3 h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-900 outline-none transition-all duration-200 placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
          />
        </div>

        {/* Start date */}
        <div>
          <label
            htmlFor="session-start-date"
            className="block text-sm font-semibold text-slate-800"
          >
            Start date
          </label>

          <p className="mt-1 text-xs text-slate-400">
            When the academic session begins.
          </p>

          <input
            id="session-start-date"
            type="date"
            value={sessionStartDate}
            onChange={(event) =>
              onStartDateChange(
                event.target.value,
              )
            }
            className="mt-3 h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-900 outline-none transition-all duration-200 hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
          />
        </div>

        {/* End date */}
        <div>
          <label
            htmlFor="session-end-date"
            className="block text-sm font-semibold text-slate-800"
          >
            End date
          </label>

          <p className="mt-1 text-xs text-slate-400">
            When the academic session ends.
          </p>

          <input
            id="session-end-date"
            type="date"
            value={sessionEndDate}
            onChange={(event) =>
              onEndDateChange(
                event.target.value,
              )
            }
            className="mt-3 h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-900 outline-none transition-all duration-200 hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
          />
        </div>

        {/* Date preview */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 md:col-span-1">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
            Session period
          </p>

          <div className="mt-3 flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-blue-600" />

            <p className="text-sm font-semibold text-slate-800">
              {sessionStartDate ||
              sessionEndDate
                ? `${sessionStartDate || "..."} → ${
                    sessionEndDate || "..."
                  }`
                : "Dates not selected"}
            </p>
          </div>
        </div>
      </div>

      {/* Information */}
      <div className="mt-8 flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-4">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-blue-600 shadow-sm">
          <Info className="h-4 w-4" />
        </div>

        <div>
          <p className="text-sm font-semibold text-blue-950">
            Why this matters
          </p>

          <p className="mt-1 text-xs leading-5 text-blue-700">
            SchoolOS will use this academic session to organize
            terms, enrollments, attendance, examinations and
            academic results.
          </p>
        </div>
      </div>
    </section>
  );
}