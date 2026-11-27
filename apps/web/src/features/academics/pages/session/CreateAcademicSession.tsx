import {
  ArrowLeft,
  CalendarPlus,
  CheckCircle2,
} from "lucide-react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import {
  useCreateAcademicSession,
} from "../../hooks/academic-session.hooks";

import {
  AcademicSessionForm,
} from "../../components/session/AcademicSessionForm";

export function CreateAcademicSessionPage() {
  const navigate = useNavigate();

  const mutation =
    useCreateAcademicSession();

  function handleSubmit(values: any) {
    mutation.mutate(values, {
      onSuccess: (response) => {
        navigate(
          `/academics/sessions/${response.data.id}`,
        );
      },
    });
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 p-4 sm:p-6 lg:p-8">
      {/* Back navigation */}
      <div>
        <Link
          to="/academics/sessions"
          className="group inline-flex items-center gap-2 text-sm font-medium text-[var(--color-text-muted)] transition hover:text-[var(--color-primary)]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] transition group-hover:border-[var(--color-primary)]/30 group-hover:bg-[var(--color-primary-soft)]">
            <ArrowLeft className="h-4 w-4" />
          </span>

          Back to academic sessions
        </Link>
      </div>

      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="mb-2 flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-primary-soft)]">
              <CalendarPlus className="h-4 w-4 text-[var(--color-primary)]" />
            </div>

            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--color-primary)]">
              Academics
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
            Create Academic Session
          </h1>

          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-[var(--color-text-muted)]">
            Set up a new academic year, define its dates and configure
            the session for your school.
          </p>
        </div>

        {/* Status indicator */}
        <div className="inline-flex w-fit items-center gap-2 rounded-full bg-[var(--color-primary-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--color-primary)]">
          <CheckCircle2 className="h-3.5 w-3.5" />
          New session
        </div>
      </div>

      {/* Form card */}
      <section className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
        {/* Card header */}
        <div className="border-b border-[var(--color-border)] px-5 py-5 sm:px-6 sm:py-6">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)]">
              <CalendarPlus className="h-5 w-5 text-[var(--color-primary)]" />
            </div>

            <div>
              <h2 className="text-base font-bold text-[var(--color-text)] sm:text-lg">
                Session details
              </h2>

              <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)] sm:text-sm">
                Enter the basic information for the new academic
                session.
              </p>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="p-5 sm:p-6 lg:p-7">
          <AcademicSessionForm
            loading={mutation.isPending}
            onSubmit={handleSubmit}
            onCancel={() =>
              navigate(
                "/academics/sessions",
              )
            }
          />
        </div>
      </section>

      {/* Information note */}
      <div className="flex items-start gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary-soft)]">
          <CheckCircle2 className="h-4 w-4 text-[var(--color-primary)]" />
        </div>

        <div className="min-w-0">
          <p className="text-sm font-semibold text-[var(--color-text)]">
            Set up your academic calendar carefully
          </p>

          <p className="mt-0.5 text-xs leading-5 text-[var(--color-text-muted)]">
            After creating the session, you can add and manage its
            academic terms from the session details page.
          </p>
        </div>
      </div>
    </div>
  );
}