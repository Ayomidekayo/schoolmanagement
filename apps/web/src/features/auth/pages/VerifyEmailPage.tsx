import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

import { api } from "../../../lib/api";

type VerificationStatus = "ready" | "success" | "error";

interface VerifyEmailResponse {
  success: boolean;
  message: string;
  data?: {
    verified: boolean;
    email: string;
  };
}

export default function VerifyEmailPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const token = searchParams.get("token");
  const flow = searchParams.get("flow");

  const [status, setStatus] = useState<VerificationStatus>(
    token ? "ready" : "error",
  );

  const [message, setMessage] = useState(
    token
      ? "Confirm that you want to verify this email address."
      : "The verification link is missing its token.",
  );

  const [submitting, setSubmitting] = useState(false);

  async function handleVerification() {
    if (!token || submitting) {
      return;
    }

    try {
      setSubmitting(true);
      setMessage("");

      const response = await api<VerifyEmailResponse>(
        "/auth/verify-email",
        {
          method: "POST",
          auth: false,
          body: {
            token,
          },
        },
      );

      if (!response.success) {
        throw new Error(
          response.message || "Email verification failed.",
        );
      }

      setStatus("success");
      setMessage(
        response.message ||
          "Your email address has been verified successfully.",
      );
    } catch (error) {
      setStatus("error");
      setMessage(
        error instanceof Error
          ? error.message
          : "We could not verify your email address.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  function continueAfterVerification() {
    if (flow === "invitation") {
      navigate("/login?verified=1", { replace: true });
      return;
    }

    // Preserve the existing school-registration flow.
    navigate("/complete-profile", { replace: true });
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-10">
          {status === "ready" && (
            <>
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-blue-50">
                <svg
                  className="h-8 w-8 text-blue-600"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 6h16v12H4z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="m4 7 8 6 8-6"
                  />
                </svg>
              </div>

              <h1 className="text-2xl font-bold text-slate-900">
                Verify your email
              </h1>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                {message}
              </p>

              <button
                type="button"
                onClick={handleVerification}
                disabled={submitting || !token}
                className="mt-7 inline-flex w-full items-center justify-center rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting
                  ? "Verifying..."
                  : "Verify Email Address"}
              </button>
            </>
          )}

          {status === "success" && (
            <>
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-green-50">
                <svg
                  className="h-8 w-8 text-green-600"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="m5 13 4 4L19 7"
                  />
                </svg>
              </div>

              <h1 className="text-2xl font-bold text-slate-900">
                Email verified
              </h1>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                {message}
              </p>

              <button
                type="button"
                onClick={continueAfterVerification}
                className="mt-7 inline-flex w-full items-center justify-center rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Continue
              </button>
            </>
          )}

          {status === "error" && (
            <>
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-red-50">
                <svg
                  className="h-8 w-8 text-red-600"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18 18 6M6 6l12 12"
                  />
                </svg>
              </div>

              <h1 className="text-2xl font-bold text-slate-900">
                Verification unsuccessful
              </h1>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                {message}
              </p>

              <div className="mt-8 flex flex-col gap-3">
                <Link
                  to="/check-email"
                  className="inline-flex w-full items-center justify-center rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                >
                  Request another verification email
                </Link>

                <Link
                  to="/login"
                  className="inline-flex w-full items-center justify-center rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Back to login
                </Link>
              </div>
            </>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          SchoolOS
        </p>
      </div>
    </main>
  );
}