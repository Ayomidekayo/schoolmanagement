import { useState, type FormEvent } from "react";
import {
  ArrowLeft,
  BriefcaseBusiness,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Save,
  UserRound,
  UsersRound,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import {
  useCreateParent,
  
} from "../hooks/useParents";
import type { CreateParentInput } from "../api/parents.api";

interface FormState {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  occupation: string;
}

const initialForm: FormState = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  address: "",
  occupation: "",
};

export default function CreateParentPage() {
  const navigate = useNavigate();
  const createParentMutation = useCreateParent();

  const [form, setForm] = useState<FormState>(initialForm);
  const [errors, setErrors] = useState<
    Partial<Record<keyof FormState, string>>
  >({});

  function updateField(
    field: keyof FormState,
    value: string,
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    if (errors[field]) {
      setErrors((current) => ({
        ...current,
        [field]: undefined,
      }));
    }
  }

  function validate(): boolean {
    const nextErrors: Partial<
      Record<keyof FormState, string>
    > = {};

    if (!form.firstName.trim()) {
      nextErrors.firstName = "First name is required.";
    } else if (form.firstName.trim().length < 2) {
      nextErrors.firstName =
        "First name must be at least 2 characters.";
    }

    if (!form.lastName.trim()) {
      nextErrors.lastName = "Last name is required.";
    } else if (form.lastName.trim().length < 2) {
      nextErrors.lastName =
        "Last name must be at least 2 characters.";
    }

    if (!form.phone.trim()) {
      nextErrors.phone = "Phone number is required.";
    } else if (form.phone.trim().length < 7) {
      nextErrors.phone =
        "Please provide a valid phone number.";
    }

    if (
      form.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
    ) {
      nextErrors.email = "Please provide a valid email address.";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!validate()) return;

    const input: CreateParentInput = {
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      phone: form.phone.trim(),
      ...(form.email.trim() && {
        email: form.email.trim(),
      }),
      ...(form.address.trim() && {
        address: form.address.trim(),
      }),
      ...(form.occupation.trim() && {
        occupation: form.occupation.trim(),
      }),
    };

    createParentMutation.mutate(input, {
      onSuccess: () => {
        navigate(`/parents`);
      },
    });
  }

  const isSubmitting = createParentMutation.isPending;

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-8">
      {/* ==================================================
          HEADER
      =================================================== */}

      <div className="mb-6">
        <Link
          to="/parents"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to parents
        </Link>

        <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
              <UsersRound className="h-5 w-5" />
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)]">
                People
              </p>

              <h1 className="mt-0.5 text-xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-2xl">
                Add Parent
              </h1>

              <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                Create a parent or guardian record for your school.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ==================================================
          SERVER ERROR
      =================================================== */}

      {createParentMutation.isError && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300"
        >
          <p className="font-semibold">
            Unable to create parent
          </p>

          <p className="mt-1">
            {createParentMutation.error instanceof Error
              ? createParentMutation.error.message
              : "Something went wrong. Please try again."}
          </p>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-5"
        noValidate
      >
        {/* ==================================================
            PERSONAL INFORMATION
        =================================================== */}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800 sm:px-6">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
                <UserRound className="h-4 w-4" />
              </div>

              <div>
                <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
                  Personal Information
                </h2>

                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Enter the parent's or guardian's basic
                  identification details.
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
            <FormField
              label="First name"
              required
              value={form.firstName}
              onChange={(value) =>
                updateField("firstName", value)
              }
              placeholder="e.g. John"
              error={errors.firstName}
              disabled={isSubmitting}
            />

            <FormField
              label="Last name"
              required
              value={form.lastName}
              onChange={(value) =>
                updateField("lastName", value)
              }
              placeholder="e.g. Adeyemi"
              error={errors.lastName}
              disabled={isSubmitting}
            />

            <FormField
              label="Occupation"
              value={form.occupation}
              onChange={(value) =>
                updateField("occupation", value)
              }
              placeholder="e.g. Civil Engineer"
              icon={<BriefcaseBusiness className="h-4 w-4" />}
              disabled={isSubmitting}
            />
          </div>
        </section>

        {/* ==================================================
            CONTACT INFORMATION
        =================================================== */}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800 sm:px-6">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
                <Phone className="h-4 w-4" />
              </div>

              <div>
                <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
                  Contact Information
                </h2>

                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Provide reliable contact details for school
                  communication.
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
            <FormField
              label="Phone number"
              required
              type="tel"
              value={form.phone}
              onChange={(value) =>
                updateField("phone", value)
              }
              placeholder="+234 801 234 5678"
              icon={<Phone className="h-4 w-4" />}
              error={errors.phone}
              disabled={isSubmitting}
            />

            <FormField
              label="Email address"
              type="email"
              value={form.email}
              onChange={(value) =>
                updateField("email", value)
              }
              placeholder="parent@example.com"
              icon={<Mail className="h-4 w-4" />}
              error={errors.email}
              disabled={isSubmitting}
            />

            <div className="sm:col-span-2">
              <FormField
                label="Address"
                value={form.address}
                onChange={(value) =>
                  updateField("address", value)
                }
                placeholder="Enter the parent's residential address"
                icon={<MapPin className="h-4 w-4" />}
                disabled={isSubmitting}
              />
            </div>
          </div>
        </section>

        {/* ==================================================
            INFORMATION NOTICE
        =================================================== */}

        <div className="rounded-2xl border border-[var(--color-primary)]/20 bg-[var(--color-primary)]/5 px-5 py-4 dark:border-[var(--color-primary)]/25 dark:bg-[var(--color-primary)]/10">
          <div className="flex gap-3">
            <div className="mt-0.5 shrink-0 text-[var(--color-primary)]">
              <UsersRound className="h-5 w-5" />
            </div>

            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Link students after creating the parent
              </p>

              <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
                After this record is created, you can connect
                the parent to one or more students and define
                their relationship, pickup permission,
                emergency status, and notification preferences.
              </p>
            </div>
          </div>
        </div>

        {/* ==================================================
            ACTIONS
        =================================================== */}

        <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-end">
          <Link
            to="/parents"
            className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Creating parent...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Create Parent
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

/* =========================================================
   FORM FIELD
========================================================= */

interface FormFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
  error?: string;
  disabled?: boolean;
  icon?: React.ReactNode;
}

function FormField({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  required = false,
  error,
  disabled = false,
  icon,
}: FormFieldProps) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
        {label}

        {required && (
          <span className="ml-1 text-red-500">*</span>
        )}
      </label>

      <div className="relative">
        {icon && (
          <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500">
            {icon}
          </div>
        )}

        <input
          type={type}
          value={value}
          onChange={(event) =>
            onChange(event.target.value)
          }
          placeholder={placeholder}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          className={[
            "h-11 w-full rounded-xl border bg-white px-3 text-sm text-slate-900 outline-none transition",
            "placeholder:text-slate-400",
            "focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/15",
            "disabled:cursor-not-allowed disabled:opacity-60",
            "dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500",
            icon ? "pl-10" : "",
            error
              ? "border-red-300 focus:border-red-500 focus:ring-red-500/10 dark:border-red-800"
              : "border-slate-200 dark:border-slate-700",
          ].join(" ")}
        />
      </div>

      {error && (
        <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}