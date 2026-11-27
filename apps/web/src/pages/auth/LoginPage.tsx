import { useState, type FormEvent } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../../features/auth/useAuth";

function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      to="/"
      aria-label="SchoolOS home"
      className="inline-flex w-fit items-center gap-3 rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-primary)]"
    >
      <span
        className={`flex shrink-0 items-center justify-center rounded-2xl font-bold shadow-sm ${
          compact ? "h-10 w-10 text-base" : "h-12 w-12 text-lg"
        }`}
        style={{
          backgroundColor: "var(--color-primary)",
          color: "var(--color-primary-foreground)",
        }}
      >
        S
      </span>
      <span
        className="text-xl font-bold tracking-tight"
        style={{ color: "var(--color-text)" }}
      >
        SchoolOS<span style={{ color: "var(--color-primary)" }}>.</span>
      </span>
    </Link>
  );
}

function FeatureIcon({ kind }: { kind: "academics" | "records" | "attendance" | "people" }) {
  const paths = {
    academics: (
      <>
        <path d="M3.5 8.5 12 4l8.5 4.5L12 13 3.5 8.5Z" />
        <path d="M6.5 10.2v5.1c3.4 2.5 7.6 2.5 11 0v-5.1M20.5 8.5v6" />
      </>
    ),
    records: (
      <>
        <rect x="5" y="3.5" width="14" height="17" rx="2" />
        <path d="M8.5 8h7M8.5 11.5h7M8.5 15h4" />
      </>
    ),
    attendance: (
      <>
        <rect x="3.5" y="5" width="17" height="15" rx="2" />
        <path d="M7.5 3.5v3M16.5 3.5v3M3.5 9h17M8 14l2.2 2.2L16 11" />
      </>
    ),
    people: (
      <>
        <circle cx="9" cy="8" r="3" />
        <path d="M3.5 19c.4-3 2.3-4.6 5.5-4.6s5.1 1.6 5.5 4.6M16 5.5a3 3 0 0 1 0 5.8M17 14.5c2.1.5 3.3 2 3.5 4.5" />
      </>
    ),
  };

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-5 w-5"
    >
      {paths[kind]}
    </svg>
  );
}

const workspaceFeatures = [
  {
    kind: "academics" as const,
    title: "Academic management",
    description: "Sessions, terms, classes and learning structure.",
  },
  {
    kind: "records" as const,
    title: "Learner records",
    description: "Keep essential student information organised.",
  },
  {
    kind: "attendance" as const,
    title: "Attendance and progress",
    description: "Follow daily participation and academic activity.",
  },
  {
    kind: "people" as const,
    title: "People and access",
    description: "Give school teams access suited to their roles.",
  },
];

export default function LoginPage() {
  const { login, isAuthenticated, isLoading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Wait until session restoration or login verification finishes.
  if (isLoading) {
    return (
      <main
        className="flex min-h-screen items-center justify-center px-5"
        style={{
          backgroundColor: "var(--color-background)",
          color: "var(--color-text)",
        }}
      >
        <div className="text-center">
          <div
            className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-[3px]"
            style={{
              borderColor: "var(--color-border)",
              borderTopColor: "var(--color-primary)",
            }}
          />
          <p className="text-sm font-medium" style={{ color: "var(--color-text-muted)" }}>
            Checking your session…
          </p>
        </div>
      </main>
    );
  }

  // Redirect only after authentication has been verified.
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      await login({
        email: email.trim().toLowerCase(),
        password,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main
      className="min-h-screen"
      style={{
        backgroundColor: "var(--color-background)",
        color: "var(--color-text)",
      }}
    >
      <div className="grid min-h-screen lg:grid-cols-[minmax(0,1.02fr)_minmax(480px,0.98fr)]">
        {/* Brand and product context. Uses the active school's theme tokens. */}
        <aside
          className="relative hidden overflow-hidden px-8 py-10 lg:flex lg:flex-col xl:px-14 xl:py-12"
          style={{
            backgroundColor: "var(--color-primary)",
            color: "var(--color-primary-foreground)",
          }}
        >
          <div aria-hidden="true" className="pointer-events-none absolute -right-28 -top-28 h-[420px] w-[420px] rounded-full border border-current/10" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -left-36 h-[440px] w-[440px] rounded-full bg-black/[0.06]" />
          <div className="relative z-10">
            <Link to="/" className="inline-flex items-center gap-3 rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current">
              <span
                className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-lg font-bold text-current"
              >
                S
              </span>
              <span className="text-xl font-bold tracking-tight">SchoolOS</span>
            </Link>
          </div>

          <div className="relative z-10 my-auto max-w-2xl py-16">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-current/90">
              <span className="h-1.5 w-1.5 rounded-full bg-current" />
              Your school workspace
            </span>
            <h1 className="mt-7 max-w-xl text-4xl font-semibold leading-[1.12] tracking-tight text-current xl:text-5xl">
              Bring your school&apos;s work together.
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-7 text-current/75 xl:text-base">
              Sign in to access the academic information, people and everyday
              workflows your school has organised in one place.
            </p>

            <div className="mt-10 grid gap-3 sm:grid-cols-2">
              {workspaceFeatures.map((feature) => (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-white/15 bg-white/[0.08] p-4 backdrop-blur-sm"
                >
                  <span className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 text-current">
                    <FeatureIcon kind={feature.kind} />
                  </span>
                  <h2 className="text-sm font-semibold text-current">{feature.title}</h2>
                  <p className="mt-1.5 text-xs leading-5 text-current/70">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
            <p className="mt-5 text-[11px] leading-5 text-current/60">
              The tools available in your workspace depend on your school&apos;s
              configuration and your assigned role.
            </p>
          </div>

          <div className="relative z-10 flex items-center justify-between gap-4 border-t border-white/15 pt-6 text-xs text-current/65">
            <span>Organised school operations. Clearer everyday work.</span>
            <Link to="/" className="font-semibold text-current transition hover:opacity-80 hover:underline">
              Visit SchoolOS
            </Link>
          </div>
        </aside>

        {/* Login form */}
        <section className="flex min-w-0 flex-col">
          <header className="flex items-center justify-between gap-4 px-5 py-5 sm:px-8 lg:justify-end lg:px-12">
            <div className="lg:hidden">
              <BrandMark compact />
            </div>
            <p className="text-xs sm:text-sm" style={{ color: "var(--color-text-muted)" }}>
              New to SchoolOS?{" "}
              <Link
                to="/register"
                className="font-semibold underline-offset-4 hover:underline"
                style={{ color: "var(--color-primary)" }}
              >
                Register your school
              </Link>
            </p>
          </header>

          {/* Compact branded panel: keeps the school's chosen colour visible on
              phones and tablets without overwhelming the login form. */}
          <section
            aria-label="School workspace overview"
            className="relative mx-4 mb-2 overflow-hidden rounded-2xl px-5 py-5 text-sm sm:mx-8 sm:px-6 sm:py-6 lg:hidden"
            style={{
              backgroundColor: "var(--color-primary)",
              color: "var(--color-primary-foreground)",
            }}
          >
            <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-16 h-40 w-40 rounded-full border border-current/15" />
            <div aria-hidden="true" className="pointer-events-none absolute -bottom-20 right-20 h-36 w-36 rounded-full bg-black/[0.06]" />
            <div className="relative z-10">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-current/75">Your school workspace</p>
              <h1 className="mt-2 max-w-xl text-xl font-semibold leading-tight tracking-tight sm:text-2xl">
                Bring your school&apos;s work together.
              </h1>
              <p className="mt-2 max-w-2xl text-xs leading-5 text-current/80 sm:text-sm sm:leading-6">
                Access the academic information, people and everyday workflows your school has organised in one place.
              </p>
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {workspaceFeatures.map((feature) => (
                  <div
                    key={feature.title}
                    className="flex min-w-0 items-center gap-2 rounded-xl border border-white/15 bg-white/[0.09] px-2.5 py-2 backdrop-blur-sm"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/15 text-current">
                      <FeatureIcon kind={feature.kind} />
                    </span>
                    <span className="min-w-0 text-[10px] font-semibold leading-4 text-current sm:text-xs">
                      {feature.title}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <div className="mx-auto flex w-full max-w-[560px] flex-1 items-center px-5 pb-10 pt-5 sm:px-8 lg:px-12 xl:px-16">
            <div className="w-full">
              <div className="mb-8 hidden lg:block">
                <BrandMark />
              </div>

              <div className="mb-8">
                <span
                  className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em]"
                  style={{
                    backgroundColor: "var(--color-primary-soft)",
                    color: "var(--color-primary)",
                  }}
                >
                  Secure sign in
                </span>
                <h2 className="mt-5 text-3xl font-semibold tracking-tight sm:text-4xl" style={{ color: "var(--color-text)" }}>
                  Welcome back
                </h2>
                <p className="mt-3 max-w-md text-sm leading-6" style={{ color: "var(--color-text-muted)" }}>
                  Sign in with your school account to continue to your workspace.
                </p>
              </div>

              <form
                onSubmit={handleSubmit}
                className="rounded-3xl border p-5 shadow-[var(--shadow-card)] sm:p-8"
                style={{
                  backgroundColor: "var(--color-surface)",
                  borderColor: "var(--color-border)",
                }}
              >
                {error && (
                  <div
                    role="alert"
                    className="mb-6 rounded-xl border px-4 py-3 text-sm leading-6"
                    style={{
                      borderColor: "var(--color-danger)",
                      backgroundColor: "var(--color-danger-soft)",
                      color: "var(--color-danger)",
                    }}
                  >
                    {error}
                  </div>
                )}

                <div className="space-y-5">
                  <div>
                    <label htmlFor="email" className="mb-2 block text-sm font-semibold" style={{ color: "var(--color-text)" }}>
                      Email address
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      inputMode="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      required
                      autoComplete="username"
                      placeholder="you@school.com"
                      className="min-h-12 w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:ring-4"
                      style={{
                        backgroundColor: "var(--color-surface)",
                        borderColor: "var(--color-border-strong)",
                        color: "var(--color-text)",
                        caretColor: "var(--color-primary)",
                      }}
                      onFocus={(event) => {
                        event.currentTarget.style.borderColor = "var(--color-primary)";
                        event.currentTarget.style.boxShadow = "0 0 0 4px var(--color-primary-soft)";
                      }}
                      onBlur={(event) => {
                        event.currentTarget.style.borderColor = "var(--color-border-strong)";
                        event.currentTarget.style.boxShadow = "none";
                      }}
                    />
                  </div>

                  <div>
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <label htmlFor="password" className="block text-sm font-semibold" style={{ color: "var(--color-text)" }}>
                        Password
                      </label>
                    </div>
                    <div className="relative">
                      <input
                        id="password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        required
                        autoComplete="current-password"
                        placeholder="Enter your password"
                        className="min-h-12 w-full rounded-xl border px-4 py-3 pr-20 text-sm outline-none transition focus:ring-4"
                        style={{
                          backgroundColor: "var(--color-surface)",
                          borderColor: "var(--color-border-strong)",
                          color: "var(--color-text)",
                          caretColor: "var(--color-primary)",
                        }}
                        onFocus={(event) => {
                          event.currentTarget.style.borderColor = "var(--color-primary)";
                          event.currentTarget.style.boxShadow = "0 0 0 4px var(--color-primary-soft)";
                        }}
                        onBlur={(event) => {
                          event.currentTarget.style.borderColor = "var(--color-border-strong)";
                          event.currentTarget.style.boxShadow = "none";
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((current) => !current)}
                        className="absolute inset-y-0 right-2 my-auto h-9 rounded-lg px-3 text-xs font-semibold transition hover:bg-[var(--color-surface-muted)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                        style={{ color: "var(--color-primary)" }}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? "Hide" : "Show"}
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || !email.trim() || !password}
                  className="mt-7 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                  style={{
                    backgroundColor: "var(--color-primary)",
                    color: "var(--color-primary-foreground)",
                  }}
                >
                  {isSubmitting ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent" />
                      Signing in…
                    </>
                  ) : (
                    <>
                      Sign in to your workspace
                      <span aria-hidden="true">→</span>
                    </>
                  )}
                </button>

                <p className="mt-5 text-center text-xs leading-5" style={{ color: "var(--color-text-muted)" }}>
                  Your access is protected by your school&apos;s account permissions.
                </p>
              </form>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-xs" style={{ color: "var(--color-text-muted)" }}>
                <Link to="/" className="font-medium hover:underline" style={{ color: "var(--color-primary)" }}>
                  Back to SchoolOS
                </Link>
                <span aria-hidden="true">·</span>
                <span>© {new Date().getFullYear()} SchoolOS</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
