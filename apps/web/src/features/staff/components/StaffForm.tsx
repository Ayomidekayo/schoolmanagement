// src/features/staff/components/StaffForm.tsx

import {
  useEffect,
  useState,
} from "react";

import type {
  CreateStaffInput,
  Staff,
  StaffStatus,
  StaffType,
} from "../types/staff.types";

interface StaffFormProps {
  staff?: Staff;
  isSubmitting?: boolean;

  onSubmit: (
    data: CreateStaffInput,
  ) => void;

  onCancel: () => void;
}

const staffTypes: {
  value: StaffType;
  label: string;
}[] = [
  {
    value: "TEACHER",
    label: "Teacher",
  },
  {
    value: "ADMINISTRATIVE",
    label: "Administrative",
  },
  {
    value: "ACCOUNTING",
    label: "Accounting",
  },
  {
    value: "SUPPORT",
    label: "Support",
  },
  {
    value: "OTHER",
    label: "Other",
  },
];

const staffStatuses: {
  value: StaffStatus;
  label: string;
}[] = [
  {
    value: "ACTIVE",
    label: "Active",
  },
  {
    value: "INACTIVE",
    label: "Inactive",
  },
  {
    value: "SUSPENDED",
    label: "Suspended",
  },
  {
    value: "LEFT",
    label: "Left",
  },
];

export default function StaffForm({
  staff,
  isSubmitting = false,
  onSubmit,
  onCancel,
}: StaffFormProps) {
  const [form, setForm] =
    useState<CreateStaffInput>({
      staffNumber: "",
      firstName: "",
      middleName: "",
      lastName: "",
      email: "",
      phone: "",
      staffType: "TEACHER",
      status: "ACTIVE",
      employmentDate: "",
    });

  useEffect(() => {
    if (!staff) return;

    setForm({
      staffNumber: staff.staffNumber,
      firstName: staff.firstName,
      middleName:
        staff.middleName ?? "",
      lastName: staff.lastName,
      email: staff.email ?? "",
      phone: staff.phone ?? "",
      staffType: staff.staffType,
      status: staff.status,
      employmentDate:
        staff.employmentDate
          ? staff.employmentDate.slice(
              0,
              10,
            )
          : "",
    });
  }, [staff]);

  function updateField<
    K extends keyof CreateStaffInput,
  >(
    field: K,
    value: CreateStaffInput[K],
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    const payload: CreateStaffInput = {
      staffNumber:
        form.staffNumber.trim(),

      firstName:
        form.firstName.trim(),

      middleName:
        form.middleName?.trim() ||
        undefined,

      lastName:
        form.lastName.trim(),

      email:
        form.email?.trim() ||
        undefined,

      phone:
        form.phone?.trim() ||
        undefined,

      staffType:
        form.staffType,

      status:
        form.status,

      employmentDate:
        form.employmentDate ||
        undefined,
    };

    onSubmit(payload);
  }

  const inputClass =
    "w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2.5 text-sm text-[var(--color-text)] outline-none transition placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary-soft)]";

  const labelClass =
    "mb-1.5 block text-sm font-medium text-[var(--color-text)]";

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-7"
    >
      {/* INTRO */}
      <div>
        <h2 className="text-lg font-semibold text-[var(--color-text)]">
          {staff
            ? "Edit staff member"
            : "Add staff member"}
        </h2>

        <p className="mt-1 text-sm text-[var(--color-text-muted)]">
          {staff
            ? "Update this staff member's information."
            : "Create an employee record for your school."}
        </p>
      </div>

      {/* BASIC INFORMATION */}
      <section>
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-[var(--color-text)]">
            Basic information
          </h3>

          <p className="mt-1 text-xs text-[var(--color-text-muted)]">
            Enter the staff member's identity
            and staff identification details.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {/* STAFF NUMBER */}
          <div>
            <label className={labelClass}>
              Staff Number
            </label>

            <input
              className={inputClass}
              value={form.staffNumber}
              onChange={(event) =>
                updateField(
                  "staffNumber",
                  event.target.value,
                )
              }
              required
              placeholder="e.g. STF-001"
            />
          </div>

          {/* STAFF TYPE */}
          <div>
            <label className={labelClass}>
              Staff Type
            </label>

            <select
              className={inputClass}
              value={form.staffType}
              onChange={(event) =>
                updateField(
                  "staffType",
                  event.target
                    .value as StaffType,
                )
              }
            >
              {staffTypes.map(
                (type) => (
                  <option
                    key={type.value}
                    value={type.value}
                  >
                    {type.label}
                  </option>
                ),
              )}
            </select>
          </div>

          {/* FIRST NAME */}
          <div>
            <label className={labelClass}>
              First Name
            </label>

            <input
              className={inputClass}
              value={form.firstName}
              onChange={(event) =>
                updateField(
                  "firstName",
                  event.target.value,
                )
              }
              required
            />
          </div>

          {/* MIDDLE NAME */}
          <div>
            <label className={labelClass}>
              Middle Name
            </label>

            <input
              className={inputClass}
              value={
                form.middleName ?? ""
              }
              onChange={(event) =>
                updateField(
                  "middleName",
                  event.target.value,
                )
              }
            />
          </div>

          {/* LAST NAME */}
          <div>
            <label className={labelClass}>
              Last Name
            </label>

            <input
              className={inputClass}
              value={form.lastName}
              onChange={(event) =>
                updateField(
                  "lastName",
                  event.target.value,
                )
              }
              required
            />
          </div>

          {/* EMPLOYMENT DATE */}
          <div>
            <label className={labelClass}>
              Employment Date
            </label>

            <input
              type="date"
              className={inputClass}
              value={
                form.employmentDate ?? ""
              }
              onChange={(event) =>
                updateField(
                  "employmentDate",
                  event.target.value,
                )
              }
            />
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section>
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-[var(--color-text)]">
            Contact information
          </h3>

          <p className="mt-1 text-xs text-[var(--color-text-muted)]">
            These details can be used for
            communication and account invitations.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className={labelClass}>
              Email
            </label>

            <input
              type="email"
              className={inputClass}
              value={
                form.email ?? ""
              }
              onChange={(event) =>
                updateField(
                  "email",
                  event.target.value,
                )
              }
              placeholder="staff@school.com"
            />
          </div>

          <div>
            <label className={labelClass}>
              Phone
            </label>

            <input
              type="tel"
              className={inputClass}
              value={
                form.phone ?? ""
              }
              onChange={(event) =>
                updateField(
                  "phone",
                  event.target.value,
                )
              }
              placeholder="08012345678"
            />
          </div>
        </div>
      </section>

      {/* STATUS */}
      <section>
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-[var(--color-text)]">
            Employment status
          </h3>
        </div>

        <div className="max-w-sm">
          <label className={labelClass}>
            Status
          </label>

          <select
            className={inputClass}
            value={form.status}
            onChange={(event) =>
              updateField(
                "status",
                event.target
                  .value as StaffStatus,
              )
            }
          >
            {staffStatuses.map(
              (status) => (
                <option
                  key={status.value}
                  value={status.value}
                >
                  {status.label}
                </option>
              ),
            )}
          </select>
        </div>
      </section>

      {/* ACTIONS */}
      <div className="flex flex-col-reverse gap-3 border-t border-[var(--color-border)] pt-5 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="rounded-xl border border-[var(--color-border)] px-5 py-2.5 text-sm font-semibold text-[var(--color-text)] transition hover:bg-[var(--color-background)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-xl bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting
            ? "Saving..."
            : staff
              ? "Save changes"
              : "Add staff"}
        </button>
      </div>
    </form>
  );
}