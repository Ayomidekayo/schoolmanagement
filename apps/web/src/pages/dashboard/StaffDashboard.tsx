import {
  Activity,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  FileText,
  GraduationCap,
  Megaphone,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../components/ui/Card";
import { useAuth } from "../../features/auth/useAuth";

type SummaryCardProps = {
  icon: LucideIcon;
  title: string;
  value: string;
  description: string;
};

function SummaryCard({
  icon: Icon,
  title,
  value,
  description,
}: SummaryCardProps) {
  return (
    <Card>
      <CardContent className="flex items-start justify-between gap-4 p-5">
        <div className="min-w-0">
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
      </CardContent>
    </Card>
  );
}

type EmptyPanelProps = {
  icon: LucideIcon;
  title: string;
  description: string;
};

function EmptyPanel({ icon: Icon, title, description }: EmptyPanelProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex min-h-[170px] flex-col items-center justify-center px-5 py-8 text-center">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]">
            <Icon size={20} />
          </div>
          <p className="mt-3 text-sm font-semibold text-[var(--color-text)]">
            Nothing to show yet
          </p>
          <p className="mt-1 max-w-sm text-xs leading-5 text-[var(--color-text-muted)]">
            {description}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

export default function StudentDashboard() {
  const { user, school } = useAuth();
  const firstName = user?.firstName?.trim().split(/\s+/)[0] || "there";

  return (
    <div className="mx-auto max-w-[1400px] space-y-7">
      <section>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)]">
          Student workspace
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
          Welcome back, {firstName}
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-[var(--color-text-muted)]">
          Your learning activities and academic updates at{" "}
          <span className="font-medium text-[var(--color-text)]">
            {school?.name ?? "your school"}
          </span>
          .
        </p>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          icon={GraduationCap}
          title="My Class"
          value="—"
          description="Your current class placement"
        />
        <SummaryCard
          icon={BookOpen}
          title="My Subjects"
          value="—"
          description="Subjects in your current placement"
        />
        <SummaryCard
          icon={ClipboardCheck}
          title="Attendance"
          value="—"
          description="Your current attendance rate"
        />
        <SummaryCard
          icon={Activity}
          title="Academic Average"
          value="—"
          description="Based on published results"
        />
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="space-y-5 xl:col-span-2">
          <EmptyPanel
            icon={CalendarDays}
            title="My Timetable"
            description="Your lessons, subjects, classrooms and teachers will appear here once your timetable is published."
          />
          <EmptyPanel
            icon={FileText}
            title="Assignments and Assessments"
            description="Your assigned classwork, assessments, submission dates and outstanding tasks will appear here."
          />
        </div>

        <div className="space-y-5">
          <EmptyPanel
            icon={Megaphone}
            title="School Announcements"
            description="Announcements shared with students by your school will appear here."
          />
          <EmptyPanel
            icon={ClipboardCheck}
            title="Attendance Summary"
            description="Your published attendance records and recent attendance activity will appear here."
          />
        </div>
      </section>

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <EmptyPanel
          icon={GraduationCap}
          title="My Results"
          description="Only results published by your school will be displayed here. Draft or unpublished results will not be visible."
        />
        <EmptyPanel
          icon={CalendarDays}
          title="Upcoming School Activities"
          description="Examinations, school events, holidays and other dates relevant to you will appear here."
        />
      </section>
    </div>
  );
}
