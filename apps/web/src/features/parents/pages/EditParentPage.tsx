import { useEffect, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import {
  ArrowLeft,
  BriefcaseBusiness,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Save,
  UserRound,
} from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";

import {
  useParent,
  useUpdateParent,
} from "../hooks/useParents";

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

export default function EditParentPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const {
    data: parent,
    isLoading,
    isError,
    error,
    refetch,
  } = useParent(id ?? "");

  const updateParentMutation = useUpdateParent();

  const [form, setForm] =
    useState<FormState>(initialForm);

  const [errors, setErrors] = useState<
    Partial<Record<keyof FormState, string>>
  >({});

  // Populate the form once the parent loads.
  useEffect(() => {
    if (!parent) return;

    setForm({
      firstName: parent.firstName ?? "",
      lastName: parent.lastName ?? "",
      email: parent.email ?? "",
      phone: parent.phone ?? "",
      address: parent.address ?? "",
      occupation: parent.occupation ?? "",
    });
  }, [parent]);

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

  function validate() {
    const nextErrors: Partial<
      Record<keyof FormState, string>
    > = {};

    if (!form.firstName.trim()) {
      nextErrors.firstName =
        "First name is required.";
    } else if (form.firstName.trim().length < 2) {
      nextErrors.firstName =
        "First name must be at least 2 characters.";
    }

    if (!form.lastName.trim()) {
      nextErrors.lastName =
        "Last name is required.";
    } else if (form.lastName.trim().length < 2) {
      nextErrors.lastName =
        "Last name must be at least 2 characters.";
    }

    if (!form.phone.trim()) {
      nextErrors.phone =
        "Phone number is required.";
    } else if (form.phone.trim().length < 7) {
      nextErrors.phone =
        "Please provide a valid phone number.";
    }

    if (
      form.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        form.email.trim(),
      )
    ) {
      nextErrors.email =
        "Please provide a valid email address.";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  }

  function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (!id || !parent || !validate()) {
      return;
    }

    updateParentMutation.mutate(
      {
        parentId: id,
        input: {
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          phone: form.phone.trim(),
          email: form.email.trim(),
          address: form.address.trim(),
          occupation: form.occupation.trim(),
        },
      },
      {
        onSuccess: () => {
          navigate(`/parents/${id}`);
        },
      },
    );
  }

  const isSaving =
    updateParentMutation.isPending;

  if (isLoading) {
    return <EditParentSkeleton />;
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
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-8">
      {/* ==================================================
          HEADER
      =================================================== */}

      <div className="mb-6">
        <Link
          to={`/parents/${parent.id}`}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to parent
        </Link>

        <div className="mt-5 flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
            <UserRound className="h-5 w-5" />
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)]">
              People
            </p>

            <h1 className="mt-0.5 text-xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-2xl">
              Edit Parent
            </h1>

            <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
              Update {parent.firstName}{" "}
              {parent.lastName}'s information.
            </p>
          </div>
        </div>
      </div>

      {/* ==================================================
          ERROR
      =================================================== */}

      {updateParentMutation.isError && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300"
        >
          <p className="font-semibold">
            Unable to update parent
          </p>

          <p className="mt-1">
            {updateParentMutation.error instanceof Error
              ? updateParentMutation.error.message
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
          <SectionHeader
            icon={<UserRound className="h-4 w-4" />}
            title="Personal Information"
            description="Update the parent's or guardian's identification details."
          />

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
              disabled={isSaving}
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
              disabled={isSaving}
            />

            <FormField
              label="Occupation"
              value={form.occupation}
              onChange={(value) =>
                updateField("occupation", value)
              }
              placeholder="e.g. Civil Engineer"
              icon={
                <BriefcaseBusiness className="h-4 w-4" />
              }
              disabled={isSaving}
            />
          </div>
        </section>

        {/* ==================================================
            CONTACT INFORMATION
        =================================================== */}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <SectionHeader
            icon={<Phone className="h-4 w-4" />}
            title="Contact Information"
            description="Keep the parent's communication details up to date."
          />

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
              disabled={isSaving}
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
              disabled={isSaving}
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
                disabled={isSaving}
              />
            </div>
          </div>
        </section>

        {/* ==================================================
            LINKED STUDENTS NOTICE
        =================================================== */}

        <section className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900/60 sm:p-6">
          <div className="flex gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
              <UserRound className="h-4 w-4" />
            </div>

            <div>
              <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
                Student relationships are managed separately
              </h2>

              <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
                Updating this parent's personal information
                does not change their relationship with linked
                students. Use the parent details page to add,
                remove, or update student relationships.
              </p>

              {parent.students.length > 0 && (
                <Link
                  to={`/parents/${parent.id}`}
                  className="mt-3 inline-flex items-center text-sm font-semibold text-[var(--color-primary)] hover:opacity-80"
                >
                  View linked students
                </Link>
              )}
            </div>
          </div>
        </section>

        {/* ==================================================
            ACTIONS
        =================================================== */}

        <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-end">
          <Link
            to={`/parents/${parent.id}`}
            className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving changes...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Changes
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

/* =========================================================
   SECTION HEADER
========================================================= */

interface SectionHeaderProps {
  icon: ReactNode;
  title: string;
  description: string;
}

function SectionHeader({
  icon,
  title,
  description,
}: SectionHeaderProps) {
  return (
    <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800 sm:px-6">
      <div className="flex items-start gap-3">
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
  icon?: ReactNode;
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
          <span className="ml-1 text-red-500">
            *
          </span>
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

/* =========================================================
   SKELETON
========================================================= */

function EditParentSkeleton() {
  return (
    <div className="mx-auto w-full max-w-5xl animate-pulse px-4 py-6 sm:px-6 lg:px-8">
      <div className="h-5 w-32 rounded bg-slate-200 dark:bg-slate-800" />

      <div className="mt-5 flex items-center gap-3">
        <div className="h-10 w-10 rounded-xl bg-slate-200 dark:bg-slate-800" />

        <div className="space-y-2">
          <div className="h-3 w-14 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-6 w-40 rounded bg-slate-200 dark:bg-slate-800" />
        </div>
      </div>

      <div className="mt-6 space-y-5">
        <SkeletonSection />
        <SkeletonSection />
      </div>
    </div>
  );
}

function SkeletonSection() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-950">
      <div className="h-5 w-40 rounded bg-slate-200 dark:bg-slate-800" />

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div className="h-11 rounded-xl bg-slate-100 dark:bg-slate-900" />
        <div className="h-11 rounded-xl bg-slate-100 dark:bg-slate-900" />
        <div className="h-11 rounded-xl bg-slate-100 dark:bg-slate-900" />
      </div>
    </div>
  );
}