import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  GraduationCap,
  Megaphone,
  Users,
} from "lucide-react";

import { useAuth } from "../../features/auth/useAuth";

function DashboardCard({
  icon: Icon,
  title,
  value,
  description,
}: {
  icon: typeof Users;
  title: string;
  value: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[var(--color-text-muted)]">
            {title}
          </p>

          <p className="mt-2 text-2xl font-bold tracking-tight text-[var(--color-text)]">
            {value}
          </p>

          <p className="mt-1 text-xs text-[var(--color-text-muted)]">
            {description}
          </p>
        </div>

        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
          <Icon size={19} strokeWidth={2} />
        </div>
      </div>
    </div>
  );
}

function EmptySection({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof CalendarDays;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
      <div className="border-b border-[var(--color-border)] px-5 py-4">
        <h2 className="font-semibold text-[var(--color-text)]">
          {title}
        </h2>
      </div>

      <div className="flex min-h-[180px] flex-col items-center justify-center px-6 py-8 text-center">
        <div className="grid h-11 w-11 place-items-center rounded-xl bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]">
          <Icon size={20} />
        </div>

        <p className="mt-3 text-sm font-medium text-[var(--color-text)]">
          Nothing to show yet
        </p>

        <p className="mt-1 max-w-sm text-xs leading-5 text-[var(--color-text-muted)]">
          {description}
        </p>
      </div>
    </div>
  );
}

function QuickAction({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof ClipboardCheck;
  title: string;
  description: string;
}) {
  return (
    <button
      type="button"
      className="group flex w-full items-center gap-4 rounded-xl border border-[var(--color-border)] p-4 text-left transition hover:border-[var(--color-primary)] hover:bg-[var(--color-primary-soft)]"
    >
      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--color-surface-muted)] text-[var(--color-primary)] transition group-hover:bg-[var(--color-primary)] group-hover:text-[var(--color-primary-foreground)]">
        <Icon size={18} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-[var(--color-text)]">
          {title}
        </p>

        <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
          {description}
        </p>
      </div>

      <ArrowRight
        size={17}
        className="shrink-0 text-[var(--color-text-subtle)] transition group-hover:translate-x-0.5 group-hover:text-[var(--color-primary)]"
      />
    </button>
  );
}

export default function TeacherDashboard() {
  const { user, school } = useAuth();

  const firstName = user?.firstName ?? "there";

  return (
    <div className="mx-auto max-w-[1600px] space-y-7">
      {/* Header */}
      <section>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)]">
          Teacher workspace
        </p>

        <h1 className="mt-1 text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
          Good morning, {firstName}
        </h1>

        <p className="mt-1 max-w-2xl text-sm text-[var(--color-text-muted)]">
          Welcome to your teaching workspace at{" "}
          <span className="font-medium text-[var(--color-text)]">
            {school?.name ?? "your school"}
          </span>
          .
        </p>
      </section>

      {/* Summary */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardCard
          icon={GraduationCap}
          title="My Classes"
          value="—"
          description="Assigned classes"
        />

        <DashboardCard
          icon={BookOpen}
          title="My Subjects"
          value="—"
          description="Assigned subjects"
        />

        <DashboardCard
          icon={Users}
          title="My Students"
          value="—"
          description="Students under your classes"
        />

        <DashboardCard
          icon={ClipboardCheck}
          title="Attendance"
          value="—"
          description="Today's attendance"
        />
      </section>

      {/* Main workspace */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="space-y-5 xl:col-span-2">
          <EmptySection
            icon={CalendarDays}
            title="Today's Timetable"
            description="Your assigned lessons and class periods for today will appear here."
          />

          <EmptySection
            icon={ClipboardCheck}
            title="Attendance"
            description="Attendance sessions assigned to you will appear here for quick access."
          />
        </div>

        <div className="space-y-5">
          <EmptySection
            icon={Megaphone}
            title="Announcements"
            description="School announcements relevant to you will appear here."
          />

          <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm">
            <div className="mb-4">
              <h2 className="font-semibold text-[var(--color-text)]">
                Quick Actions
              </h2>

              <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                Common teaching activities.
              </p>
            </div>

            <div className="space-y-2">
              <QuickAction
                icon={ClipboardCheck}
                title="Take Attendance"
                description="Record today's class attendance."
              />

              <QuickAction
                icon={BookOpen}
                title="View My Subjects"
                description="Open your assigned subjects."
              />

              <QuickAction
                icon={GraduationCap}
                title="View My Students"
                description="See students assigned to you."
              />

              <QuickAction
                icon={CalendarDays}
                title="View Timetable"
                description="Check your teaching schedule."
              />
            </div>
          </div>
        </div>
      </section>

      {/* Academic work */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <EmptySection
          icon={BookOpen}
          title="Examinations & Results"
          description="Your examinations, grading tasks and result activities will appear here."
        />

        <EmptySection
          icon={GraduationCap}
          title="My Classes"
          description="Your assigned classes and class information will appear here."
        />
      </section>
    </div>
  );
}