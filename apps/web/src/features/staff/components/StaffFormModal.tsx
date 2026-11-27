import {
  useEffect,
  useState,
  type FormEvent,
} from "react";

import {
  CalendarDays,
  Mail,
  Phone,
  UserRound,
  X,
} from "lucide-react";

import type {
  CreateStaffInput,
  Staff,
  StaffStatus,
  StaffType,
} from "../types/staff.types";

interface StaffFormModalProps {
  open: boolean;
  staff?: Staff | null;
  loading?: boolean;
  onClose: () => void;
  onSubmit: (data: CreateStaffInput) => Promise<void>;
}

const staffTypes: {
  value: StaffType;
  label: string;
}[] = [
  { value: "TEACHER", label: "Teacher" },
  { value: "ADMINISTRATIVE", label: "Administrative" },
  { value: "ACCOUNTING", label: "Accounting" },
  { value: "SUPPORT", label: "Support" },
  { value: "OTHER", label: "Other" },
];

const statuses: {
  value: StaffStatus;
  label: string;
}[] = [
  { value: "ACTIVE", label: "Active" },
  { value: "INACTIVE", label: "Inactive" },
  { value: "SUSPENDED", label: "Suspended" },
  { value: "LEFT", label: "Left" },
];

const emptyForm: CreateStaffInput = {
  staffNumber: "",
  firstName: "",
  middleName: "",
  lastName: "",
  email: "",
  phone: "",
  staffType: "TEACHER",
  status: "ACTIVE",
  employmentDate: "",
};

export default function StaffFormModal({
  open,
  staff,
  loading = false,
  onClose,
  onSubmit,
}: StaffFormModalProps) {
  const [form, setForm] =
    useState<CreateStaffInput>(emptyForm);

  const [error, setError] = useState("");

  const isEditing = Boolean(staff);

  useEffect(() => {
    if (!open) return;

    if (staff) {
      setForm({
        staffNumber: staff.staffNumber,
        firstName: staff.firstName,
        middleName: staff.middleName ?? "",
        lastName: staff.lastName,
        email: staff.email ?? "",
        phone: staff.phone ?? "",
        staffType: staff.staffType,
        status: staff.status,
        employmentDate: staff.employmentDate
          ? staff.employmentDate.slice(0, 10)
          : "",
      });
    } else {
      setForm(emptyForm);
    }

    setError("");
  }, [open, staff]);

  if (!open) return null;

  function updateField(
    field: keyof CreateStaffInput,
    value: string,
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setError("");

    if (!form.staffNumber.trim()) {
      setError("Staff number is required.");
      return;
    }

    if (!form.firstName.trim()) {
      setError("First name is required.");
      return;
    }

    if (!form.lastName.trim()) {
      setError("Last name is required.");
      return;
    }

    try {
      await onSubmit({
        ...form,
        staffNumber: form.staffNumber.trim(),
        firstName: form.firstName.trim(),
        middleName:
          form.middleName?.trim() || undefined,
        lastName: form.lastName.trim(),
        email:
          form.email?.trim().toLowerCase() || undefined,
        phone: form.phone?.trim() || undefined,
        employmentDate:
          form.employmentDate || undefined,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save staff member.",
      );
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/50 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        className="flex max-h-[95vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl sm:max-h-[90vh] sm:rounded-3xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--color-border)] px-5 py-4 sm:px-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)]">
              Staff Management
            </p>

            <h2 className="mt-1 text-lg font-bold text-[var(--color-text)] sm:text-xl">
              {isEditing
                ? "Edit staff member"
                : "Add staff member"}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-xl p-2 text-[var(--color-text-muted)] transition hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text)] disabled:opacity-50"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="flex-1 space-y-6 overflow-y-auto p-5 sm:p-6">
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
                {error}
              </div>
            )}

            {/* Identity */}
            <section>
              <div className="mb-4">
                <h3 className="text-sm font-semibold text-[var(--color-text)]">
                  Personal information
                </h3>

                <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                  Basic information about the staff member.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="First name"
                  required
                  value={form.firstName}
                  onChange={(value) =>
                    updateField("firstName", value)
                  }
                  icon={<UserRound className="h-4 w-4" />}
                />

                <Field
                  label="Middle name"
                  value={form.middleName ?? ""}
                  onChange={(value) =>
                    updateField("middleName", value)
                  }
                />

                <Field
                  label="Last name"
                  required
                  value={form.lastName}
                  onChange={(value) =>
                    updateField("lastName", value)
                  }
                />

                <Field
                  label="Staff number"
                  required
                  value={form.staffNumber}
                  onChange={(value) =>
                    updateField("staffNumber", value)
                  }
                />
              </div>
            </section>

            {/* Contact */}
            <section>
              <div className="mb-4">
                <h3 className="text-sm font-semibold text-[var(--color-text)]">
                  Contact information
                </h3>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Email address"
                  type="email"
                  value={form.email ?? ""}
                  onChange={(value) =>
                    updateField("email", value)
                  }
                  icon={<Mail className="h-4 w-4" />}
                />

                <Field
                  label="Phone number"
                  value={form.phone ?? ""}
                  onChange={(value) =>
                    updateField("phone", value)
                  }
                  icon={<Phone className="h-4 w-4" />}
                />
              </div>
            </section>

            {/* Employment */}
            <section>
              <div className="mb-4">
                <h3 className="text-sm font-semibold text-[var(--color-text)]">
                  Employment
                </h3>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <SelectField
                  label="Staff type"
                  value={form.staffType}
                  onChange={(value) =>
                    updateField("staffType", value)
                  }
                  options={staffTypes}
                />

                <SelectField
                  label="Status"
                  value={form.status ?? "ACTIVE"}
                  onChange={(value) =>
                    updateField("status", value)
                  }
                  options={statuses}
                />

                <Field
                  label="Employment date"
                  type="date"
                  value={form.employmentDate ?? ""}
                  onChange={(value) =>
                    updateField("employmentDate", value)
                  }
                  icon={
                    <CalendarDays className="h-4 w-4" />
                  }
                />
              </div>
            </section>
          </div>

          {/* Footer */}
          <div className="flex flex-col-reverse gap-3 border-t border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4 sm:flex-row sm:justify-end sm:px-6">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-xl border border-[var(--color-border)] px-5 py-2.5 text-sm font-semibold text-[var(--color-text)] transition hover:bg-[var(--color-surface)] disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? "Saving..."
                : isEditing
                  ? "Save changes"
                  : "Create staff"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  required = false,
  icon,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
  icon?: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-[var(--color-text)]">
        {label}
        {required && (
          <span className="ml-1 text-red-500">*</span>
        )}
      </span>

      <div className="relative">
        {icon && (
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]">
            {icon}
          </span>
        )}

        <input
          type={type}
          value={value}
          onChange={(event) =>
            onChange(event.target.value)
          }
          required={required}
          className={[
            "w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 text-sm text-[var(--color-text)] outline-none transition",
            "placeholder:text-[var(--color-text-muted)]",
            "focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[var(--color-primary-soft)]",
            icon ? "pl-10" : "",
          ].join(" ")}
        />
      </div>
    </label>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: {
    value: string;
    label: string;
  }[];
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-[var(--color-text)]">
        {label}
      </span>

      <select
        value={value}
        onChange={(event) =>
          onChange(event.target.value)
        }
        className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 text-sm text-[var(--color-text)] outline-none transition focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[var(--color-primary-soft)]"
      >
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
          >
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}