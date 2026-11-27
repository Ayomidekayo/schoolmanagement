import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Loader2,
  Pencil,
} from "lucide-react";

import {
  Link,
  useNavigate,
  useParams,
} from "react-router-dom";

import {
  useAcademicSessionById,
  useUpdateAcademicSession,
} from "../../hooks/academic-session.hooks";

import { AcademicSessionForm } from "../../components/session/AcademicSessionForm";

export function EditAcademicSessionPage() {
  const { id = "" } =
    useParams<{ id: string }>();

  const navigate = useNavigate();

  const {
    data: session,
    isLoading,
    isError,
  } = useAcademicSessionById(id);

  const mutation =
    useUpdateAcademicSession();

  if (isLoading) {
    return (
      <div className="flex min-h-[500px] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-primary-soft)]">
            <Loader2 className="h-5 w-5 animate-spin text-[var(--color-primary)]" />
          </div>

          <p className="text-sm font-medium text-[var(--color-text-muted)]">
            Loading academic session...
          </p>
        </div>
      </div>
    );
  }

  if (isError || !session) {
    return (
      <div className="mx-auto flex min-h-[500px] w-full max-w-2xl items-center justify-center p-4">
        <div className="w-full rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-500/10 text-red-600">
            <CalendarDays className="h-6 w-6" />
          </div>

          <h2 className="mt-4 text-lg font-bold text-[var(--color-text)]">
            Academic session not found
          </h2>

          <p className="mx-auto mt-1.5 max-w-sm text-sm leading-6 text-[var(--color-text-muted)]">
            The academic session you are trying to edit could not be found
            or may no longer be available.
          </p>

          <Link
            to="/academics/sessions"
            className="mt-6 inline-flex h-10 items-center justify-center rounded-xl bg-[var(--color-primary)] px-4 text-sm font-semibold text-white transition hover:opacity-90"
          >
            Return to sessions
          </Link>
        </div>
      </div>
    );
  }

  function handleSubmit(values: any) {
    mutation.mutate(
      {
        id,
        input: values,
      },
      {
        onSuccess: () => {
          navigate(
            `/academics/sessions/${id}`,
          );
        },
      },
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 p-4 sm:p-6 lg:p-8">
      {/* Breadcrumb / Back navigation */}
      <div>
        <Link
          to={`/academics/sessions/${id}`}
          className="group inline-flex items-center gap-2 text-sm font-medium text-[var(--color-text-muted)] transition hover:text-[var(--color-primary)]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] transition group-hover:border-[var(--color-primary)]/30 group-hover:bg-[var(--color-primary-soft)]">
            <ArrowLeft className="h-4 w-4" />
          </span>

          Back to session
        </Link>
      </div>

      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="mb-2 flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-primary-soft)]">
              <Pencil className="h-4 w-4 text-[var(--color-primary)]" />
            </div>

            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--color-primary)]">
              Academics
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
            Edit Academic Session
          </h1>

          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-[var(--color-text-muted)]">
            Update the details, dates and status of this academic session.
          </p>
        </div>

        {/* Current session indicator */}
        {session.isCurrent && (
          <div className="inline-flex w-fit items-center gap-2 rounded-full bg-[var(--color-primary-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--color-primary)]">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Current session
          </div>
        )}
      </div>

      {/* Session summary */}
      <section className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
        <div className="border-b border-[var(--color-border)] px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-primary-soft)]">
              <CalendarDays className="h-5 w-5 text-[var(--color-primary)]" />
            </div>

            <div className="min-w-0">
              <p className="text-xs font-medium text-[var(--color-text-muted)]">
                Editing session
              </p>

              <h2 className="truncate text-base font-bold text-[var(--color-text)] sm:text-lg">
                {session.name}
              </h2>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="p-5 sm:p-6 lg:p-7">
          <AcademicSessionForm
            session={session}
            loading={mutation.isPending}
            onSubmit={handleSubmit}
            onCancel={() =>
              navigate(
                `/academics/sessions/${id}`,
              )
            }
          />
        </div>
      </section>

      {/* Bottom helper */}
      <div className="flex items-start gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary-soft)]">
          <CheckCircle2 className="h-4 w-4 text-[var(--color-primary)]" />
        </div>

        <div>
          <p className="text-sm font-semibold text-[var(--color-text)]">
            Keep your academic calendar accurate
          </p>

          <p className="mt-0.5 text-xs leading-5 text-[var(--color-text-muted)]">
            Changes to the academic session may affect terms,
            enrollment and other academic records associated with it.
          </p>
        </div>
      </div>
    </div>
  );
}