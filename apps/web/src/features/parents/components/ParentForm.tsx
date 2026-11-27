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
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";

import {
  useCreateParent,
} from "../hooks/useParents";

interface ParentFormValues {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  occupation: string;
}

const initialValues: ParentFormValues = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  address: "",
  occupation: "",
};

export default function ParentForm() {
  const navigate = useNavigate();

  const createParentMutation =
    useCreateParent();

  const [form, setForm] =
    useState<ParentFormValues>(
      initialValues,
    );

  const [errors, setErrors] = useState<
    Partial<Record<keyof ParentFormValues, string>>
  >({});

  function updateField(
    field: keyof ParentFormValues,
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
      Record<keyof ParentFormValues, string>
    > = {};

    if (!form.firstName.trim()) {
      nextErrors.firstName =
        "First name is required.";
    } else if (
      form.firstName.trim().length < 2
    ) {
      nextErrors.firstName =
        "First name must be at least 2 characters.";
    }

    if (!form.lastName.trim()) {
      nextErrors.lastName =
        "Last name is required.";
    } else if (
      form.lastName.trim().length < 2
    ) {
      nextErrors.lastName =
        "Last name must be at least 2 characters.";
    }

    if (!form.phone.trim()) {
      nextErrors.phone =
        "Phone number is required.";
    } else if (
      form.phone.trim().length < 7
    ) {
      nextErrors.phone =
        "Please enter a valid phone number.";
    }

    if (form.email.trim()) {
      const emailPattern =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (
        !emailPattern.test(
          form.email.trim(),
        )
      ) {
        nextErrors.email =
          "Please enter a valid email address.";
      }
    }

    if (
      form.address.trim().length > 255
    ) {
      nextErrors.address =
        "Address cannot exceed 255 characters.";
    }

    if (
      form.occupation.trim().length > 100
    ) {
      nextErrors.occupation =
        "Occupation cannot exceed 100 characters.";
    }

    setErrors(nextErrors);

    return (
      Object.keys(nextErrors).length === 0
    );
  }

  function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (!validate()) {
      toast.error(
        "Please correct the highlighted fields.",
      );
      return;
    }

    createParentMutation.mutate(
      {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email:
          form.email.trim() || undefined,
        phone: form.phone.trim(),
        address:
          form.address.trim() || undefined,
        occupation:
          form.occupation.trim() ||
          undefined,
      },
      {
        onSuccess: (parent) => {
          navigate(
            `/parents/${parent.id}`,
          );
        },
      },
    );
  }

  const isSubmitting =
    createParentMutation.isPending;

  return (
    <div className="min-h-full bg-background">
      <div className="mx-auto w-full max-w-4xl px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
        {/* Back */}
        <Link
          to="/parents"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to parents
        </Link>

        {/* Header */}
        <div className="mt-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <UserRound className="h-5 w-5" />
          </div>

          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Add parent
          </h1>

          <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
            Add a parent or guardian to your
            school records. You can link their
            students after creating the record.
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="mt-7"
        >
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
            {/* Personal information */}
            <section className="p-4 sm:p-6">
              <SectionHeader
                icon={
                  <UserRound className="h-4 w-4" />
                }
                title="Personal information"
                description="Basic information about the parent or guardian."
              />

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <FormField
                  label="First name"
                  required
                  error={errors.firstName}
                >
                  <input
                    value={form.firstName}
                    onChange={(event) =>
                      updateField(
                        "firstName",
                        event.target.value,
                      )
                    }
                    placeholder="e.g. Adewale"
                    autoComplete="given-name"
                    className={inputClass(
                      Boolean(
                        errors.firstName,
                      ),
                    )}
                  />
                </FormField>

                <FormField
                  label="Last name"
                  required
                  error={errors.lastName}
                >
                  <input
                    value={form.lastName}
                    onChange={(event) =>
                      updateField(
                        "lastName",
                        event.target.value,
                      )
                    }
                    placeholder="e.g. Johnson"
                    autoComplete="family-name"
                    className={inputClass(
                      Boolean(
                        errors.lastName,
                      ),
                    )}
                  />
                </FormField>
              </div>
            </section>

            <div className="border-t border-border" />

            {/* Contact information */}
            <section className="p-4 sm:p-6">
              <SectionHeader
                icon={
                  <Phone className="h-4 w-4" />
                }
                title="Contact information"
                description="How the school can contact this parent."
              />

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <FormField
                  label="Phone number"
                  required
                  error={errors.phone}
                  hint="Include the country code where appropriate."
                >
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(event) =>
                        updateField(
                          "phone",
                          event.target.value,
                        )
                      }
                      placeholder="+234 801 234 5678"
                      autoComplete="tel"
                      className={`${inputClass(
                        Boolean(errors.phone),
                      )} pl-10`}
                    />
                  </div>
                </FormField>

                <FormField
                  label="Email address"
                  error={errors.email}
                  hint="Optional."
                >
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                    <input
                      type="email"
                      value={form.email}
                      onChange={(event) =>
                        updateField(
                          "email",
                          event.target.value,
                        )
                      }
                      placeholder="parent@example.com"
                      autoComplete="email"
                      className={`${inputClass(
                        Boolean(errors.email),
                      )} pl-10`}
                    />
                  </div>
                </FormField>

                <div className="sm:col-span-2">
                  <FormField
                    label="Address"
                    error={errors.address}
                    hint="Optional."
                  >
                    <div className="relative">
                      <MapPin className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />

                      <textarea
                        value={form.address}
                        onChange={(event) =>
                          updateField(
                            "address",
                            event.target.value,
                          )
                        }
                        placeholder="Enter residential or contact address"
                        rows={3}
                        className={`${textareaClass(
                          Boolean(errors.address),
                        )} pl-10`}
                      />
                    </div>
                  </FormField>
                </div>
              </div>
            </section>

            <div className="border-t border-border" />

            {/* Additional information */}
            <section className="p-4 sm:p-6">
              <SectionHeader
                icon={
                  <BriefcaseBusiness className="h-4 w-4" />
                }
                title="Additional information"
                description="Optional information that may help the school."
              />

              <div className="mt-6">
                <FormField
                  label="Occupation"
                  error={errors.occupation}
                  hint="Optional."
                >
                  <div className="relative">
                    <BriefcaseBusiness className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                    <input
                      value={form.occupation}
                      onChange={(event) =>
                        updateField(
                          "occupation",
                          event.target.value,
                        )
                      }
                      placeholder="e.g. Civil Engineer"
                      autoComplete="organization-title"
                      className={`${inputClass(
                        Boolean(
                          errors.occupation,
                        ),
                      )} pl-10`}
                    />
                  </div>
                </FormField>
              </div>
            </section>

            {/* Footer */}
            <div className="border-t border-border bg-muted/20 px-4 py-4 sm:flex sm:items-center sm:justify-between sm:px-6">
              <p className="hidden text-xs text-muted-foreground sm:block">
                Fields marked with{" "}
                <span className="text-destructive">
                  *
                </span>{" "}
                are required.
              </p>

              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <Link
                  to="/parents"
                  className="inline-flex h-11 items-center justify-center rounded-xl border border-border px-5 text-sm font-semibold text-foreground transition hover:bg-muted"
                >
                  Cancel
                </Link>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      Create parent
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

function SectionHeader({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
        {icon}
      </div>

      <div>
        <h2 className="text-sm font-semibold text-foreground">
          {title}
        </h2>

        <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
          {description}
        </p>
      </div>
    </div>
  );
}

function FormField({
  label,
  required,
  error,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-foreground">
        {label}

        {required && (
          <span className="ml-1 text-destructive">
            *
          </span>
        )}
      </label>

      {children}

      {error ? (
        <p className="mt-1.5 text-xs text-destructive">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

function inputClass(hasError: boolean) {
  return [
    "h-11 w-full rounded-xl border bg-background px-3 text-sm text-foreground outline-none transition",
    "placeholder:text-muted-foreground",
    "focus:ring-2 focus:ring-primary/10",
    hasError
      ? "border-destructive focus:border-destructive"
      : "border-input focus:border-primary",
  ].join(" ");
}

function textareaClass(
  hasError: boolean,
) {
  return [
    "w-full rounded-xl border bg-background px-3 py-3 text-sm text-foreground outline-none transition",
    "placeholder:text-muted-foreground",
    "focus:ring-2 focus:ring-primary/10",
    "resize-y",
    hasError
      ? "border-destructive focus:border-destructive"
      : "border-input focus:border-primary",
  ].join(" ");
}