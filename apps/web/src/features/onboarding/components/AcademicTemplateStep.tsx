// // import {
// //   Check,
// //   ChevronRight,
// //   Globe2,
// //   GraduationCap,
// //   School2,
// // } from "lucide-react";

// // import type { AcademicTemplate } from "../types/onboarding.types";

// // /**
// //  * The template API should return its suggested programs alongside
// //  * levels and terms. Keeping this optional makes the selector compatible
// //  * with templates that do not define department/program suggestions.
// //  */
// // type AcademicTemplateWithPrograms = AcademicTemplate & {
// //   programs?: Array<{
// //     id?: string;
// //     name: string;
// //     code: string;
// //     sequence?: number;
// //   }>;
// //   subjects?: Array<{
// //     id?: string;
// //     name: string;
// //     code: string;
// //     sequence?: number;
// //   }>;
// // };

// // interface AcademicTemplateStepProps {
// //   templates: AcademicTemplate[];
// //   loading: boolean;
// //   selectedCode: string;
// //   onChange: (code: string) => void;
// // }

// // export default function AcademicTemplateStep({
// //   templates,
// //   loading,
// //   selectedCode,
// //   onChange,
// // }: AcademicTemplateStepProps) {
// //   if (loading) {
// //     return (
// //       <div className="py-16">
// //         <div className="flex flex-col items-center justify-center text-center">
// //           <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50">
// //             <div className="h-5 w-5 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
// //           </div>

// //           <h3 className="text-sm font-semibold text-slate-900">
// //             Loading academic structures
// //           </h3>

// //           <p className="mt-1 text-sm text-slate-500">
// //             Preparing the available templates for your school.
// //           </p>
// //         </div>
// //       </div>
// //     );
// //   }

// //   if (templates.length === 0) {
// //     return (
// //       <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
// //         <h3 className="font-semibold text-amber-900">
// //           No academic templates available
// //         </h3>

// //         <p className="mt-1 text-sm leading-6 text-amber-700">
// //           There are currently no active academic structures available.
// //           Please contact your administrator.
// //         </p>
// //       </div>
// //     );
// //   }

// //   const templatesWithPrograms =
// //     templates as AcademicTemplateWithPrograms[];

// //   return (
// //     <section>
// //       <div className="mb-7">
// //         <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
// //           <GraduationCap className="h-3.5 w-3.5" />
// //           Academic structure
// //         </div>

// //         <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
// //           Choose your academic structure
// //         </h2>

// //         <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
// //           Select the structure that best matches your school&apos;s curriculum.
// //           You can review and customise its levels, classes and suggested
// //           departments before completing onboarding.
// //         </p>
// //       </div>

// //       <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
// //         {templatesWithPrograms.map((template) => {
// //           const selected = selectedCode === template.code;
// //           const suggestedPrograms = template.programs ?? [];
// //           const suggestedSubjects = template.subjects ?? [];

// //           const Icon =
// //             template.code === "AMERICAN"
// //               ? GraduationCap
// //               : template.code === "BRITISH"
// //                 ? Globe2
// //                 : School2;

// //           return (
// //             <button
// //               key={template.id}
// //               type="button"
// //               aria-pressed={selected}
// //               onClick={() => onChange(template.code)}
// //               className={[
// //                 "group relative flex min-h-[290px] flex-col overflow-hidden rounded-2xl border p-6 text-left",
// //                 "transition-all duration-300 ease-out",
// //                 "focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2",
// //                 selected
// //                   ? [
// //                       "border-blue-600",
// //                       "bg-gradient-to-br from-blue-50 via-white to-white",
// //                       "shadow-lg shadow-blue-100/70",
// //                       "ring-1 ring-blue-600/10",
// //                     ].join(" ")
// //                   : [
// //                       "border-slate-200",
// //                       "bg-white",
// //                       "hover:-translate-y-1",
// //                       "hover:border-blue-300",
// //                       "hover:shadow-xl hover:shadow-slate-200/60",
// //                     ].join(" "),
// //               ].join(" ")}
// //             >
// //               <div
// //                 className={[
// //                   "pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full",
// //                   "bg-blue-100/70 blur-3xl",
// //                   "transition-opacity duration-500",
// //                   selected
// //                     ? "opacity-100"
// //                     : "opacity-0 group-hover:opacity-100",
// //                 ].join(" ")}
// //               />

// //               <div
// //                 className={[
// //                   "absolute right-5 top-5 flex h-8 w-8 items-center justify-center rounded-full",
// //                   "transition-all duration-300",
// //                   selected
// //                     ? "scale-100 bg-blue-600 text-white opacity-100"
// //                     : "scale-75 bg-slate-100 text-slate-400 opacity-0 group-hover:opacity-100",
// //                 ].join(" ")}
// //               >
// //                 <Check className="h-4 w-4" strokeWidth={2.5} />
// //               </div>

// //               <div
// //                 className={[
// //                   "relative flex h-12 w-12 items-center justify-center rounded-xl",
// //                   "transition-all duration-300",
// //                   selected
// //                     ? "bg-blue-600 text-white shadow-md shadow-blue-200"
// //                     : "bg-slate-100 text-slate-700 group-hover:scale-110 group-hover:bg-blue-50 group-hover:text-blue-600",
// //                 ].join(" ")}
// //               >
// //                 <Icon className="h-6 w-6" strokeWidth={1.8} />
// //               </div>

// //               <div className="relative mt-5 flex flex-1 flex-col">
// //                 <h3
// //                   className={[
// //                     "text-lg font-bold transition-colors duration-200",
// //                     selected
// //                       ? "text-blue-950"
// //                       : "text-slate-900 group-hover:text-blue-700",
// //                   ].join(" ")}
// //                 >
// //                   {template.name}
// //                 </h3>

// //                 <p className="mt-2 text-sm leading-6 text-slate-500">
// //                   {template.description ??
// //                     "Academic structure template for your school."}
// //                 </p>

// //                 <div className="mt-auto pt-6">
// //                   <div className="flex flex-wrap gap-2">
// //                     <span
// //                       className={[
// //                         "rounded-lg px-3 py-1.5 text-xs font-semibold",
// //                         selected
// //                           ? "bg-blue-100 text-blue-700"
// //                           : "bg-slate-100 text-slate-600",
// //                       ].join(" ")}
// //                     >
// //                       {template.levels.length} levels
// //                     </span>

// //                     <span
// //                       className={[
// //                         "rounded-lg px-3 py-1.5 text-xs font-semibold",
// //                         selected
// //                           ? "bg-blue-100 text-blue-700"
// //                           : "bg-slate-100 text-slate-600",
// //                       ].join(" ")}
// //                     >
// //                       {template.terms.length} terms
// //                     </span>

// //                     <span
// //                       className={[
// //                         "rounded-lg px-3 py-1.5 text-xs font-semibold",
// //                         selected
// //                           ? "bg-violet-100 text-violet-700"
// //                           : "bg-violet-50 text-violet-700",
// //                       ].join(" ")}
// //                     >
// //                       {suggestedPrograms.length > 0
// //                         ? `${suggestedPrograms.length} department suggestions`
// //                         : "No preset departments"}
// //                     </span>

// //                     <span
// //                       className={[
// //                         "rounded-lg px-3 py-1.5 text-xs font-semibold",
// //                         selected
// //                           ? "bg-emerald-100 text-emerald-700"
// //                           : "bg-emerald-50 text-emerald-700",
// //                       ].join(" ")}
// //                     >
// //                       {suggestedSubjects.length > 0
// //                         ? `${suggestedSubjects.length} subject suggestions`
// //                         : "Add your own subjects"}
// //                     </span>
// //                   </div>

// //                   {suggestedPrograms.length > 0 && (
// //                     <div className="mt-3 flex flex-wrap gap-1.5">
// //                       {suggestedPrograms.slice(0, 4).map((program) => (
// //                         <span
// //                           key={program.id ?? program.code}
// //                           className="rounded-md border border-slate-200 bg-white/80 px-2 py-1 text-[11px] font-medium text-slate-600"
// //                         >
// //                           {program.name}
// //                         </span>
// //                       ))}

// //                       {suggestedPrograms.length > 4 && (
// //                         <span className="px-1 py-1 text-[11px] font-medium text-slate-500">
// //                           +{suggestedPrograms.length - 4} more
// //                         </span>
// //                       )}
// //                     </div>
// //                   )}
// //                 </div>
// //               </div>

// //               <div
// //                 className={[
// //                   "relative mt-5 flex items-center gap-1 text-xs font-semibold",
// //                   "transition-all duration-300",
// //                   selected
// //                     ? "translate-x-0 text-blue-600"
// //                     : "text-slate-400 group-hover:translate-x-1 group-hover:text-blue-600",
// //                 ].join(" ")}
// //               >
// //                 {selected ? "Selected" : "Select structure"}
// //                 <ChevronRight className="h-3.5 w-3.5" />
// //               </div>
// //             </button>
// //           );
// //         })}
// //       </div>

// //       <div className="mt-6 flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5">
// //         <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white text-slate-500 shadow-sm">
// //           <GraduationCap className="h-3.5 w-3.5" />
// //         </div>

// //         <p className="text-xs leading-5 text-slate-500">
// //           Your selection provides the starting levels, classes, terms and any
// //           suggested departments for your school. You will be able to review
// //           and customise the suggestions before completing onboarding.
// //         </p>
// //       </div>
// //     </section>
// //   );
// // }





// import { motion, useReducedMotion } from "framer-motion";
// import {
//   CalendarDays,
//   CheckCircle2,
//   Info,
//   Sparkles,
// } from "lucide-react";

// interface AcademicSessionStepProps {
//   sessionName: string;
//   sessionStartDate: string;
//   sessionEndDate: string;
//   onSessionNameChange: (value: string) => void;
//   onStartDateChange: (value: string) => void;
//   onEndDateChange: (value: string) => void;
// }

// const fieldClassName =
//   "mt-2.5 block h-12 w-full min-w-0 rounded-xl border border-[#e5e0d7] bg-white px-3.5 text-base text-[#173653] shadow-sm outline-none transition duration-200 placeholder:text-[#9a9b9b] hover:border-[#c8bda9] focus:border-[#b88b42] focus:ring-4 focus:ring-[#d5ad63]/20 sm:text-[15px]";

// function formatDate(value: string): string {
//   if (!value) return "Not selected";

//   const date = new Date(`${value}T00:00:00`);
//   if (Number.isNaN(date.getTime())) return value;

//   return new Intl.DateTimeFormat("en-GB", {
//     day: "numeric",
//     month: "short",
//     year: "numeric",
//   }).format(date);
// }

// export default function AcademicSessionStep({
//   sessionName,
//   sessionStartDate,
//   sessionEndDate,
//   onSessionNameChange,
//   onStartDateChange,
//   onEndDateChange,
// }: AcademicSessionStepProps) {
//   const shouldReduceMotion = useReducedMotion();

//   const invalidDateRange =
//     Boolean(sessionStartDate && sessionEndDate) &&
//     sessionEndDate < sessionStartDate;

//   return (
//     <motion.section
//       initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
//       animate={{ opacity: 1, y: 0 }}
//       transition={{ duration: shouldReduceMotion ? 0 : 0.35, ease: "easeOut" }}
//       className="mx-auto w-full min-w-0"
//       aria-labelledby="academic-session-heading"
//     >
//       <div className="mb-6 flex items-start gap-3 sm:mb-8 sm:gap-4">
//         <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#173653] text-[#f5f0e7] shadow-lg shadow-[#173653]/15 sm:h-12 sm:w-12">
//           <CalendarDays className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={1.8} />
//         </div>

//         <div className="min-w-0 flex-1">
//           <div className="mb-1.5 inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#a77d3d] sm:text-[11px]">
//             <Sparkles className="h-3.5 w-3.5" />
//             Academic calendar
//           </div>
//           <h2
//             id="academic-session-heading"
//             className="text-xl font-bold tracking-tight text-[#173653] sm:text-2xl"
//           >
//             Set up your academic session
//           </h2>
//           <p className="mt-2 max-w-2xl text-sm leading-6 text-[#66727d] sm:text-[15px]">
//             Tell SchoolOS when your school year begins and ends. This creates
//             the calendar that will organise terms, attendance, examinations
//             and academic records.
//           </p>
//         </div>
//       </div>

//       <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(260px,0.85fr)] lg:gap-5">
//         <div className="min-w-0 rounded-2xl border border-[#e9e4db] bg-white p-4 shadow-[0_8px_30px_rgba(23,54,83,0.045)] sm:rounded-3xl sm:p-6 lg:p-7">
//           <div className="mb-5 flex items-center justify-between gap-3">
//             <div>
//               <h3 className="text-sm font-bold text-[#173653] sm:text-base">
//                 Session details
//               </h3>
//               <p className="mt-1 text-xs leading-5 text-[#7b858d] sm:text-sm">
//                 Use the academic-year naming convention familiar to your school.
//               </p>
//             </div>
//             <span className="hidden rounded-full border border-[#eadfc9] bg-[#fbf8f1] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#9c7438] min-[390px]:inline-flex">
//               Step setup
//             </span>
//           </div>

//           <div className="grid min-w-0 grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-4">
//             <div className="min-w-0 sm:col-span-2">
//               <label
//                 htmlFor="session-name"
//                 className="block text-sm font-semibold text-[#273f53]"
//               >
//                 Academic session name
//                 <span className="ml-1 text-[#ad8549]">*</span>
//               </label>
//               <p className="mt-1 text-xs leading-5 text-[#879099]">
//                 For example, 2026/2027 or 2026–2027.
//               </p>
//               <input
//                 id="session-name"
//                 type="text"
//                 value={sessionName}
//                 onChange={(event) => onSessionNameChange(event.target.value)}
//                 placeholder="2026/2027"
//                 autoComplete="off"
//                 maxLength={40}
//                 className={fieldClassName}
//               />
//             </div>

//             <div className="min-w-0">
//               <label
//                 htmlFor="session-start-date"
//                 className="block text-sm font-semibold text-[#273f53]"
//               >
//                 Start date
//               </label>
//               <p className="mt-1 text-xs leading-5 text-[#879099]">
//                 First day of the academic year.
//               </p>
//               <input
//                 id="session-start-date"
//                 type="date"
//                 value={sessionStartDate}
//                 max={sessionEndDate || undefined}
//                 onChange={(event) => onStartDateChange(event.target.value)}
//                 className={fieldClassName}
//               />
//             </div>

//             <div className="min-w-0">
//               <label
//                 htmlFor="session-end-date"
//                 className="block text-sm font-semibold text-[#273f53]"
//               >
//                 End date
//               </label>
//               <p className="mt-1 text-xs leading-5 text-[#879099]">
//                 Last day of the academic year.
//               </p>
//               <input
//                 id="session-end-date"
//                 type="date"
//                 value={sessionEndDate}
//                 min={sessionStartDate || undefined}
//                 onChange={(event) => onEndDateChange(event.target.value)}
//                 className={fieldClassName}
//               />
//             </div>
//           </div>

//           {invalidDateRange && (
//             <p role="alert" className="mt-4 rounded-xl border border-[#e8c7bd] bg-[#fff7f4] px-3.5 py-2.5 text-xs font-medium leading-5 text-[#9c4938]">
//               The end date is earlier than the start date. Please review the session dates.
//             </p>
//           )}
//         </div>

//         <motion.aside
//           initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
//           animate={{ opacity: 1, y: 0 }}
//           transition={{ duration: shouldReduceMotion ? 0 : 0.4, delay: shouldReduceMotion ? 0 : 0.08 }}
//           className="flex min-w-0 flex-col rounded-2xl border border-[#e8dfcf] bg-[#f8f5ee] p-4 sm:rounded-3xl sm:p-6"
//           aria-label="Academic session preview"
//         >
//           <div className="flex items-center gap-2 text-[#9a743b]">
//             <CalendarDays className="h-4 w-4" />
//             <span className="text-[10px] font-bold uppercase tracking-[0.17em]">
//               Your session preview
//             </span>
//           </div>

//           <p className="mt-4 break-words text-2xl font-bold tracking-tight text-[#173653] sm:text-3xl">
//             {sessionName.trim() || "Your session"}
//           </p>
//           <p className="mt-1 text-xs text-[#78818a]">
//             Academic year
//           </p>

//           <div className="my-5 h-px bg-[#e6dccb]" />

//           <div className="grid grid-cols-2 gap-3">
//             <div className="min-w-0">
//               <p className="text-[10px] font-bold uppercase tracking-wider text-[#9a8a73]">
//                 Begins
//               </p>
//               <p className="mt-1 break-words text-sm font-semibold text-[#29445b]">
//                 {formatDate(sessionStartDate)}
//               </p>
//             </div>
//             <div className="min-w-0">
//               <p className="text-[10px] font-bold uppercase tracking-wider text-[#9a8a73]">
//                 Ends
//               </p>
//               <p className="mt-1 break-words text-sm font-semibold text-[#29445b]">
//                 {formatDate(sessionEndDate)}
//               </p>
//             </div>
//           </div>

//           <div className="mt-auto pt-5">
//             <div className="flex items-center gap-2 rounded-xl border border-[#e6dccb] bg-white/75 px-3 py-2.5">
//               <CheckCircle2 className="h-4 w-4 shrink-0 text-[#a77d3d]" />
//               <p className="text-xs leading-5 text-[#65717b]">
//                 You can refine the calendar dates later in Academic Management.
//               </p>
//             </div>
//           </div>
//         </motion.aside>
//       </div>

//       <div className="mt-5 flex items-start gap-3 rounded-2xl border border-[#e9e3d8] bg-white/80 p-4 sm:mt-6 sm:p-5">
//         <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#f5f0e7] text-[#9a743b]">
//           <Info className="h-4 w-4" />
//         </div>
//         <div className="min-w-0">
//           <p className="text-sm font-semibold text-[#29445b]">Why this matters</p>
//           <p className="mt-1 text-xs leading-5 text-[#78818a] sm:text-sm">
//             SchoolOS uses this session as the academic reference point for your
//             terms, enrolments, attendance, examinations and results. Exact term
//             dates can be configured after onboarding.
//           </p>
//         </div>
//       </div>
//     </motion.section>
//   );
// }




import { motion, useReducedMotion } from "framer-motion";
import {
  Check,
  ChevronRight,
  Globe2,
  GraduationCap,
  School2,
  Sparkles,
} from "lucide-react";

import type { AcademicTemplate } from "../types/onboarding.types";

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
  const shouldReduceMotion = useReducedMotion();

  if (loading) {
    return (
      <section className="mx-auto w-full min-w-0" aria-live="polite">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#173653] text-[#f5f0e7]">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-[#a77d3d]">
              Academic structure
            </p>
            <h2 className="mt-1 text-lg font-bold text-[#173653] sm:text-xl">
              Preparing your options
            </h2>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="animate-pulse rounded-2xl border border-[#e9e3d8] bg-white p-5"
            >
              <div className="h-11 w-11 rounded-xl bg-[#eee9df]" />
              <div className="mt-5 h-4 w-2/3 rounded bg-[#eee9df]" />
              <div className="mt-3 h-3 w-full rounded bg-[#f2efe9]" />
              <div className="mt-2 h-3 w-4/5 rounded bg-[#f2efe9]" />
              <div className="mt-6 h-7 w-1/2 rounded-lg bg-[#f2efe9]" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (templates.length === 0) {
    return (
      <section className="rounded-2xl border border-[#e8dfcf] bg-[#f8f5ee] p-5 sm:rounded-3xl sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#9a743b]">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h3 className="font-bold text-[#173653]">
              No academic templates available
            </h3>
            <p className="mt-1 text-sm leading-6 text-[#66727d]">
              There are currently no active structures matching this school
              profile. Please review the school type and education system, or
              contact your platform administrator.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <motion.section
      initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: shouldReduceMotion ? 0 : 0.35, ease: "easeOut" }}
      className="mx-auto w-full min-w-0"
      aria-labelledby="academic-template-heading"
    >
      <div className="mb-6 flex items-start gap-3 sm:mb-8 sm:gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#173653] text-[#f5f0e7] shadow-lg shadow-[#173653]/15 sm:h-12 sm:w-12">
          <GraduationCap className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={1.8} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="mb-1.5 inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#a77d3d] sm:text-[11px]">
            <Sparkles className="h-3.5 w-3.5" />
            Academic structure
          </div>
          <h2
            id="academic-template-heading"
            className="text-xl font-bold tracking-tight text-[#173653] sm:text-2xl"
          >
            Choose your academic structure
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#66727d] sm:text-[15px]">
            Select the curriculum structure that best matches your school.
            You can review and customise the suggested levels, classes,
            programmes and subjects before completing setup.
          </p>
        </div>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 2xl:grid-cols-3">
        {templates.map((template, index) => {
          const selected = selectedCode === template.code;
          const suggestedPrograms = template.programs ?? [];
          const suggestedSubjects = template.subjects ?? [];
          const Icon =
            template.code.toUpperCase().includes("AMERICAN")
              ? GraduationCap
              : template.code.toUpperCase().includes("BRITISH")
                ? Globe2
                : School2;

          return (
            <motion.button
              key={template.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(template.code)}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: shouldReduceMotion ? 0 : 0.28,
                delay: shouldReduceMotion ? 0 : Math.min(index * 0.05, 0.2),
              }}
              whileHover={shouldReduceMotion ? undefined : { y: -3 }}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.99 }}
              className={[
                "group relative flex min-h-[260px] min-w-0 flex-col overflow-hidden rounded-2xl border p-4 text-left outline-none transition-colors duration-200 sm:min-h-[285px] sm:rounded-3xl sm:p-5 lg:p-6",
                "focus-visible:ring-4 focus-visible:ring-[#d5ad63]/25",
                selected
                  ? "border-[#c49a57] bg-[#fbf7ee] shadow-[0_12px_30px_rgba(23,54,83,0.09)]"
                  : "border-[#e9e3d8] bg-white hover:border-[#cfc1a8] hover:bg-[#fffdfa]",
              ].join(" ")}
            >
              <div className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-[#d5ad63]/10 blur-3xl transition-opacity duration-300 group-hover:opacity-100" />

              <div className="relative flex items-start justify-between gap-3">
                <div
                  className={[
                    "flex h-11 w-11 items-center justify-center rounded-xl transition-colors duration-200 sm:h-12 sm:w-12",
                    selected
                      ? "bg-[#173653] text-[#f5f0e7]"
                      : "bg-[#f2f0eb] text-[#536575] group-hover:bg-[#f5f0e7] group-hover:text-[#173653]",
                  ].join(" ")}
                >
                  <Icon className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={1.8} />
                </div>
                <div
                  className={[
                    "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors duration-200",
                    selected
                      ? "border-[#173653] bg-[#173653] text-white"
                      : "border-[#e1ddd5] bg-white text-transparent group-hover:border-[#c49a57]",
                  ].join(" ")}
                >
                  <Check className="h-4 w-4" strokeWidth={2.6} />
                </div>
              </div>

              <div className="relative mt-5 flex min-w-0 flex-1 flex-col">
                <h3 className="break-words text-base font-bold text-[#173653] sm:text-lg">
                  {template.name}
                </h3>
                <p className="mt-2 text-xs leading-5 text-[#78818a] sm:text-sm sm:leading-6">
                  {template.description ??
                    "Academic structure template for your school."}
                </p>

                <div className="mt-auto pt-5">
                  <div className="grid grid-cols-2 gap-2">
                    <span className="rounded-lg border border-[#e9e3d8] bg-white/80 px-2.5 py-2 text-[11px] font-semibold text-[#536575]">
                      {template.levels.length} levels
                    </span>
                    <span className="rounded-lg border border-[#e9e3d8] bg-white/80 px-2.5 py-2 text-[11px] font-semibold text-[#536575]">
                      {template.terms.length} terms
                    </span>
                    <span className="rounded-lg border border-[#e9e3d8] bg-white/80 px-2.5 py-2 text-[11px] font-semibold text-[#536575]">
                      {suggestedPrograms.length} programmes
                    </span>
                    <span className="rounded-lg border border-[#e9e3d8] bg-white/80 px-2.5 py-2 text-[11px] font-semibold text-[#536575]">
                      {suggestedSubjects.length} subjects
                    </span>
                  </div>

                  {suggestedPrograms.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {suggestedPrograms.slice(0, 4).map((program) => (
                        <span
                          key={program.id ?? program.code}
                          className="max-w-full break-words rounded-md border border-[#e8e3da] bg-white/80 px-2 py-1 text-[10px] font-medium text-[#66727d]"
                        >
                          {program.name}
                        </span>
                      ))}
                      {suggestedPrograms.length > 4 && (
                        <span className="px-1 py-1 text-[10px] font-medium text-[#78818a]">
                          +{suggestedPrograms.length - 4} more
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div
                className={[
                  "relative mt-5 flex items-center justify-between gap-2 border-t pt-3 text-xs font-bold",
                  selected
                    ? "border-[#e5dac6] text-[#173653]"
                    : "border-[#eeeae2] text-[#899199] group-hover:text-[#173653]",
                ].join(" ")}
              >
                <span>{selected ? "Selected structure" : "Select this structure"}</span>
                <ChevronRight className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
              </div>
            </motion.button>
          );
        })}
      </div>

      <div className="mt-5 flex items-start gap-3 rounded-2xl border border-[#e9e3d8] bg-white/80 p-4 sm:mt-6 sm:p-5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#f5f0e7] text-[#9a743b]">
          <GraduationCap className="h-4 w-4" />
        </div>
        <p className="min-w-0 text-xs leading-5 text-[#78818a] sm:text-sm">
          Your selection provides a starting point, not a fixed curriculum.
          You can edit the suggested levels, classes, programmes and subjects
          before completing onboarding and continue managing them afterward.
        </p>
      </div>
    </motion.section>
  );
}
