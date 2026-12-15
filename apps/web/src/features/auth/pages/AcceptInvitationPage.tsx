import {
  useEffect,
  useState,
  type CSSProperties,
  type FormEvent,
} from "react";
import {
  Link,
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import { api } from "../../../lib/api";
import { useAuth } from "../useAuth";

interface SchoolBranding {
  primaryColor: string;
  secondaryColor: string;
  accentColor?: string | null;
}

interface InvitationDetails {
  id: string;
  type:
    | "TEACHER"
    | "STUDENT"
    | "PARENT"
    | "STAFF";
  email: string;
  expiresAt: string;
  firstName: string | null;

  school: {
    id: string;
    name: string;
    slug: string;
    logoUrl: string | null;
    branding: SchoolBranding;
  };

  role: {
    id: string;
    name: string;
  };
}

interface VerifyInvitationResponse {
  success: boolean;
  message: string;
  data: InvitationDetails;
}

// Reuse the exact session contract expected by AuthContext. This keeps
// invitation acceptance aligned with login and avoids inventing session data.
type InvitationAuthSession = Parameters<
  ReturnType<typeof useAuth>["acceptInvitation"]
>[0];

interface InvitationVerificationRequiredResult {
  verificationRequired: true;
  verificationEmailSent: boolean;
  user: {
    id: string;
    email: string;
    firstName: string;
  };
  school: {
    id: string;
    name: string;
    slug: string;
  };
}

type AcceptInvitationResult =
  | InvitationVerificationRequiredResult
  | (InvitationAuthSession & { verificationRequired?: false });

interface AcceptInvitationResponse {
  success: boolean;
  message: string;
  data: AcceptInvitationResult;
}

function isInvitationVerificationRequired(
  data: AcceptInvitationResult,
): data is InvitationVerificationRequiredResult {
  return (
    "verificationRequired" in data &&
    data.verificationRequired === true
  );
}

function formatRole(role: string) {
  return role
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (character) =>
      character.toUpperCase(),
    );
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function isValidHexColor(value: string | null | undefined) {
  return Boolean(
    value &&
      /^#([0-9A-F]{3}){1,2}$/i.test(value),
  );
}

function withAlpha(hex: string, alpha: string) {
  if (!isValidHexColor(hex)) {
    return `rgb(15 23 42 / ${alpha})`;
  }

  const normalized =
    hex.length === 4
      ? hex
          .slice(1)
          .split("")
          .map((char) => char + char)
          .join("")
      : hex.slice(1);

  const red = parseInt(
    normalized.slice(0, 2),
    16,
  );

  const green = parseInt(
    normalized.slice(2, 4),
    16,
  );

  const blue = parseInt(
    normalized.slice(4, 6),
    16,
  );

  return `rgb(${red} ${green} ${blue} / ${alpha})`;
}

export default function AcceptInvitationPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const { acceptInvitation } = useAuth();

  const token = searchParams.get("token");

  const [invitation, setInvitation] =
    useState<InvitationDetails | null>(null);

  const [loading, setLoading] =
    useState(Boolean(token));

  const [invitedEmail, setInvitedEmail] = useState(
    searchParams.get("email") ?? "",
  );

  const [activationCode, setActivationCode] = useState("");

  const [verifyingCode, setVerifyingCode] = useState(false);

  const [accepting, setAccepting] =
    useState(false);

  const [error, setError] = useState("");

  const [password, setPassword] = useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  /*
   * -------------------------------------------------------
   * VERIFY INVITATION
   * -------------------------------------------------------
   */

  useEffect(() => {
    if (!token) {
      setLoading(false);
      setInvitation(null);
      setError("");
      return;
    }

    const invitationToken = token;

    let cancelled = false;

    async function verifyInvitation() {
      try {
        setLoading(true);
        setError("");

        const response =
          await api<VerifyInvitationResponse>(
            `/invitations/verify?token=${encodeURIComponent(
              invitationToken,
            )}`,
            {
              auth: false,
            },
          );

        if (!cancelled) {
          setInvitation(response.data);
        }
      } catch (error) {
        if (!cancelled) {
          setError(
            error instanceof Error
              ? error.message
              : "This invitation is invalid or has expired.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void verifyInvitation();

    return () => {
      cancelled = true;
    };
  }, [token]);

  /*
   * -------------------------------------------------------
   * VERIFY EMAIL + ACTIVATION CODE
   * -------------------------------------------------------
   */

  async function handleVerifyCode(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    const email = invitedEmail.trim().toLowerCase();
    const code = activationCode.trim().toUpperCase();

    if (!email || !code) {
      setError("Enter the email address and activation code from your invitation.");
      return;
    }

    try {
      setVerifyingCode(true);
      setError("");

      const response = await api<VerifyInvitationResponse>(
        "/invitations/verify-code",
        {
          method: "POST",
          auth: false,
          body: { email, code },
        },
      );

      setInvitedEmail(email);
      setActivationCode(code);
      setInvitation(response.data);
    } catch (verificationError) {
      setError(
        verificationError instanceof Error
          ? verificationError.message
          : "The email address or activation code is invalid or has expired.",
      );
    } finally {
      setVerifyingCode(false);
    }
  }

  /*
   * -------------------------------------------------------
   * ACCEPT INVITATION
   * -------------------------------------------------------
   */

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (!token && (!invitedEmail.trim() || !activationCode.trim())) {
      setError("Verify your invitation using your email address and activation code first.");
      return;
    }

    if (password.length < 8) {
      setError(
        "Password must be at least 8 characters.",
      );
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setAccepting(true);
      setError("");

      const response = await api<AcceptInvitationResponse>(
        token ? "/invitations/accept" : "/invitations/accept-code",
        {
          method: "POST",
          auth: false,
          body: token
            ? { token, password }
            : {
                email: invitedEmail.trim().toLowerCase(),
                code: activationCode.trim().toUpperCase(),
                password,
              },
        },
      );

      // Some invitation configurations require email verification first.
      // Preserve that flow and pass the details to the existing check-email page.
      if (isInvitationVerificationRequired(response.data)) {
        navigate("/check-email", {
          replace: true,
          state: {
            email: response.data.user.email,
            firstName: response.data.user.firstName,
            schoolName: response.data.school.name,
            verificationEmailSent:
              response.data.verificationEmailSent,
          },
        });
        return;
      }

      // The normal invitation API returns a complete authenticated session.
      // Keep the existing AuthContext session setup and dashboard navigation.
      acceptInvitation(response.data);

      navigate("/dashboard", {
        replace: true,
      });
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to accept this invitation.",
      );
    } finally {
      setAccepting(false);
    }
  }

  /*
   * -------------------------------------------------------
   * LOADING
   * -------------------------------------------------------
   */

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6">
        <div className="text-center">
          <div className="mx-auto mb-5 h-10 w-10 animate-spin rounded-full border-[3px] border-slate-200 border-t-slate-900" />

          <p className="text-sm font-medium text-slate-700">
            Verifying your invitation...
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Please wait a moment.
          </p>
        </div>
      </div>
    );
  }

  /*
   * -------------------------------------------------------
   * INVALID / EXPIRED INVITATION
   * -------------------------------------------------------
   */

  if (token && error && !invitation) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6 py-12">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-900/5">
          <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-6 w-6"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v4m0 4h.01M10.29 3.86 2.82 17a2 2 0 0 0 1.74 3h14.88a2 2 0 0 0 1.74-3L13.71 3.86a2 2 0 0 0-3.42 0Z"
              />
            </svg>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-950">
            Invitation unavailable
          </h1>

          <p className="mt-3 text-sm leading-6 text-slate-600">
            {error}
          </p>

          <Link
            to="/login"
            className="mt-7 inline-flex w-full items-center justify-center rounded-xl px-4 py-3 text-sm font-semibold text-white transition hover:opacity-90"
            style={{
              backgroundColor: "#0f172a",
            }}
          >
            Go to Sign in
          </Link>
        </div>
      </div>
    );
  }

  if (!invitation) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
        <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/5 sm:p-8">
          <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900 text-white">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-7 w-7">
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path strokeLinecap="round" strokeLinejoin="round" d="m4 7 8 6 8-6" />
            </svg>
          </div>

          <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400">SchoolOS account activation</p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-950">Activate your account</h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Enter the email address the school used to invite you and the one-time activation code sent to that email. We will verify the invitation before taking you to password setup.
          </p>

          {error && (
            <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleVerifyCode} className="mt-6 space-y-5">
            <div>
              <label htmlFor="invitation-email" className="mb-2 block text-sm font-semibold text-slate-800">Invited email address</label>
              <input
                id="invitation-email"
                type="email"
                value={invitedEmail}
                onChange={(event) => setInvitedEmail(event.target.value)}
                autoComplete="email"
                required
                placeholder="name@example.com"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
              />
            </div>

            <div>
              <label htmlFor="invitation-code" className="mb-2 block text-sm font-semibold text-slate-800">Invitation activation code</label>
              <input
                id="invitation-code"
                type="text"
                value={activationCode}
                onChange={(event) => setActivationCode(event.target.value.toUpperCase())}
                autoComplete="one-time-code"
                autoCapitalize="characters"
                spellCheck={false}
                required
                maxLength={19}
                placeholder="ABCD-EFGH-JKLM-NPQR"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3.5 font-mono text-base font-bold tracking-wider text-slate-900 uppercase outline-none transition placeholder:font-sans placeholder:text-sm placeholder:font-normal placeholder:tracking-normal placeholder:normal-case placeholder:text-slate-400 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
              />
              <p className="mt-2 text-xs leading-5 text-slate-500">The code is case-insensitive. You may enter it with or without hyphens.</p>
            </div>

            <button
              type="submit"
              disabled={verifyingCode}
              className="flex w-full items-center justify-center rounded-xl bg-slate-900 px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {verifyingCode ? "Verifying invitation..." : "Verify invitation"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            Already have an account? <Link to="/login" className="font-semibold text-slate-900 underline underline-offset-4">Sign in</Link>
          </p>
        </section>
      </main>
    );
  }

  /*
   * -------------------------------------------------------
   * SCHOOL BRANDING
   * -------------------------------------------------------
   */

  const branding = invitation.school.branding;

  const primaryColor = isValidHexColor(
    branding?.primaryColor,
  )
    ? branding.primaryColor
    : "#0f172a";

  const secondaryColor = isValidHexColor(
    branding?.secondaryColor,
  )
    ? branding.secondaryColor
    : primaryColor;

  const accentColor = isValidHexColor(
    branding?.accentColor,
  )
    ? branding.accentColor!
    : secondaryColor;

  const themeStyle = {
    "--school-primary": primaryColor,
    "--school-secondary": secondaryColor,
    "--school-accent": accentColor,
  } as CSSProperties;

  /*
   * -------------------------------------------------------
   * PASSWORD STRENGTH
   * -------------------------------------------------------
   */

  const passwordStrength =
    password.length === 0
      ? 0
      : password.length < 8
        ? 1
        : password.length < 12
          ? 2
          : 3;

  const strengthLabel =
    passwordStrength === 0
      ? ""
      : passwordStrength === 1
        ? "Weak"
        : passwordStrength === 2
          ? "Good"
          : "Strong";

  /*
   * -------------------------------------------------------
   * INVITATION UI
   * -------------------------------------------------------
   */

  return (
    <main
      style={themeStyle}
      className="relative min-h-screen overflow-hidden bg-slate-50"
    >
      {/* Branded background atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
      >
        <div
          className="absolute -left-32 -top-32 h-96 w-96 rounded-full blur-3xl"
          style={{
            backgroundColor: withAlpha(
              primaryColor,
              "0.10",
            ),
          }}
        />

        <div
          className="absolute -bottom-40 -right-32 h-[28rem] w-[28rem] rounded-full blur-3xl"
          style={{
            backgroundColor: withAlpha(
              secondaryColor,
              "0.08",
            ),
          }}
        />

        <div
          className="absolute left-1/2 top-0 h-64 w-64 -translate-x-1/2 rounded-full blur-3xl"
          style={{
            backgroundColor: withAlpha(
              accentColor,
              "0.04",
            ),
          }}
        />
      </div>

      <div className="relative mx-auto flex min-h-screen w-full max-w-7xl items-center px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid w-full overflow-hidden rounded-[2rem] border border-slate-200/80 bg-white shadow-2xl shadow-slate-900/10 lg:grid-cols-[0.9fr_1.1fr]">
          {/* ------------------------------------------------ */}
          {/* BRAND PANEL                                      */}
          {/* ------------------------------------------------ */}

          <section
            className="relative hidden overflow-hidden p-10 text-white lg:flex lg:min-h-[720px] lg:flex-col lg:justify-between"
            style={{
              backgroundColor: primaryColor,
            }}
          >
            {/* Brand decorative shapes */}
            <div
              aria-hidden="true"
              className="absolute -right-24 -top-24 h-72 w-72 rounded-full border-[60px]"
              style={{
                borderColor: withAlpha(
                  secondaryColor,
                  "0.18",
                ),
              }}
            />

            <div
              aria-hidden="true"
              className="absolute -bottom-32 -left-32 h-80 w-80 rounded-full"
              style={{
                backgroundColor: withAlpha(
                  secondaryColor,
                  "0.10",
                ),
              }}
            />

            <div className="relative">
              {/* Logo */}
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white p-2.5 shadow-lg">
                {invitation.school.logoUrl ? (
                  <img
                    src={invitation.school.logoUrl}
                    alt={`${invitation.school.name} logo`}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <span
                    className="text-xl font-bold"
                    style={{
                      color: primaryColor,
                    }}
                  >
                    {getInitials(
                      invitation.school.name,
                    )}
                  </span>
                )}
              </div>

              <p className="mt-10 text-sm font-medium text-white/70">
                You're invited to join
              </p>

              <h1 className="mt-3 max-w-md text-4xl font-bold leading-tight tracking-tight">
                {invitation.school.name}
              </h1>

              <div
                className="mt-6 h-1 w-16 rounded-full"
                style={{
                  backgroundColor: secondaryColor,
                }}
              />

              <p className="mt-6 max-w-md text-base leading-7 text-white/75">
                Complete your account setup and
                gain access to your personalized
                school experience.
              </p>
            </div>

            {/* Benefits */}
            <div className="relative">
              <div className="space-y-4">
                {[
                  "Secure school account",
                  "Personalized access",
                  "Connected school experience",
                ].map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-3"
                  >
                    <span
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                      style={{
                        backgroundColor:
                          withAlpha(
                            secondaryColor,
                            "0.18",
                          ),
                        color: secondaryColor,
                      }}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        className="h-4 w-4"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="m5 12 4 4L19 6"
                        />
                      </svg>
                    </span>

                    <span className="text-sm text-white/80">
                      {item}
                    </span>
                  </div>
                ))}
              </div>

              <p className="mt-10 text-xs text-white/45">
                Powered by SchoolOS
              </p>
            </div>
          </section>

          {/* ------------------------------------------------ */}
          {/* FORM PANEL                                       */}
          {/* ------------------------------------------------ */}

          <section className="p-5 sm:p-8 lg:p-12">
            {/* Mobile school identity */}
            <div className="mb-8 flex items-center gap-4 lg:hidden">
              <div
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border bg-white p-2 shadow-sm"
                style={{
                  borderColor: withAlpha(
                    primaryColor,
                    "0.20",
                  ),
                }}
              >
                {invitation.school.logoUrl ? (
                  <img
                    src={invitation.school.logoUrl}
                    alt={`${invitation.school.name} logo`}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <span
                    className="font-bold"
                    style={{
                      color: primaryColor,
                    }}
                  >
                    {getInitials(
                      invitation.school.name,
                    )}
                  </span>
                )}
              </div>

              <div className="min-w-0">
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  School
                </p>

                <p className="truncate text-sm font-bold text-slate-900">
                  {invitation.school.name}
                </p>
              </div>
            </div>

            {/* Heading */}
            <div className="mb-8">
              <div
                className="mb-5 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold"
                style={{
                  backgroundColor: withAlpha(
                    primaryColor,
                    "0.08",
                  ),
                  color: primaryColor,
                }}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{
                    backgroundColor: accentColor,
                  }}
                />

                {formatRole(invitation.role.name)}
              </div>

              <h2 className="text-3xl font-bold tracking-tight text-slate-950">
                Activate your account
              </h2>

              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600">
                Hello{" "}
                <span className="font-semibold text-slate-900">
                  {invitation.firstName || "there"}
                </span>
                . Create a password to activate
                your account and get started.
              </p>
            </div>

            {/* Invitation information */}
            <div
              className="mb-8 rounded-2xl border p-5"
              style={{
                borderColor: withAlpha(
                  primaryColor,
                  "0.14",
                ),
                backgroundColor: withAlpha(
                  primaryColor,
                  "0.035",
                ),
              }}
            >
              <div className="space-y-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
                    Invited email
                  </p>

                  <p className="mt-1.5 break-all text-sm font-medium text-slate-900">
                    {invitation.email}
                  </p>
                </div>

                <div className="h-px bg-slate-200/70" />

                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
                      Account type
                    </p>

                    <p className="mt-1.5 text-sm font-medium text-slate-900">
                      {formatRole(invitation.role.name)}
                    </p>
                  </div>

                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                    style={{
                      backgroundColor:
                        withAlpha(
                          secondaryColor,
                          "0.12",
                        ),
                      color: secondaryColor,
                    }}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      className="h-5 w-5"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"
                      />
                      <circle
                        cx="9"
                        cy="7"
                        r="4"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"
                      />
                    </svg>
                  </span>
                </div>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="mb-6 flex gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="mt-0.5 h-5 w-5 shrink-0"
                >
                  <circle
                    cx="12"
                    cy="12"
                    r="9"
                  />
                  <path
                    strokeLinecap="round"
                    d="M12 8v4"
                  />
                  <path
                    strokeLinecap="round"
                    d="M12 16h.01"
                  />
                </svg>

                <p>{error}</p>
              </div>
            )}

            {/* Form */}
            <form
              onSubmit={handleSubmit}
              className="space-y-6"
            >
              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-semibold text-slate-800"
                >
                  Create password
                </label>

                <div className="relative">
                  <input
                    id="password"
                    type={
                      showPassword
                        ? "text"
                        : "password"
                    }
                    value={password}
                    onChange={(event) =>
                      setPassword(
                        event.target.value,
                      )
                    }
                    minLength={8}
                    required
                    autoComplete="new-password"
                    placeholder="Enter a secure password"
                    className="w-full rounded-xl border bg-white px-4 py-3.5 pr-12 text-sm text-slate-900 outline-none transition placeholder:text-slate-400"
                    style={{
                      borderColor:
                        password.length > 0
                          ? withAlpha(
                              primaryColor,
                              "0.45",
                            )
                          : "#cbd5e1",
                      boxShadow:
                        password.length > 0
                          ? `0 0 0 3px ${withAlpha(
                              primaryColor,
                              "0.08",
                            )}`
                          : undefined,
                    }}
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword(
                        (current) => !current,
                      )
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                    aria-label={
                      showPassword
                        ? "Hide password"
                        : "Show password"
                    }
                  >
                    {showPassword ? (
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        className="h-5 w-5"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M3 3l18 18"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M10.58 10.58a2 2 0 0 0 2.83 2.83"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M9.88 4.24A10.94 10.94 0 0 1 12 4c5 0 8.27 4 9.5 8a11.6 11.6 0 0 1-2.17 3.67M6.61 6.61C4.62 7.97 3.29 10.08 2.5 12c1.23 4 4.5 8 9.5 8 1.61 0 3.05-.41 4.31-1.1"
                        />
                      </svg>
                    ) : (
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        className="h-5 w-5"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z"
                        />
                        <circle
                          cx="12"
                          cy="12"
                          r="2.5"
                        />
                      </svg>
                    )}
                  </button>
                </div>

                {/* Password strength */}
                {password.length > 0 && (
                  <div className="mt-3">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs text-slate-500">
                        Password strength
                      </span>

                      <span
                        className="text-xs font-semibold"
                        style={{
                          color:
                            passwordStrength === 1
                              ? "#dc2626"
                              : passwordStrength === 2
                                ? "#d97706"
                                : primaryColor,
                        }}
                      >
                        {strengthLabel}
                      </span>
                    </div>

                    <div className="flex gap-1.5">
                      {[1, 2, 3].map(
                        (level) => (
                          <div
                            key={level}
                            className="h-1 flex-1 rounded-full bg-slate-200"
                            style={
                              level <=
                              passwordStrength
                                ? {
                                    backgroundColor:
                                      level === 1
                                        ? "#dc2626"
                                        : level ===
                                            2
                                          ? "#d97706"
                                          : primaryColor,
                                  }
                                : undefined
                            }
                          />
                        ),
                      )}
                    </div>
                  </div>
                )}

                <p className="mt-2 text-xs text-slate-500">
                  Use at least 8 characters.
                </p>
              </div>

              {/* Confirm password */}
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-2 block text-sm font-semibold text-slate-800"
                >
                  Confirm password
                </label>

                <div className="relative">
                  <input
                    id="confirmPassword"
                    type={
                      showConfirmPassword
                        ? "text"
                        : "password"
                    }
                    value={confirmPassword}
                    onChange={(event) =>
                      setConfirmPassword(
                        event.target.value,
                      )
                    }
                    minLength={8}
                    required
                    autoComplete="new-password"
                    placeholder="Enter your password again"
                    className="w-full rounded-xl border bg-white px-4 py-3.5 pr-12 text-sm text-slate-900 outline-none transition placeholder:text-slate-400"
                    style={{
                      borderColor:
                        confirmPassword.length > 0
                          ? confirmPassword ===
                            password
                            ? withAlpha(
                                primaryColor,
                                "0.45",
                              )
                            : "#fca5a5"
                          : "#cbd5e1",
                    }}
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword(
                        (current) => !current,
                      )
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                    aria-label={
                      showConfirmPassword
                        ? "Hide password"
                        : "Show password"
                    }
                  >
                    {showConfirmPassword ? (
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        className="h-5 w-5"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M3 3l18 18"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M10.58 10.58a2 2 0 0 0 2.83 2.83"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M9.88 4.24A10.94 10.94 0 0 1 12 4c5 0 8.27 4 9.5 8a11.6 11.6 0 0 1-2.17 3.67M6.61 6.61C4.62 7.97 3.29 10.08 2.5 12c1.23 4 4.5 8 9.5 8 1.61 0 3.05-.41 4.31-1.1"
                        />
                      </svg>
                    ) : (
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        className="h-5 w-5"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z"
                        />
                        <circle
                          cx="12"
                          cy="12"
                          r="2.5"
                        />
                      </svg>
                    )}
                  </button>
                </div>

                {confirmPassword.length > 0 && (
                  <p
                    className="mt-2 text-xs font-medium"
                    style={{
                      color:
                        confirmPassword === password
                          ? primaryColor
                          : "#dc2626",
                    }}
                  >
                    {confirmPassword === password
                      ? "Passwords match."
                      : "Passwords do not match."}
                  </p>
                )}
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={accepting}
                className="group flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-sm font-semibold text-white shadow-lg transition duration-200 hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                style={{
                  backgroundColor: primaryColor,
                  boxShadow: `0 10px 24px ${withAlpha(
                    primaryColor,
                    "0.18",
                  )}`,
                }}
              >
                {accepting ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Activating account...
                  </>
                ) : (
                  <>
                    Activate my account

                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 12h14M13 6l6 6-6 6"
                      />
                    </svg>
                  </>
                )}
              </button>
            </form>

            {/* Footer */}
            <div className="mt-8 border-t border-slate-100 pt-6 text-center">
              <p className="text-xs leading-5 text-slate-500">
                By accepting this invitation, you
                agree to create your account for{" "}
                <span className="font-medium text-slate-700">
                  {invitation.school.name}
                </span>
                .
              </p>

              <p className="mt-3 text-[11px] text-slate-400">
                Powered by{" "}
                <span className="font-semibold text-slate-500">
                  SchoolOS
                </span>
              </p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}