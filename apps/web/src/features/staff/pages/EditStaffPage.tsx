import {
  ArrowLeft,
  BriefcaseBusiness,
  CheckCircle2,
  Edit3,
  UserRound,
  Users,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import StaffForm from "../components/StaffForm";
import {
  useStaffById,
  useUpdateStaff,
} from "../hooks/staff.hooks";
import type { CreateStaffInput } from "../types/staff.types";

export default function EditStaffPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const {
    data: staff,
    isLoading,
    isError,
    error,
  } = useStaffById(id ?? "");

  const updateMutation = useUpdateStaff();

  async function handleSubmit(data: CreateStaffInput) {
    if (!id) return;

    await updateMutation.mutateAsync(
      {
        id,
        input: data,
      },
      {
        onSuccess: () => {
          navigate(`/staff/${id}`);
        },
      },
    );
  }

  /* ------------------------------------------------------------------ */
  /* INVALID ID                                                         */
  /* ------------------------------------------------------------------ */

  if (!id) {
    return (
      <div className="mx-auto flex min-h-[60vh] w-full max-w-2xl items-center justify-center p-5">
        <div className="w-full rounded-2xl border border-red-200 bg-red-50 p-6 text-center dark:border-red-900/50 dark:bg-red-950/20">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-950/50">
            <UserRound className="h-5 w-5 text-red-600" />
          </div>

          <h1 className="mt-4 text-lg font-bold text-red-700 dark:text-red-400">
            Invalid staff profile
          </h1>

          <p className="mt-2 text-sm text-red-600 dark:text-red-400">
            The staff ID is missing from the page URL.
          </p>

          <button
            type="button"
            onClick={() => navigate("/staff")}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to staff
          </button>
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------------ */
  /* LOADING                                                            */
  /* ------------------------------------------------------------------ */

  if (isLoading) {
    return <EditPageSkeleton />;
  }

  /* ------------------------------------------------------------------ */
  /* ERROR                                                              */
  /* ------------------------------------------------------------------ */

  if (isError || !staff) {
    return (
      <div className="mx-auto flex min-h-[60vh] w-full max-w-2xl items-center justify-center p-5">
        <div className="w-full rounded-2xl border border-red-200 bg-red-50 p-7 text-center dark:border-red-900/50 dark:bg-red-950/20">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-950/50">
            <UserRound className="h-5 w-5 text-red-600" />
          </div>

          <h1 className="mt-4 text-lg font-bold text-red-700 dark:text-red-400">
            Unable to load staff member
          </h1>

          <p className="mt-2 text-sm leading-6 text-red-600 dark:text-red-400">
            {error instanceof Error
              ? error.message
              : "The staff member could not be found."}
          </p>

          <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={() => navigate("/staff")}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-50 dark:border-red-900 dark:bg-transparent dark:text-red-400"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to staff
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------------ */
  /* PAGE                                                               */
  /* ------------------------------------------------------------------ */

  return (
    <div className="min-h-full w-full">
      <div className="mx-auto w-full max-w-[1200px] space-y-6 pb-10">
        {/* TOP NAVIGATION */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate(`/staff/${id}`)}
            className="group inline-flex items-center gap-2 rounded-lg py-2 text-sm font-medium text-[var(--color-text-muted)] transition hover:text-[var(--color-text)]"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
            Back to profile
          </button>
        </div>

        {/* HEADER */}
        <section className="relative overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
          <div className="absolute inset-y-0 right-0 w-1/3 bg-[var(--color-primary-soft)] opacity-60" />

          <div className="relative p-5 sm:p-7 lg:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-start gap-4">
                {/* Avatar */}
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary)] text-sm font-bold text-white shadow-sm">
                  {getInitials(
                    staff.firstName,
                    staff.lastName,
                  )}
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[var(--color-primary-soft)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--color-primary)]">
                      Staff Management
                    </span>

                    <span className="text-xs text-[var(--color-text-muted)]">
                      / Edit
                    </span>
                  </div>

                  <h1 className="mt-2 break-words text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
                    Edit Staff Member
                  </h1>

                  <p className="mt-1.5 text-sm text-[var(--color-text-muted)]">
                    Update the profile and employment information
                    for{" "}
                    <span className="font-semibold text-[var(--color-text)]">
                      {getFullName(staff)}
                    </span>
                    .
                  </p>
                </div>
              </div>

              {/* Staff number */}
              <div className="shrink-0 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-4 py-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
                  Staff Number
                </p>

                <p className="mt-1 text-sm font-bold text-[var(--color-text)]">
                  {staff.staffNumber}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* STATUS / INFO */}
        <section className="grid gap-3 sm:grid-cols-3">
          <InfoCard
            icon={<UserRound className="h-4 w-4" />}
            label="Staff Member"
            value={getFullName(staff)}
          />

          <InfoCard
            icon={<BriefcaseBusiness className="h-4 w-4" />}
            label="Staff Type"
            value={formatStaffType(staff.staffType)}
          />

          <InfoCard
            icon={<CheckCircle2 className="h-4 w-4" />}
            label="Current Status"
            value={formatStaffStatus(staff.status)}
          />
        </section>

        {/* FORM */}
        <section className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
          <div className="border-b border-[var(--color-border)] px-5 py-4 sm:px-7">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                <Edit3 className="h-4 w-4" />
              </div>

              <div>
                <h2 className="text-sm font-bold text-[var(--color-text)]">
                  Update Information
                </h2>

                <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                  Modify the staff information below.
                </p>
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-7">
            <StaffForm
              staff={staff}
              isSubmitting={updateMutation.isPending}
              onSubmit={handleSubmit}
              onCancel={() => navigate(`/staff/${id}`)}
            />
          </div>
        </section>

        <p className="text-center text-xs text-[var(--color-text-muted)]">
          Changes will be saved to this school's staff directory.
        </p>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Components                                                                 */
/* -------------------------------------------------------------------------- */

function InfoCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
          {label}
        </p>

        <p className="mt-1 truncate text-sm font-semibold text-[var(--color-text)]">
          {value}
        </p>
      </div>
    </div>
  );
}

function getFullName(staff: {
  firstName: string;
  middleName?: string | null;
  lastName: string;
}) {
  return [
    staff.firstName,
    staff.middleName,
    staff.lastName,
  ]
    .filter(
      (value): value is string =>
        Boolean(value?.trim()),
    )
    .join(" ");
}

function getInitials(
  firstName: string,
  lastName: string,
) {
  return `${firstName?.charAt(0) ?? ""}${lastName?.charAt(0) ?? ""}`.toUpperCase();
}

function formatStaffType(type: string) {
  return type
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase(),
    );
}

function formatStaffStatus(status: string) {
  return status
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase(),
    );
}

function EditPageSkeleton() {
  return (
    <div className="mx-auto w-full max-w-[1200px] animate-pulse space-y-6 pb-10">
      <div className="h-5 w-32 rounded bg-[var(--color-border)]" />

      <div className="h-44 rounded-2xl bg-[var(--color-border)]" />

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="h-20 rounded-xl bg-[var(--color-border)]" />
        <div className="h-20 rounded-xl bg-[var(--color-border)]" />
        <div className="h-20 rounded-xl bg-[var(--color-border)]" />
      </div>

      <div className="h-[550px] rounded-2xl bg-[var(--color-border)]" />
    </div>
  );
}