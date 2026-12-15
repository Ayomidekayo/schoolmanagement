import { useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../../features/auth/useAuth";

/**
 * Public SchoolOS branding.
 * Keep these tokens local to the unauthenticated login page. The authenticated
 * application continues to use --color-* tokens supplied by the school's theme.
 */
const PUBLIC_BRAND = {
  "--public-navy": "#173653",
  "--public-navy-deep": "#102B45",
  "--public-gold": "#D5AD63",
  "--public-ivory": "#F5F0E7",
  "--public-page": "#F4F3EF",
  "--public-text": "#182B3D",
  "--public-muted": "#718092",
  "--public-line": "#E5E8EB",
} as CSSProperties;

type FeatureKind = "academics" | "records" | "attendance" | "people";

function BrandMark({ compact = false, inverse = false }: { compact?: boolean; inverse?: boolean }) {
  return (
    <Link
      to="/"
      aria-label="SchoolOS home"
      className={`inline-flex w-fit items-center gap-3 rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 ${inverse ? "focus-visible:outline-white" : "focus-visible:outline-[var(--public-navy)]"}`}
    >
      <span
        className={`relative flex shrink-0 items-center justify-center rounded-[14px] font-extrabold shadow-sm ${compact ? "h-10 w-10 text-base" : "h-11 w-11 text-lg"} ${inverse ? "border border-white/20 bg-white/10 text-white" : "bg-[var(--public-navy)] text-white"}`}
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

function FeatureIcon({ kind }: { kind: FeatureKind }) {
  const paths: Record<FeatureKind, ReactNode> = {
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

const workspaceFeatures: { kind: FeatureKind; title: string; description: string }[] = [
  {
    kind: "academics",
    title: "Academic management",
    description: "Sessions, terms, classes and learning structure.",
  },
  {
    kind: "records",
    title: "Learner records",
    description: "Keep essential student information organised.",
  },
  {
    kind: "attendance",
    title: "Attendance and progress",
    description: "Follow daily participation and academic activity.",
  },
  {
    kind: "people",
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

  if (isLoading) {
    return (
      <main
        className="flex min-h-screen items-center justify-center px-5"
        style={{ backgroundColor: "var(--public-page)", ...PUBLIC_BRAND }}
      >
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-[3px] border-[#E5E8EB] border-t-[#173653]" />
          <p className="text-sm font-medium text-[#718092]">Checking your session…</p>
        </div>
      </main>
    );
  }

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
      className="min-h-screen bg-[var(--public-page)] text-[var(--public-text)] antialiased"
      style={PUBLIC_BRAND}
    >
      <style>{`
        @keyframes schoolos-login-enter {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .schoolos-login-enter { animation: schoolos-login-enter 240ms ease-out both; }
        @media (prefers-reduced-motion: reduce) {
          .schoolos-login-enter { animation: none; }
        }
      `}</style>

      <header className="relative z-20 border-b border-[#E5E8EB] bg-white/95 shadow-[0_2px_12px_rgba(24,43,61,0.035)] backdrop-blur">
        <nav
          aria-label="Main navigation"
          className="mx-auto flex min-h-[76px] max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-7 lg:px-10"
        >
          <BrandMark compact />

          <div className="flex shrink-0 items-center gap-2.5 sm:gap-3.5">
            <span className="hidden text-sm font-medium text-[#718092] sm:inline">
              New to SchoolOS?
            </span>
            <Link
              to="/register"
              className="group inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[#D5AD63] bg-[#D5AD63] px-3.5 py-2 text-xs font-bold tracking-[0.01em] text-[#102B45] shadow-[0_3px_10px_rgba(16,43,69,0.08)] transition duration-200 hover:-translate-y-0.5 hover:border-[#C99D50] hover:bg-[#C99D50] hover:shadow-[0_6px_16px_rgba(16,43,69,0.13)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#173653] sm:min-h-11 sm:rounded-full sm:px-5 sm:text-sm"
            >
              <span className="sm:hidden">Register</span>
              <span className="hidden sm:inline">Register your school</span>
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                fill="none"
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
              >
                <path
                  d="M4 10h12m-5-5 5 5-5 5"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>
          </div>
        </nav>
      </header>

      <div className="mx-auto grid min-h-[calc(100vh-72px)] max-w-[1440px] lg:grid-cols-[minmax(0,1fr)_minmax(480px,0.92fr)]">
        {/* Public SchoolOS identity: never use an unknown school's theme here. */}
        <aside className="relative hidden overflow-hidden bg-[var(--public-navy)] px-8 py-10 text-white lg:flex lg:flex-col xl:px-14 xl:py-12">
          <div aria-hidden="true" className="pointer-events-none absolute -right-28 -top-28 h-[420px] w-[420px] rounded-full border border-white/[0.09]" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -left-36 h-[440px] w-[440px] rounded-full bg-white/[0.035]" />

          <div className="relative z-10">
            <BrandMark inverse />
          </div>

          <div className="relative z-10 my-auto max-w-2xl py-14">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.08] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#E9D2A7]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--public-gold)]" />
              School operations, organised
            </span>
            <h1 className="mt-7 max-w-xl text-4xl font-semibold leading-[1.1] tracking-[-0.04em] text-white xl:text-5xl">
              Welcome back to a more connected way to run your school.
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-7 text-white/75 xl:text-base">
              Sign in to continue to your school workspace. Your academic information,
              people and everyday workflows are brought together in one organised place.
            </p>

            <div className="mt-9 grid gap-3 sm:grid-cols-2">
              {workspaceFeatures.map((feature) => (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-white/15 bg-white/[0.08] p-4 backdrop-blur-sm"
                >
                  <span className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 text-[#E9D2A7]">
                    <FeatureIcon kind={feature.kind} />
                  </span>
                  <h2 className="text-sm font-semibold text-white">{feature.title}</h2>
                  <p className="mt-1.5 text-xs leading-5 text-white/70">{feature.description}</p>
                </div>
              ))}
            </div>

            <p className="mt-5 text-[11px] leading-5 text-white/55">
              The tools available after sign-in depend on your school&apos;s configuration
              and your assigned role.
            </p>
          </div>

          <div className="relative z-10 flex items-center justify-between gap-4 border-t border-white/15 pt-6 text-xs text-white/65">
            <span>Organised school operations. Clearer everyday work.</span>
            <Link to="/" className="font-semibold text-[#E9D2A7] transition hover:text-white hover:underline">
              Visit SchoolOS
            </Link>
          </div>
        </aside>

        <section className="flex min-w-0 flex-col bg-[var(--public-page)]">
          {/* Mobile version of the public brand panel. */}
          <section className="relative mx-3 mt-3 overflow-hidden rounded-2xl bg-[var(--public-navy)] px-5 py-5 text-white sm:mx-6 sm:mt-6 sm:px-7 sm:py-7 lg:hidden">
            <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-16 h-40 w-40 rounded-full border border-white/15" />
            <div aria-hidden="true" className="pointer-events-none absolute -bottom-20 right-20 h-36 w-36 rounded-full bg-white/[0.04]" />
            <div className="relative z-10">
              <BrandMark inverse />
              <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#E9D2A7]">
                School operations, organised
              </p>
              <h1 className="mt-2 max-w-2xl text-xl font-semibold leading-tight tracking-tight sm:text-2xl">
                Welcome back to your school workspace.
              </h1>
              <p className="mt-2 max-w-2xl text-xs leading-5 text-white/75 sm:text-sm sm:leading-6">
                Sign in to access the academic information, people and everyday workflows
                your school has organised in one place.
              </p>
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {workspaceFeatures.map((feature) => (
                  <div
                    key={feature.title}
                    className="flex min-w-0 items-center gap-2 rounded-xl border border-white/15 bg-white/[0.08] px-2.5 py-2"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/15 text-[#E9D2A7]">
                      <FeatureIcon kind={feature.kind} />
                    </span>
                    <span className="min-w-0 text-[10px] font-semibold leading-4 text-white sm:text-xs">
                      {feature.title}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <div className="mx-auto flex w-full max-w-[600px] flex-1 items-center px-4 pb-8 pt-7 sm:px-8 sm:py-10 lg:px-12 xl:px-16">
            <div className="schoolos-login-enter w-full">
              <div className="mb-7 hidden lg:block">
                <BrandMark />
              </div>

              <div className="mb-7">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#EAEFF3] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--public-navy)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--public-gold)]" />
                  Secure sign in
                </span>
                <h2 className="mt-5 text-3xl font-semibold tracking-[-0.04em] text-[var(--public-text)] sm:text-4xl">
                  Sign in to SchoolOS
                </h2>
                <p className="mt-3 max-w-md text-sm leading-6 text-[#718092]">
                  Use the email address and password connected to your school account.
                </p>
              </div>

              <form
                onSubmit={handleSubmit}
                className="rounded-3xl border border-[#E2E6E9] bg-white p-5 shadow-[0_18px_55px_rgba(24,43,61,0.07)] sm:p-8"
              >
                {error && (
                  <div role="alert" className="mb-6 rounded-xl border border-[#F2C7C7] bg-[#FFF3F2] px-4 py-3 text-sm leading-6 text-[#A33131]">
                    {error}
                  </div>
                )}

                <div className="space-y-5">
                  <div>
                    <label htmlFor="email" className="mb-2 block text-sm font-semibold text-[var(--public-text)]">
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
                      className="min-h-12 w-full rounded-xl border border-[#D8DEE3] bg-white px-4 py-3 text-sm text-[var(--public-text)] outline-none transition placeholder:text-[#9AA5AF] hover:border-[#B9C4CC] focus:border-[var(--public-navy)] focus:ring-4 focus:ring-[#173653]/[0.08]"
                    />
                  </div>

                  <div>
                    <label htmlFor="password" className="mb-2 block text-sm font-semibold text-[var(--public-text)]">
                      Password
                    </label>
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
                        className="min-h-12 w-full rounded-xl border border-[#D8DEE3] bg-white px-4 py-3 pr-20 text-sm text-[var(--public-text)] outline-none transition placeholder:text-[#9AA5AF] hover:border-[#B9C4CC] focus:border-[var(--public-navy)] focus:ring-4 focus:ring-[#173653]/[0.08]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((current) => !current)}
                        className="absolute inset-y-0 right-2 my-auto h-9 rounded-lg px-3 text-xs font-semibold text-[var(--public-navy)] transition hover:bg-[#F4F3EF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--public-navy)]"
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
                  className="mt-7 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--public-gold)] px-5 py-3 text-sm font-bold text-[var(--public-navy-deep)] shadow-[0_7px_18px_rgba(23,54,83,0.12)] transition duration-200 hover:-translate-y-0.5 hover:bg-[#C99D50] hover:shadow-[0_10px_22px_rgba(23,54,83,0.16)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--public-navy)] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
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

                <p className="mt-5 text-center text-xs leading-5 text-[#83909C]">
                  Your school&apos;s own branding and permissions are applied after your account is verified.
                </p>

                <div className="mt-5 border-t border-[#E8ECEF] pt-5 text-center">
                  <p className="text-sm text-[#718092]">New to SchoolOS?</p>
                  <Link
                    to="/accept-invitation"
                    className="mt-1 inline-flex items-center justify-center text-sm font-bold text-[var(--public-navy)] underline decoration-[var(--public-gold)] decoration-2 underline-offset-4 transition hover:text-[var(--public-navy-deep)]"
                  >
                    Activate account / I have an invitation code
                  </Link>
                </div>
              </form>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-xs text-[#718092]">
                <Link to="/" className="font-semibold text-[var(--public-navy)] hover:underline">
                  Back to SchoolOS
                </Link>
                <span aria-hidden="true" className="text-[var(--public-gold)]">·</span>
                <span>© {new Date().getFullYear()} SchoolOS</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
