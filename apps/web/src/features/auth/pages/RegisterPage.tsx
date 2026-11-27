import { useMemo, useState, type FormEvent } from "react";
import type { CSSProperties } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../../../lib/api";

type RegisterForm = {
  schoolName: string;
  schoolEmail: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
};

type RegisterResponse = {
  success: boolean;
  message: string;
  code?: string;
  data?: unknown;
  errors?: Record<string, string[]>;
};

type RegisterFieldName = keyof RegisterForm;
type RegisterStep = 1 | 2 | 3;

type TextFieldProps = {
  id: RegisterFieldName;
  label: string;
  value: string;
  placeholder: string;
  type?: string;
  autoComplete?: string;
  error?: string;
  helperText?: string;
  onChange: (value: string) => void;
};

const ALL_FIELDS: RegisterFieldName[] = [
  "schoolName",
  "schoolEmail",
  "firstName",
  "lastName",
  "email",
  "password",
  "confirmPassword",
];

const STEP_FIELDS: Record<RegisterStep, RegisterFieldName[]> = {
  1: ["schoolName", "schoolEmail"],
  2: ["firstName", "lastName", "email"],
  3: ["password", "confirmPassword"],
};

const PAGE_THEME = {
  // Public SchoolOS pages use the product brand palette. Do not inherit
  // tenant/dashboard theme variables here: those can be blue or another
  // school's custom colour and would override the public brand identity.
  "--register-primary": "#173653", // SchoolOS navy
  "--register-primary-hover": "#102b45",
  "--register-primary-foreground": "#ffffff",
  "--register-accent": "#d5ad63", // warm SchoolOS gold
  "--register-soft": "#f5f0e7",
  "--register-surface": "#ffffff",
  "--register-background": "#f5f7f9",
  "--register-border": "#e1e7ed",
  "--register-text": "#172b3d",
  "--register-muted": "#667789",
} as unknown as CSSProperties;

function getPasswordStrength(password: string) {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 2) return { label: "Needs strengthening", score };
  if (score <= 4) return { label: "Good password", score };
  return { label: "Strong password", score };
}

function TextField({
  id,
  label,
  value,
  placeholder,
  type = "text",
  autoComplete,
  error,
  helperText,
  onChange,
}: TextFieldProps) {
  const describedBy = [error ? `${id}-error` : "", helperText ? `${id}-hint` : ""]
    .filter(Boolean)
    .join(" ") || undefined;

  return (
    <div className="min-w-0">
      <label
        htmlFor={id}
        className="block text-sm font-semibold text-[var(--register-text)]"
      >
        {label}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        autoComplete={autoComplete}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        className={`mt-2 block min-h-[50px] w-full rounded-xl border bg-white px-4 py-3 text-sm text-[var(--register-text)] outline-none transition duration-200 placeholder:text-slate-400 focus:border-[var(--register-primary)] focus:ring-4 focus:ring-[var(--register-primary)]/10 ${
          error
            ? "border-red-300 bg-red-50/30 focus:border-red-500 focus:ring-red-500/10"
            : "border-[var(--register-border)]"
        }`}
      />
      {helperText && !error && (
        <p id={`${id}-hint`} className="mt-1.5 text-xs leading-5 text-[var(--register-muted)]">
          {helperText}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

function PasswordField({
  id,
  label,
  value,
  placeholder,
  error,
  show,
  onToggle,
  onChange,
}: {
  id: "password" | "confirmPassword";
  label: string;
  value: string;
  placeholder: string;
  error?: string;
  show: boolean;
  onToggle: () => void;
  onChange: (value: string) => void;
}) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="block text-sm font-semibold text-[var(--register-text)]">
        {label}
      </label>
      <div className="relative mt-2">
        <input
          id={id}
          name={id}
          type={show ? "text" : "password"}
          autoComplete="new-password"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`block min-h-[50px] w-full rounded-xl border bg-white px-4 py-3 pr-16 text-sm text-[var(--register-text)] outline-none transition duration-200 placeholder:text-slate-400 focus:border-[var(--register-primary)] focus:ring-4 focus:ring-[var(--register-primary)]/10 ${
            error
              ? "border-red-300 bg-red-50/30 focus:border-red-500 focus:ring-red-500/10"
              : "border-[var(--register-border)]"
          }`}
        />
        <button
          type="button"
          onClick={onToggle}
          aria-label={`${show ? "Hide" : "Show"} ${label.toLowerCase()}`}
          className="absolute inset-y-0 right-3 my-auto h-9 rounded-lg px-2 text-xs font-semibold text-[var(--register-primary)] transition hover:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          {show ? "Hide" : "Show"}
        </button>
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

function BrandMark() {
  return (
    <Link
      to="/"
      aria-label="SchoolOS home"
      className="inline-flex w-fit items-center gap-3 rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--register-primary)]"
    >
      <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--register-primary)] text-lg font-extrabold text-white shadow-sm">
        S
        <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-[var(--register-background)] bg-[var(--register-accent)]" />
      </span>
      <span className="text-xl font-bold tracking-tight text-[var(--register-text)]">
        SchoolOS<span className="text-[var(--register-accent)]">.</span>
      </span>
    </Link>
  );
}

export default function RegisterPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState<RegisterStep>(1);
  const [form, setForm] = useState<RegisterForm>({
    schoolName: "",
    schoolEmail: "",
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const passwordStrength = useMemo(
    () => (form.password ? getPasswordStrength(form.password) : null),
    [form.password],
  );

  function updateField(field: RegisterFieldName, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      const next = { ...current };
      delete next[field];
      return next;
    });
    setGeneralError("");
  }

  function validateFields(fields: RegisterFieldName[]): RegisterFieldName | null {
    const nextErrors = { ...errors };
    fields.forEach((field) => delete nextErrors[field]);
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (fields.includes("schoolName") && !form.schoolName.trim()) {
      nextErrors.schoolName = "School name is required.";
    }
    if (fields.includes("schoolEmail")) {
      if (!form.schoolEmail.trim()) {
        nextErrors.schoolEmail = "School email is required.";
      } else if (!emailPattern.test(form.schoolEmail.trim())) {
        nextErrors.schoolEmail = "Enter a valid school email.";
      }
    }
    if (fields.includes("firstName") && !form.firstName.trim()) {
      nextErrors.firstName = "First name is required.";
    }
    if (fields.includes("lastName") && !form.lastName.trim()) {
      nextErrors.lastName = "Last name is required.";
    }
    if (fields.includes("email")) {
      if (!form.email.trim()) {
        nextErrors.email = "Your email is required.";
      } else if (!emailPattern.test(form.email.trim())) {
        nextErrors.email = "Enter a valid email address.";
      }
    }
    if (fields.includes("password")) {
      if (!form.password) {
        nextErrors.password = "Password is required.";
      } else if (form.password.length < 8) {
        nextErrors.password = "Password must be at least 8 characters.";
      }
    }
    if (fields.includes("confirmPassword")) {
      if (!form.confirmPassword) {
        nextErrors.confirmPassword = "Please confirm your password.";
      } else if (form.password !== form.confirmPassword) {
        nextErrors.confirmPassword = "Passwords do not match.";
      }
    }

    setErrors(nextErrors);
    return fields.find((field) => Boolean(nextErrors[field])) ?? null;
  }

  function stepForField(field: string): RegisterStep {
    if (STEP_FIELDS[1].includes(field as RegisterFieldName)) return 1;
    if (STEP_FIELDS[2].includes(field as RegisterFieldName)) return 2;
    if (STEP_FIELDS[3].includes(field as RegisterFieldName)) return 3;
    return 1;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setGeneralError("");

    if (step < 3) {
      const firstInvalidField = validateFields(STEP_FIELDS[step]);
      if (firstInvalidField) return;

      setStep((current) => (current === 1 ? 2 : 3));
      return;
    }

    const firstInvalidField = validateFields(ALL_FIELDS);
    if (firstInvalidField) {
      setStep(stepForField(firstInvalidField));
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await api<RegisterResponse>("/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          schoolName: form.schoolName.trim(),
          schoolEmail: form.schoolEmail.trim().toLowerCase(),
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          email: form.email.trim().toLowerCase(),
          password: form.password,
          confirmPassword: form.confirmPassword,
        }),
      });

      if (!response.success) {
        if (response.code === "EMAIL_NOT_VERIFIED") {
          navigate(
            `/check-email?email=${encodeURIComponent(form.email.trim().toLowerCase())}&status=pending`,
          );
          return;
        }

        if (response.code === "EMAIL_ALREADY_REGISTERED") {
          setGeneralError(
            "An account already exists with this email. Please sign in instead.",
          );
          return;
        }

        if (response.errors) {
          const mappedErrors: Record<string, string> = {};
          Object.entries(response.errors).forEach(([field, messages]) => {
            if (messages?.[0]) mappedErrors[field] = messages[0];
          });
          setErrors((current) => ({ ...current, ...mappedErrors }));
          const firstField = Object.keys(mappedErrors)[0];
          if (firstField) setStep(stepForField(firstField));
        }

        setGeneralError(response.message || "We could not create your account.");
        return;
      }

      navigate(`/check-email?email=${encodeURIComponent(form.email.trim().toLowerCase())}`);
    } catch (error) {
      console.error("[REGISTRATION]", error);
      setGeneralError(
        error instanceof Error
          ? error.message
          : "Something went wrong while creating your account.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const stepCopy = ({
    1: {
      eyebrow: "SCHOOL DETAILS",
      title: "Tell us about your school",
      description: "Enter the official details of the institution you are registering.",
      cardTitle: "School information",
      cardDescription: "Use the name and contact address your school is recognised by.",
      action: "Continue",
    },
    2: {
      eyebrow: "ADMINISTRATOR DETAILS",
      title: "Who will manage the school workspace?",
      description: "Create the primary administrator profile for your institution.",
      cardTitle: "Administrator information",
      cardDescription: "We will use these details to identify the person responsible for the workspace.",
      action: "Continue",
    },
    3: {
      eyebrow: "ACCOUNT SECURITY",
      title: "Secure your account",
      description: "Choose a strong password to protect your SchoolOS account.",
      cardTitle: "Create your password",
      cardDescription: "Use at least eight characters and avoid reusing a password from another service.",
      action: "Create school account",
    },
  } satisfies Record<RegisterStep, {
    eyebrow: string;
    title: string;
    description: string;
    cardTitle: string;
    cardDescription: string;
    action: string;
  }>)[step];

  return (
    <main
      className="min-h-screen bg-[var(--register-background)] text-[var(--register-text)] antialiased"
      style={PAGE_THEME}
    >
      <style>{`
        @keyframes register-step-enter {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .register-step-enter { animation: register-step-enter 240ms ease-out both; }
        @media (prefers-reduced-motion: reduce) {
          .register-step-enter { animation: none; }
        }
      `}</style>

      <header className="border-b border-[var(--register-border)] bg-[var(--register-surface)]">
        <div className="mx-auto flex min-h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-7 lg:px-10">
          <BrandMark />
          <p className="text-xs text-[var(--register-muted)] sm:text-sm">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-bold text-[var(--register-primary)] transition hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </header>

      <section className="mx-auto flex w-full max-w-7xl justify-center px-4 py-9 sm:px-7 sm:py-12 lg:px-10 lg:py-16">
        <div className="w-full max-w-[650px]">
          <div className="mb-7 text-center sm:mb-9">
            <span className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--register-primary)] sm:text-[11px]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--register-accent)]" />
              School registration
            </span>
            <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-[var(--register-text)] sm:text-4xl">
              Create your SchoolOS account
            </h1>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-[var(--register-muted)] sm:text-base">
              Register your institution and its primary administrator. You will set up your school environment after verifying your email.
            </p>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[var(--register-border)] bg-[var(--register-surface)] shadow-[0_18px_55px_rgba(20,40,60,0.07)] sm:rounded-3xl">
            <div aria-hidden="true" className="h-1 w-full bg-gradient-to-r from-[var(--register-primary)] via-[var(--register-primary)] to-[var(--register-accent)]" />
            <div className="border-b border-[var(--register-border)] px-5 py-5 sm:px-8 sm:py-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.13em] text-[var(--register-primary)]">
                    {stepCopy.eyebrow}
                  </p>
                  <p className="mt-1.5 text-sm font-semibold text-[var(--register-text)]">
                    {stepCopy.cardTitle}
                  </p>
                </div>
                <span className="shrink-0 text-xs font-semibold tabular-nums text-[var(--register-muted)]">
                  Step {step} of 3
                </span>
              </div>
              <div
                className="mt-5 grid grid-cols-3 gap-2"
                role="progressbar"
                aria-label="Registration progress"
                aria-valuemin={1}
                aria-valuemax={3}
                aria-valuenow={step}
              >
                {[1, 2, 3].map((item) => (
                  <span
                    key={item}
                    className="h-1.5 overflow-hidden rounded-full bg-[var(--register-background)]"
                  >
                    <span
                      className="block h-full rounded-full transition-all duration-300"
                      style={{
                        width: item <= step ? "100%" : "0%",
                        backgroundColor: item <= step
                          ? "var(--register-primary)"
                          : "transparent",
                      }}
                    />
                  </span>
                ))}
              </div>
            </div>

            <form onSubmit={handleSubmit} noValidate>
              <div key={step} className="register-step-enter px-5 py-6 sm:px-8 sm:py-8">
                <div className="mb-6">
                  <h2 className="text-xl font-semibold tracking-[-0.025em] text-[var(--register-text)] sm:text-2xl">
                    {stepCopy.title}
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-[var(--register-muted)]">
                    {stepCopy.description}
                  </p>
                </div>

                {generalError && (
                  <div
                    role="alert"
                    className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700"
                  >
                    {generalError}
                    {generalError.toLowerCase().includes("sign in") && (
                      <span>
                        {" "}
                        <Link to="/login" className="font-semibold underline">
                          Go to sign in
                        </Link>
                      </span>
                    )}
                  </div>
                )}

                {step === 1 && (
                  <div className="space-y-5">
                    <TextField
                      id="schoolName"
                      label="School name"
                      value={form.schoolName}
                      onChange={(value) => updateField("schoolName", value)}
                      placeholder="e.g. Greenfield International School"
                      autoComplete="organization"
                      error={errors.schoolName}
                    />
                    <TextField
                      id="schoolEmail"
                      label="School email address"
                      value={form.schoolEmail}
                      onChange={(value) => updateField("schoolEmail", value)}
                      placeholder="admin@yourschool.com"
                      type="email"
                      autoComplete="email"
                      helperText="Use an official contact email for your institution."
                      error={errors.schoolEmail}
                    />
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-5">
                    <div className="grid gap-5 sm:grid-cols-2">
                      <TextField
                        id="firstName"
                        label="First name"
                        value={form.firstName}
                        onChange={(value) => updateField("firstName", value)}
                        placeholder="Your first name"
                        autoComplete="given-name"
                        error={errors.firstName}
                      />
                      <TextField
                        id="lastName"
                        label="Last name"
                        value={form.lastName}
                        onChange={(value) => updateField("lastName", value)}
                        placeholder="Your last name"
                        autoComplete="family-name"
                        error={errors.lastName}
                      />
                    </div>
                    <TextField
                      id="email"
                      label="Administrator email address"
                      value={form.email}
                      onChange={(value) => updateField("email", value)}
                      placeholder="you@example.com"
                      type="email"
                      autoComplete="email"
                      helperText="We will send an email verification link to this address."
                      error={errors.email}
                    />
                  </div>
                )}

                {step === 3 && (
                  <div className="space-y-5">
                    <div>
                      <PasswordField
                        id="password"
                        label="Password"
                        value={form.password}
                        onChange={(value) => updateField("password", value)}
                        placeholder="Create a password"
                        show={showPassword}
                        onToggle={() => setShowPassword((current) => !current)}
                        error={errors.password}
                      />
                      {passwordStrength && (
                        <div className="mt-3" aria-live="polite">
                          <div className="flex h-1.5 gap-1 overflow-hidden rounded-full bg-[var(--register-background)]">
                            {[1, 2, 3, 4, 5].map((bar) => (
                              <span
                                key={bar}
                                className="flex-1 rounded-full transition-colors duration-200"
                                style={{
                                  backgroundColor:
                                    bar <= passwordStrength.score
                                      ? "var(--register-primary)"
                                      : "transparent",
                                }}
                              />
                            ))}
                          </div>
                          <p className="mt-1.5 text-xs text-[var(--register-muted)]">
                            Password strength:{" "}
                            <span className="font-semibold text-[var(--register-text)]">
                              {passwordStrength.label}
                            </span>
                          </p>
                        </div>
                      )}
                    </div>
                    <PasswordField
                      id="confirmPassword"
                      label="Confirm password"
                      value={form.confirmPassword}
                      onChange={(value) => updateField("confirmPassword", value)}
                      placeholder="Enter your password again"
                      show={showConfirmPassword}
                      onToggle={() => setShowConfirmPassword((current) => !current)}
                      error={errors.confirmPassword}
                    />
                    <div className="rounded-xl border border-[var(--register-border)] bg-[var(--register-background)] px-4 py-3 text-xs leading-5 text-[var(--register-muted)]">
                      By creating an account, you confirm that you are authorised to register this school and agree to the SchoolOS terms of service and privacy practices.
                    </div>
                  </div>
                )}

                <div className="mt-8 flex flex-col-reverse gap-3 border-t border-[var(--register-border)] pt-6 sm:flex-row sm:items-center sm:justify-between">
                  {step > 1 ? (
                    <button
                      type="button"
                      onClick={() => {
                        setGeneralError("");
                        setStep((current) => (current === 3 ? 2 : 1));
                      }}
                      disabled={isSubmitting}
                      className="inline-flex min-h-12 items-center justify-center rounded-xl border border-[var(--register-border)] bg-white px-5 py-3 text-sm font-semibold text-[var(--register-text)] transition hover:bg-[var(--register-background)] disabled:opacity-50 sm:min-w-28"
                    >
                      Back
                    </button>
                  ) : (
                    <span className="hidden text-xs text-[var(--register-muted)] sm:block">
                      Your details are used to create your school workspace.
                    </span>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--register-primary)] px-6 py-3 text-sm font-semibold text-[var(--register-primary-foreground)] shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-[var(--register-primary-hover)] hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--register-primary)] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 sm:w-auto sm:min-w-44"
                  >
                    {isSubmitting ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent" />
                        Creating account…
                      </>
                    ) : (
                      <>
                        {stepCopy.action}
                        <span aria-hidden="true" className="font-bold text-[var(--register-accent)]">{step === 3 ? "✓" : "→"}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>

          <div className="mt-6 flex flex-col items-center justify-center gap-2 text-center text-xs text-[var(--register-muted)] sm:flex-row sm:gap-3">
            <span>Secure account registration</span>
            <span className="hidden text-[var(--register-accent)] sm:inline" aria-hidden="true">•</span>
            <Link to="/" className="font-semibold text-[var(--register-primary)] transition hover:underline">
              Back to SchoolOS
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
