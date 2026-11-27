import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Check,
  CheckCircle2,
  ClipboardList,
  GraduationCap,
  Info,
  Loader2,
  LockKeyhole,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  UserPlus,
  UsersRound,
} from "lucide-react";
import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useCreateStudent } from "../hooks/student.hooks";
import { createStudentFormSchema } from "../student.schema";

type Gender = "" | "MALE" | "FEMALE" | "OTHER";

type StudentFormState = {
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

type FormErrors = Partial<Record<keyof StudentFormState, string>>;

function makeAdmissionNumber() {
  const year = new Date().getFullYear();
  const random = new Uint32Array(1);

  if (globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(random);
  } else {
    random[0] = Math.floor(Math.random() * 0xffffffff);
  }

  const suffix = (random[0] % 100_000_000)
    .toString()
    .padStart(8, "0");

  return `STU/${year}/${suffix}`;
}

const inputBase =
  "h-12 w-full min-w-0 rounded-xl border bg-white px-3.5 text-base text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:ring-4 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500 sm:text-sm dark:bg-slate-950 dark:text-slate-100 dark:disabled:bg-slate-900";

function inputClass(error?: string) {
  return [
    inputBase,
    error
      ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/10 dark:border-rose-700"
      : "border-slate-200 hover:border-slate-300 focus:border-[var(--color-primary)] focus:ring-[var(--color-primary-soft)] dark:border-slate-700 dark:hover:border-slate-600",
  ].join(" ");
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
      {message}
    </p>
  );
}

function TextField({
  id,
  label,
  value,
  onChange,
  placeholder,
  error,
  type = "text",
  required = false,
  autoComplete,
  hint,
  disabled = false,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  type?: string;
  required?: boolean;
  autoComplete?: string;
  hint?: string;
  disabled?: boolean;
}) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">
        {label}{required && <span className="ml-1 text-rose-500" aria-hidden="true">*</span>}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        disabled={disabled}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        className={inputClass(error)}
      />
      {error ? <div id={`${id}-error`}><FieldError message={error} /></div> : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs leading-5 text-slate-500 dark:text-slate-400">{hint}</p>
      ) : null}
    </div>
  );
}

function SectionHeading({
  icon,
  title,
  description,
  step,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  step?: string;
}) {
  return (
    <div className="flex items-start gap-3 border-b border-slate-100 px-4 py-5 sm:px-6 dark:border-slate-800">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-base font-bold text-slate-950 dark:text-white">{title}</h2>
          {step && <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:bg-slate-800 dark:text-slate-400">{step}</span>}
        </div>
        <p className="mt-1 text-sm leading-5 text-slate-500 dark:text-slate-400">{description}</p>
      </div>
    </div>
  );
}

export default function AddStudentPage() {
  const navigate = useNavigate();
  const createStudent = useCreateStudent();

  const [suggestedAdmissionNumber, setSuggestedAdmissionNumber] = useState(makeAdmissionNumber);
  const [admissionNumberEditable, setAdmissionNumberEditable] = useState(false);
  const [form, setForm] = useState<StudentFormState>(() => ({
    admissionNumber: suggestedAdmissionNumber,
    firstName: "",
    middleName: "",
    lastName: "",
    dateOfBirth: "",
    gender: "",
    email: "",
    phone: "",
    address: "",
  }));
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  const completedEssentials = useMemo(
    () => [form.admissionNumber.trim(), form.firstName.trim(), form.lastName.trim()].filter(Boolean).length,
    [form.admissionNumber, form.firstName, form.lastName],
  );
  const completion = Math.round((completedEssentials / 3) * 100);

  function updateField<K extends keyof StudentFormState>(field: K, value: StudentFormState[K]) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setSubmitError(null);
  }

  function regenerateAdmissionNumber() {
    const next = makeAdmissionNumber();
    setSuggestedAdmissionNumber(next);
    updateField("admissionNumber", next);
    setAdmissionNumberEditable(false);
  }

  function useSuggestedNumber() {
    updateField("admissionNumber", suggestedAdmissionNumber);
    setAdmissionNumberEditable(false);
  }

  function validateForm() {
    const result = createStudentFormSchema.safeParse({
      admissionNumber: form.admissionNumber.trim(),
      firstName: form.firstName.trim(),
      middleName: form.middleName.trim() || undefined,
      lastName: form.lastName.trim(),
      dateOfBirth: form.dateOfBirth || undefined,
      gender: form.gender || undefined,
      email: form.email.trim() || undefined,
      phone: form.phone.trim() || undefined,
      address: form.address.trim() || undefined,
    });

    if (result.success) {
      setErrors({});
      return result.data;
    }

    const nextErrors: FormErrors = {};
    for (const issue of result.error.issues) {
      const field = issue.path[0] as keyof StudentFormState;
      if (!nextErrors[field]) nextErrors[field] = issue.message;
    }
    setErrors(nextErrors);
    const firstInvalid = Object.keys(nextErrors)[0];
    if (firstInvalid) {
      window.requestAnimationFrame(() => document.getElementById(firstInvalid)?.focus());
    }
    return null;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);

    const validated = validateForm();
    if (!validated) return;

    try {
      const createdStudent = await createStudent.mutateAsync({
        admissionNumber: validated.admissionNumber.trim(),
        firstName: validated.firstName,
        middleName: validated.middleName || undefined,
        lastName: validated.lastName,
        dateOfBirth: validated.dateOfBirth || undefined,
        gender: validated.gender || undefined,
        email: validated.email || undefined,
        phone: validated.phone || undefined,
        address: validated.address || undefined,
      });

      if (!createdStudent?.id) {
        throw new Error("Student was created, but the server did not return the new student ID. Please open the Students directory to continue.");
      }

      navigate(`/students/${createdStudent.id}/enrollment/new`, {
        state: { newlyCreated: true, studentName: [form.firstName, form.middleName, form.lastName].filter(Boolean).join(" ") },
      });
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "We couldn't create this student. Please review the details and try again.",
      );
    }
  }

  return (
    <div className="min-h-full bg-slate-50/80 pb-8 dark:bg-slate-950">
      <div className="mx-auto w-full max-w-[1440px] px-3 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
        {/* Page header */}
        <div className="mb-6 sm:mb-8">
          <Link
            to="/students"
            className="mb-4 inline-flex min-h-10 items-center gap-2 rounded-lg text-sm font-semibold text-slate-500 transition hover:text-slate-950 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--color-primary-soft)] dark:text-slate-400 dark:hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to students
          </Link>

          <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-primary)] text-[var(--color-primary-foreground)] shadow-lg">
                <UserPlus className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--color-primary)]">Student admissions</span>
                  <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">New record</span>
                </div>
                <h1 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl dark:text-white">Register a student</h1>
                <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
                  Create the student's profile first. We'll take you straight to academic placement next.
                </p>
              </div>
            </div>

            <div className="w-full rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:max-w-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-2 flex items-center justify-between gap-3">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">Profile essentials</span>
                <span className="text-xs font-bold tabular-nums text-[var(--color-primary)]">{completedEssentials}/3 complete</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div className="h-full rounded-full bg-[var(--color-primary)] transition-all duration-300" style={{ width: `${completion}%` }} />
              </div>
              <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">Admission number, first name and last name are required.</p>
            </div>
          </div>
        </div>

        {/* Guided workflow */}
        <div className="mb-6 grid gap-3 rounded-2xl border border-[var(--color-primary-soft)] bg-[var(--color-primary-soft)] p-4 sm:grid-cols-2 sm:p-5 ">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary)] text-sm font-bold text-[var(--color-primary-foreground)]">1</div>
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">Create student profile</p>
              <p className="mt-0.5 text-xs leading-5 text-slate-600 dark:text-slate-400">Enter the student's identity and contact details below.</p>
            </div>
          </div>
          <div className="flex items-start gap-3 sm:border-l sm:border-[var(--color-primary-soft)] sm:pl-5 dark:sm:border-[var(--color-primary-soft)]">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--color-primary-soft)] bg-white text-sm font-bold text-[var(--color-primary)] dark:bg-slate-900">2</div>
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">Assign academic placement</p>
              <p className="mt-0.5 text-xs leading-5 text-slate-600 dark:text-slate-400">Next, choose the current class, department/program (when enabled), and section.</p>
            </div>
          </div>
        </div>

        <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
          <form id="add-student-form" onSubmit={handleSubmit} noValidate className="min-w-0 space-y-5">
            {/* Personal details */}
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <SectionHeading
                icon={<UsersRound className="h-5 w-5" />}
                title="Personal information"
                description="Start with the student's official identity details."
                step="01 / Profile"
              />

              <div className="grid min-w-0 gap-x-5 gap-y-5 p-4 sm:grid-cols-2 sm:p-6">
                {/* Admission number */}
                <div className="min-w-0 sm:col-span-2">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <label htmlFor="admissionNumber" className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                      Admission number <span className="text-rose-500">*</span>
                    </label>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                        <Sparkles className="h-3 w-3" /> Suggested
                      </span>
                      {!admissionNumberEditable ? (
                        <button type="button" onClick={() => setAdmissionNumberEditable(true)} className="min-h-8 rounded-lg px-2.5 text-xs font-bold text-[var(--color-primary)] transition hover:bg-[var(--color-primary-soft)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--color-primary-soft)] dark:hover:bg-[var(--color-primary-soft)]">
                          Edit number
                        </button>
                      ) : (
                        <button type="button" onClick={useSuggestedNumber} className="min-h-8 rounded-lg px-2.5 text-xs font-bold text-[var(--color-primary)] transition hover:bg-[var(--color-primary-soft)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--color-primary-soft)] dark:hover:bg-[var(--color-primary-soft)]">
                          Use suggestion
                        </button>
                      )}
                      <button type="button" onClick={regenerateAdmissionNumber} className="inline-flex min-h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--color-primary-soft)] dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white">
                        <RefreshCw className="h-3 w-3" /> Regenerate
                      </button>
                    </div>
                  </div>
                  <div className="relative">
                    <input
                      id="admissionNumber"
                      name="admissionNumber"
                      value={form.admissionNumber}
                      onChange={(event) => updateField("admissionNumber", event.target.value.toUpperCase())}
                      readOnly={!admissionNumberEditable}
                      aria-invalid={Boolean(errors.admissionNumber)}
                      aria-describedby="admissionNumber-hint"
                      autoCapitalize="characters"
                      className={`${inputClass(errors.admissionNumber)} pr-12 font-mono font-semibold tracking-wide ${!admissionNumberEditable ? "bg-slate-50 text-slate-700 dark:bg-slate-950 dark:text-slate-200" : ""}`}
                    />
                    {!admissionNumberEditable && <LockKeyhole className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />}
                  </div>
                  <div className="mt-2 flex items-start gap-2">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <p id="admissionNumber-hint" className="text-xs leading-5 text-slate-500 dark:text-slate-400">
                      A number is suggested automatically. You can edit it to match your school's admission format. The server checks that it is not already in use.
                    </p>
                  </div>
                  <FieldError message={errors.admissionNumber} />
                </div>

                <TextField
                  id="firstName"
                  label="First name"
                  required
                  value={form.firstName}
                  error={errors.firstName}
                  placeholder="e.g. Amara"
                  autoComplete="given-name"
                  onChange={(value) => updateField("firstName", value)}
                />
                <TextField
                  id="lastName"
                  label="Last name"
                  required
                  value={form.lastName}
                  error={errors.lastName}
                  placeholder="e.g. Okafor"
                  autoComplete="family-name"
                  onChange={(value) => updateField("lastName", value)}
                />
                <TextField
                  id="middleName"
                  label="Middle name"
                  value={form.middleName}
                  error={errors.middleName}
                  placeholder="Enter middle name (optional)"
                  autoComplete="additional-name"
                  onChange={(value) => updateField("middleName", value)}
                />
                <div className="min-w-0">
                  <label htmlFor="dateOfBirth" className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">Date of birth</label>
                  <input
                    id="dateOfBirth"
                    name="dateOfBirth"
                    type="date"
                    value={form.dateOfBirth}
                    onChange={(event) => updateField("dateOfBirth", event.target.value)}
                    autoComplete="bday"
                    className={inputClass(errors.dateOfBirth)}
                  />
                  <FieldError message={errors.dateOfBirth} />
                </div>
                <div className="min-w-0">
                  <label htmlFor="gender" className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">Gender</label>
                  <select
                    id="gender"
                    name="gender"
                    value={form.gender}
                    onChange={(event) => updateField("gender", event.target.value as Gender)}
                    className={inputClass(errors.gender)}
                  >
                    <option value="">Select gender (optional)</option>
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                    <option value="OTHER">Other</option>
                  </select>
                  <FieldError message={errors.gender} />
                </div>
              </div>
            </section>

            {/* Contact details */}
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <SectionHeading
                icon={<ClipboardList className="h-5 w-5" />}
                title="Contact information"
                description="Add contact details now, or complete them later from the student's profile."
                step="02 / Optional"
              />
              <div className="grid min-w-0 gap-x-5 gap-y-5 p-4 sm:grid-cols-2 sm:p-6">
                <TextField
                  id="email"
                  label="Email address"
                  type="email"
                  value={form.email}
                  error={errors.email}
                  placeholder="student@example.com"
                  autoComplete="email"
                  onChange={(value) => updateField("email", value)}
                />
                <TextField
                  id="phone"
                  label="Phone number"
                  type="tel"
                  value={form.phone}
                  error={errors.phone}
                  placeholder="e.g. 0801 234 5678"
                  autoComplete="tel"
                  onChange={(value) => updateField("phone", value)}
                />
                <div className="min-w-0 sm:col-span-2">
                  <label htmlFor="address" className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">Home address</label>
                  <textarea
                    id="address"
                    name="address"
                    rows={3}
                    value={form.address}
                    onChange={(event) => updateField("address", event.target.value)}
                    placeholder="Street, area, city…"
                    autoComplete="street-address"
                    className={`${inputClass(errors.address)} h-auto min-h-24 resize-y py-3`}
                  />
                  <FieldError message={errors.address} />
                </div>
              </div>
            </section>

            {submitError && (
              <div role="alert" className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300">
                <Info className="mt-0.5 h-4 w-4 shrink-0" />
                <div className="min-w-0">
                  <p className="font-semibold">Student could not be created</p>
                  <p className="mt-0.5 break-words leading-5">{submitError}</p>
                  {submitError.toLowerCase().includes("admission number") && (
                    <button type="button" onClick={regenerateAdmissionNumber} className="mt-2 font-bold underline underline-offset-2">Generate another admission number</button>
                  )}
                </div>
              </div>
            )}

            {/* Desktop actions */}
            <div className="hidden items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs text-slate-500 dark:text-slate-400">You can add or update more information after registration.</p>
              <div className="flex shrink-0 items-center gap-3">
                <Link to="/students" className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-200 px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">Cancel</Link>
                <button type="submit" disabled={createStudent.isPending} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 text-sm font-bold text-[var(--color-primary-foreground)] shadow-sm transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--color-primary-soft)] disabled:cursor-not-allowed disabled:opacity-60">
                  {createStudent.isPending ? <><Loader2 className="h-4 w-4 animate-spin" /> Creating profile…</> : <>Create student & continue <ArrowRight className="h-4 w-4" /></>}
                </button>
              </div>
            </div>
          </form>

          {/* Guided next-step panel */}
          <aside className="min-w-0 space-y-4 xl:sticky xl:top-6 xl:self-start">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="p-5" style={{ backgroundColor: "var(--color-primary)", color: "var(--color-primary-foreground)" }}>
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/20">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--color-primary-foreground)]/80">What's next?</p>
                <h2 className="mt-1 text-lg font-bold">Academic placement</h2>
                <p className="mt-2 text-sm leading-6 text-[var(--color-primary-foreground)]/80">After saving this profile, we'll open the placement page for this exact student.</p>
              </div>
              <div className="space-y-4 p-5">
                <NextStep icon={<CheckCircle2 className="h-4 w-4" />} title="Student profile" description="Name, admission number and contact details are saved." complete />
                <NextStep icon={<UsersRound className="h-4 w-4" />} title="Choose a class" description="Select the student's current class for this academic period." />
                <NextStep icon={<BadgeCheck className="h-4 w-4" />} title="Choose department" description="Select a mapped program, such as Science or Arts, when enabled for the school and class." />
                <NextStep icon={<ClipboardList className="h-4 w-4" />} title="Choose a section" description="Finish by selecting the class section." />
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/20">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-700 shadow-sm dark:bg-emerald-950 dark:text-emerald-300">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-emerald-900 dark:text-emerald-200">School-scoped record</p>
                  <p className="mt-1 text-xs leading-5 text-emerald-800/80 dark:text-emerald-300/80">The student is created under your authenticated school. Academic placement is saved separately, so the student's history stays organized.</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-start gap-2">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <p className="text-xs leading-5 text-slate-500 dark:text-slate-400">Fields marked with <span className="font-bold text-rose-500">*</span> are required. Contact information can be added later.</p>
              </div>
            </div>
          </aside>
        </div>

        {/* Mobile action tray. Kept above the portal's bottom navigation and safe area. */}
        <div className="sticky bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-20 mt-5 rounded-2xl border border-slate-200/90 bg-white/95 p-3 shadow-[0_-8px_30px_rgba(15,23,42,0.08)] backdrop-blur sm:hidden dark:border-slate-800 dark:bg-slate-900/95">
          <div className="flex gap-2">
            <Link to="/students" className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-300">Cancel</Link>
            <button type="submit" form="add-student-form" disabled={createStudent.isPending} className="inline-flex min-h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-3 text-sm font-bold text-[var(--color-primary-foreground)] shadow-sm disabled:cursor-not-allowed disabled:opacity-60">
              {createStudent.isPending ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</> : <>Create & continue <ArrowRight className="h-4 w-4" /></>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function NextStep({
  icon,
  title,
  description,
  complete = false,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  complete?: boolean;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${complete ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300" : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"}`}>
        {complete ? <Check className="h-4 w-4" /> : icon}
      </div>
      <div className="min-w-0">
        <p className="text-sm font-bold text-slate-900 dark:text-white">{title}</p>
        <p className="mt-0.5 text-xs leading-5 text-slate-500 dark:text-slate-400">{description}</p>
      </div>
    </div>
  );
}
