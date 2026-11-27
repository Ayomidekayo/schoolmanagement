

// import {
//   ArrowLeft,
//   BookOpen,
//   CalendarDays,
//   AlertTriangle,
//   ChevronRight,
//   Edit3,
//   GraduationCap,
//   Mail,
//   MapPin,
//   Phone,
//   ShieldCheck,
//   UserRound,
//   UsersRound,
// } from "lucide-react";
// import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
// import { useState } from "react";

// import Avatar from "../../../components/ui/Avatar";
// import StudentPhotoCard from "../components/StudentPhotoCard";
// import {
//   useActivateStudent,
//   useDeactivateStudent,
//   useStudent,
// } from "../hooks/student.hooks";


// export default function StudentDetailsPage() {
//   const { id } = useParams<{ id: string }>();
//   const navigate = useNavigate();
//   const location = useLocation();

//   // Preserve the originating directory (global students or a class roster).
//   // Only accept local application paths to avoid unsafe redirects.
//   const requestedReturnTo = (
//     location.state as { returnTo?: unknown } | null
//   )?.returnTo;

//   const returnTo =
//     typeof requestedReturnTo === "string" &&
//     requestedReturnTo.startsWith("/") &&
//     !requestedReturnTo.startsWith("//") &&
//     (requestedReturnTo === "/students" ||
//       requestedReturnTo.startsWith("/classes/"))
//       ? requestedReturnTo
//       : "/students";

//   const [showDeactivateModal, setShowDeactivateModal] =
//     useState(false);

//   const deactivateStudentMutation = useDeactivateStudent();
//   const activateStudentMutation = useActivateStudent();

//   const {
//     data: student,
//     isLoading,
//     isError,
//   } = useStudent(id);

//   if (isLoading) {
//     return <StudentDetailsSkeleton />;
//   }

//   if (isError || !student) {
//     return <StudentNotFound returnTo={returnTo} />;
//   }

//   const activeEnrollment =
//     student.enrollments?.find(
//       (enrollment) => enrollment.status === "ACTIVE",
//     ) ?? student.enrollments?.[0];

//   const fullName = [
//     student.firstName,
//     student.middleName,
//     student.lastName,
//   ]
//     .filter(Boolean)
//     .join(" ");

//   const initials = getInitials(fullName);

//   return (
//     <div className="min-h-full bg-slate-50/70 dark:bg-slate-950">
//       <div className="mx-auto w-full max-w-[1600px] px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
//         {/* -------------------------------------------------
//             TOP NAVIGATION
//         -------------------------------------------------- */}
//         <div className="mb-5 flex items-center justify-between gap-3">
//           <Link
//             to={returnTo}
//             className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-950 dark:text-slate-400 dark:hover:text-white"
//           >
//             <ArrowLeft className="h-4 w-4" />
//             <span>Students</span>
//           </Link>

//           <div className="flex items-center gap-2">
//             <Link
//               to={`/students/${student.id}/edit`}
//               className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
//             >
//               <Edit3 className="h-4 w-4" />
//               <span className="hidden xs:inline sm:inline">
//                 Edit Student
//               </span>
//             </Link>

//             {student.status === "ACTIVE" && (
//               <button
//                 type="button"
//                 onClick={() => setShowDeactivateModal(true)}
//                 className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 text-sm font-semibold text-red-600 shadow-sm transition hover:bg-red-50 dark:border-red-900/40 dark:bg-slate-900 dark:text-red-400 dark:hover:bg-red-950/30"
//               >
//                 <AlertTriangle className="h-4 w-4" />
//                 <span className="hidden sm:inline">
//                   Deactivate
//                 </span>
//               </button>
//             )}

//             {student.status === "INACTIVE" && (
//               <button
//                 type="button"
//                 disabled={activateStudentMutation.isPending}
//                 onClick={() => {
//                   if (!id) return;

//                   activateStudentMutation.mutate(id);
//                 }}
//                 className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 text-sm font-semibold text-emerald-600 shadow-sm transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-emerald-900/40 dark:bg-slate-900 dark:text-emerald-400 dark:hover:bg-emerald-950/30"
//               >
//                 <ShieldCheck className="h-4 w-4" />
//                 <span className="hidden sm:inline">
//                   {activateStudentMutation.isPending
//                     ? "Activating..."
//                     : "Activate"}
//                 </span>
//               </button>
//             )}
//           </div>
//         </div>

//         {/* -------------------------------------------------
//             STUDENT HERO
//         -------------------------------------------------- */}
//         <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
//           <div className="relative">
//             {/* Accent background */}
//             <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-r from-[var(--color-primary)]/15 via-[var(--color-primary)]/5 to-transparent" />

//             <div className="relative px-5 pb-6 pt-6 sm:px-7 lg:px-8 lg:pb-7">
//               <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
//                 {/* Identity */}
//                 <div className="flex min-w-0 items-center gap-4 sm:gap-5">
//                   <div className="relative shrink-0">
//                     <Avatar
//                       name={fullName}
//                       src={student.profilePhotoUrl}
//                       size="xl"
//                       className="h-20 w-20 border-4 border-white shadow-lg sm:h-24 sm:w-24 dark:border-slate-900"
//                     />

//                     <span
//                       className={`absolute bottom-1 right-1 h-4 w-4 rounded-full border-2 border-white dark:border-slate-900 ${
//                         student.status === "ACTIVE"
//                           ? "bg-emerald-500"
//                           : "bg-slate-400"
//                       }`}
//                     />
//                   </div>

//                   <div className="min-w-0">
//                     <div className="flex flex-wrap items-center gap-2">
//                       <h1 className="truncate text-xl font-bold tracking-tight text-slate-950 sm:text-2xl lg:text-3xl dark:text-white">
//                         {fullName}
//                       </h1>

//                       <StatusBadge status={student.status} />
//                     </div>

//                     <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
//                       Student Profile
//                     </p>

//                     <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
//                       <span className="inline-flex items-center gap-1.5">
//                         <ShieldCheck className="h-3.5 w-3.5" />
//                         {student.admissionNumber}
//                       </span>

//                       {activeEnrollment?.class?.name && (
//                         <span className="inline-flex items-center gap-1.5">
//                           <GraduationCap className="h-3.5 w-3.5" />
//                           {activeEnrollment.class.name}
//                         </span>
//                       )}

//                       {activeEnrollment?.section?.name && (
//                         <span className="inline-flex items-center gap-1.5">
//                           <UsersRound className="h-3.5 w-3.5" />
//                           {activeEnrollment.section.name}
//                         </span>
//                       )}
//                     </div>
//                   </div>
//                 </div>

//                 {/* Current academic placement */}
//                 <div className="w-full rounded-2xl border border-slate-200 bg-slate-50/80 p-4 sm:max-w-sm dark:border-slate-800 dark:bg-slate-950/60">
//                   <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
//                     Current Placement
//                   </p>

//                   {activeEnrollment ? (
//                     <div className="mt-3">
//                       <p className="font-semibold text-slate-900 dark:text-white">
//                         {activeEnrollment.class?.name ??
//                           "Class not assigned"}
//                         {activeEnrollment.section?.name
//                           ? ` · ${activeEnrollment.section.name}`
//                           : ""}
//                       </p>

//                       <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
//                         {activeEnrollment.academicSession?.name ??
//                           "Academic session not assigned"}
//                         {activeEnrollment.term?.name
//                           ? ` · ${activeEnrollment.term.name}`
//                           : ""}
//                       </p>
//                     </div>
//                   ) : (
//                     <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
//                       No active enrollment
//                     </p>
//                   )}
//                 </div>
//               </div>
//             </div>
//           </div>
//         </section>

//         {/* -------------------------------------------------
//             QUICK STATISTICS
//         -------------------------------------------------- */}
//         <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
//           <MetricCard
//             icon={<GraduationCap className="h-5 w-5" />}
//             label="Class"
//             value={activeEnrollment?.class?.name ?? "—"}
//           />

//           <MetricCard
//             icon={<UsersRound className="h-5 w-5" />}
//             label="Section"
//             value={activeEnrollment?.section?.name ?? "—"}
//           />

//           <MetricCard
//             icon={<CalendarDays className="h-5 w-5" />}
//             label="Academic Session"
//             value={activeEnrollment?.academicSession?.name ?? "—"}
//           />

//           <MetricCard
//             icon={<BookOpen className="h-5 w-5" />}
//             label="Enrollment"
//             value={
//               student.enrollments?.length
//                 ? `${student.enrollments.length} record${
//                     student.enrollments.length === 1 ? "" : "s"
//                   }`
//                 : "No records"
//             }
//           />
//         </div>

//         {/* -------------------------------------------------
//             MAIN CONTENT
//         -------------------------------------------------- */}
//         <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(340px,0.75fr)]">
//           {/* LEFT COLUMN */}
//           <div className="space-y-5">
//             {/* Personal information */}
//             <section className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
//               <SectionHeader
//                 icon={<UserRound className="h-4 w-4" />}
//                 title="Personal Information"
//                 description="Basic information about the student"
//               />

//               <div className="grid gap-x-8 gap-y-6 p-5 sm:grid-cols-2 sm:p-6">
//                 <InfoItem
//                   label="Full Name"
//                   value={fullName}
//                 />

//                 <InfoItem
//                   label="Admission Number"
//                   value={student.admissionNumber}
//                 />

//                 <InfoItem
//                   label="Date of Birth"
//                   value={formatDate(student.dateOfBirth)}
//                 />

//                 <InfoItem
//                   label="Gender"
//                   value={formatGender(student.gender)}
//                 />

//                 <InfoItem
//                   label="Email"
//                   value={student.email}
//                   icon={<Mail className="h-4 w-4" />}
//                 />

//                 <InfoItem
//                   label="Phone"
//                   value={student.phone}
//                   icon={<Phone className="h-4 w-4" />}
//                 />

//                 <InfoItem
//                   label="Address"
//                   value={student.address}
//                   icon={<MapPin className="h-4 w-4" />}
//                   fullWidth
//                 />
//               </div>
//             </section>

//             {/* Academic placement */}
//             <section className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
//               <SectionHeader
//                 icon={<GraduationCap className="h-4 w-4" />}
//                 title="Academic History"
//                 description="Student enrollment and placement records"
//               />

//               {student.enrollments &&
//               student.enrollments.length > 0 ? (
//                 <div className="divide-y divide-slate-100 dark:divide-slate-800">
//                   {student.enrollments.map((enrollment) => (
//                     <div
//                       key={enrollment.id}
//                       className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6"
//                     >
//                       <div className="flex min-w-0 items-start gap-3">
//                         <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
//                           <GraduationCap className="h-5 w-5" />
//                         </div>

//                         <div className="min-w-0">
//                           <p className="font-semibold text-slate-900 dark:text-white">
//                             {enrollment.class?.name ??
//                               "Class not assigned"}
//                             {enrollment.section?.name
//                               ? ` · ${enrollment.section.name}`
//                               : ""}
//                           </p>

//                           <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
//                             {enrollment.academicSession?.name ??
//                               "Academic session unavailable"}
//                             {enrollment.term?.name
//                               ? ` · ${enrollment.term.name}`
//                               : ""}
//                           </p>
//                         </div>
//                       </div>

//                       <EnrollmentBadge
//                         status={enrollment.status}
//                       />
//                     </div>
//                   ))}
//                 </div>
//               ) : (
//                 <EmptyState
//                   icon={<GraduationCap className="h-5 w-5" />}
//                   title="No enrollment records"
//                   description="This student has not been assigned to an academic class yet."
//                 />
//               )}
//             </section>

//             {/* Future-ready academic area */}
//             <section className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
//               <SectionHeader
//                 icon={<BookOpen className="h-4 w-4" />}
//                 title="Academic Overview"
//                 description="Academic performance and learning information"
//               />

//               <div className="grid gap-3 p-5 sm:grid-cols-3 sm:p-6">
//                 <ComingSoonCard
//                   title="Attendance"
//                   description="Attendance records will appear here."
//                 />

//                 <ComingSoonCard
//                   title="Results"
//                   description="Published academic results will appear here."
//                 />

//                 <ComingSoonCard
//                   title="Subjects"
//                   description="Assigned subjects will appear here."
//                 />
//               </div>
//             </section>
//           </div>

//           {/* RIGHT COLUMN */}
//           <aside className="space-y-5">
//             {/* Photo */}
//            <StudentPhotoCard
//   studentId={student.id}
//   name={fullName}
// />

//             {/* Quick actions */}
//             <section className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
//               <SectionHeader
//                 title="Quick Actions"
//                 description="Common student actions"
//               />

//               <div className="space-y-2 p-4">
//                 <QuickAction
//                   icon={<Edit3 className="h-4 w-4" />}
//                   title="Edit student"
//                   description="Update student information"
//                   to={`/students/${student.id}/edit`}
//                 />

//                 <QuickAction
//   icon={<GraduationCap className="h-4 w-4" />}
//   title="Assign placement"
//   description="Assign class and academic session"
//   to={`/students/${student.id}/enrollment/new`}
// />

//                 <QuickAction
//                   icon={<GraduationCap className="h-4 w-4" />}
//                   title="Academic records"
//                   description="View academic history"
//                 />

//                 <QuickAction
//                   icon={<CalendarDays className="h-4 w-4" />}
//                   title="Attendance"
//                   description="View attendance history"
//                 />

//                 <QuickAction
//                   icon={<BookOpen className="h-4 w-4" />}
//                   title="Results"
//                   description="View examination results"
//                 />
//               </div>
//             </section>

//             {/* Account / record information */}
//             <section className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
//               <SectionHeader
//                 icon={<ShieldCheck className="h-4 w-4" />}
//                 title="Record Information"
//                 description="System record details"
//               />

//               <div className="space-y-4 p-5">
//                 <RecordRow
//                   label="Student ID"
//                   value={student.id}
//                 />

//                 <RecordRow
//                   label="Status"
//                   value={formatStatus(student.status)}
//                 />

//                 <RecordRow
//                   label="Created"
//                   value={formatDate(student.createdAt)}
//                 />

//                 <RecordRow
//                   label="Last Updated"
//                   value={formatDate(student.updatedAt)}
//                 />
//               </div>
//             </section>
//           </aside>
//         </div>
//       </div>

//       {showDeactivateModal && (
//         <div
//           className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm"
//           role="presentation"
//           onMouseDown={(event) => {
//             if (event.target === event.currentTarget) {
//               setShowDeactivateModal(false);
//             }
//           }}
//         >
//           <div
//             className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
//             role="dialog"
//             aria-modal="true"
//             aria-labelledby="deactivate-student-title"
//             aria-describedby="deactivate-student-description"
//           >
//             <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400">
//               <AlertTriangle className="h-6 w-6" />
//             </div>

//             <h2
//               id="deactivate-student-title"
//               className="mt-4 text-lg font-bold text-slate-950 dark:text-white"
//             >
//               Deactivate student?
//             </h2>

//             <p
//               id="deactivate-student-description"
//               className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400"
//             >
//               You are about to deactivate{" "}
//               <span className="font-semibold text-slate-900 dark:text-white">
//                 {fullName}
//               </span>
//               . The student's records will remain in the system, but the
//               student will no longer be considered active.
//             </p>

//             {deactivateStudentMutation.isError && (
//               <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/40 dark:bg-red-950/20 dark:text-red-400">
//                 {deactivateStudentMutation.error instanceof Error
//                   ? deactivateStudentMutation.error.message
//                   : "Unable to deactivate student. Please try again."}
//               </div>
//             )}

//             <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
//               <button
//                 type="button"
//                 onClick={() => setShowDeactivateModal(false)}
//                 disabled={deactivateStudentMutation.isPending}
//                 className="min-h-11 rounded-xl border border-slate-200 px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
//               >
//                 Cancel
//               </button>

//               <button
//                 type="button"
//                 disabled={deactivateStudentMutation.isPending}
//                 onClick={() => {
//                   if (!id) return;

//                   deactivateStudentMutation.mutate(id, {
//                     onSuccess: () => {
//                       setShowDeactivateModal(false);
//                       navigate(`/students/${id}`);
//                     },
//                   });
//                 }}
//                 className="min-h-11 rounded-xl bg-red-600 px-5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
//               >
//                 {deactivateStudentMutation.isPending
//                   ? "Deactivating..."
//                   : "Deactivate Student"}
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

// /* ============================================================
//    COMPONENTS
// ============================================================ */

// function MetricCard({
//   icon,
//   label,
//   value,
// }: {
//   icon: React.ReactNode;
//   label: string;
//   value: string;
// }) {
//   return (
//     <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
//       <div className="flex items-start justify-between gap-3">
//         <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
//           {icon}
//         </div>
//       </div>

//       <p className="mt-4 truncate text-lg font-bold text-slate-950 dark:text-white">
//         {value}
//       </p>

//       <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
//         {label}
//       </p>
//     </div>
//   );
// }

// function SectionHeader({
//   icon,
//   title,
//   description,
// }: {
//   icon?: React.ReactNode;
//   title: string;
//   description?: string;
// }) {
//   return (
//     <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 dark:border-slate-800 sm:px-6">
//       {icon && (
//         <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
//           {icon}
//         </div>
//       )}

//       <div className="min-w-0">
//         <h2 className="text-sm font-bold text-slate-950 dark:text-white">
//           {title}
//         </h2>

//         {description && (
//           <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
//             {description}
//           </p>
//         )}
//       </div>
//     </div>
//   );
// }

// function InfoItem({
//   label,
//   value,
//   icon,
//   fullWidth = false,
// }: {
//   label: string;
//   value?: string | null;
//   icon?: React.ReactNode;
//   fullWidth?: boolean;
// }) {
//   return (
//     <div className={fullWidth ? "sm:col-span-2" : ""}>
//       <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
//         {label}
//       </p>

//       <div className="mt-2 flex items-start gap-2">
//         {icon && (
//           <span className="mt-0.5 shrink-0 text-slate-400">
//             {icon}
//           </span>
//         )}

//         <p className="break-words text-sm font-medium text-slate-800 dark:text-slate-200">
//           {value || "Not provided"}
//         </p>
//       </div>
//     </div>
//   );
// }

// function RecordRow({
//   label,
//   value,
// }: {
//   label: string;
//   value: string;
// }) {
//   return (
//     <div className="flex items-start justify-between gap-4">
//       <span className="text-xs text-slate-500 dark:text-slate-400">
//         {label}
//       </span>

//       <span className="max-w-[65%] break-all text-right text-xs font-medium text-slate-800 dark:text-slate-200">
//         {value}
//       </span>
//     </div>
//   );
// }

// function QuickAction({
//   icon,
//   title,
//   description,
//   to,
// }: {
//   icon: React.ReactNode;
//   title: string;
//   description: string;
//   to?: string;
// }) {
//   const content = (
//     <>
//       <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
//         {icon}
//       </div>

//       <div className="min-w-0 flex-1">
//         <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
//           {title}
//         </p>

//         <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
//           {description}
//         </p>
//       </div>

//       <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
//     </>
//   );

//   if (to) {
//     return (
//       <Link
//         to={to}
//         className="flex items-center gap-3 rounded-xl p-3 transition hover:bg-slate-50 dark:hover:bg-slate-800/70"
//       >
//         {content}
//       </Link>
//     );
//   }

//   return (
//     <button
//       type="button"
//       disabled
//       className="flex w-full cursor-not-allowed items-center gap-3 rounded-xl p-3 text-left opacity-60"
//     >
//       {content}
//     </button>
//   );
// }

// function ComingSoonCard({
//   title,
//   description,
// }: {
//   title: string;
//   description: string;
// }) {
//   return (
//     <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/50">
//       <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
//         {title}
//       </p>

//       <p className="mt-1.5 text-xs leading-5 text-slate-500 dark:text-slate-400">
//         {description}
//       </p>
//     </div>
//   );
// }

// function StatusBadge({
//   status,
// }: {
//   status: string;
// }) {
//   const styles: Record<string, string> = {
//     ACTIVE:
//       "bg-emerald-50 text-emerald-700 ring-emerald-600/10 dark:bg-emerald-500/10 dark:text-emerald-400",
//     INACTIVE:
//       "bg-slate-100 text-slate-600 ring-slate-500/10 dark:bg-slate-800 dark:text-slate-400",
//     GRADUATED:
//       "bg-blue-50 text-blue-700 ring-blue-600/10 dark:bg-blue-500/10 dark:text-blue-400",
//     TRANSFERRED:
//       "bg-amber-50 text-amber-700 ring-amber-600/10 dark:bg-amber-500/10 dark:text-amber-400",
//     WITHDRAWN:
//       "bg-red-50 text-red-700 ring-red-600/10 dark:bg-red-500/10 dark:text-red-400",
//   };

//   return (
//     <span
//       className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${
//         styles[status] ?? styles.INACTIVE
//       }`}
//     >
//       {formatStatus(status)}
//     </span>
//   );
// }

// function EnrollmentBadge({
//   status,
// }: {
//   status: string;
// }) {
//   const styles: Record<string, string> = {
//     ACTIVE:
//       "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
//     COMPLETED:
//       "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400",
//     TRANSFERRED:
//       "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
//     WITHDRAWN:
//       "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400",
//   };

//   return (
//     <span
//       className={`w-fit rounded-full px-2.5 py-1 text-[11px] font-semibold ${
//         styles[status] ?? styles.COMPLETED
//       }`}
//     >
//       {formatStatus(status)}
//     </span>
//   );
// }

// function EmptyState({
//   icon,
//   title,
//   description,
// }: {
//   icon: React.ReactNode;
//   title: string;
//   description: string;
// }) {
//   return (
//     <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
//       <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-400 dark:bg-slate-800">
//         {icon}
//       </div>

//       <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-200">
//         {title}
//       </p>

//       <p className="mt-1 max-w-sm text-xs leading-5 text-slate-500 dark:text-slate-400">
//         {description}
//       </p>
//     </div>
//   );
// }

// function StudentNotFound({ returnTo }: { returnTo: string }) {
//   return (
//     <div className="mx-auto flex min-h-[60vh] max-w-xl items-center justify-center px-4">
//       <div className="w-full rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
//         <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-500 dark:bg-red-500/10">
//           <UserRound className="h-6 w-6" />
//         </div>

//         <h2 className="mt-4 text-lg font-bold text-slate-950 dark:text-white">
//           Student not found
//         </h2>

//         <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
//           We couldn't load this student's profile.
//         </p>

//         <Link
//           to={returnTo}
//           className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-white"
//         >
//           <ArrowLeft className="h-4 w-4" />
//           Back to Students
//         </Link>
//       </div>
//     </div>
//   );
// }

// function StudentDetailsSkeleton() {
//   return (
//     <div className="min-h-full bg-slate-50/70 dark:bg-slate-950">
//       <div className="mx-auto max-w-[1600px] space-y-5 px-4 py-6 sm:px-6 lg:px-8">
//         <div className="h-5 w-24 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />

//         <div className="h-48 animate-pulse rounded-3xl bg-slate-200 dark:bg-slate-800" />

//         <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
//           {Array.from({ length: 4 }).map((_, index) => (
//             <div
//               key={index}
//               className="h-28 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800"
//             />
//           ))}
//         </div>

//         <div className="grid gap-5 xl:grid-cols-[1.55fr_0.75fr]">
//           <div className="h-[500px] animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
//           <div className="h-[500px] animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
//         </div>
//       </div>
//     </div>
//   );
// }

// /* ============================================================
//    HELPERS
// ============================================================ */

// function getInitials(name: string) {
//   return name
//     .trim()
//     .split(/\s+/)
//     .slice(0, 2)
//     .map((part) => part.charAt(0).toUpperCase())
//     .join("");
// }

// function formatDate(value?: string | null) {
//   if (!value) return "Not provided";

//   const date = new Date(value);

//   if (Number.isNaN(date.getTime())) {
//     return "Not provided";
//   }

//   return new Intl.DateTimeFormat("en-NG", {
//     day: "2-digit",
//     month: "short",
//     year: "numeric",
//   }).format(date);
// }

// function formatGender(
//   gender?: "MALE" | "FEMALE" | "OTHER" | null,
// ) {
//   if (!gender) return "Not provided";

//   return gender.charAt(0) + gender.slice(1).toLowerCase();
// }

// function formatStatus(status: string) {
//   return status
//     .replace(/_/g, " ")
//     .toLowerCase()
//     .replace(/\b\w/g, (letter) => letter.toUpperCase());
// }









import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  AlertTriangle,
  ChevronRight,
  Edit3,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  UserRound,
  UsersRound,
} from "lucide-react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useState } from "react";

import Avatar from "../../../components/ui/Avatar";
import StudentPhotoCard from "../components/StudentPhotoCard";
import { useStudentParents } from "../hooks/useStudentParents";
import {
  useActivateStudent,
  useDeactivateStudent,
  useStudent,
} from "../hooks/student.hooks";


export default function StudentDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  // Preserve the originating directory (global students or a class roster).
  // Only accept local application paths to avoid unsafe redirects.
  const requestedReturnTo = (
    location.state as { returnTo?: unknown } | null
  )?.returnTo;

  const returnTo =
    typeof requestedReturnTo === "string" &&
    requestedReturnTo.startsWith("/") &&
    !requestedReturnTo.startsWith("//") &&
    (requestedReturnTo === "/students" ||
      requestedReturnTo.startsWith("/classes/"))
      ? requestedReturnTo
      : "/students";

  const [showDeactivateModal, setShowDeactivateModal] =
    useState(false);

  const deactivateStudentMutation = useDeactivateStudent();
  const activateStudentMutation = useActivateStudent();

  const {
    data: student,
    isLoading,
    isError,
  } = useStudent(id);

  // Keep this query above conditional returns so the optional family-link
  // workflow is always available from the student's profile.
  const {
    data: studentParents = [],
    isLoading: studentParentsLoading,
    isError: studentParentsError,
  } = useStudentParents(id ?? "");

  if (isLoading) {
    return <StudentDetailsSkeleton />;
  }

  if (isError || !student) {
    return <StudentNotFound returnTo={returnTo} />;
  }

  const activeEnrollment =
    student.enrollments?.find(
      (enrollment) => enrollment.status === "ACTIVE",
    ) ?? student.enrollments?.[0];

  const fullName = [
    student.firstName,
    student.middleName,
    student.lastName,
  ]
    .filter(Boolean)
    .join(" ");

  const initials = getInitials(fullName);

  return (
    <div className="min-h-full bg-slate-50/70 dark:bg-slate-950">
      <div className="mx-auto w-full max-w-[1600px] px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
        {/* -------------------------------------------------
            TOP NAVIGATION
        -------------------------------------------------- */}
        <div className="mb-5 flex items-center justify-between gap-3">
          <Link
            to={returnTo}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-950 dark:text-slate-400 dark:hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Students</span>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              to={`/students/${student.id}/edit`}
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Edit3 className="h-4 w-4" />
              <span className="hidden xs:inline sm:inline">
                Edit Student
              </span>
            </Link>

            {student.status === "ACTIVE" && (
              <button
                type="button"
                onClick={() => setShowDeactivateModal(true)}
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 text-sm font-semibold text-red-600 shadow-sm transition hover:bg-red-50 dark:border-red-900/40 dark:bg-slate-900 dark:text-red-400 dark:hover:bg-red-950/30"
              >
                <AlertTriangle className="h-4 w-4" />
                <span className="hidden sm:inline">
                  Deactivate
                </span>
              </button>
            )}

            {student.status === "INACTIVE" && (
              <button
                type="button"
                disabled={activateStudentMutation.isPending}
                onClick={() => {
                  if (!id) return;

                  activateStudentMutation.mutate(id);
                }}
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 text-sm font-semibold text-emerald-600 shadow-sm transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-emerald-900/40 dark:bg-slate-900 dark:text-emerald-400 dark:hover:bg-emerald-950/30"
              >
                <ShieldCheck className="h-4 w-4" />
                <span className="hidden sm:inline">
                  {activateStudentMutation.isPending
                    ? "Activating..."
                    : "Activate"}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* -------------------------------------------------
            STUDENT HERO
        -------------------------------------------------- */}
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="relative">
            {/* Accent background */}
            <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-r from-[var(--color-primary)]/15 via-[var(--color-primary)]/5 to-transparent" />

            <div className="relative px-5 pb-6 pt-6 sm:px-7 lg:px-8 lg:pb-7">
              <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                {/* Identity */}
                <div className="flex min-w-0 items-center gap-4 sm:gap-5">
                  <div className="relative shrink-0">
                    <Avatar
                      name={fullName}
                      src={student.profilePhotoUrl}
                      size="xl"
                      className="h-20 w-20 border-4 border-white shadow-lg sm:h-24 sm:w-24 dark:border-slate-900"
                    />

                    <span
                      className={`absolute bottom-1 right-1 h-4 w-4 rounded-full border-2 border-white dark:border-slate-900 ${
                        student.status === "ACTIVE"
                          ? "bg-emerald-500"
                          : "bg-slate-400"
                      }`}
                    />
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h1 className="truncate text-xl font-bold tracking-tight text-slate-950 sm:text-2xl lg:text-3xl dark:text-white">
                        {fullName}
                      </h1>

                      <StatusBadge status={student.status} />
                    </div>

                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                      Student Profile
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1.5">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        {student.admissionNumber}
                      </span>

                      {activeEnrollment?.class?.name && (
                        <span className="inline-flex items-center gap-1.5">
                          <GraduationCap className="h-3.5 w-3.5" />
                          {activeEnrollment.class.name}
                        </span>
                      )}

                      {activeEnrollment?.section?.name && (
                        <span className="inline-flex items-center gap-1.5">
                          <UsersRound className="h-3.5 w-3.5" />
                          {activeEnrollment.section.name}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Current academic placement */}
                <div className="w-full rounded-2xl border border-slate-200 bg-slate-50/80 p-4 sm:max-w-sm dark:border-slate-800 dark:bg-slate-950/60">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                    Current Placement
                  </p>

                  {activeEnrollment ? (
                    <div className="mt-3">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {activeEnrollment.class?.name ??
                          "Class not assigned"}
                        {activeEnrollment.section?.name
                          ? ` · ${activeEnrollment.section.name}`
                          : ""}
                      </p>

                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        {activeEnrollment.academicSession?.name ??
                          "Academic session not assigned"}
                        {activeEnrollment.term?.name
                          ? ` · ${activeEnrollment.term.name}`
                          : ""}
                      </p>
                    </div>
                  ) : (
                    <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                      No active enrollment
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* -------------------------------------------------
            QUICK STATISTICS
        -------------------------------------------------- */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <MetricCard
            icon={<GraduationCap className="h-5 w-5" />}
            label="Class"
            value={activeEnrollment?.class?.name ?? "—"}
          />

          <MetricCard
            icon={<UsersRound className="h-5 w-5" />}
            label="Section"
            value={activeEnrollment?.section?.name ?? "—"}
          />

          <MetricCard
            icon={<CalendarDays className="h-5 w-5" />}
            label="Academic Session"
            value={activeEnrollment?.academicSession?.name ?? "—"}
          />

          <MetricCard
            icon={<BookOpen className="h-5 w-5" />}
            label="Enrollment"
            value={
              student.enrollments?.length
                ? `${student.enrollments.length} record${
                    student.enrollments.length === 1 ? "" : "s"
                  }`
                : "No records"
            }
          />
        </div>

        {/* -------------------------------------------------
            MAIN CONTENT
        -------------------------------------------------- */}
        <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(340px,0.75fr)]">
          {/* LEFT COLUMN */}
          <div className="space-y-5">
            {/* Personal information */}
            <section className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <SectionHeader
                icon={<UserRound className="h-4 w-4" />}
                title="Personal Information"
                description="Basic information about the student"
              />

              <div className="grid gap-x-8 gap-y-6 p-5 sm:grid-cols-2 sm:p-6">
                <InfoItem
                  label="Full Name"
                  value={fullName}
                />

                <InfoItem
                  label="Admission Number"
                  value={student.admissionNumber}
                />

                <InfoItem
                  label="Date of Birth"
                  value={formatDate(student.dateOfBirth)}
                />

                <InfoItem
                  label="Gender"
                  value={formatGender(student.gender)}
                />

                <InfoItem
                  label="Email"
                  value={student.email}
                  icon={<Mail className="h-4 w-4" />}
                />

                <InfoItem
                  label="Phone"
                  value={student.phone}
                  icon={<Phone className="h-4 w-4" />}
                />

                <InfoItem
                  label="Address"
                  value={student.address}
                  icon={<MapPin className="h-4 w-4" />}
                  fullWidth
                />
              </div>
            </section>

            {/* Parents & guardians: a permanent place to add or manage family contacts. */}
            <section className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-card)]">
              <div className="flex flex-col gap-3 border-b border-[var(--color-border)] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                    <UsersRound className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-sm font-bold text-[var(--color-text)]">Parents &amp; Guardians</h2>
                    <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                      Family contacts connected to this student's record
                    </p>
                  </div>
                </div>
                <Link
                  to={`/students/${student.id}/parents/link`}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 text-sm font-semibold text-[var(--color-primary-foreground)] transition hover:bg-[var(--color-primary-hover)] focus:outline-none focus:ring-4 focus:ring-[var(--color-primary)]/20 sm:w-auto"
                >
                  <UsersRound className="h-4 w-4" />
                  {studentParents.length > 0 ? "Manage parent links" : "Add a parent"}
                </Link>
              </div>

              {studentParentsLoading ? (
                <div className="space-y-3 p-5" aria-label="Loading parent contacts">
                  <div className="h-14 animate-pulse rounded-xl bg-[var(--color-surface-muted)]" />
                  <div className="h-14 animate-pulse rounded-xl bg-[var(--color-surface-muted)]" />
                </div>
              ) : studentParentsError ? (
                <div className="p-5 text-sm text-[var(--color-danger)]">
                  Parent information could not be loaded. Use Manage parent links to try again.
                </div>
              ) : studentParents.length === 0 ? (
                <div className="px-5 py-7 text-center sm:px-8">
                  <UsersRound className="mx-auto h-8 w-8 text-[var(--color-text-subtle)]" />
                  <p className="mt-3 text-sm font-semibold text-[var(--color-text)]">
                    No parent or guardian linked yet
                  </p>
                  <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-[var(--color-text-muted)]">
                    You can add a parent now or complete this later when their details are available.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-[var(--color-border)]">
                  {studentParents.map((link) => (
                    <div key={link.id} className="flex min-w-0 items-start gap-3 p-4 sm:p-5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-sm font-bold text-[var(--color-primary)]">
                        {getInitials(`${link.parent.firstName} ${link.parent.lastName}`)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="break-words text-sm font-semibold text-[var(--color-text)]">
                          {link.parent.firstName} {link.parent.lastName}
                        </p>
                        <p className="mt-0.5 text-xs capitalize text-[var(--color-text-muted)]">
                          {link.relationship.toLowerCase().replace(/_/g, " ")}
                          {link.isPrimary ? " · Primary contact" : ""}
                          {link.isEmergency ? " · Emergency contact" : ""}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-[var(--color-text-muted)]">
                          {link.parent.phone && <span>{link.parent.phone}</span>}
                          {link.parent.email && <span className="break-all">{link.parent.email}</span>}
                        </div>
                      </div>
                      <span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold ${link.parent.isActive ? "bg-[var(--color-success-soft)] text-[var(--color-success)]" : "bg-[var(--color-warning-soft)] text-[var(--color-warning)]"}`}>
                        {link.parent.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Academic placement */}
            <section className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <SectionHeader
                icon={<GraduationCap className="h-4 w-4" />}
                title="Academic History"
                description="Student enrollment and placement records"
              />

              {student.enrollments &&
              student.enrollments.length > 0 ? (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {student.enrollments.map((enrollment) => (
                    <div
                      key={enrollment.id}
                      className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6"
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
                          <GraduationCap className="h-5 w-5" />
                        </div>

                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 dark:text-white">
                            {enrollment.class?.name ??
                              "Class not assigned"}
                            {enrollment.section?.name
                              ? ` · ${enrollment.section.name}`
                              : ""}
                          </p>

                          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            {enrollment.academicSession?.name ??
                              "Academic session unavailable"}
                            {enrollment.term?.name
                              ? ` · ${enrollment.term.name}`
                              : ""}
                          </p>
                        </div>
                      </div>

                      <EnrollmentBadge
                        status={enrollment.status}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={<GraduationCap className="h-5 w-5" />}
                  title="No enrollment records"
                  description="This student has not been assigned to an academic class yet."
                />
              )}
            </section>

            {/* Future-ready academic area */}
            <section className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <SectionHeader
                icon={<BookOpen className="h-4 w-4" />}
                title="Academic Overview"
                description="Academic performance and learning information"
              />

              <div className="grid gap-3 p-5 sm:grid-cols-3 sm:p-6">
                <ComingSoonCard
                  title="Attendance"
                  description="Attendance records will appear here."
                />

                <ComingSoonCard
                  title="Results"
                  description="Published academic results will appear here."
                />

                <ComingSoonCard
                  title="Subjects"
                  description="Assigned subjects will appear here."
                />
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN */}
          <aside className="space-y-5">
            {/* Photo */}
           <StudentPhotoCard
  studentId={student.id}
  name={fullName}
/>

            {/* Quick actions */}
            <section className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <SectionHeader
                title="Quick Actions"
                description="Common student actions"
              />

              <div className="space-y-2 p-4">
                <QuickAction
                  icon={<Edit3 className="h-4 w-4" />}
                  title="Edit student"
                  description="Update student information"
                  to={`/students/${student.id}/edit`}
                />

                <QuickAction
                  icon={<GraduationCap className="h-4 w-4" />}
                  title="Assign placement"
                  description="Assign class, department and section"
                  to={`/students/${student.id}/enrollment/new`}
                />

                <QuickAction
                  icon={<UsersRound className="h-4 w-4" />}
                  title="Parents & guardians"
                  description="Link or manage this student's family contacts"
                  to={`/students/${student.id}/parents/link`}
                />

                <QuickAction
                  icon={<GraduationCap className="h-4 w-4" />}
                  title="Academic records"
                  description="View academic history"
                />

                <QuickAction
                  icon={<CalendarDays className="h-4 w-4" />}
                  title="Attendance"
                  description="View attendance history"
                />

                <QuickAction
                  icon={<BookOpen className="h-4 w-4" />}
                  title="Results"
                  description="View examination results"
                />
              </div>
            </section>

            {/* Account / record information */}
            <section className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <SectionHeader
                icon={<ShieldCheck className="h-4 w-4" />}
                title="Record Information"
                description="System record details"
              />

              <div className="space-y-4 p-5">
                <RecordRow
                  label="Student ID"
                  value={student.id}
                />

                <RecordRow
                  label="Status"
                  value={formatStatus(student.status)}
                />

                <RecordRow
                  label="Created"
                  value={formatDate(student.createdAt)}
                />

                <RecordRow
                  label="Last Updated"
                  value={formatDate(student.updatedAt)}
                />
              </div>
            </section>
          </aside>
        </div>
      </div>

      {showDeactivateModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowDeactivateModal(false);
            }
          }}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
            role="dialog"
            aria-modal="true"
            aria-labelledby="deactivate-student-title"
            aria-describedby="deactivate-student-description"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400">
              <AlertTriangle className="h-6 w-6" />
            </div>

            <h2
              id="deactivate-student-title"
              className="mt-4 text-lg font-bold text-slate-950 dark:text-white"
            >
              Deactivate student?
            </h2>

            <p
              id="deactivate-student-description"
              className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400"
            >
              You are about to deactivate{" "}
              <span className="font-semibold text-slate-900 dark:text-white">
                {fullName}
              </span>
              . The student's records will remain in the system, but the
              student will no longer be considered active.
            </p>

            {deactivateStudentMutation.isError && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/40 dark:bg-red-950/20 dark:text-red-400">
                {deactivateStudentMutation.error instanceof Error
                  ? deactivateStudentMutation.error.message
                  : "Unable to deactivate student. Please try again."}
              </div>
            )}

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowDeactivateModal(false)}
                disabled={deactivateStudentMutation.isPending}
                className="min-h-11 rounded-xl border border-slate-200 px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={deactivateStudentMutation.isPending}
                onClick={() => {
                  if (!id) return;

                  deactivateStudentMutation.mutate(id, {
                    onSuccess: () => {
                      setShowDeactivateModal(false);
                      navigate(`/students/${id}`);
                    },
                  });
                }}
                className="min-h-11 rounded-xl bg-red-600 px-5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deactivateStudentMutation.isPending
                  ? "Deactivating..."
                  : "Deactivate Student"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================
   COMPONENTS
============================================================ */

function MetricCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
          {icon}
        </div>
      </div>

      <p className="mt-4 truncate text-lg font-bold text-slate-950 dark:text-white">
        {value}
      </p>

      <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
        {label}
      </p>
    </div>
  );
}

function SectionHeader({
  icon,
  title,
  description,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
}) {
  return (
    <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 dark:border-slate-800 sm:px-6">
      {icon && (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
          {icon}
        </div>
      )}

      <div className="min-w-0">
        <h2 className="text-sm font-bold text-slate-950 dark:text-white">
          {title}
        </h2>

        {description && (
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}

function InfoItem({
  label,
  value,
  icon,
  fullWidth = false,
}: {
  label: string;
  value?: string | null;
  icon?: React.ReactNode;
  fullWidth?: boolean;
}) {
  return (
    <div className={fullWidth ? "sm:col-span-2" : ""}>
      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
        {label}
      </p>

      <div className="mt-2 flex items-start gap-2">
        {icon && (
          <span className="mt-0.5 shrink-0 text-slate-400">
            {icon}
          </span>
        )}

        <p className="break-words text-sm font-medium text-slate-800 dark:text-slate-200">
          {value || "Not provided"}
        </p>
      </div>
    </div>
  );
}

function RecordRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="text-xs text-slate-500 dark:text-slate-400">
        {label}
      </span>

      <span className="max-w-[65%] break-all text-right text-xs font-medium text-slate-800 dark:text-slate-200">
        {value}
      </span>
    </div>
  );
}

function QuickAction({
  icon,
  title,
  description,
  to,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  to?: string;
}) {
  const content = (
    <>
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
        {icon}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
          {title}
        </p>

        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          {description}
        </p>
      </div>

      <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
    </>
  );

  if (to) {
    return (
      <Link
        to={to}
        className="flex items-center gap-3 rounded-xl p-3 transition hover:bg-slate-50 dark:hover:bg-slate-800/70"
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      disabled
      className="flex w-full cursor-not-allowed items-center gap-3 rounded-xl p-3 text-left opacity-60"
    >
      {content}
    </button>
  );
}

function ComingSoonCard({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/50">
      <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
        {title}
      </p>

      <p className="mt-1.5 text-xs leading-5 text-slate-500 dark:text-slate-400">
        {description}
      </p>
    </div>
  );
}

function StatusBadge({
  status,
}: {
  status: string;
}) {
  const styles: Record<string, string> = {
    ACTIVE:
      "bg-emerald-50 text-emerald-700 ring-emerald-600/10 dark:bg-emerald-500/10 dark:text-emerald-400",
    INACTIVE:
      "bg-slate-100 text-slate-600 ring-slate-500/10 dark:bg-slate-800 dark:text-slate-400",
    GRADUATED:
      "bg-blue-50 text-blue-700 ring-blue-600/10 dark:bg-blue-500/10 dark:text-blue-400",
    TRANSFERRED:
      "bg-amber-50 text-amber-700 ring-amber-600/10 dark:bg-amber-500/10 dark:text-amber-400",
    WITHDRAWN:
      "bg-red-50 text-red-700 ring-red-600/10 dark:bg-red-500/10 dark:text-red-400",
  };

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${
        styles[status] ?? styles.INACTIVE
      }`}
    >
      {formatStatus(status)}
    </span>
  );
}

function EnrollmentBadge({
  status,
}: {
  status: string;
}) {
  const styles: Record<string, string> = {
    ACTIVE:
      "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
    COMPLETED:
      "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400",
    TRANSFERRED:
      "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
    WITHDRAWN:
      "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400",
  };

  return (
    <span
      className={`w-fit rounded-full px-2.5 py-1 text-[11px] font-semibold ${
        styles[status] ?? styles.COMPLETED
      }`}
    >
      {formatStatus(status)}
    </span>
  );
}

function EmptyState({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-400 dark:bg-slate-800">
        {icon}
      </div>

      <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-200">
        {title}
      </p>

      <p className="mt-1 max-w-sm text-xs leading-5 text-slate-500 dark:text-slate-400">
        {description}
      </p>
    </div>
  );
}

function StudentNotFound({ returnTo }: { returnTo: string }) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl items-center justify-center px-4">
      <div className="w-full rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-500 dark:bg-red-500/10">
          <UserRound className="h-6 w-6" />
        </div>

        <h2 className="mt-4 text-lg font-bold text-slate-950 dark:text-white">
          Student not found
        </h2>

        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          We couldn't load this student's profile.
        </p>

        <Link
          to={returnTo}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Students
        </Link>
      </div>
    </div>
  );
}

function StudentDetailsSkeleton() {
  return (
    <div className="min-h-full bg-slate-50/70 dark:bg-slate-950">
      <div className="mx-auto max-w-[1600px] space-y-5 px-4 py-6 sm:px-6 lg:px-8">
        <div className="h-5 w-24 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />

        <div className="h-48 animate-pulse rounded-3xl bg-slate-200 dark:bg-slate-800" />

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-28 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800"
            />
          ))}
        </div>

        <div className="grid gap-5 xl:grid-cols-[1.55fr_0.75fr]">
          <div className="h-[500px] animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
          <div className="h-[500px] animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   HELPERS
============================================================ */

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function formatDate(value?: string | null) {
  if (!value) return "Not provided";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not provided";
  }

  return new Intl.DateTimeFormat("en-NG", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatGender(
  gender?: "MALE" | "FEMALE" | "OTHER" | null,
) {
  if (!gender) return "Not provided";

  return gender.charAt(0) + gender.slice(1).toLowerCase();
}

function formatStatus(status: string) {
  return status
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}