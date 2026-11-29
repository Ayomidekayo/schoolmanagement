// import {
//   CalendarDays,
//   Info,
// } from "lucide-react";

// interface AcademicSessionStepProps {
//   sessionName: string;
//   sessionStartDate: string;
//   sessionEndDate: string;
//   onSessionNameChange: (value: string) => void;
//   onStartDateChange: (value: string) => void;
//   onEndDateChange: (value: string) => void;
// }

// export default function AcademicSessionStep({
//   sessionName,
//   sessionStartDate,
//   sessionEndDate,
//   onSessionNameChange,
//   onStartDateChange,
//   onEndDateChange,
// }: AcademicSessionStepProps) {
//   return (
//     <section>
//       {/* Header */}
//       <div className="mb-8">
//         <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
//           <CalendarDays className="h-6 w-6" />
//         </div>

//         <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
//           Set up your academic session
//         </h2>

//         <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
//           Define the academic year your school will operate in.
//           This session will become the foundation for your terms,
//           classes, attendance, examinations and academic records.
//         </p>
//       </div>

//       {/* Form */}
//       <div className="grid gap-6 md:grid-cols-3">
//         {/* Session name */}
//         <div className="md:col-span-3">
//           <label
//             htmlFor="session-name"
//             className="block text-sm font-semibold text-slate-800"
//           >
//             Academic session
//           </label>

//           <p className="mt-1 text-xs text-slate-400">
//             Enter the name used by your school, for example
//             2026/2027.
//           </p>

//           <input
//             id="session-name"
//             type="text"
//             value={sessionName}
//             onChange={(event) =>
//               onSessionNameChange(
//                 event.target.value,
//               )
//             }
//             placeholder="2026/2027"
//             autoComplete="off"
//             className="mt-3 h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-900 outline-none transition-all duration-200 placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
//           />
//         </div>

//         {/* Start date */}
//         <div>
//           <label
//             htmlFor="session-start-date"
//             className="block text-sm font-semibold text-slate-800"
//           >
//             Start date
//           </label>

//           <p className="mt-1 text-xs text-slate-400">
//             When the academic session begins.
//           </p>

//           <input
//             id="session-start-date"
//             type="date"
//             value={sessionStartDate}
//             onChange={(event) =>
//               onStartDateChange(
//                 event.target.value,
//               )
//             }
//             className="mt-3 h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-900 outline-none transition-all duration-200 hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
//           />
//         </div>

//         {/* End date */}
//         <div>
//           <label
//             htmlFor="session-end-date"
//             className="block text-sm font-semibold text-slate-800"
//           >
//             End date
//           </label>

//           <p className="mt-1 text-xs text-slate-400">
//             When the academic session ends.
//           </p>

//           <input
//             id="session-end-date"
//             type="date"
//             value={sessionEndDate}
//             onChange={(event) =>
//               onEndDateChange(
//                 event.target.value,
//               )
//             }
//             className="mt-3 h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-900 outline-none transition-all duration-200 hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
//           />
//         </div>

//         {/* Date preview */}
//         <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 md:col-span-1">
//           <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
//             Session period
//           </p>

//           <div className="mt-3 flex items-center gap-2">
//             <CalendarDays className="h-4 w-4 text-blue-600" />

//             <p className="text-sm font-semibold text-slate-800">
//               {sessionStartDate ||
//               sessionEndDate
//                 ? `${sessionStartDate || "..."} → ${
//                     sessionEndDate || "..."
//                   }`
//                 : "Dates not selected"}
//             </p>
//           </div>
//         </div>
//       </div>

//       {/* Information */}
//       <div className="mt-8 flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-4">
//         <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-blue-600 shadow-sm">
//           <Info className="h-4 w-4" />
//         </div>

//         <div>
//           <p className="text-sm font-semibold text-blue-950">
//             Why this matters
//           </p>

//           <p className="mt-1 text-xs leading-5 text-blue-700">
//             SchoolOS will use this academic session to organize
//             terms, enrollments, attendance, examinations and
//             academic results.
//           </p>
//         </div>
//       </div>
//     </section>
//   );
// }

import { motion, useReducedMotion } from "framer-motion";
import {
  CalendarDays,
  CheckCircle2,
  Info,
  Sparkles,
} from "lucide-react";

interface AcademicSessionStepProps {
  sessionName: string;
  sessionStartDate: string;
  sessionEndDate: string;
  onSessionNameChange: (value: string) => void;
  onStartDateChange: (value: string) => void;
  onEndDateChange: (value: string) => void;
}

const fieldClassName =
  "mt-2.5 block h-12 w-full min-w-0 rounded-xl border border-[#e5e0d7] bg-white px-3.5 text-base text-[#173653] shadow-sm outline-none transition duration-200 placeholder:text-[#9a9b9b] hover:border-[#c8bda9] focus:border-[#b88b42] focus:ring-4 focus:ring-[#d5ad63]/20 sm:text-[15px]";

function formatDate(value: string): string {
  if (!value) return "Not selected";

  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export default function AcademicSessionStep({
  sessionName,
  sessionStartDate,
  sessionEndDate,
  onSessionNameChange,
  onStartDateChange,
  onEndDateChange,
}: AcademicSessionStepProps) {
  const shouldReduceMotion = useReducedMotion();

  const invalidDateRange =
    Boolean(sessionStartDate && sessionEndDate) &&
    sessionEndDate < sessionStartDate;

  return (
    <motion.section
      initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: shouldReduceMotion ? 0 : 0.35, ease: "easeOut" }}
      className="mx-auto w-full min-w-0"
      aria-labelledby="academic-session-heading"
    >
      <div className="mb-6 flex items-start gap-3 sm:mb-8 sm:gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#173653] text-[#f5f0e7] shadow-lg shadow-[#173653]/15 sm:h-12 sm:w-12">
          <CalendarDays className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={1.8} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="mb-1.5 inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#a77d3d] sm:text-[11px]">
            <Sparkles className="h-3.5 w-3.5" />
            Academic calendar
          </div>
          <h2
            id="academic-session-heading"
            className="text-xl font-bold tracking-tight text-[#173653] sm:text-2xl"
          >
            Set up your academic session
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#66727d] sm:text-[15px]">
            Tell SchoolOS when your school year begins and ends. This creates
            the calendar that will organise terms, attendance, examinations
            and academic records.
          </p>
        </div>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(260px,0.85fr)] lg:gap-5">
        <div className="min-w-0 rounded-2xl border border-[#e9e4db] bg-white p-4 shadow-[0_8px_30px_rgba(23,54,83,0.045)] sm:rounded-3xl sm:p-6 lg:p-7">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-[#173653] sm:text-base">
                Session details
              </h3>
              <p className="mt-1 text-xs leading-5 text-[#7b858d] sm:text-sm">
                Use the academic-year naming convention familiar to your school.
              </p>
            </div>
            <span className="hidden rounded-full border border-[#eadfc9] bg-[#fbf8f1] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#9c7438] min-[390px]:inline-flex">
              Step setup
            </span>
          </div>

          <div className="grid min-w-0 grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-4">
            <div className="min-w-0 sm:col-span-2">
              <label
                htmlFor="session-name"
                className="block text-sm font-semibold text-[#273f53]"
              >
                Academic session name
                <span className="ml-1 text-[#ad8549]">*</span>
              </label>
              <p className="mt-1 text-xs leading-5 text-[#879099]">
                For example, 2026/2027 or 2026–2027.
              </p>
              <input
                id="session-name"
                type="text"
                value={sessionName}
                onChange={(event) => onSessionNameChange(event.target.value)}
                placeholder="2026/2027"
                autoComplete="off"
                maxLength={40}
                className={fieldClassName}
              />
            </div>

            <div className="min-w-0">
              <label
                htmlFor="session-start-date"
                className="block text-sm font-semibold text-[#273f53]"
              >
                Start date
              </label>
              <p className="mt-1 text-xs leading-5 text-[#879099]">
                First day of the academic year.
              </p>
              <input
                id="session-start-date"
                type="date"
                value={sessionStartDate}
                max={sessionEndDate || undefined}
                onChange={(event) => onStartDateChange(event.target.value)}
                className={fieldClassName}
              />
            </div>

            <div className="min-w-0">
              <label
                htmlFor="session-end-date"
                className="block text-sm font-semibold text-[#273f53]"
              >
                End date
              </label>
              <p className="mt-1 text-xs leading-5 text-[#879099]">
                Last day of the academic year.
              </p>
              <input
                id="session-end-date"
                type="date"
                value={sessionEndDate}
                min={sessionStartDate || undefined}
                onChange={(event) => onEndDateChange(event.target.value)}
                className={fieldClassName}
              />
            </div>
          </div>

          {invalidDateRange && (
            <p role="alert" className="mt-4 rounded-xl border border-[#e8c7bd] bg-[#fff7f4] px-3.5 py-2.5 text-xs font-medium leading-5 text-[#9c4938]">
              The end date is earlier than the start date. Please review the session dates.
            </p>
          )}
        </div>

        <motion.aside
          initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.4, delay: shouldReduceMotion ? 0 : 0.08 }}
          className="flex min-w-0 flex-col rounded-2xl border border-[#e8dfcf] bg-[#f8f5ee] p-4 sm:rounded-3xl sm:p-6"
          aria-label="Academic session preview"
        >
          <div className="flex items-center gap-2 text-[#9a743b]">
            <CalendarDays className="h-4 w-4" />
            <span className="text-[10px] font-bold uppercase tracking-[0.17em]">
              Your session preview
            </span>
          </div>

          <p className="mt-4 break-words text-2xl font-bold tracking-tight text-[#173653] sm:text-3xl">
            {sessionName.trim() || "Your session"}
          </p>
          <p className="mt-1 text-xs text-[#78818a]">
            Academic year
          </p>

          <div className="my-5 h-px bg-[#e6dccb]" />

          <div className="grid grid-cols-2 gap-3">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#9a8a73]">
                Begins
              </p>
              <p className="mt-1 break-words text-sm font-semibold text-[#29445b]">
                {formatDate(sessionStartDate)}
              </p>
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#9a8a73]">
                Ends
              </p>
              <p className="mt-1 break-words text-sm font-semibold text-[#29445b]">
                {formatDate(sessionEndDate)}
              </p>
            </div>
          </div>

          <div className="mt-auto pt-5">
            <div className="flex items-center gap-2 rounded-xl border border-[#e6dccb] bg-white/75 px-3 py-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#a77d3d]" />
              <p className="text-xs leading-5 text-[#65717b]">
                You can refine the calendar dates later in Academic Management.
              </p>
            </div>
          </div>
        </motion.aside>
      </div>

      <div className="mt-5 flex items-start gap-3 rounded-2xl border border-[#e9e3d8] bg-white/80 p-4 sm:mt-6 sm:p-5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#f5f0e7] text-[#9a743b]">
          <Info className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[#29445b]">Why this matters</p>
          <p className="mt-1 text-xs leading-5 text-[#78818a] sm:text-sm">
            SchoolOS uses this session as the academic reference point for your
            terms, enrolments, attendance, examinations and results. Exact term
            dates can be configured after onboarding.
          </p>
        </div>
      </div>
    </motion.section>
  );
}
