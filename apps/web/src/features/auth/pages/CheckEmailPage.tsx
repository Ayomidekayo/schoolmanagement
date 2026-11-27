import { useState, type FormEvent } from "react";
import { Link, useLocation } from "react-router-dom";

import { api } from "../../../lib/api";

interface CheckEmailLocationState {
  email?: string;
  firstName?: string;
  schoolName?: string;
  verificationEmailSent?: boolean;
}

interface ResendVerificationResponse {
  success: boolean;
  message: string;
}

export default function CheckEmailPage() {
  const location = useLocation();

  const pageState = (
    location.state ?? {}
  ) as CheckEmailLocationState;

  const [email, setEmail] = useState(
    pageState.email ?? "",
  );

  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  async function handleResend(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      setError("Enter your email address.");
      return;
    }

    try {
      setSending(true);
      setSubmitted(false);
      setError("");

      const response =
        await api<ResendVerificationResponse>(
          "/auth/resend-verification",
          {
            method: "POST",
            auth: false,
            body: {
              email: normalizedEmail,
            },
          },
        );

      if (!response.success) {
        throw new Error(
          response.message ||
            "Unable to process your request.",
        );
      }

      setSubmitted(true);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to request another verification email.",
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-blue-50">
            <svg
              className="h-8 w-8 text-blue-600"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <rect
                x="3"
                y="5"
                width="18"
                height="14"
                rx="2"
              />
              <path d="m3 7 9 6 9-6" />
            </svg>
          </div>

          <h1 className="text-center text-2xl font-bold text-slate-900">
            Check your email
          </h1>

          <p className="mt-3 text-center text-sm leading-6 text-slate-500">
            {pageState.verificationEmailSent === false
              ? "Your account was created, but we could not submit the verification email. You can request another one below."
              : "SchoolOS has submitted a verification email. Open the message and follow its verification link to activate your account."}
          </p>

          {pageState.schoolName && (
            <p className="mt-3 text-center text-sm font-medium text-slate-700">
              School: {pageState.schoolName}
            </p>
          )}

          <form
            onSubmit={handleResend}
            className="mt-8 space-y-4"
          >
            <div>
              <label
                htmlFor="verification-email"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Email address
              </label>

              <input
                id="verification-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
                placeholder="you@example.com"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
              >
                {error}
              </p>
            )}

            {submitted && (
              <p
                role="status"
                className="rounded-lg bg-green-50 p-3 text-sm leading-6 text-green-700"
              >
                If this email belongs to an account awaiting verification, a new verification email will be sent when eligible. Check your inbox and spam folder.
              </p>
            )}

            <button
              type="submit"
              disabled={sending}
              className="inline-flex w-full items-center justify-center rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {sending
                ? "Requesting..."
                : "Resend verification email"}
            </button>
          </form>

          <p className="mt-6 text-center text-xs leading-5 text-slate-400">
            Check your spam or junk folder if the message does not appear.
          </p>

          <div className="mt-8 border-t border-slate-100 pt-6 text-center">
            <Link
              to="/login"
              className="text-sm font-semibold text-slate-700 hover:text-slate-950"
            >
              Back to sign in
            </Link>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          SchoolOS
        </p>
      </div>
    </main>
  );
}