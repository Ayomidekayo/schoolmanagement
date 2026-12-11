import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  CircleAlert,
  GraduationCap,
  MapPin,
  RefreshCw,
  ShieldCheck,
  UserRound,
  UsersRound,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";

import { useStudentDashboard } from "../hooks/student-portal.hooks";
import type {
  StudentPortalEnrollment,
  StudentPortalStudent,
  StudentPortalSubject,
} from "../types/student-portal.types";
import StudentAttendanceTrend from "../components/StudentAttendanceTrend";

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function formatDate(value?: string | null): string {
  if (!value) return "Not provided";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not provided";

  return new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function formatLabel(value?: string | null): string {
  if (!value) return "Not provided";
  return value
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function getInitials(student: StudentPortalStudent): string {
  return `${student.firstName?.[0] ?? ""}${student.lastName?.[0] ?? ""}`.toUpperCase() || "ST";
}

function MetricCard({
  icon: Icon,
  label,
  value,
  detail,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-[var(--color-text-muted)]">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-[var(--color-text)]">{value}</p>
          <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">{detail}</p>
        </div>
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
          <Icon size={20} strokeWidth={1.9} />
        </span>
      </div>
    </div>
  );
}

function DetailItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="min-w-0">
      <p className="text-xs font-medium text-[var(--color-text-muted)]">{label}</p>
      <p className="mt-1 break-words text-sm font-semibold text-[var(--color-text)]">{value}</p>
    </div>
  );
}

function PlacementCard({ enrollment }: { enrollment: StudentPortalEnrollment }) {
  return (
    <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-base font-semibold text-[var(--color-text)]">
            {enrollment.class.name} <span className="font-normal text-[var(--color-text-muted)]">· {enrollment.section.name}</span>
          </p>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            {enrollment.academicSession.name}
            {enrollment.term ? ` · ${enrollment.term.name}` : ""}
          </p>
        </div>
        <span className="rounded-full bg-[var(--color-primary-soft)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)]">
          {enrollment.academicSession.campus?.name ?? "School-wide"}
        </span>
      </div>
      {enrollment.program && (
        <p className="mt-3 text-sm text-[var(--color-text-muted)]">
          Programme: <span className="font-semibold text-[var(--color-text)]">{enrollment.program.name}</span>
        </p>
      )}
    </div>
  );
}

function SubjectCard({ subject }: { subject: StudentPortalSubject }) {
  return (
    <div className="group rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 transition hover:border-[var(--color-primary)]/40 hover:shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
          <BookOpen size={19} />
        </div>
        {subject.isCompulsory ? (
          <span className="rounded-full bg-[var(--color-surface-muted)] px-2.5 py-1 text-[11px] font-medium text-[var(--color-text-muted)]">
            Compulsory
          </span>
        ) : (
          <span className="rounded-full bg-[var(--color-surface-muted)] px-2.5 py-1 text-[11px] font-medium text-[var(--color-text-muted)]">
            Optional
          </span>
        )}
      </div>
      <h3 className="mt-4 font-semibold text-[var(--color-text)]">{subject.name}</h3>
      <p className="mt-1 text-xs font-medium uppercase tracking-wide text-[var(--color-text-muted)]">
        {subject.code}
      </p>
      <div className="mt-4 flex items-center gap-2 border-t border-[var(--color-border)] pt-3 text-xs text-[var(--color-text-muted)]">
        <UserRound size={14} />
        <span className="truncate">{subject.teacher?.fullName ?? "Teacher not assigned"}</span>
      </div>
    </div>
  );
}

function EmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-9 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]">
        <Icon size={22} />
      </span>
      <h3 className="mt-4 text-sm font-semibold text-[var(--color-text)]">{title}</h3>
      <p className="mt-1 max-w-md text-sm leading-6 text-[var(--color-text-muted)]">{description}</p>
    </div>
  );
}

function LoadingDashboard() {
  return (
    <div className="mx-auto max-w-7xl animate-pulse space-y-6">
      <div className="h-28 rounded-2xl bg-[var(--color-surface-muted)]" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div key={item} className="h-32 rounded-2xl bg-[var(--color-surface-muted)]" />
        ))}
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.3fr_0.7fr]">
        <div className="h-64 rounded-2xl bg-[var(--color-surface-muted)]" />
        <div className="h-64 rounded-2xl bg-[var(--color-surface-muted)]" />
      </div>
    </div>
  );
}

export default function StudentDashboardPage() {
  const dashboardQuery = useStudentDashboard();
  const dashboard = dashboardQuery.data;

  if (dashboardQuery.isLoading) return <LoadingDashboard />;

  if (!dashboard) {
    const message = dashboardQuery.error instanceof Error
      ? dashboardQuery.error.message
      : "We could not load your student dashboard.";

    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center shadow-sm">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-rose-500/10 text-rose-600">
          <CircleAlert size={23} />
        </span>
        <h1 className="mt-4 text-lg font-semibold text-[var(--color-text)]">Dashboard unavailable</h1>
        <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-[var(--color-text-muted)]">{message}</p>
        <button
          type="button"
          onClick={() => void dashboardQuery.refetch()}
          className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--color-primary-foreground)] transition hover:bg-[var(--color-primary-hover)]"
        >
          <RefreshCw size={16} /> Try again
        </button>
      </div>
    );
  }

  const { student, currentEnrollment, academicContext, subjects, summary, attendanceOverview } = dashboard;
  const firstName = student.firstName?.trim() || "Student";
  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-8">
      <section className="overflow-hidden rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
        <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[1fr_auto] lg:items-center">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-primary)]">Student workspace</p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
              {getGreeting()}, {firstName}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--color-text-muted)]">
              Here is your academic overview. Keep track of your subjects, current placement and learning activities from one place.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full bg-[var(--color-surface-muted)] px-3 py-1.5 text-xs font-semibold text-[var(--color-text)]">
                <ShieldCheck size={14} className="text-[var(--color-primary)]" />
                {student.admissionNumber}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 size={13} /> {formatLabel(student.status)}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-4 lg:min-w-64 lg:justify-end">
            {student.profilePhotoUrl ? (
              <img
                src={student.profilePhotoUrl}
                alt={`${student.fullName} profile`}
                className="h-16 w-16 rounded-2xl border border-[var(--color-border)] object-cover sm:h-20 sm:w-20"
              />
            ) : (
              <div className="grid h-16 w-16 place-items-center rounded-2xl bg-[var(--color-primary-soft)] text-xl font-bold text-[var(--color-primary)] sm:h-20 sm:w-20 sm:text-2xl">
                {getInitials(student)}
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[var(--color-text)]">{student.fullName}</p>
              <p className="mt-1 text-xs text-[var(--color-text-muted)]">Student account</p>
              <Link to="/student/profile" className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-primary)] hover:underline">
                View profile <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <MetricCard
          icon={BookOpen}
          label="Current subjects"
          value={summary.currentSubjectCount === null ? "—" : String(summary.currentSubjectCount)}
          detail={currentEnrollment ? "Subjects allocated to your current placement" : "Available after your current placement is confirmed"}
        />
        <MetricCard
          icon={GraduationCap}
          label="Academic placements"
          value={String(summary.totalEnrollments)}
          detail="Your recorded academic enrolments"
        />
        <MetricCard
          icon={CalendarDays}
          label="Previous placements"
          value={String(summary.previousEnrollments)}
          detail="Earlier academic periods in your record"
        />
      </section>

      {dashboard.contextRequired && (
        <section className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-500/10 text-amber-700 dark:text-amber-300">
              <CircleAlert size={20} />
            </span>
            <div className="min-w-0">
              <h2 className="font-semibold text-[var(--color-text)]">Your current placement needs confirmation</h2>
              <p className="mt-1 text-sm leading-6 text-[var(--color-text-muted)]">
                {dashboard.contextMessage ?? "More than one current academic placement was found."} Contact your school administrator to confirm the correct class and campus. Your dashboard will not choose one automatically.
              </p>
            </div>
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {dashboard.currentAcademicOptions.map((option) => (
              <PlacementCard key={option.id} enrollment={option} />
            ))}
          </div>
        </section>
      )}

      <section className="grid gap-5 xl:grid-cols-[1.25fr_0.75fr]">
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-primary)]">Academic placement</p>
              <h2 className="mt-1 text-lg font-bold text-[var(--color-text)]">Your current class</h2>
            </div>
            {currentEnrollment && (
              <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">Active placement</span>
            )}
          </div>

          {currentEnrollment ? (
            <div className="mt-5">
              <div className="rounded-2xl bg-[var(--color-primary-soft)] p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-[var(--color-text-muted)]">{currentEnrollment.class.level.name}</p>
                    <p className="mt-1 text-2xl font-bold text-[var(--color-text)]">{currentEnrollment.class.name}</p>
                    <p className="mt-1 text-sm text-[var(--color-text-muted)]">Section {currentEnrollment.section.name}</p>
                  </div>
                  <div className="grid h-12 w-12 place-items-center rounded-xl bg-[var(--color-surface)] text-[var(--color-primary)]">
                    <GraduationCap size={25} />
                  </div>
                </div>
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <DetailItem label="Academic session" value={academicContext?.academicSessionName ?? currentEnrollment.academicSession.name} />
                <DetailItem label="Current term" value={academicContext?.termName ?? currentEnrollment.term?.name ?? "Not configured"} />
                <DetailItem label="Programme" value={currentEnrollment.program?.name ?? "General programme"} />
                <DetailItem label="Campus" value={currentEnrollment.academicSession.campus?.name ?? "School-wide"} />
              </div>
            </div>
          ) : (
            <div className="mt-5">
              <EmptyState
                icon={GraduationCap}
                title={dashboard.contextRequired ? "Placement confirmation required" : "No current class placement"}
                description={dashboard.contextRequired
                  ? "Your school needs to confirm which active placement should be used for this academic period."
                  : "There is no current active enrolment linked to your student profile. Please contact your school administrator if you believe this is incorrect."}
              />
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-primary)]">Your details</p>
          <h2 className="mt-1 text-lg font-bold text-[var(--color-text)]">Student information</h2>
          <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-5">
            <DetailItem label="Admission number" value={student.admissionNumber} />
            <DetailItem label="Date of birth" value={formatDate(student.dateOfBirth)} />
            <DetailItem label="Gender" value={formatLabel(student.gender)} />
            <DetailItem label="Phone" value={student.phone ?? "Not provided"} />
            <div className="col-span-2">
              <DetailItem label="Email" value={student.email ?? student.accountEmail ?? "Not provided"} />
            </div>
          </div>
          <Link to="/student/profile" className="mt-6 inline-flex min-h-10 w-full items-center justify-between rounded-xl border border-[var(--color-border)] px-4 py-2.5 text-sm font-semibold text-[var(--color-text)] transition hover:border-[var(--color-primary)]/50 hover:text-[var(--color-primary)]">
            View full student profile <ChevronRight size={16} />
          </Link>
        </div>
      </section>

      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-primary)]">Your attendance</p>
            <h2 className="mt-1 text-lg font-bold text-[var(--color-text)]">Attendance at a glance</h2>
            <p className="mt-1 text-sm text-[var(--color-text-muted)]">Confirmed attendance records for your current class and term.</p>
          </div>
          <Link to="/student/attendance" className="inline-flex min-h-10 items-center gap-1 rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs font-semibold text-[var(--color-primary)] transition hover:border-[var(--color-primary)]/40">
            View attendance <ArrowRight size={14} />
          </Link>
        </div>

        {attendanceOverview ? (
          <>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: "Attendance rate", value: attendanceOverview.summary.attendanceRate === null ? "—" : `${Math.round(attendanceOverview.summary.attendanceRate)}%`, detail: "Present + late" },
                { label: "Present", value: String(attendanceOverview.summary.present), detail: "Confirmed sessions" },
                { label: "Late", value: String(attendanceOverview.summary.late), detail: "Confirmed sessions" },
                { label: "Absent", value: String(attendanceOverview.summary.absent), detail: "Confirmed sessions" },
              ].map((item) => (
                <div key={item.label} className="rounded-xl bg-[var(--color-surface-muted)] p-3 sm:p-4">
                  <p className="text-xs font-medium text-[var(--color-text-muted)]">{item.label}</p>
                  <p className="mt-1 text-2xl font-bold tracking-tight text-[var(--color-text)]">{item.value}</p>
                  <p className="mt-0.5 text-[10px] text-[var(--color-text-muted)]">{item.detail}</p>
                </div>
              ))}
            </div>
            <StudentAttendanceTrend weeks={attendanceOverview.weeklyTrend} compact />
            <p className="mt-3 text-[11px] leading-5 text-[var(--color-text-muted)]">{attendanceOverview.calculationNote}</p>
          </>
        ) : (
          <div className="mt-5 rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface-muted)]/50 px-4 py-6 text-center">
            <p className="text-sm font-semibold text-[var(--color-text)]">Attendance is not available yet</p>
            <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">{dashboard.contextRequired ? "Attendance will appear after your current class and campus placement is confirmed." : "Your attendance summary will appear after you have a current placement and your school submits attendance registers."}</p>
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-primary)]">Learning</p>
            <h2 className="mt-1 text-lg font-bold text-[var(--color-text)]">My subjects</h2>
            <p className="mt-1 text-sm text-[var(--color-text-muted)]">Subjects allocated to your confirmed current class and programme.</p>
          </div>
          <Link to="/student/subjects" className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--color-primary)] hover:underline">
            View subjects <ArrowRight size={15} />
          </Link>
        </div>

        {subjects.length ? (
          <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {subjects.map((subject) => <SubjectCard key={subject.classSubjectId} subject={subject} />)}
          </div>
        ) : (
          <div className="mt-5">
            <EmptyState
              icon={BookOpen}
              title="No subjects to display"
              description={dashboard.contextRequired
                ? "Subjects will appear after your school confirms your active academic placement."
                : currentEnrollment
                  ? "No active subjects are currently allocated to your placement. Please contact your school administrator."
                  : "Your subjects will appear here after an active class placement is linked to your profile."}
            />
          </div>
        )}
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm sm:p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]"><UsersRound size={19} /></span>
            <div>
              <h2 className="font-bold text-[var(--color-text)]">Parent and guardian contacts</h2>
              <p className="text-xs text-[var(--color-text-muted)]">Contacts linked to your student record</p>
            </div>
          </div>
          {student.guardians.length ? (
            <div className="mt-4 space-y-3">
              {student.guardians.map((guardian) => (
                <div key={guardian.id} className="rounded-xl border border-[var(--color-border)] p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-[var(--color-text)]">{guardian.firstName} {guardian.lastName}</p>
                    {guardian.isPrimary && <span className="rounded-full bg-[var(--color-primary-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--color-primary)]">Primary</span>}
                    {guardian.isEmergency && <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">Emergency</span>}
                  </div>
                  <p className="mt-1 text-xs text-[var(--color-text-muted)]">{formatLabel(guardian.relationship)}</p>
                  <p className="mt-2 text-sm text-[var(--color-text-muted)]">{guardian.phone}</p>
                  {guardian.email && <p className="mt-1 break-all text-xs text-[var(--color-text-muted)]">{guardian.email}</p>}
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 rounded-xl bg-[var(--color-surface-muted)] p-4 text-sm text-[var(--color-text-muted)]">No parent or guardian contacts have been linked to your profile.</p>
          )}
        </div>

        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm sm:p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]"><CalendarDays size={19} /></span>
            <div>
              <h2 className="font-bold text-[var(--color-text)]">Continue learning</h2>
              <p className="text-xs text-[var(--color-text-muted)]">Quick access to your student workspace</p>
            </div>
          </div>
          <div className="mt-4 space-y-2">
            <Link to="/student/examinations" className="flex min-h-14 items-center justify-between rounded-xl border border-[var(--color-border)] px-4 py-3 transition hover:border-[var(--color-primary)]/50 hover:bg-[var(--color-surface-muted)]">
              <div><p className="text-sm font-semibold text-[var(--color-text)]">Examinations</p><p className="mt-0.5 text-xs text-[var(--color-text-muted)]">View available papers and active attempts</p></div>
              <ChevronRight size={17} className="text-[var(--color-text-muted)]" />
            </Link>
            <Link to="/student/timetable" className="flex min-h-14 items-center justify-between rounded-xl border border-[var(--color-border)] px-4 py-3 transition hover:border-[var(--color-primary)]/50 hover:bg-[var(--color-surface-muted)]">
              <div><p className="text-sm font-semibold text-[var(--color-text)]">Timetable</p><p className="mt-0.5 text-xs text-[var(--color-text-muted)]">Check your scheduled lessons</p></div>
              <ChevronRight size={17} className="text-[var(--color-text-muted)]" />
            </Link>
            <Link to="/student/attendance" className="flex min-h-14 items-center justify-between rounded-xl border border-[var(--color-border)] px-4 py-3 transition hover:border-[var(--color-primary)]/50 hover:bg-[var(--color-surface-muted)]">
              <div><p className="text-sm font-semibold text-[var(--color-text)]">Attendance</p><p className="mt-0.5 text-xs text-[var(--color-text-muted)]">Review your attendance record</p></div>
              <ChevronRight size={17} className="text-[var(--color-text-muted)]" />
            </Link>
          </div>
          <div className="mt-4 flex items-start gap-2 rounded-xl bg-[var(--color-surface-muted)] p-3 text-xs leading-5 text-[var(--color-text-muted)]">
            <MapPin size={14} className="mt-0.5 shrink-0" />
            <span>Your attendance summary is based on finalized registers. Timetable, results and announcements will be connected in their respective student modules.</span>
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-4">
        <div>
          <p className="text-sm font-semibold text-[var(--color-text)]">Need help with your student record?</p>
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">Contact your school's administrative office for corrections to your profile or placement.</p>
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-text-muted)]"><ShieldCheck size={14} /> Secure student access</span>
      </div>
    </div>
  );
}
