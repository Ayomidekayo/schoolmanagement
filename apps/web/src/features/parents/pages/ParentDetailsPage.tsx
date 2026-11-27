import { useState } from "react";
import {
  ArrowLeft,
  BriefcaseBusiness,
  Edit3,
  Link2,
  Loader2,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  UserRound,
  UsersRound,
  UserX,
  CheckCircle2,
  AlertTriangle,
  GraduationCap,
} from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";

import {
  useActivateParent,
  useDeactivateParent,
  useParent,
} from "../hooks/useParents";

export default function ParentDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [showDeactivateModal, setShowDeactivateModal] =
    useState(false);

  const {
    data: parent,
    isLoading,
    isError,
    error,
    refetch,
  } = useParent(id ?? "");

  const deactivateMutation = useDeactivateParent();
  const activateMutation = useActivateParent();

  if (isLoading) {
    return <ParentDetailsSkeleton />;
  }

  if (isError || !parent) {
    return (
      <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
        <Link
          to="/parents"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to parents
        </Link>

        <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-6 dark:border-red-900/50 dark:bg-red-950/30">
          <div className="flex gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-400" />

            <div>
              <h2 className="text-sm font-semibold text-red-900 dark:text-red-200">
                Unable to load parent
              </h2>

              <p className="mt-1 text-sm text-red-700 dark:text-red-300">
                {error instanceof Error
                  ? error.message
                  : "The parent record could not be loaded."}
              </p>

              <button
                type="button"
                onClick={() => refetch()}
                className="mt-4 inline-flex items-center rounded-lg bg-red-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
              >
                Try again
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const fullName = `${parent.firstName} ${parent.lastName}`;
  const initials = getInitials(
    parent.firstName,
    parent.lastName,
  );

  const linkedStudents = parent.students ?? [];
  const activeStudents = linkedStudents.filter(
    (relationship) =>
      relationship.student.status === "ACTIVE",
  );

  const isActive = parent.isActive;

  function handleDeactivate() {
    if (!id) return;

    deactivateMutation.mutate(id, {
      onSuccess: () => {
        setShowDeactivateModal(false);
      },
    });
  }

  function handleActivate() {
    if (!id) return;

    activateMutation.mutate(id);
  }

  return (
    <div className="mx-auto w-full max-w-[1400px] space-y-6">
      {/* ==================================================
          TOP NAVIGATION
      =================================================== */}

      <div>
        <Link
          to="/parents"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to parents
        </Link>
      </div>

      {/* ==================================================
          PROFILE HEADER
      =================================================== */}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <div className="h-2 bg-[var(--color-primary)]" />

        <div className="p-5 sm:p-6 lg:p-7">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex min-w-0 items-center gap-4">
              {/* Avatar */}
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-primary)]/10 text-lg font-bold text-[var(--color-primary)] sm:h-20 sm:w-20 sm:text-xl">
                {initials}
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="truncate text-xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-2xl">
                    {fullName}
                  </h1>

                  <StatusBadge
                    isActive={parent.isActive}
                  />
                </div>

                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Parent / Guardian
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
                  {parent.phone && (
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5" />
                      {parent.phone}
                    </span>
                  )}

                  {parent.email && (
                    <span className="inline-flex items-center gap-1.5">
                      <Mail className="h-3.5 w-3.5" />
                      {parent.email}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-2 sm:flex-row lg:shrink-0">
              <Link
                to={`/parents/${parent.id}/edit`}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Edit3 className="h-4 w-4" />
                Edit Parent
              </Link>

              <Link
                to={`/parents/${parent.id}/link-student`}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 text-sm font-semibold text-white shadow-sm transition hover:opacity-90"
              >
                <Link2 className="h-4 w-4" />
                Link Student
              </Link>

              {isActive ? (
                <button
                  type="button"
                  onClick={() =>
                    setShowDeactivateModal(true)
                  }
                  disabled={deactivateMutation.isPending}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 text-sm font-semibold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300 dark:hover:bg-red-950/50"
                >
                  {deactivateMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <UserX className="h-4 w-4" />
                  )}
                  Deactivate
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleActivate}
                  disabled={activateMutation.isPending}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-300 dark:hover:bg-emerald-950/50"
                >
                  {activateMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )}
                  Activate
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ==================================================
          SUMMARY
      =================================================== */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard
          icon={<UsersRound className="h-5 w-5" />}
          label="Linked Students"
          value={linkedStudents.length}
        />

        <SummaryCard
          icon={<GraduationCap className="h-5 w-5" />}
          label="Active Students"
          value={activeStudents.length}
        />

        <SummaryCard
          icon={<ShieldCheck className="h-5 w-5" />}
          label="Parent Status"
          value={parent.isActive ? "Active" : "Inactive"}
        />
      </div>

      {/* ==================================================
          MAIN CONTENT
      =================================================== */}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        {/* Contact information */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <SectionHeader
            icon={<UserRound className="h-4 w-4" />}
            title="Parent Information"
            description="Personal and contact information."
          />

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            <InfoRow
              icon={<UserRound className="h-4 w-4" />}
              label="Full name"
              value={fullName}
            />

            <InfoRow
              icon={<Phone className="h-4 w-4" />}
              label="Phone number"
              value={parent.phone || "Not provided"}
            />

            <InfoRow
              icon={<Mail className="h-4 w-4" />}
              label="Email address"
              value={parent.email || "Not provided"}
            />

            <InfoRow
              icon={
                <BriefcaseBusiness className="h-4 w-4" />
              }
              label="Occupation"
              value={
                parent.occupation || "Not provided"
              }
            />

            <InfoRow
              icon={<MapPin className="h-4 w-4" />}
              label="Address"
              value={parent.address || "Not provided"}
            />
          </div>
        </section>

        {/* Linked students */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <SectionHeader
            icon={<UsersRound className="h-4 w-4" />}
            title="Linked Students"
            description="Students connected to this parent or guardian."
            action={
              <Link
                to={`/parents/${parent.id}/link-student`}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-primary)] transition hover:opacity-80"
              >
                <Link2 className="h-3.5 w-3.5" />
                Link student
              </Link>
            }
          />

          {linkedStudents.length === 0 ? (
            <EmptyStudents />
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {linkedStudents.map((relationship) => (
                <LinkedStudentRow
                  key={relationship.id}
                  relationship={relationship}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      {/* ==================================================
          RECORD INFORMATION
      =================================================== */}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <SectionHeader
          icon={<ShieldCheck className="h-4 w-4" />}
          title="Record Information"
          description="System information about this parent record."
        />

        <div className="grid gap-5 p-5 sm:grid-cols-2 lg:grid-cols-4 sm:p-6">
          <RecordItem
            label="Parent ID"
            value={parent.id}
          />

          <RecordItem
            label="School ID"
            value={parent.schoolId}
          />

          <RecordItem
            label="Created"
            value={formatDate(parent.createdAt)}
          />

          <RecordItem
            label="Last updated"
            value={formatDate(parent.updatedAt)}
          />
        </div>
      </section>

      {/* ==================================================
          DEACTIVATE MODAL
      =================================================== */}

      {showDeactivateModal && (
        <DeactivateModal
          parentName={fullName}
          isPending={deactivateMutation.isPending}
          onCancel={() => setShowDeactivateModal(false)}
          onConfirm={handleDeactivate}
        />
      )}
    </div>
  );
}

/* =========================================================
   SECTION HEADER
========================================================= */

interface SectionHeaderProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

function SectionHeader({
  icon,
  title,
  description,
  action,
}: SectionHeaderProps) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 dark:border-slate-800 sm:px-6">
      <div className="flex min-w-0 items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
          {icon}
        </div>

        <div>
          <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
            {title}
          </h2>

          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {description}
          </p>
        </div>
      </div>

      {action}
    </div>
  );
}

/* =========================================================
   SUMMARY CARD
========================================================= */

interface SummaryCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
}

function SummaryCard({
  icon,
  label,
  value,
}: SummaryCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
        {icon}
      </div>

      <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
        {label}
      </p>

      <p className="mt-1 text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
        {value}
      </p>
    </div>
  );
}

/* =========================================================
   INFORMATION ROW
========================================================= */

interface InfoRowProps {
  icon: React.ReactNode;
  label: string;
  value: string;
}

function InfoRow({
  icon,
  label,
  value,
}: InfoRowProps) {
  return (
    <div className="flex gap-3 px-5 py-4 sm:px-6">
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500 dark:bg-slate-900 dark:text-slate-400">
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
          {label}
        </p>

        <p className="mt-1 break-words text-sm font-medium text-slate-900 dark:text-slate-100">
          {value}
        </p>
      </div>
    </div>
  );
}

/* =========================================================
   LINKED STUDENT
========================================================= */

interface LinkedStudentRowProps {
  relationship: {
    id: string;
    relationship: string;
    isPrimary: boolean;
    isEmergency: boolean;
    canPickup: boolean;
    receivesAlerts: boolean;
    student: {
      id: string;
      admissionNumber: string;
      firstName: string;
      middleName?: string | null;
      lastName: string;
      status: string;
      enrollments: Array<{
        id: string;
        academicSession?: {
          id: string;
          name: string;
        } | null;
        term?: {
          id: string;
          name: string;
        } | null;
        class?: {
          id: string;
          name: string;
        } | null;
        section?: {
          id: string;
          name: string;
        } | null;
      }>;
    };
  };
}

function LinkedStudentRow({
  relationship,
}: LinkedStudentRowProps) {
  const { student } = relationship;

  const fullName = [
    student.firstName,
    student.middleName,
    student.lastName,
  ]
    .filter(Boolean)
    .join(" ");

  const initials = getInitials(
    student.firstName,
    student.lastName,
  );

  const enrollment = student.enrollments?.[0];

  return (
    <div className="p-5 transition hover:bg-slate-50 dark:hover:bg-slate-900/50 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-sm font-bold text-slate-600 dark:bg-slate-900 dark:text-slate-300">
            {initials}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to={`/students/${student.id}`}
                className="text-sm font-semibold text-slate-950 transition hover:text-[var(--color-primary)] dark:text-white"
              >
                {fullName}
              </Link>

              <StudentStatusBadge
                status={student.status}
              />
            </div>

            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Admission No. {student.admissionNumber}
            </p>

            {enrollment && (
              <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                {enrollment.class?.name && (
                  <span>
                    {enrollment.class.name}
                  </span>
                )}

                {enrollment.section?.name && (
                  <span>
                    Section {enrollment.section.name}
                  </span>
                )}

                {enrollment.academicSession?.name && (
                  <span>
                    {enrollment.academicSession.name}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 sm:max-w-[260px] sm:justify-end">
          <RelationshipBadge
            label={formatRelationship(
              relationship.relationship,
            )}
          />

          {relationship.isPrimary && (
            <PermissionBadge label="Primary" />
          )}

          {relationship.isEmergency && (
            <PermissionBadge label="Emergency" />
          )}

          {relationship.canPickup && (
            <PermissionBadge label="Pickup" />
          )}

          {relationship.receivesAlerts && (
            <PermissionBadge label="Alerts" />
          )}
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   EMPTY STUDENTS
========================================================= */

function EmptyStudents() {
  return (
    <div className="flex flex-col items-center justify-center px-5 py-12 text-center sm:px-6">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-900 dark:text-slate-500">
        <UsersRound className="h-5 w-5" />
      </div>

      <h3 className="mt-4 text-sm font-semibold text-slate-950 dark:text-white">
        No students linked
      </h3>

      <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
        This parent is not currently connected to any
        student in this school.
      </p>
    </div>
  );
}

/* =========================================================
   RECORD ITEM
========================================================= */

function RecordItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
        {label}
      </p>

      <p
        title={value}
        className="mt-1 truncate text-sm font-medium text-slate-900 dark:text-slate-100"
      >
        {value}
      </p>
    </div>
  );
}

/* =========================================================
   STATUS BADGES
========================================================= */

function StatusBadge({
  isActive,
}: {
  isActive: boolean;
}) {
  return (
    <span
      className={[
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold",
        isActive
          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
          : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
      ].join(" ")}
    >
      {isActive ? "Active" : "Inactive"}
    </span>
  );
}

function StudentStatusBadge({
  status,
}: {
  status: string;
}) {
  const active = status === "ACTIVE";

  return (
    <span
      className={[
        "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold",
        active
          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
          : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
      ].join(" ")}
    >
      {formatStatus(status)}
    </span>
  );
}

function RelationshipBadge({
  label,
}: {
  label: string;
}) {
  return (
    <span className="inline-flex rounded-full bg-[var(--color-primary)]/10 px-2.5 py-1 text-[11px] font-semibold text-[var(--color-primary)]">
      {label}
    </span>
  );
}

function PermissionBadge({
  label,
}: {
  label: string;
}) {
  return (
    <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
      {label}
    </span>
  );
}

/* =========================================================
   DEACTIVATE MODAL
========================================================= */

interface DeactivateModalProps {
  parentName: string;
  isPending: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

function DeactivateModal({
  parentName,
  isPending,
  onCancel,
  onConfirm,
}: DeactivateModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="deactivate-parent-title"
        className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-950"
      >
        <div className="p-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400">
            <UserX className="h-5 w-5" />
          </div>

          <h2
            id="deactivate-parent-title"
            className="mt-4 text-lg font-bold text-slate-950 dark:text-white"
          >
            Deactivate parent?
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
            You are about to deactivate{" "}
            <span className="font-semibold text-slate-900 dark:text-white">
              {parentName}
            </span>
            . The parent record will remain in the
            system, but it will no longer be active.
          </p>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-slate-200 bg-slate-50 px-6 py-4 dark:border-slate-800 dark:bg-slate-900/60 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={isPending}
            className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isPending}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending && (
              <Loader2 className="h-4 w-4 animate-spin" />
            )}

            Deactivate
          </button>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   SKELETON
========================================================= */

function ParentDetailsSkeleton() {
  return (
    <div className="mx-auto w-full max-w-[1400px] animate-pulse space-y-6">
      <div className="h-5 w-32 rounded bg-slate-200 dark:bg-slate-800" />

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
        <div className="h-2 bg-slate-200 dark:bg-slate-800" />

        <div className="p-6">
          <div className="flex gap-4">
            <div className="h-20 w-20 rounded-2xl bg-slate-200 dark:bg-slate-800" />

            <div className="space-y-3">
              <div className="h-6 w-48 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-4 w-32 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-3 w-64 rounded bg-slate-200 dark:bg-slate-800" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <SkeletonCard />
        <SkeletonCard />
      </div>

      <SkeletonCard />
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-950">
      <div className="h-5 w-40 rounded bg-slate-200 dark:bg-slate-800" />

      <div className="mt-6 space-y-5">
        <div className="h-10 rounded bg-slate-100 dark:bg-slate-900" />
        <div className="h-10 rounded bg-slate-100 dark:bg-slate-900" />
        <div className="h-10 rounded bg-slate-100 dark:bg-slate-900" />
      </div>
    </div>
  );
}

/* =========================================================
   HELPERS
========================================================= */

function getInitials(
  firstName: string,
  lastName: string,
) {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

function formatRelationship(value: string) {
  return value
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase(),
    );
}

function formatStatus(value: string) {
  return value
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase(),
    );
}

function formatDate(value: string) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}