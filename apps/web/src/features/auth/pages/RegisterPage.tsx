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

type FieldProps = {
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

// These tokens belong to the public SchoolOS experience. They are intentionally
// separate from --color-primary because that value is controlled by school themes.
const PUBLIC_BRAND: CSSProperties = {
  "--public-navy": "#173653",
  "--public-navy-deep": "#102b45",
  "--public-gold": "#d5ad63",
  "--public-ivory": "#f5f0e7",
  "--public-page": "#f4f3ef",
  "--public-text": "#182b3d",
  "--public-muted": "#718092",
  "--public-line": "#e5e8eb",
  "--public-white": "#ffffff",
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

function BrandMark({ inverse = false }: { inverse?: boolean }) {
  return (
    <Link
      to="/"
      aria-label="SchoolOS home"
      className={`inline-flex w-fit items-center gap-3 rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 ${inverse ? "focus-visible:outline-white" : "focus-visible:outline-[var(--public-navy)]"}`}
    >
      <span
        className={`relative flex h-10 w-10 items-center justify-center rounded-[14px] text-lg font-extrabold shadow-sm ${inverse ? "border border-white/20 bg-white/10 text-white" : "bg-[var(--public-navy)] text-white"}`}
      >
        S
        <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-[var(--public-page)] bg-[var(--public-gold)]" />
      </span>
      <span className={`text-xl font-bold tracking-tight ${inverse ? "text-white" : "text-[var(--public-text)]"}`}>
        SchoolOS<span className="text-[var(--public-gold)]">.</span>
      </span>
    </Link>
  );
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
}: FieldProps) {
  const describedBy = [error ? `${id}-error` : "", helperText ? `${id}-hint` : ""]
    .filter(Boolean)
    .join(" ") || undefined;

  return (
    <div className="min-w-0">
      <label htmlFor={id} className="block text-[13px] font-semibold text-[var(--public-text)]">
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
        className={`mt-2.5 block min-h-[50px] w-full rounded-xl border bg-white px-4 py-3 text-sm text-[var(--public-text)] outline-none transition duration-200 placeholder:text-[#9aa5af] focus:border-[var(--public-navy)] focus:ring-4 focus:ring-[#173653]/[0.08] ${
          error
            ? "border-red-300 bg-red-50/30 focus:border-red-500 focus:ring-red-500/10"
            : "border-[var(--public-line)] hover:border-[#cbd2d8]"
        }`}
      />
      {helperText && !error && (
        <p id={`${id}-hint`} className="mt-1.5 text-xs leading-5 text-[var(--public-muted)]">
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
      <label htmlFor={id} className="block text-[13px] font-semibold text-[var(--public-text)]">
        {label}
      </label>
      <div className="relative mt-2.5">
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
          className={`block min-h-[50px] w-full rounded-xl border bg-white px-4 py-3 pr-16 text-sm text-[var(--public-text)] outline-none transition duration-200 placeholder:text-[#9aa5af] focus:border-[var(--public-navy)] focus:ring-4 focus:ring-[#173653]/[0.08] ${
            error
              ? "border-red-300 bg-red-50/30 focus:border-red-500 focus:ring-red-500/10"
              : "border-[var(--public-line)] hover:border-[#cbd2d8]"
          }`}
        />
        <button
          type="button"
          onClick={onToggle}
          aria-label={`${show ? "Hide" : "Show"} ${label.toLowerCase()}`}
          className="absolute inset-y-0 right-3 my-auto h-9 rounded-lg px-2 text-xs font-semibold text-[var(--public-navy)] transition hover:bg-[var(--public-page)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--public-navy)]"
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

function ProductPreview() {
  return (
    <div className="relative mx-auto mt-11 w-full max-w-[440px]">
      <div className="absolute -right-7 -top-8 h-28 w-28 rounded-full border border-white/10" />
      <div className="absolute -bottom-8 -left-8 h-32 w-32 rounded-full border border-white/10" />
      <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-white/[0.08] p-4 shadow-[0_24px_70px_rgba(5,20,35,0.22)] backdrop-blur-sm sm:p-5">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/55">School workspace</p>
            <p className="mt-1 text-sm font-semibold text-white">Academic overview</p>
          </div>
          <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[10px] font-medium text-white/75">Preview</span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-white/10 bg-white/[0.08] p-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-white/60">Academic levels</span>
              <span className="h-2 w-2 rounded-full bg-[var(--public-gold)]" />
            </div>
            <p className="mt-2 text-2xl font-semibold tracking-tight text-white">04</p>
            <p className="mt-1 text-[10px] text-white/50">Organised structure</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.08] p-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-white/60">School session</span>
              <span className="h-2 w-2 rounded-full bg-[#9bb7a7]" />
            </div>
            <p className="mt-2 text-2xl font-semibold tracking-tight text-white">2026/27</p>
            <p className="mt-1 text-[10px] text-white/50">Academic calendar</p>
          </div>
        </div>
        <div className="mt-3 rounded-xl border border-white/10 bg-white/[0.06] p-3.5">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[11px] font-semibold text-white/85">Your school, at a glance</span>
            <span className="text-[10px] text-white/45">Illustrative view</span>
          </div>
          <div className="space-y-2.5">
            {["Academic structure", "People and records", "School operations"].map((item, index) => (
              <div key={item} className="flex items-center gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white/10 text-[10px] font-semibold text-[var(--public-gold)]">0{index + 1}</span>
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                  <span className="block h-full rounded-full bg-[var(--public-gold)]/80" style={{ width: `${82 - index * 13}%` }} />
                </span>
                <span className="w-[92px] text-right text-[10px] text-white/65">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="absolute -bottom-5 right-5 hidden items-center gap-2 rounded-xl border border-[#e8dfce] bg-[#fffaf1] px-3 py-2 shadow-lg sm:flex">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#e8d7b6] text-[11px] font-bold text-[var(--public-navy)]">✓</span>
        <span className="text-[11px] font-semibold text-[var(--public-navy)]">One connected school workspace</span>
      </div>
    </div>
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
      if (!form.schoolEmail.trim()) nextErrors.schoolEmail = "School email is required.";
      else if (!emailPattern.test(form.schoolEmail.trim())) nextErrors.schoolEmail = "Enter a valid school email.";
    }
    if (fields.includes("firstName") && !form.firstName.trim()) nextErrors.firstName = "First name is required.";
    if (fields.includes("lastName") && !form.lastName.trim()) nextErrors.lastName = "Last name is required.";
    if (fields.includes("email")) {
      if (!form.email.trim()) nextErrors.email = "Your email is required.";
      else if (!emailPattern.test(form.email.trim())) nextErrors.email = "Enter a valid email address.";
    }
    if (fields.includes("password")) {
      if (!form.password) nextErrors.password = "Password is required.";
      else if (form.password.length < 8) nextErrors.password = "Password must be at least 8 characters.";
    }
    if (fields.includes("confirmPassword")) {
      if (!form.confirmPassword) nextErrors.confirmPassword = "Please confirm your password.";
      else if (form.password !== form.confirmPassword) nextErrors.confirmPassword = "Passwords do not match.";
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
          navigate(`/check-email?email=${encodeURIComponent(form.email.trim().toLowerCase())}&status=pending`);
          return;
        }
        if (response.code === "EMAIL_ALREADY_REGISTERED") {
          setGeneralError("An account already exists with this email. Please sign in instead.");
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
      setGeneralError(error instanceof Error ? error.message : "Something went wrong while creating your account.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const stepCopy = ({
    1: {
      eyebrow: "SCHOOL DETAILS",
      title: "Start with your school",
      description: "Enter the official details of the institution you are registering.",
      action: "Continue",
    },
    2: {
      eyebrow: "ADMINISTRATOR DETAILS",
      title: "Set up your administrator profile",
      description: "Tell us who will be responsible for managing this school workspace.",
      action: "Continue",
    },
    3: {
      eyebrow: "ACCOUNT SECURITY",
      title: "Create a secure password",
      description: "Choose a password to protect your SchoolOS administrator account.",
      action: "Create account",
    },
  } satisfies Record<RegisterStep, { eyebrow: string; title: string; description: string; action: string }>)[step];

  const steps: { number: RegisterStep; label: string }[] = [
    { number: 1, label: "School" },
    { number: 2, label: "Administrator" },
    { number: 3, label: "Security" },
  ];

  return (
    <main className="min-h-screen overflow-hidden bg-[var(--public-page)] text-[var(--public-text)] antialiased" style={PUBLIC_BRAND}>
      <style>{`
        @keyframes schoolos-register-enter {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .schoolos-register-enter { animation: schoolos-register-enter 260ms ease-out both; }
        @media (prefers-reduced-motion: reduce) {
          .schoolos-register-enter { animation: none; }
        }
      `}</style>

      <header className="relative z-20 border-b border-[#e7e7e2] bg-white/95 backdrop-blur">
        <div className="mx-auto flex min-h-[72px] max-w-[1288px] items-center justify-between gap-3 px-4 sm:px-6">
          <BrandMark />
          <p className="flex shrink-0 items-center gap-2 text-[11px] text-[#748291] sm:gap-3 sm:text-sm">
            <span className="hidden sm:inline">Already registered?</span>
            <Link
              to="/login"
              className="inline-flex min-h-9 items-center justify-center rounded-full border border-[#d5ad63]/60 bg-[#f5f0e7] px-4 py-2 font-bold text-[var(--public-navy)] shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#d5ad63] hover:bg-[#eee4d1] hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--public-navy)]"
            >
              Sign in
            </Link>
          </p>
        </div>
      </header>

      <section className="mx-auto flex min-h-[calc(100vh-72px)] max-w-[1288px] items-center px-4 py-4 sm:px-6 sm:py-7">
        <div className="mx-auto grid w-full max-w-[1240px] overflow-hidden rounded-[24px] border border-[#e2e5e6] bg-white shadow-[0_28px_90px_rgba(21,40,56,0.10)] sm:rounded-[28px] lg:min-h-[690px] lg:grid-cols-[0.92fr_1.08fr]">
          {/* Brand panel remains visible on mobile as a compact branded introduction. */}
          <aside className="relative flex min-h-[300px] flex-col overflow-hidden bg-[var(--public-navy)] px-5 py-6 text-white sm:min-h-[330px] sm:px-8 sm:py-8 lg:min-h-[690px] lg:px-9 lg:py-10 xl:px-12 xl:py-12">
            <div aria-hidden="true" className="pointer-events-none absolute -right-28 -top-28 h-[390px] w-[390px] rounded-full border border-white/[0.08]" />
            <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-12 h-[250px] w-[250px] rounded-full border border-white/[0.08]" />
            <div aria-hidden="true" className="pointer-events-none absolute -bottom-36 -left-28 h-[420px] w-[420px] rounded-full bg-white/[0.035]" />

            <div className="relative z-10 flex items-center justify-between gap-3">
              <div className="hidden lg:block">
                <BrandMark inverse />
              </div>
              <span className="rounded-full border border-white/20 bg-white/[0.09] px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-white/80 sm:text-[10px] lg:ml-auto">
                School management
              </span>
            </div>

            <div className="relative z-10 my-auto pb-2 pt-7 sm:pt-8 lg:pb-5 lg:pt-12">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#e9d2a7]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--public-gold)]" />
                A clearer way to manage your school
              </div>
              <h1 className="mt-4 max-w-[450px] text-[28px] font-semibold leading-[1.12] tracking-[-0.045em] text-white sm:mt-5 sm:text-[34px] lg:mt-6 lg:text-[38px] xl:text-[46px]">
                Give your school the structure to move forward.
              </h1>
              <p className="mt-3 max-w-[460px] text-[12px] leading-6 text-white/75 sm:mt-4 sm:text-[13px] sm:leading-7 lg:mt-5 lg:text-[14px] xl:text-[15px]">
                Bring essential school information and academic work into one organised workspace, built to support the people who keep your institution moving.
              </p>

              {/* Compact dashboard indicators keep the branded product panel useful on phones and tablets. */}
              <div className="mt-5 grid grid-cols-3 gap-2 lg:hidden">
                {[
                  ["Learners", "1,252"],
                  ["Attendance", "94.9%"],
                  ["Classes", "33"],
                ].map(([label, value]) => (
                  <div key={label} className="min-w-0 rounded-xl border border-white/15 bg-white/[0.09] px-2.5 py-3 sm:px-3">
                    <p className="truncate text-[9px] font-medium uppercase tracking-[0.08em] text-white/60 sm:text-[10px]">{label}</p>
                    <p className="mt-1.5 text-base font-semibold tracking-tight text-white sm:text-lg">{value}</p>
                  </div>
                ))}
              </div>
              <div className="hidden lg:block">
                <ProductPreview />
              </div>
            </div>

            <div className="relative z-10 mt-6 flex items-center justify-between gap-3 border-t border-white/15 pt-4 text-[10px] text-white/60 sm:mt-7 sm:pt-5 sm:text-[11px] lg:mt-auto">
              <span>Thoughtfully designed for schools.</span>
              <span className="font-semibold tracking-wide text-[#e9d2a7]">SCHOOLOS</span>
            </div>
          </aside>

          {/* Registration panel */}
          <section className="flex min-w-0 flex-col bg-white px-5 py-7 sm:px-9 sm:py-9 lg:px-10 lg:py-10 xl:px-14">

            <div className="mx-auto w-full max-w-[570px]">
              <div className="mb-8">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--public-navy)] sm:text-[11px]">
                  Create your workspace
                </p>
                <h2 className="mt-3 text-[30px] font-semibold leading-tight tracking-[-0.04em] text-[var(--public-text)] sm:text-[36px]">
                  Create your SchoolOS account
                </h2>
                <p className="mt-3 max-w-[500px] text-sm leading-6 text-[#788594]">
                  Start with your school and administrator details. You can configure your academic environment after verifying your email.
                </p>
              </div>

              <div className="mb-8" aria-label={`Registration step ${step} of 3`}>
                <div className="mb-3 flex items-center justify-between text-[11px] font-semibold text-[#85909b]">
                  <span className="uppercase tracking-[0.13em]">Registration</span>
                  <span className="tabular-nums text-[var(--public-navy)]">0{step} <span className="text-[#aab2ba]">/ 03</span></span>
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  {steps.map((item) => {
                    const active = item.number === step;
                    const complete = item.number < step;
                    return (
                      <div key={item.number} className="min-w-0">
                        <div className={`mb-2 h-[3px] rounded-full transition-colors duration-300 ${complete || active ? "bg-[var(--public-navy)]" : "bg-[#e9ecee]"}`} />
                        <div className="flex items-center gap-1.5">
                          <span className={`flex h-[21px] w-[21px] shrink-0 items-center justify-center rounded-full text-[9px] font-bold ${complete ? "bg-[var(--public-gold)] text-[var(--public-navy)]" : active ? "bg-[var(--public-navy)] text-white" : "bg-[#f0f2f3] text-[#87929d]"}`}>
                            {complete ? "✓" : item.number}
                          </span>
                          <span className={`truncate text-[10px] font-semibold sm:text-[11px] ${active ? "text-[var(--public-navy)]" : complete ? "text-[#526476]" : "text-[#9ba4ad]"}`}>
                            {item.label}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <form onSubmit={handleSubmit} noValidate>
                <div key={step} className="schoolos-register-enter">
                  <div className="mb-6 border-b border-[#edf0f1] pb-5">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="text-[18px] font-semibold tracking-[-0.025em] text-[var(--public-text)] sm:text-[20px]">{stepCopy.title}</h3>
                        <p className="mt-1.5 text-[13px] leading-5 text-[#83909c]">{stepCopy.description}</p>
                      </div>
                      <span className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f6f1e7] text-[13px] font-bold text-[var(--public-navy)] sm:flex">
                        0{step}
                      </span>
                    </div>
                  </div>

                  {generalError && (
                    <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700">
                      {generalError}
                      {generalError.toLowerCase().includes("sign in") && (
                        <span> <Link to="/login" className="font-semibold underline">Go to sign in</Link></span>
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
                        helperText="A verification link will be sent to this address."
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
                            <div className="flex h-1.5 gap-1 overflow-hidden rounded-full bg-[#edf0f1]">
                              {[1, 2, 3, 4, 5].map((bar) => (
                                <span
                                  key={bar}
                                  className="flex-1 rounded-full transition-colors duration-200"
                                  style={{ backgroundColor: bar <= passwordStrength.score ? "var(--public-navy)" : "transparent" }}
                                />
                              ))}
                            </div>
                            <p className="mt-1.5 text-xs text-[#83909c]">
                              Password strength: <span className="font-semibold text-[var(--public-text)]">{passwordStrength.label}</span>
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
                      <p className="rounded-xl bg-[#f7f5f0] px-4 py-3 text-xs leading-5 text-[#788594]">
                        By creating an account, you confirm that you are authorised to register this school and agree to the SchoolOS terms of service and privacy practices.
                      </p>
                    </div>
                  )}

                  <div className="mt-8 flex flex-col-reverse gap-3 border-t border-[#edf0f1] pt-5 sm:flex-row sm:items-center sm:justify-between">
                    {step > 1 ? (
                      <button
                        type="button"
                        onClick={() => {
                          setGeneralError("");
                          setStep((current) => (current === 3 ? 2 : 1));
                        }}
                        disabled={isSubmitting}
                        className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-[#dfe4e7] bg-white px-5 text-sm font-semibold text-[#536476] transition hover:border-[#bdc8d1] hover:bg-[#fafbfb] disabled:opacity-50 sm:min-w-28"
                      >
                        Back
                      </button>
                    ) : (
                      <span className="hidden text-xs leading-5 text-[#96a0a9] sm:block">Your details stay within your registration.</span>
                    )}

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex min-h-[49px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--public-navy)] px-6 text-sm font-semibold text-white shadow-[0_7px_16px_rgba(23,54,83,0.16)] transition hover:-translate-y-0.5 hover:bg-[var(--public-navy-deep)] hover:shadow-[0_10px_22px_rgba(23,54,83,0.20)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--public-navy)] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 sm:w-auto sm:min-w-[174px]"
                    >
                      {isSubmitting ? (
                        <>
                          <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent" />
                          Creating account…
                        </>
                      ) : (
                        <>
                          {stepCopy.action}
                          <span className="text-[var(--public-gold)]" aria-hidden="true">{step === 3 ? "✓" : "→"}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-[11px] text-[#929da7]">
                <span>Secure account registration</span>
                <span className="text-[var(--public-gold)]" aria-hidden="true">•</span>
                <Link to="/" className="font-semibold text-[var(--public-navy)] transition hover:underline">Back to SchoolOS</Link>
              </div>
            </div>

            <div className="mt-auto hidden pt-8 text-center text-[10px] text-[#a3acb4] lg:block">
              © {new Date().getFullYear()} SchoolOS. Built to help schools work with greater clarity.
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}
