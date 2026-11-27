
import { useNavigate } from "react-router-dom";

import { api } from "../../../lib/api";
import { useState, type FormEvent } from "react";

type ProfileForm = {
  phone: string;
  jobTitle: string;
  bio: string;
};

type ProfileResponse = {
  success: boolean;
  message: string;
};

export default function CompleteProfilePage() {
  const navigate = useNavigate();

  const [form, setForm] =
    useState<ProfileForm>({
      phone: "",
      jobTitle: "",
      bio: "",
    });

  const [error, setError] = useState("");

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  function updateField(
    field: keyof ProfileForm,
    value: string,
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setError("");
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setIsSubmitting(true);
    setError("");

    try {
      const response =
        await api<ProfileResponse>(
          "/users/me/profile",
          {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              phone:
                form.phone.trim() || undefined,

              jobTitle:
                form.jobTitle.trim() || undefined,

              bio:
                form.bio.trim() || undefined,
            }),
          },
        );

      if (!response.success) {
        throw new Error(
          response.message ||
            "Unable to update your profile.",
        );
      }

      navigate("/onboarding", {
        replace: true,
      });
    } catch (error) {
      console.error(
        "[PROFILE]",
        error,
      );

      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong while updating your profile.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleSkip() {
    navigate("/onboarding", {
      replace: true,
    });
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto flex min-h-screen max-w-3xl items-center px-4 py-10 sm:px-6 lg:px-8">
        <div className="w-full">
          {/* Header */}
          <div className="mb-8 text-center">
            <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-950 text-lg font-bold text-white">
              S
            </div>

            <p className="text-sm font-semibold text-slate-500">
              One more step
            </p>

            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              Complete your profile
            </h1>

            <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-slate-500 sm:text-base">
              Add a few details to personalize your
              SchoolOS experience. You can also skip
              this step and complete it later.
            </p>
          </div>

          {/* Card */}
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
            <form
              onSubmit={handleSubmit}
              className="p-5 sm:p-8"
            >
              {error && (
                <div
                  role="alert"
                  className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              {/* Progress */}
              <div className="mb-8">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-900">
                    Profile
                  </span>

                  <span className="text-slate-400">
                    1 of 2
                  </span>
                </div>

                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full w-1/2 rounded-full bg-slate-950" />
                </div>
              </div>

              {/* Phone */}
              <div>
                <label
                  htmlFor="phone"
                  className="text-sm font-medium text-slate-700"
                >
                  Phone number
                </label>

                <input
                  id="phone"
                  type="tel"
                  autoComplete="tel"
                  value={form.phone}
                  onChange={(event) =>
                    updateField(
                      "phone",
                      event.target.value,
                    )
                  }
                  placeholder="+234 800 000 0000"
                  className="mt-2 block w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5"
                />

                <p className="mt-1.5 text-xs text-slate-400">
                  Used for important account and
                  school notifications.
                </p>
              </div>

              {/* Job title */}
              <div className="mt-6">
                <label
                  htmlFor="jobTitle"
                  className="text-sm font-medium text-slate-700"
                >
                  Your role
                </label>

                <input
                  id="jobTitle"
                  type="text"
                  value={form.jobTitle}
                  onChange={(event) =>
                    updateField(
                      "jobTitle",
                      event.target.value,
                    )
                  }
                  placeholder="e.g. School Owner, Director, Proprietor"
                  className="mt-2 block w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5"
                />
              </div>

              {/* Bio */}
              <div className="mt-6">
                <label
                  htmlFor="bio"
                  className="text-sm font-medium text-slate-700"
                >
                  Short bio
                  <span className="ml-2 font-normal text-slate-400">
                    Optional
                  </span>
                </label>

                <textarea
                  id="bio"
                  rows={4}
                  maxLength={300}
                  value={form.bio}
                  onChange={(event) =>
                    updateField(
                      "bio",
                      event.target.value,
                    )
                  }
                  placeholder="Tell us a little about yourself..."
                  className="mt-2 block w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5"
                />

                <div className="mt-1.5 flex justify-end text-xs text-slate-400">
                  {form.bio.length}/300
                </div>
              </div>

              {/* Actions */}
              <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                <button
                  type="button"
                  onClick={handleSkip}
                  className="rounded-xl px-5 py-3 text-sm font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-slate-900"
                >
                  Skip for now
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center rounded-xl bg-slate-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      Saving...
                    </>
                  ) : (
                    "Save and continue"
                  )}
                </button>
              </div>
            </form>
          </div>

          <p className="mt-6 text-center text-xs text-slate-400">
            You can update your profile later from
            Settings.
          </p>
        </div>
      </div>
    </main>
  );
}