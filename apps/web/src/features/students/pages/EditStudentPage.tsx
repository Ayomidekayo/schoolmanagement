import {
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  Mail,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
  UserRound,
  X,
  Loader2,
} from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import type { CreateStudentInput } from "../api/students.api";
import { useStudent, useUpdateStudent } from "../hooks/student.hooks";

type Gender = "MALE" | "FEMALE" | "OTHER" | "";

type FormState = {
  admissionNumber: string;
  firstName: string;
  middleName: string;
  lastName: string;
  dateOfBirth: string;
  gender: Gender;
  email: string;
  phone: string;
  address: string;
};

type FormErrors = Partial<Record<keyof FormState, string>>;

const emptyForm: FormState = {
  admissionNumber: "",
  firstName: "",
  middleName: "",
  lastName: "",
  dateOfBirth: "",
  gender: "",
  email: "",
  phone: "",
  address: "",
};

const inputBase =
  "h-12 w-full min-w-0 rounded-xl border bg-[var(--color-surface)] px-3.5 text-base text-[var(--color-text)] shadow-sm outline-none transition placeholder:text-[var(--color-text-subtle)] focus:ring-4 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm";

function inputClass(error?: string) {
  return [
    inputBase,
    error
      ? "border-[var(--color-danger)] focus:border-[var(--color-danger)] focus:ring-[var(--color-danger-soft)]"
      : "border-[var(--color-border)] hover:border-[var(--color-border-strong)] focus:border-[var(--color-primary)] focus:ring-[var(--color-primary-soft)]",
  ].join(" ");
}

function initials(firstName?: string, lastName?: string) {
  return `${firstName?.trim().charAt(0) ?? ""}${lastName?.trim().charAt(0) ?? ""}`.toUpperCase() || "ST";
}

function toFormState(student: {
  admissionNumber?: string | null;
  firstName?: string | null;
  middleName?: string | null;
  lastName?: string | null;
  dateOfBirth?: string | null;
  gender?: Gender | null;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
}): FormState {
  return {
    admissionNumber: student.admissionNumber ?? "",
    firstName: student.firstName ?? "",
    middleName: student.middleName ?? "",
    lastName: student.lastName ?? "",
    dateOfBirth: student.dateOfBirth ? student.dateOfBirth.slice(0, 10) : "",
    gender: student.gender ?? "",
    email: student.email ?? "",
    phone: student.phone ?? "",
    address: student.address ?? "",
  };
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="mt-1.5 text-xs font-medium text-[var(--color-danger)]">
      {message}
    </p>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  type = "text",
  required = false,
  placeholder,
  autoComplete,
  error,
  hint,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "email" | "tel" | "date";
  required?: boolean;
  placeholder?: string;
  autoComplete?: string;
  error?: string;
  hint?: string;
}) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-2 block text-sm font-semibold text-[var(--color-text)]">
        {label}{required && <span className="ml-1 text-[var(--color-danger)]" aria-hidden="true">*</span>}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        className={inputClass(error)}
      />
      {error ? <div id={`${id}-error`}><FieldError message={error} /></div> : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs leading-5 text-[var(--color-text-muted)]">{hint}</p>
      ) : null}
    </div>
  );
}

function SectionCard({
  icon,
  title,
  description,
  children,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-card)]">
      <div className="flex items-start gap-3 border-b border-[var(--color-border)] px-4 py-4 sm:px-6 sm:py-5">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
          {icon}
        </div>
        <div className="min-w-0">
          <h2 className="text-base font-bold text-[var(--color-text)]">{title}</h2>
          <p className="mt-1 text-sm leading-5 text-[var(--color-text-muted)]">{description}</p>
        </div>
      </div>
      <div className="grid min-w-0 gap-x-5 gap-y-5 p-4 sm:grid-cols-2 sm:p-6">
        {children}
      </div>
    </section>
  );
}

export default function EditStudentPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: student, isLoading, isError, error, refetch } = useStudent(id);
  const updateStudentMutation = useUpdateStudent();

  const [form, setForm] = useState<FormState>(emptyForm);
  const [originalForm, setOriginalForm] = useState<FormState>(emptyForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (!student) return;
    const next = toFormState(student);
    setForm(next);
    setOriginalForm(next);
    setErrors({});
    setSubmitError(null);
  }, [student]);

  const fullName = useMemo(
    () => [form.firstName, form.middleName, form.lastName].filter(Boolean).join(" "),
    [form.firstName, form.middleName, form.lastName],
  );

  const isDirty = useMemo(
    () => JSON.stringify(form) !== JSON.stringify(originalForm),
    [form, originalForm],
  );

  function updateField<K extends keyof FormState>(field: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setSubmitError(null);
  }

  function validate(): boolean {
    const next: FormErrors = {};
    if (!form.admissionNumber.trim()) next.admissionNumber = "Admission number is required.";
    if (form.admissionNumber.trim().length > 50) next.admissionNumber = "Admission number must not exceed 50 characters.";
    if (form.firstName.trim().length < 2) next.firstName = "Enter at least 2 characters.";
    if (form.lastName.trim().length < 2) next.lastName = "Enter at least 2 characters.";
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = "Enter a valid email address.";
    }
    setErrors(next);
    const firstInvalid = Object.keys(next)[0];
    if (firstInvalid) {
      window.requestAnimationFrame(() => document.getElementById(firstInvalid)?.focus());
      return false;
    }
    return true;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);
    if (!id || !validate()) return;

    // Preserve the existing API contract. Empty optional fields are omitted,
    // matching the existing update mutation and backend update schema.
    const input: Partial<CreateStudentInput> = {
      admissionNumber: form.admissionNumber.trim(),
      firstName: form.firstName.trim(),
      middleName: form.middleName.trim() || undefined,
      lastName: form.lastName.trim(),
      dateOfBirth: form.dateOfBirth || undefined,
      gender: form.gender || undefined,
      email: form.email.trim() || undefined,
      phone: form.phone.trim() || undefined,
      address: form.address.trim() || undefined,
    };

    updateStudentMutation.mutate(
      { studentId: id, input },
      {
        onSuccess: () => navigate(`/students/${id}`),
        onError: (mutationError) => {
          setSubmitError(
            mutationError instanceof Error
              ? mutationError.message
              : "Unable to save student changes. Please try again.",
          );
        },
      },
    );
  }

  if (isLoading) return <EditStudentSkeleton />;

  if (isError || !student) {
    return (
      <div className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[var(--color-danger)]/30 bg-[var(--color-danger-soft)] p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--color-danger)]/10 text-[var(--color-danger)]">
              <UserRound className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-[var(--color-text)]">Unable to load student</h2>
              <p className="mt-1 text-sm leading-6 text-[var(--color-text-muted)]">
                {error instanceof Error ? error.message : "The student could not be found or loaded."}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void refetch()}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--color-primary)] px-4 text-sm font-semibold text-[var(--color-primary-foreground)] transition hover:bg-[var(--color-primary-hover)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--color-primary-soft)]"
                >
                  Try again
                </button>
                <Link
                  to="/students"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-semibold text-[var(--color-text)] transition hover:bg-[var(--color-surface-muted)]"
                >
                  <ArrowLeft className="h-4 w-4" /> Back to students
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const isSaving = updateStudentMutation.isPending;
  const saveDisabled = isSaving || !isDirty;

  return (
    <div className="min-h-full bg-[var(--color-background)] pb-32 text-[var(--color-text)] sm:pb-8">
      <div className="mx-auto w-full max-w-6xl px-3 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
        {/* Breadcrumb and page heading */}
        <div className="mb-6 sm:mb-8">
          <Link
            to={`/students/${student.id}`}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg text-sm font-semibold text-[var(--color-text-muted)] transition hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--color-primary-soft)]"
          >
            <ArrowLeft className="h-4 w-4" /> Back to student profile
          </Link>

          <div className="mt-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex min-w-0 items-start gap-3">
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[var(--color-primary)] text-[var(--color-primary-foreground)] shadow-sm">
                <UserRound className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--color-primary)]">Student records</span>
                  <span className="rounded-full bg-[var(--color-primary-soft)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[var(--color-primary)]">Edit profile</span>
                </div>
                <h1 className="text-2xl font-extrabold tracking-tight text-[var(--color-text)] sm:text-3xl">Edit student details</h1>
                <p className="mt-1 max-w-2xl text-sm leading-6 text-[var(--color-text-muted)]">
                  Update the student's official information. Changes are saved to this school's student record.
                </p>
              </div>
            </div>
            <div className="inline-flex items-center gap-2 self-start rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-xs font-medium text-[var(--color-text-muted)] lg:self-auto">
              <ShieldCheck className="h-4 w-4 text-[var(--color-primary)]" /> School-scoped record
            </div>
          </div>
        </div>

        {/* Student identity strip */}
        <section className="mb-6 flex min-w-0 flex-col gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-card)] sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex min-w-0 items-center gap-3">
            {student.profilePhotoUrl ? (
              <img src={student.profilePhotoUrl} alt={`${student.firstName} ${student.lastName}`} className="h-12 w-12 shrink-0 rounded-2xl border border-[var(--color-border)] object-cover" />
            ) : (
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[var(--color-primary-soft)] text-sm font-extrabold text-[var(--color-primary)]">
                {initials(student.firstName, student.lastName)}
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-[var(--color-text)]">{fullName || "Student profile"}</p>
              <p className="mt-1 truncate text-xs text-[var(--color-text-muted)]">
                Admission No. <span className="font-semibold text-[var(--color-text)]">{student.admissionNumber}</span>
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--color-text-muted)]">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-primary-soft)] px-3 py-1.5 font-semibold text-[var(--color-primary)]">
              <CheckCircle2 className="h-3.5 w-3.5" /> Profile record
            </span>
            <span className="hidden text-[var(--color-text-subtle)] sm:inline">ID: {student.id.slice(0, 8)}</span>
          </div>
        </section>

        <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1fr)_280px]">
          <form id="edit-student-form" onSubmit={handleSubmit} noValidate className="min-w-0 space-y-5">
            <SectionCard
              icon={<ClipboardCheck className="h-5 w-5" />}
              title="Personal information"
              description="Maintain accurate identity and admission details for this student."
            >
              <Field id="admissionNumber" label="Admission number" value={form.admissionNumber} onChange={(value) => updateField("admissionNumber", value)} required autoComplete="off" error={errors.admissionNumber} hint="This identifier must remain unique within the school." />
              <Field id="firstName" label="First name" value={form.firstName} onChange={(value) => updateField("firstName", value)} required autoComplete="given-name" error={errors.firstName} />
              <Field id="middleName" label="Middle name" value={form.middleName} onChange={(value) => updateField("middleName", value)} autoComplete="additional-name" />
              <Field id="lastName" label="Last name" value={form.lastName} onChange={(value) => updateField("lastName", value)} required autoComplete="family-name" error={errors.lastName} />
              <Field id="dateOfBirth" label="Date of birth" type="date" value={form.dateOfBirth} onChange={(value) => updateField("dateOfBirth", value)} />
              <div className="min-w-0">
                <label htmlFor="gender" className="mb-2 block text-sm font-semibold text-[var(--color-text)]">Gender</label>
                <select id="gender" name="gender" value={form.gender} onChange={(event) => updateField("gender", event.target.value as Gender)} className={inputClass()}>
                  <option value="">Select gender</option>
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
            </SectionCard>

            <SectionCard
              icon={<Phone className="h-5 w-5" />}
              title="Contact information"
              description="Keep contact details current for school communication and records."
            >
              <Field id="email" label="Email address" type="email" value={form.email} onChange={(value) => updateField("email", value)} autoComplete="email" placeholder="student@example.com" error={errors.email} />
              <Field id="phone" label="Phone number" type="tel" value={form.phone} onChange={(value) => updateField("phone", value)} autoComplete="tel" placeholder="e.g. 080…" />
              <div className="min-w-0 sm:col-span-2">
                <label htmlFor="address" className="mb-2 block text-sm font-semibold text-[var(--color-text)]">Home address</label>
                <div className="relative">
                  <MapPin className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[var(--color-text-subtle)]" />
                  <textarea
                    id="address"
                    name="address"
                    value={form.address}
                    onChange={(event) => updateField("address", event.target.value)}
                    rows={3}
                    maxLength={500}
                    placeholder="Enter the student's home address"
                    className="min-h-28 w-full resize-y rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] py-3 pl-10 pr-3.5 text-base text-[var(--color-text)] shadow-sm outline-none transition placeholder:text-[var(--color-text-subtle)] hover:border-[var(--color-border-strong)] focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[var(--color-primary-soft)] sm:text-sm"
                  />
                </div>
                <p className="mt-1.5 text-right text-xs text-[var(--color-text-subtle)]">{form.address.length}/500</p>
              </div>
            </SectionCard>

            {submitError && (
              <div role="alert" className="rounded-xl border border-[var(--color-danger)]/30 bg-[var(--color-danger-soft)] px-4 py-3 text-sm text-[var(--color-danger)]">
                {submitError}
              </div>
            )}

            {/* Desktop actions */}
            <div className="hidden items-center justify-between gap-3 border-t border-[var(--color-border)] pt-5 sm:flex">
              <Link to={`/students/${student.id}`} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-5 text-sm font-semibold text-[var(--color-text)] transition hover:bg-[var(--color-surface-muted)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--color-primary-soft)]">
                <X className="h-4 w-4" /> Cancel
              </Link>
              <div className="flex items-center gap-3">
                {!isDirty && <span className="text-xs text-[var(--color-text-muted)]">No unsaved changes</span>}
                <button type="submit" disabled={saveDisabled} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 text-sm font-bold text-[var(--color-primary-foreground)] shadow-sm transition hover:bg-[var(--color-primary-hover)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--color-primary-soft)] disabled:cursor-not-allowed disabled:opacity-50">
                  {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  {isSaving ? "Saving changes…" : "Save changes"}
                </button>
              </div>
            </div>
          </form>

          {/* Desktop guidance panel */}
          <aside className="hidden space-y-4 xl:block">
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-card)]">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-sm font-bold text-[var(--color-text)]">Student record integrity</h2>
              <p className="mt-2 text-sm leading-6 text-[var(--color-text-muted)]">
                Changes update this student's profile. Class, department and section placement are managed separately in Academic Placement.
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-card)]">
              <div className="flex items-center gap-2 text-[var(--color-primary)]">
                <Mail className="h-4 w-4" />
                <h2 className="text-sm font-bold text-[var(--color-text)]">Before you save</h2>
              </div>
              <ul className="mt-3 space-y-2.5 text-xs leading-5 text-[var(--color-text-muted)]">
                <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-primary)]" /> Confirm the student's name and admission number.</li>
                <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-primary)]" /> Check that the email and phone number are accurate.</li>
                <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-primary)]" /> Save only when your changes are complete.</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>

      {/* Mobile action dock: positioned above the app's bottom navigation and safe-area inset. */}
      <div className="fixed inset-x-0 bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-40 border-t border-[var(--color-border)] bg-[var(--color-surface)]/95 px-3 py-3 shadow-[0_-8px_30px_rgb(15_23_42/0.10)] backdrop-blur-xl sm:hidden">
        <div className="mx-auto flex w-full max-w-xl items-center gap-2">
          <Link to={`/students/${student.id}`} className="inline-flex min-h-12 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 text-sm font-semibold text-[var(--color-text)] transition active:scale-[0.98]">
            <X className="h-4 w-4" /> Cancel
          </Link>
          <button type="submit" form="edit-student-form" disabled={saveDisabled} className="inline-flex min-h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 text-sm font-bold text-[var(--color-primary-foreground)] shadow-sm transition hover:bg-[var(--color-primary-hover)] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--color-primary-soft)] disabled:cursor-not-allowed disabled:opacity-50">
            {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span className="truncate">{isSaving ? "Saving changes…" : "Save changes"}</span>
          </button>
        </div>
        {!isDirty && <p className="mt-1.5 text-center text-[10px] text-[var(--color-text-muted)]">No unsaved changes</p>}
      </div>
    </div>
  );
}

function EditStudentSkeleton() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 px-3 py-6 sm:px-6 lg:px-8">
      <div className="h-4 w-36 animate-pulse rounded bg-[var(--color-surface-muted)]" />
      <div className="h-12 w-72 max-w-full animate-pulse rounded-xl bg-[var(--color-surface-muted)]" />
      <div className="h-20 animate-pulse rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]" />
      {Array.from({ length: 2 }).map((_, index) => (
        <div key={index} className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
          <div className="h-5 w-44 animate-pulse rounded bg-[var(--color-surface-muted)]" />
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 3 }).map((__, fieldIndex) => (
              <div key={fieldIndex} className="h-12 animate-pulse rounded-xl bg-[var(--color-surface-muted)]" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
