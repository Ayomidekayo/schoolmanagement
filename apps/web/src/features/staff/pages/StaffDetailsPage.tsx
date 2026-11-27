import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Edit3,
  GraduationCap,
  Mail,
  Phone,
  Trash2,
  UserRound,
  XCircle,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

import { getStaffById } from "../api/staff.api";
import DeleteStaffModal from "../components/DeleteStaffModal";
import { useDeleteStaff } from "../hooks/staff.hooks";
import type { Staff } from "../types/staff.types";

export default function StaffDetailsPage() {
  const { id: staffId } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [staff, setStaff] = useState<Staff | null>(null);
  const [loading, setLoading] = useState(true);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const deleteStaffMutation = useDeleteStaff();

  useEffect(() => {
    if (!staffId) {
      setLoading(false);
      return;
    }

    const id = staffId;

    async function loadStaff() {
      try {
        setLoading(true);

        const response = await getStaffById(id);

        setStaff(response.data);
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Unable to load staff member.",
        );
      } finally {
        setLoading(false);
      }
    }

    void loadStaff();
  }, [staffId]);

  const fullName = useMemo(() => {
    if (!staff) return "";

    return [staff.firstName, staff.middleName, staff.lastName]
      .filter(
        (value): value is string =>
          typeof value === "string" && value.trim().length > 0,
      )
      .join(" ");
  }, [staff]);

  const handleDelete = () => {
    if (!staff) return;

    deleteStaffMutation.mutate(staff.id, {
      onSuccess: () => {
        setShowDeleteModal(false);
        navigate("/staff");
      },
    });
  };

  if (loading) {
    return <StaffDetailsSkeleton />;
  }

  if (!staff) {
    return (
      <div className="mx-auto flex min-h-[60vh] w-full max-w-2xl items-center justify-center px-4">
        <div className="w-full rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-primary-soft)]">
            <UserRound className="h-6 w-6 text-[var(--color-primary)]" />
          </div>

          <h1 className="mt-4 text-lg font-bold text-[var(--color-text)]">
            Staff member not found
          </h1>

          <p className="mt-2 text-sm text-[var(--color-text-muted)]">
            The staff member may have been deleted or the profile does not
            exist.
          </p>

          <button
            type="button"
            onClick={() => navigate("/staff")}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to staff
          </button>
        </div>
      </div>
    );
  }

  const initials =
    `${staff.firstName?.charAt(0) ?? ""}${staff.lastName?.charAt(0) ?? ""}`.toUpperCase();

  const isActive = staff.status === "ACTIVE";

  return (
    <>
      <div className="mx-auto w-full max-w-[1200px] space-y-5 px-1">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={() => navigate("/staff")}
            className="inline-flex w-fit items-center gap-2 text-sm font-medium text-[var(--color-text-muted)] transition hover:text-[var(--color-text)]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to staff
          </button>

          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            <button
              type="button"
              onClick={() => navigate(`/staff/${staff.id}/edit`)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 sm:w-auto"
            >
              <Edit3 className="h-4 w-4" />
              Edit staff
            </button>

            <button
              type="button"
              onClick={() => setShowDeleteModal(true)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-100 sm:w-auto"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </button>
          </div>
        </div>

        {/* Profile */}
        <section className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
          <div className="bg-[var(--color-primary-soft)] px-5 py-7 sm:px-8 sm:py-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-primary)] text-xl font-bold text-white shadow-sm">
                {initials || <UserRound className="h-8 w-8" />}
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--color-primary)]">
                    Staff Profile
                  </p>

                  <StatusBadge status={staff.status} />
                </div>

                <h1 className="mt-2 break-words text-2xl font-bold text-[var(--color-text)] sm:text-3xl">
                  {fullName || "Unnamed staff"}
                </h1>

                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[var(--color-text-muted)]">
                  <span>
                    Staff No:{" "}
                    <span className="font-semibold text-[var(--color-text)]">
                      {staff.staffNumber}
                    </span>
                  </span>

                  <span className="hidden sm:inline">•</span>

                  <span>{formatStaffType(staff.staffType)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Information */}
          <div className="grid gap-x-8 gap-y-7 p-5 sm:grid-cols-2 sm:p-8 lg:grid-cols-3">
            <InfoItem
              icon={<Mail className="h-4 w-4" />}
              label="Email"
              value={staff.email || "Not provided"}
            />

            <InfoItem
              icon={<Phone className="h-4 w-4" />}
              label="Phone"
              value={staff.phone || "Not provided"}
            />

            <InfoItem
              icon={<UserRound className="h-4 w-4" />}
              label="Staff type"
              value={formatStaffType(staff.staffType)}
            />

            <InfoItem
              icon={
                isActive ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <XCircle className="h-4 w-4" />
                )
              }
              label="Employment status"
              value={formatStaffStatus(staff.status)}
            />

            <InfoItem
              icon={<CalendarDays className="h-4 w-4" />}
              label="Employment date"
              value={
                staff.employmentDate
                  ? formatDate(staff.employmentDate)
                  : "Not provided"
              }
            />

            <InfoItem
              icon={<GraduationCap className="h-4 w-4" />}
              label="SchoolOS account"
              value={staff.userId ? "Activated" : "Not activated"}
            />
          </div>
        </section>

        {/* Teaching assignments */}
        <section className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
          <div className="border-b border-[var(--color-border)] px-5 py-5 sm:px-6">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-bold text-[var(--color-text)]">
                  Teaching assignments
                </h2>

                <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                  Classes and subjects currently assigned to this staff member.
                </p>
              </div>

              {staff.classSubjects?.length ? (
                <span className="w-fit rounded-full bg-[var(--color-primary-soft)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)]">
                  {staff.classSubjects.length}{" "}
                  {staff.classSubjects.length === 1
                    ? "assignment"
                    : "assignments"}
                </span>
              ) : null}
            </div>
          </div>

          {!staff.classSubjects?.length ? (
            <div className="px-5 py-12 text-center sm:px-6">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-primary-soft)]">
                <GraduationCap className="h-5 w-5 text-[var(--color-primary)]" />
              </div>

              <h3 className="mt-4 text-sm font-semibold text-[var(--color-text)]">
                No teaching assignments
              </h3>

              <p className="mx-auto mt-1 max-w-md text-sm text-[var(--color-text-muted)]">
                This staff member has not been assigned to any class subjects
                yet.
              </p>
            </div>
          ) : (
            <>
              {/* Desktop */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[600px]">
                  <thead>
                    <tr className="border-b border-[var(--color-border)] bg-[var(--color-background)]">
                      <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
                        Subject
                      </th>

                      <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
                        Code
                      </th>

                      <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
                        Class
                      </th>

                      <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
                        Status
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[var(--color-border)]">
                    {staff.classSubjects.map((assignment) => (
                      <tr
                        key={assignment.id}
                        className="transition hover:bg-[var(--color-background)]"
                      >
                        <td className="px-6 py-4">
                          <p className="text-sm font-semibold text-[var(--color-text)]">
                            {assignment.subject?.name ?? "Unknown subject"}
                          </p>
                        </td>

                        <td className="px-6 py-4 text-sm text-[var(--color-text-muted)]">
                          {assignment.subject?.code ?? "—"}
                        </td>

                        <td className="px-6 py-4">
                          <p className="text-sm font-medium text-[var(--color-text)]">
                            {assignment.class?.name ?? "Unknown class"}
                          </p>

                          {assignment.class?.code ? (
                            <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                              {assignment.class.code}
                            </p>
                          ) : null}
                        </td>

                        <td className="px-6 py-4 text-right">
                          <span
                            className={
                              assignment.isActive
                                ? "inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700"
                                : "inline-flex rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-600"
                            }
                          >
                            {assignment.isActive ? "Active" : "Inactive"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile */}
              <div className="divide-y divide-[var(--color-border)] md:hidden">
                {staff.classSubjects.map((assignment) => (
                  <div key={assignment.id} className="p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="break-words text-sm font-semibold text-[var(--color-text)]">
                          {assignment.subject?.name ?? "Unknown subject"}
                        </p>

                        <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                          {assignment.subject?.code ?? "No subject code"}
                        </p>
                      </div>

                      <span
                        className={
                          assignment.isActive
                            ? "shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700"
                            : "shrink-0 rounded-full bg-gray-100 px-2.5 py-1 text-[11px] font-semibold text-gray-600"
                        }
                      >
                        {assignment.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>

                    <div className="mt-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-3">
                      <p className="text-[11px] font-medium uppercase tracking-wide text-[var(--color-text-muted)]">
                        Class
                      </p>

                      <p className="mt-1 text-sm font-semibold text-[var(--color-text)]">
                        {assignment.class?.name ?? "Unknown class"}
                      </p>

                      {assignment.class?.code ? (
                        <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                          {assignment.class.code}
                        </p>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      </div>

      {/* Delete confirmation */}
      <DeleteStaffModal
        open={showDeleteModal}
        staffName={fullName}
        isDeleting={deleteStaffMutation.isPending}
        onCancel={() => setShowDeleteModal(false)}
        onConfirm={handleDelete}
      />
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Components                                                                 */
/* -------------------------------------------------------------------------- */

function InfoItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex min-w-0 gap-3">
      <div className="mt-0.5 shrink-0 text-[var(--color-primary)]">
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-xs font-medium text-[var(--color-text-muted)]">
          {label}
        </p>

        <p className="mt-1 break-words text-sm font-semibold text-[var(--color-text)]">
          {value}
        </p>
      </div>
    </div>
  );
}

function StatusBadge({
  status,
}: {
  status: Staff["status"];
}) {
  const styles: Record<Staff["status"], string> = {
    ACTIVE: "bg-emerald-50 text-emerald-700",
    INACTIVE: "bg-gray-100 text-gray-600",
    SUSPENDED: "bg-amber-50 text-amber-700",
    LEFT: "bg-red-50 text-red-700",
  };

  return (
    <span
      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
        styles[status] ?? "bg-gray-100 text-gray-600"
      }`}
    >
      {formatStaffStatus(status)}
    </span>
  );
}

function formatStaffType(type: Staff["staffType"]) {
  return type
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatStaffStatus(status: Staff["status"]) {
  return status
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatDate(value: string | Date) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Invalid date";
  }

  return date.toLocaleDateString("en-NG", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function StaffDetailsSkeleton() {
  return (
    <div className="mx-auto w-full max-w-[1200px] animate-pulse space-y-5">
      <div className="h-5 w-28 rounded bg-[var(--color-border)]" />

      <div className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]">
        <div className="h-32 bg-[var(--color-primary-soft)]" />

        <div className="grid gap-6 p-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="space-y-2">
              <div className="h-3 w-20 rounded bg-[var(--color-border)]" />
              <div className="h-4 w-36 rounded bg-[var(--color-border)]" />
            </div>
          ))}
        </div>
      </div>

      <div className="h-64 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]" />
    </div>
  );
}