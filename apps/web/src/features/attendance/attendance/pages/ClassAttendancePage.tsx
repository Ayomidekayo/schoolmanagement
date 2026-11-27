// import { useMemo, useState } from "react";
// import { useNavigate, useParams } from "react-router-dom";
// import { motion } from "framer-motion";
// import {
//   ArrowLeft,
//   CalendarDays,
//   CheckCircle2,
//   ChevronRight,
//   ClipboardCheck,
//   Clock3,
//   GraduationCap,
//   RefreshCw,
//   Users,
// } from "lucide-react";
// import type { TodayAttendanceSection, TodayAttendanceStatus } from "../../types/attendance.today.types";
// import { useClassTodayAttendance, useOpenClassTodayAttendanceSection } from "../../hooks/attendance.today.hooks";



// const cardClass =
//   "rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm";

// function formatDate(value: string) {
//   const [year, month, day] = value.slice(0, 10)
//     .split("-")
//     .map(Number);

//   if (!year || !month || !day) return value;

//   return new Intl.DateTimeFormat("en-NG", {
//     weekday: "long",
//     day: "numeric",
//     month: "long",
//     year: "numeric",
//     timeZone: "UTC",
//   }).format(
//     new Date(Date.UTC(year, month - 1, day)),
//   );
// }

// function statusLabel(status: TodayAttendanceStatus) {
//   if (status === "CLOSED") return "Completed";
//   if (status === "OPEN") return "In progress";
//   return "Not taken";
// }

// function statusClass(status: TodayAttendanceStatus) {
//   if (status === "CLOSED") {
//     return "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300";
//   }

//   if (status === "OPEN") {
//     return "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-300";
//   }

//   return "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)]";
// }

// function SectionAttendanceCard({
//   item,
//   pending,
//   onOpen,
// }: {
//   item: TodayAttendanceSection;
//   pending: boolean;
//   onOpen: () => void;
// }) {
//   const { attendance } = item;

//   const actionLabel =
//     attendance.status === "NOT_TAKEN"
//       ? "Take attendance"
//       : attendance.status === "OPEN"
//         ? "Continue attendance"
//         : "View register";

//   return (
//     <motion.article
//       layout
//       initial={{ opacity: 0, y: 8 }}
//       animate={{ opacity: 1, y: 0 }}
//       className={`${cardClass} flex min-w-0 flex-col p-4 sm:p-5`}
//     >
//       <div className="flex items-start justify-between gap-3">
//         <div className="flex min-w-0 items-center gap-3">
//           <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
//             <GraduationCap className="h-5 w-5" />
//           </div>

//           <div className="min-w-0">
//             <h2 className="truncate text-base font-bold text-[var(--color-text)]">
//               {item.section.name}
//             </h2>

//             <p className="mt-1 text-xs text-[var(--color-text-muted)]">
//               Section {item.section.code}
//             </p>
//           </div>
//         </div>

//         <span
//           className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${statusClass(attendance.status)}`}
//         >
//           {statusLabel(attendance.status)}
//         </span>
//       </div>

//       <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-[var(--color-primary-soft)]/30 p-3 sm:grid-cols-4">
//         <div>
//           <p className="text-[11px] text-[var(--color-text-muted)]">
//             Students
//           </p>
//           <p className="mt-1 text-lg font-bold tabular-nums text-[var(--color-text)]">
//             {attendance.counts.total}
//           </p>
//         </div>

//         <div>
//           <p className="text-[11px] text-[var(--color-text-muted)]">
//             Present
//           </p>
//           <p className="mt-1 text-lg font-bold tabular-nums text-emerald-600">
//             {attendance.counts.present}
//           </p>
//         </div>

//         <div>
//           <p className="text-[11px] text-[var(--color-text-muted)]">
//             Absent
//           </p>
//           <p className="mt-1 text-lg font-bold tabular-nums text-rose-600">
//             {attendance.counts.absent}
//           </p>
//         </div>

//         <div>
//           <p className="text-[11px] text-[var(--color-text-muted)]">
//             Completed
//           </p>
//           <p className="mt-1 text-lg font-bold tabular-nums text-[var(--color-text)]">
//             {attendance.counts.completionPercentage}%
//           </p>
//         </div>
//       </div>

//       <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[var(--color-border)]">
//         <div
//           className="h-full rounded-full bg-[var(--color-primary)] transition-[width]"
//           style={{
//             width: `${attendance.counts.completionPercentage}%`,
//           }}
//         />
//       </div>

//       <button
//         type="button"
//         onClick={onOpen}
//         disabled={pending}
//         className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
//       >
//         {pending ? (
//           <RefreshCw className="h-4 w-4 animate-spin" />
//         ) : attendance.status === "CLOSED" ? (
//           <CheckCircle2 className="h-4 w-4" />
//         ) : (
//           <ClipboardCheck className="h-4 w-4" />
//         )}

//         {pending ? "Opening register…" : actionLabel}

//         {!pending && (
//           <ChevronRight className="h-4 w-4" />
//         )}
//       </button>
//     </motion.article>
//   );
// }

// export default function ClassAttendancePage() {
//   const navigate = useNavigate();
//   const { id: classId } = useParams<{ id: string }>();

//   const attendanceQuery =
//     useClassTodayAttendance(classId ?? "");

//   const openMutation =
//     useOpenClassTodayAttendanceSection();

//   const [openingSectionId, setOpeningSectionId] =
//     useState<string | null>(null);

//   const overview = attendanceQuery.data;
//   const sections = overview?.sections ?? [];

//   const summary = useMemo(() => ({
//     sections: sections.length,

//    students: sections.reduce<number>(
//   (total, item) =>
//     total + item.attendance.counts.total,
//   0,
// ),

//     completed: sections.filter(
//       (item) => item.attendance.status === "CLOSED",
//     ).length,

//     inProgress: sections.filter(
//       (item) => item.attendance.status === "OPEN",
//     ).length,
//   }), [sections]);

//   function handleOpen(item: TodayAttendanceSection) {
//     if (!classId) return;

//     if (item.attendance.sessionId) {
//       navigate(
//         `/academic/attendance/sessions/${item.attendance.sessionId}`,
//       );
//       return;
//     }

//     setOpeningSectionId(item.section.id);

//     openMutation.mutate(
//       {
//         classId,
//         sectionId: item.section.id,
//       },
//       {
//         onSuccess: (response) => {
//           navigate(
//             `/academic/attendance/sessions/${response.data.session.id}`,
//           );
//         },

//         onSettled: () => {
//           setOpeningSectionId(null);
//         },
//       },
//     );
//   }

//   return (
//     <motion.main
//       initial={{ opacity: 0, y: 8 }}
//       animate={{ opacity: 1, y: 0 }}
//       transition={{ duration: 0.2 }}
//       className="mx-auto w-full max-w-[1440px] space-y-5 px-3 py-4 sm:space-y-6 sm:px-6 sm:py-6 lg:px-8"
//     >
//       <header className="space-y-4">
//         <button
//           type="button"
//           onClick={() =>
//             navigate(`/classes/${classId}`)
//           }
//           className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-[var(--color-text-muted)] transition hover:text-[var(--color-primary)]"
//         >
//           <ArrowLeft className="h-4 w-4" />
//           Back to class
//         </button>

//         <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
//           <div className="min-w-0">
//             <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-primary)]">
//               <CalendarDays className="h-4 w-4" />
//               Class attendance
//             </div>

//             <h1 className="mt-2 text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
//               {overview?.class.name ?? "Attendance"}
//             </h1>

//             <p className="mt-1 text-sm leading-6 text-[var(--color-text-muted)]">
//               Manage today's attendance for each section in this class.
//             </p>

//             {overview && (
//               <p className="mt-2 text-sm font-medium text-[var(--color-text)]">
//                 {formatDate(overview.attendanceDate)}

//                 <span className="ml-2 text-xs font-normal text-[var(--color-text-muted)]">
//                   {overview.academicSession.name}
//                   {overview.term
//                     ? ` · ${overview.term.name}`
//                     : " · Session-wide"}
//                 </span>
//               </p>
//             )}
//           </div>

//           <button
//             type="button"
//             onClick={() => void attendanceQuery.refetch()}
//             disabled={attendanceQuery.isFetching}
//             className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-semibold text-[var(--color-text)] transition hover:bg-[var(--color-primary-soft)] disabled:opacity-50 sm:w-auto"
//           >
//             <RefreshCw
//               className={`h-4 w-4 ${
//                 attendanceQuery.isFetching ? "animate-spin" : ""
//               }`}
//             />
//             Refresh
//           </button>
//         </div>
//       </header>

//       {attendanceQuery.isLoading ? (
//         <div className={`${cardClass} flex min-h-40 items-center justify-center p-6 text-sm text-[var(--color-text-muted)]`}>
//           <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
//           Loading class attendance…
//         </div>
//       ) : attendanceQuery.isError ? (
//         <div className={`${cardClass} p-5`}>
//           <p className="font-semibold text-[var(--color-text)]">
//             Unable to load class attendance
//           </p>

//           <p className="mt-1 text-sm text-[var(--color-text-muted)]">
//             {attendanceQuery.error instanceof Error
//               ? attendanceQuery.error.message
//               : "Please try again."}
//           </p>

//           <button
//             type="button"
//             onClick={() => void attendanceQuery.refetch()}
//             className="mt-4 min-h-10 rounded-xl bg-[var(--color-primary)] px-4 text-sm font-semibold text-white"
//           >
//             Try again
//           </button>
//         </div>
//       ) : (
//         <>
//           <section
//             className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4"
//             aria-label="Class attendance summary"
//           >
//             {[
//               {
//                 label: "Sections",
//                 value: summary.sections,
//                 icon: GraduationCap,
//               },
//               {
//                 label: "Students",
//                 value: summary.students,
//                 icon: Users,
//               },
//               {
//                 label: "In progress",
//                 value: summary.inProgress,
//                 icon: Clock3,
//               },
//               {
//                 label: "Completed",
//                 value: summary.completed,
//                 icon: CheckCircle2,
//               },
//             ].map(({ label, value, icon: Icon }) => (
//               <div
//                 key={label}
//                 className={`${cardClass} flex min-w-0 items-center gap-3 p-3.5 sm:p-4`}
//               >
//                 <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
//                   <Icon className="h-5 w-5" />
//                 </span>

//                 <div className="min-w-0">
//                   <p className="truncate text-[11px] font-medium text-[var(--color-text-muted)] sm:text-xs">
//                     {label}
//                   </p>

//                   <p className="mt-0.5 text-xl font-bold tabular-nums text-[var(--color-text)]">
//                     {value}
//                   </p>
//                 </div>
//               </div>
//             ))}
//           </section>

//           <section className="space-y-4">
//             <div>
//               <h2 className="text-base font-bold text-[var(--color-text)]">
//                 Class sections
//               </h2>

//               <p className="mt-1 text-sm text-[var(--color-text-muted)]">
//                 Select a section to take attendance or continue an existing register.
//               </p>
//             </div>

//             {sections.length === 0 ? (
//               <div className={`${cardClass} px-5 py-12 text-center`}>
//                 <GraduationCap className="mx-auto h-8 w-8 text-[var(--color-text-muted)]" />

//                 <h3 className="mt-3 font-semibold text-[var(--color-text)]">
//                   No active sections found
//                 </h3>

//                 <p className="mt-1 text-sm text-[var(--color-text-muted)]">
//                   This class does not currently have any active sections.
//                 </p>
//               </div>
//             ) : (
//               <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
//                 {sections.map((item) => (
//                   <SectionAttendanceCard
//                     key={item.section.id}
//                     item={item}
//                     pending={
//                       openMutation.isPending &&
//                       openingSectionId === item.section.id
//                     }
//                     onOpen={() => handleOpen(item)}
//                   />
//                 ))}
//               </div>
//             )}
//           </section>
//         </>
//       )}
//     </motion.main>
//   );
// }


import { useMemo, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Clock3,
  GraduationCap,
  RefreshCw,
  Users,
} from "lucide-react";
import type { TodayAttendanceSection, TodayAttendanceStatus } from "../../types/attendance.today.types";
import { useClassTodayAttendance, useOpenClassTodayAttendanceSection } from "../../hooks/attendance.today.hooks";



const cardClass =
  "rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm";

function formatDate(value: string) {
  const [year, month, day] = value.slice(0, 10)
    .split("-")
    .map(Number);

  if (!year || !month || !day) return value;

  return new Intl.DateTimeFormat("en-NG", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(
    new Date(Date.UTC(year, month - 1, day)),
  );
}

function statusLabel(status: TodayAttendanceStatus) {
  if (status === "CLOSED") return "Completed";
  if (status === "OPEN") return "In progress";
  return "Not taken";
}

function statusClass(status: TodayAttendanceStatus) {
  if (status === "CLOSED") {
    return "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300";
  }

  if (status === "OPEN") {
    return "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-300";
  }

  return "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)]";
}

function SectionAttendanceCard({
  item,
  pending,
  onOpen,
}: {
  item: TodayAttendanceSection;
  pending: boolean;
  onOpen: () => void;
}) {
  const { attendance } = item;

  const actionLabel =
    attendance.status === "NOT_TAKEN"
      ? "Take attendance"
      : attendance.status === "OPEN"
        ? "Continue attendance"
        : "View register";

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`${cardClass} flex min-w-0 flex-col p-4 sm:p-5`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
            <GraduationCap className="h-5 w-5" />
          </div>

          <div className="min-w-0">
            <h2 className="truncate text-base font-bold text-[var(--color-text)]">
              {item.section.name}
            </h2>

            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              Section {item.section.code}
            </p>
          </div>
        </div>

        <span
          className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${statusClass(attendance.status)}`}
        >
          {statusLabel(attendance.status)}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-[var(--color-primary-soft)]/30 p-3 sm:grid-cols-4">
        <div>
          <p className="text-[11px] text-[var(--color-text-muted)]">
            Students
          </p>
          <p className="mt-1 text-lg font-bold tabular-nums text-[var(--color-text)]">
            {attendance.counts.total}
          </p>
        </div>

        <div>
          <p className="text-[11px] text-[var(--color-text-muted)]">
            Present
          </p>
          <p className="mt-1 text-lg font-bold tabular-nums text-emerald-600">
            {attendance.counts.present}
          </p>
        </div>

        <div>
          <p className="text-[11px] text-[var(--color-text-muted)]">
            Absent
          </p>
          <p className="mt-1 text-lg font-bold tabular-nums text-rose-600">
            {attendance.counts.absent}
          </p>
        </div>

        <div>
          <p className="text-[11px] text-[var(--color-text-muted)]">
            Completed
          </p>
          <p className="mt-1 text-lg font-bold tabular-nums text-[var(--color-text)]">
            {attendance.counts.completionPercentage}%
          </p>
        </div>
      </div>

      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[var(--color-border)]">
        <div
          className="h-full rounded-full bg-[var(--color-primary)] transition-[width]"
          style={{
            width: `${attendance.counts.completionPercentage}%`,
          }}
        />
      </div>

      <button
        type="button"
        onClick={onOpen}
        disabled={pending}
        className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? (
          <RefreshCw className="h-4 w-4 animate-spin" />
        ) : attendance.status === "CLOSED" ? (
          <CheckCircle2 className="h-4 w-4" />
        ) : (
          <ClipboardCheck className="h-4 w-4" />
        )}

        {pending ? "Opening register…" : actionLabel}

        {!pending && (
          <ChevronRight className="h-4 w-4" />
        )}
      </button>
    </motion.article>
  );
}

export default function ClassAttendancePage() {
  const navigate = useNavigate();
  const { id: classId } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const requestedSectionId = searchParams.get("sectionId");

  const attendanceQuery =
    useClassTodayAttendance(classId ?? "");

  const openMutation =
    useOpenClassTodayAttendanceSection();

  const [openingSectionId, setOpeningSectionId] =
    useState<string | null>(null);

  const overview = attendanceQuery.data;
  const allSections = overview?.sections ?? [];

  // When attendance is opened from a section workspace, show only that section.
  // Without sectionId, preserve the existing class-wide attendance view.
  const selectedSection = requestedSectionId
    ? allSections.find((item) => item.section.id === requestedSectionId) ?? null
    : null;

  const sections = useMemo(
    () => requestedSectionId
      ? allSections.filter((item) => item.section.id === requestedSectionId)
      : allSections,
    [allSections, requestedSectionId],
  );

  const invalidSectionSelection = Boolean(
    requestedSectionId && overview && !selectedSection,
  );

  const summary = useMemo(() => ({
    sections: sections.length,

   students: sections.reduce<number>(
  (total, item) =>
    total + item.attendance.counts.total,
  0,
),

    completed: sections.filter(
      (item) => item.attendance.status === "CLOSED",
    ).length,

    inProgress: sections.filter(
      (item) => item.attendance.status === "OPEN",
    ).length,
  }), [sections]);

  function handleOpen(item: TodayAttendanceSection) {
    if (!classId) return;

    if (item.attendance.sessionId) {
      navigate(
        `/academic/attendance/sessions/${item.attendance.sessionId}`,
      );
      return;
    }

    setOpeningSectionId(item.section.id);

    openMutation.mutate(
      {
        classId,
        sectionId: item.section.id,
      },
      {
        onSuccess: (response) => {
          navigate(
            `/academic/attendance/sessions/${response.data.session.id}`,
          );
        },

        onSettled: () => {
          setOpeningSectionId(null);
        },
      },
    );
  }

  return (
    <motion.main
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="mx-auto w-full max-w-[1440px] space-y-5 px-3 py-4 sm:space-y-6 sm:px-6 sm:py-6 lg:px-8"
    >
      <header className="space-y-4">
        <button
          type="button"
          onClick={() =>
            navigate(
              requestedSectionId
                ? `/classes/sections/${requestedSectionId}`
                : `/classes/${classId}`,
            )
          }
          className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-[var(--color-text-muted)] transition hover:text-[var(--color-primary)]"
        >
          <ArrowLeft className="h-4 w-4" />
          {requestedSectionId ? "Back to section" : "Back to class"}
        </button>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-primary)]">
              <CalendarDays className="h-4 w-4" />
              {requestedSectionId ? "Section attendance" : "Class attendance"}
            </div>

            <h1 className="mt-2 text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
              {selectedSection
                ? `${overview?.class.name} · ${selectedSection.section.name}`
                : overview?.class.name ?? "Attendance"}
            </h1>

            <p className="mt-1 text-sm leading-6 text-[var(--color-text-muted)]">
              {requestedSectionId
                ? "Manage attendance for this section only."
                : "Manage today's attendance for each section in this class."}
            </p>

            {overview && (
              <p className="mt-2 text-sm font-medium text-[var(--color-text)]">
                {formatDate(overview.attendanceDate)}

                <span className="ml-2 text-xs font-normal text-[var(--color-text-muted)]">
                  {overview.academicSession.name}
                  {overview.term
                    ? ` · ${overview.term.name}`
                    : " · Session-wide"}
                </span>
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => void attendanceQuery.refetch()}
            disabled={attendanceQuery.isFetching}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-semibold text-[var(--color-text)] transition hover:bg-[var(--color-primary-soft)] disabled:opacity-50 sm:w-auto"
          >
            <RefreshCw
              className={`h-4 w-4 ${
                attendanceQuery.isFetching ? "animate-spin" : ""
              }`}
            />
            Refresh
          </button>
        </div>
      </header>

      {attendanceQuery.isLoading ? (
        <div className={`${cardClass} flex min-h-40 items-center justify-center p-6 text-sm text-[var(--color-text-muted)]`}>
          <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
          Loading class attendance…
        </div>
      ) : attendanceQuery.isError ? (
        <div className={`${cardClass} p-5`}>
          <p className="font-semibold text-[var(--color-text)]">
            Unable to load class attendance
          </p>

          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            {attendanceQuery.error instanceof Error
              ? attendanceQuery.error.message
              : "Please try again."}
          </p>

          <button
            type="button"
            onClick={() => void attendanceQuery.refetch()}
            className="mt-4 min-h-10 rounded-xl bg-[var(--color-primary)] px-4 text-sm font-semibold text-white"
          >
            Try again
          </button>
        </div>
      ) : invalidSectionSelection ? (
        <div className={`${cardClass} px-5 py-12 text-center`}>
          <GraduationCap className="mx-auto h-8 w-8 text-[var(--color-text-muted)]" />
          <h2 className="mt-3 font-semibold text-[var(--color-text)]">
            Section not found in this class
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-[var(--color-text-muted)]">
            The selected section is unavailable, inactive, or does not belong to this class. Return to the section details and open attendance again.
          </p>
          <button
            type="button"
            onClick={() => navigate(`/classes/sections/${requestedSectionId}`)}
            className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--color-primary)] px-4 text-sm font-semibold text-white"
          >
            Back to section
          </button>
        </div>
      ) : (
        <>
          <section
            className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4"
            aria-label={requestedSectionId ? "Section attendance summary" : "Class attendance summary"}
          >
            {[
              {
                label: requestedSectionId ? "Section" : "Sections",
                value: summary.sections,
                icon: GraduationCap,
              },
              {
                label: "Students",
                value: summary.students,
                icon: Users,
              },
              {
                label: "In progress",
                value: summary.inProgress,
                icon: Clock3,
              },
              {
                label: "Completed",
                value: summary.completed,
                icon: CheckCircle2,
              },
            ].map(({ label, value, icon: Icon }) => (
              <div
                key={label}
                className={`${cardClass} flex min-w-0 items-center gap-3 p-3.5 sm:p-4`}
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                  <Icon className="h-5 w-5" />
                </span>

                <div className="min-w-0">
                  <p className="truncate text-[11px] font-medium text-[var(--color-text-muted)] sm:text-xs">
                    {label}
                  </p>

                  <p className="mt-0.5 text-xl font-bold tabular-nums text-[var(--color-text)]">
                    {value}
                  </p>
                </div>
              </div>
            ))}
          </section>

          <section className="space-y-4">
            <div>
              <h2 className="text-base font-bold text-[var(--color-text)]">
                {requestedSectionId ? "Selected section" : "Class sections"}
              </h2>

              <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                {requestedSectionId
                  ? "Only students and attendance records for this section are shown."
                  : "Select a section to take attendance or continue an existing register."}
              </p>
            </div>

            {sections.length === 0 ? (
              <div className={`${cardClass} px-5 py-12 text-center`}>
                <GraduationCap className="mx-auto h-8 w-8 text-[var(--color-text-muted)]" />

                <h3 className="mt-3 font-semibold text-[var(--color-text)]">
                  No active sections found
                </h3>

                <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                  This class does not currently have any active sections.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
                {sections.map((item) => (
                  <SectionAttendanceCard
                    key={item.section.id}
                    item={item}
                    pending={
                      openMutation.isPending &&
                      openingSectionId === item.section.id
                    }
                    onOpen={() => handleOpen(item)}
                  />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </motion.main>
  );
}