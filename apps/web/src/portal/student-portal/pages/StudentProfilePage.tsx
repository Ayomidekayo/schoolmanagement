import {
  ArrowLeft,
  CalendarDays,
  CircleAlert,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  ShieldCheck,
  UserRound,
  UsersRound,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";

import type { StudentPortalStudent } from "../types/student-portal.types";
import { useMyStudentProfile } from "../hooks/student-portal.hooks";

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

function ProfileField({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="flex min-w-0 gap-3 rounded-xl border border-[var(--color-border)] p-4">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
        <Icon size={18} />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium text-[var(--color-text-muted)]">{label}</p>
        <p className="mt-1 break-words text-sm font-semibold text-[var(--color-text)]">{value}</p>
      </div>
    </div>
  );
}

function StudentIdentity({ student }: { student: StudentPortalStudent }) {
  const initials = `${student.firstName?.[0] ?? ""}${student.lastName?.[0] ?? ""}`.toUpperCase() || "ST";

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
      {student.profilePhotoUrl ? (
        <img
          src={student.profilePhotoUrl}
          alt={`${student.fullName} profile`}
          className="h-20 w-20 rounded-2xl border border-[var(--color-border)] object-cover"
        />
      ) : (
        <div className="grid h-20 w-20 place-items-center rounded-2xl bg-[var(--color-primary-soft)] text-2xl font-bold text-[var(--color-primary)]">
          {initials}
        </div>
      )}
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text)]">{student.fullName}</h1>
        <p className="mt-1 text-sm text-[var(--color-text-muted)]">Student profile · {student.admissionNumber}</p>
        <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
          <ShieldCheck size={13} /> {formatLabel(student.status)}
        </span>
      </div>
    </div>
  );
}

export default function StudentProfilePage() {
  const profileQuery = useMyStudentProfile();

  if (profileQuery.isLoading) {
    return (
      <div className="mx-auto max-w-5xl animate-pulse space-y-5">
        <div className="h-32 rounded-2xl bg-[var(--color-surface-muted)]" />
        <div className="h-72 rounded-2xl bg-[var(--color-surface-muted)]" />
      </div>
    );
  }

  if (!profileQuery.data) {
    const message = profileQuery.error instanceof Error
      ? profileQuery.error.message
      : "We could not load your student profile.";

    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center shadow-sm">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-rose-500/10 text-rose-600"><CircleAlert size={23} /></span>
        <h1 className="mt-4 text-lg font-semibold text-[var(--color-text)]">Profile unavailable</h1>
        <p className="mt-2 text-sm leading-6 text-[var(--color-text-muted)]">{message}</p>
        <button
          type="button"
          onClick={() => void profileQuery.refetch()}
          className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--color-primary-foreground)] hover:bg-[var(--color-primary-hover)]"
        >
          <RefreshCw size={16} /> Try again
        </button>
      </div>
    );
  }

  const student = profileQuery.data;

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-8">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)]">Student workspace</p>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">Your personal information and linked guardian contacts.</p>
        </div>
        <Link to="/dashboard/student" className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[var(--color-border)] px-3 py-2 text-sm font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)]/50">
          <ArrowLeft size={15} /> Dashboard
        </Link>
      </div>

      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm sm:p-7">
        <StudentIdentity student={student} />
      </section>

      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm sm:p-7">
        <div>
          <h2 className="text-lg font-bold text-[var(--color-text)]">Personal information</h2>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">These details are maintained by your school administrator.</p>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <ProfileField icon={UserRound} label="First name" value={student.firstName} />
          <ProfileField icon={UserRound} label="Middle name" value={student.middleName ?? "Not provided"} />
          <ProfileField icon={UserRound} label="Last name" value={student.lastName} />
          <ProfileField icon={CalendarDays} label="Date of birth" value={formatDate(student.dateOfBirth)} />
          <ProfileField icon={UserRound} label="Gender" value={formatLabel(student.gender)} />
          <ProfileField icon={Phone} label="Phone number" value={student.phone ?? "Not provided"} />
          <ProfileField icon={Mail} label="Student email" value={student.email ?? "Not provided"} />
          <ProfileField icon={Mail} label="Account email" value={student.accountEmail ?? "Not provided"} />
          <div className="sm:col-span-2">
            <ProfileField icon={MapPin} label="Home address" value={student.address ?? "Not provided"} />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm sm:p-7">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]"><UsersRound size={19} /></span>
          <div>
            <h2 className="text-lg font-bold text-[var(--color-text)]">Parents and guardians</h2>
            <p className="text-sm text-[var(--color-text-muted)]">People linked to your school record.</p>
          </div>
        </div>

        {student.guardians.length ? (
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {student.guardians.map((guardian) => (
              <article key={guardian.id} className="rounded-xl border border-[var(--color-border)] p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold text-[var(--color-text)]">{guardian.firstName} {guardian.lastName}</h3>
                  {guardian.isPrimary && <span className="rounded-full bg-[var(--color-primary-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--color-primary)]">Primary</span>}
                  {guardian.isEmergency && <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">Emergency</span>}
                </div>
                <p className="mt-1 text-xs text-[var(--color-text-muted)]">{formatLabel(guardian.relationship)}</p>
                <div className="mt-3 space-y-2 text-sm text-[var(--color-text-muted)]">
                  <p className="flex items-center gap-2"><Phone size={14} /> {guardian.phone}</p>
                  {guardian.email && <p className="flex items-center gap-2 break-all"><Mail size={14} /> {guardian.email}</p>}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-5 rounded-xl border border-dashed border-[var(--color-border)] p-6 text-center">
            <p className="text-sm font-semibold text-[var(--color-text)]">No guardian contacts linked</p>
            <p className="mt-1 text-sm text-[var(--color-text-muted)]">Contact your school administrator if a parent or guardian should be displayed here.</p>
          </div>
        )}
      </section>

      <div className="flex items-start gap-2 rounded-xl bg-[var(--color-surface-muted)] p-4 text-xs leading-5 text-[var(--color-text-muted)]">
        <ShieldCheck size={15} className="mt-0.5 shrink-0" />
        <p>This is a read-only view of your student record. To correct personal details or guardian information, contact your school's administrative office.</p>
      </div>
    </div>
  );
}
