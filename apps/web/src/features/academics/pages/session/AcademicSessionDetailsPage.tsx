import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Edit3,
  GraduationCap,
  Loader2,
  Plus,
  Settings2,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import {
  Link,
  useParams,
} from "react-router-dom";
import {
  motion,
  type Variants,
} from "framer-motion";
import {
  useAcademicSessionById,
  useAcademicSessionTerms,
  useCreateTerm,
  useDeleteTerm,
  useUpdateTerm,
} from "../../hooks/academic-session.hooks";
import { TermForm } from "../../components/term/TermForm";
import type {
  AcademicTerm,
  CreateTermInput,
  TermFormValues,
  UpdateTermInput,
} from "../../types/academic.types";
import TermList from "../../components/term/TermList";
const containerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.05,
    },
  },
};
const itemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 8,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.24,
      ease: "easeOut",
    },
  },
};
function formatDate(
  value: string | null | undefined,
): string {
  if (!value) {
    return "Not set";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Invalid date";
  }
  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}
function StatusBadge({
  current,
  active,
}: {
  current: boolean;
  active: boolean;
}) {
  if (current) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-primary-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--color-primary)]">
        <CheckCircle2 className="h-3.5 w-3.5" />
        Current session
      </span>
    );
  }
  if (active) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
        <span className="h-1.5 w-1.5 rounded-full bg-current" />
        Active
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-500/10 px-3 py-1.5 text-xs font-semibold text-[var(--color-text-muted)]">
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      Inactive
    </span>
  );
}
export function AcademicSessionDetailsPage() {
  const { id = "" } = useParams<{ id: string }>();
  const {
    data: session,
    isLoading: sessionLoading,
    isError: sessionError,
  } = useAcademicSessionById(id);
  const {
    data: terms = [],
    isLoading: termsLoading,
  } = useAcademicSessionTerms(id);
  const createTerm = useCreateTerm();
  const updateTerm = useUpdateTerm();
  const deleteTerm = useDeleteTerm();
  const [showTermForm, setShowTermForm] = useState(false);
  const [editingTerm, setEditingTerm] =
    useState<AcademicTerm | null>(null);
  const [termToDelete, setTermToDelete] =
    useState<AcademicTerm | null>(null);
  if (sessionLoading) {
    return (
      <div className="flex min-h-[520px] items-center justify-center px-4">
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
  if (sessionError || !session) {
    return (
      <div className="mx-auto flex min-h-[520px] w-full max-w-2xl items-center justify-center p-4">
        <div className="w-full rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-500/10 text-red-600 dark:text-red-400">
            <CalendarDays className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-[var(--color-text)]">
            Academic session not found
          </h2>
          <p className="mx-auto mt-1.5 max-w-sm text-sm leading-6 text-[var(--color-text-muted)]">
            This academic session could not be found or may no
            longer be available.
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
  function openCreateTerm() {
    setEditingTerm(null);
    setShowTermForm(true);
  }
  function openEditTerm(term: AcademicTerm) {
    setEditingTerm(term);
    setShowTermForm(true);
  }
  function closeTermForm() {
    setShowTermForm(false);
    setEditingTerm(null);
  }
  /**
   * TermForm returns either a create or update payload.
   *
   * We explicitly construct the correct payload for each
   * mutation instead of passing a union directly to the API.
   */
  function handleTermSubmit(values: TermFormValues) {
  if (editingTerm) {
    const input: UpdateTermInput = {
      name: values.name,
      startDate: values.startDate ?? null,
      endDate: values.endDate ?? null,
      sequence: values.sequence,
      isCurrent: values.isCurrent,
      isActive: values.isActive,
    };
updateTerm.mutate(
  {
    sessionId: id,
    termId: editingTerm.id,
    input,
  },
  {
    onSuccess: closeTermForm,
  },
);

return;
  }
  const input: CreateTermInput = {
    name: values.name,
    startDate: values.startDate,
    endDate: values.endDate,
    sequence: values.sequence,
    isCurrent: values.isCurrent,
    isActive: values.isActive,
  };
  createTerm.mutate(
    {
      sessionId: id,
      input,
    },
    {
      onSuccess: closeTermForm,
    },
  );
}
  function handleDeleteTerm(term: AcademicTerm) {
    setTermToDelete(term);
  }
  function cancelDeleteTerm() {
    if (deleteTerm.isPending) {
      return;
    }
    setTermToDelete(null);
  }
  function confirmDeleteTerm() {
    if (!termToDelete) {
      return;
    }
    deleteTerm.mutate(
      {
        sessionId: id,
        termId: termToDelete.id,
      },
      {
        onSuccess: () => {
          setTermToDelete(null);
        },
      },
    );
  }
  const termCount = terms.length;
  const isTermFormLoading =
    createTerm.isPending || updateTerm.isPending;
  return (
    <>
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="mx-auto w-full max-w-6xl space-y-5 p-4 sm:p-6 lg:p-8"
      >
        {/* =====================================================
            BACK NAVIGATION
        ====================================================== */}
        <motion.div variants={itemVariants}>
          <Link
            to="/academics/sessions"
            className="group inline-flex items-center gap-2 text-sm font-medium text-[var(--color-text-muted)] transition hover:text-[var(--color-primary)]"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] transition group-hover:border-[var(--color-primary)]/30 group-hover:bg-[var(--color-primary-soft)]">
              <ArrowLeft className="h-4 w-4" />
            </span>
            Academic sessions
          </Link>
        </motion.div>
        {/* =====================================================
            SESSION HERO
        ====================================================== */}
        <motion.section
          variants={itemVariants}
          className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm"
        >
          <div className="relative overflow-hidden p-5 sm:p-7">
            <div className="pointer-events-none absolute -right-20 -top-24 h-56 w-56 rounded-full bg-[var(--color-primary-soft)] opacity-60 blur-3xl" />
            <div className="relative">
              <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                {/* Identity */}
                <div className="flex min-w-0 items-start gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-primary-soft)]">
                    <CalendarDays className="h-7 w-7 text-[var(--color-primary)]" />
                  </div>
                  <div className="min-w-0">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--color-primary)]">
                        Academic session
                      </span>
                      <StatusBadge
                        current={session.isCurrent}
                        active={session.isActive}
                      />
                    </div>
                    <h1 className="truncate text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
                      {session.name}
                    </h1>
                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[var(--color-text-muted)]">
                      <span>
                        {formatDate(session.startDate)}
                      </span>
                      <span aria-hidden="true">
                        →
                      </span>
                      <span>
                        {formatDate(session.endDate)}
                      </span>
                      {session.campus && (
                        <>
                          <span
                            className="hidden sm:inline"
                            aria-hidden="true"
                          >
                            •
                          </span>
                          <span>
                            {session.campus.name}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                {/* Action */}
                <Link
                  to={`/academics/sessions/${id}/edit`}
                  className="inline-flex h-10 w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-semibold text-[var(--color-text)] transition hover:border-[var(--color-primary)]/30 hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary)] active:scale-[0.98] sm:w-auto"
                >
                  <Edit3 className="h-4 w-4" />
                  Edit session
                </Link>
              </div>
              {/* Overview stats */}
              <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {/* Start */}
                <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-primary-soft)]/30 p-4">
                  <div className="flex items-center gap-2">
                    <CalendarDays className="h-4 w-4 text-[var(--color-primary)]" />
                    <p className="text-xs font-semibold text-[var(--color-text-muted)]">
                      Start date
                    </p>
                  </div>
                  <p className="mt-2 text-sm font-bold text-[var(--color-text)]">
                    {formatDate(session.startDate)}
                  </p>
                </div>
                {/* End */}
                <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-primary-soft)]/30 p-4">
                  <div className="flex items-center gap-2">
                    <Clock3 className="h-4 w-4 text-[var(--color-primary)]" />
                    <p className="text-xs font-semibold text-[var(--color-text-muted)]">
                      End date
                    </p>
                  </div>
                  <p className="mt-2 text-sm font-bold text-[var(--color-text)]">
                    {formatDate(session.endDate)}
                  </p>
                </div>
                {/* Terms */}
                <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-primary-soft)]/30 p-4">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="h-4 w-4 text-[var(--color-primary)]" />
                    <p className="text-xs font-semibold text-[var(--color-text-muted)]">
                      Academic terms
                    </p>
                  </div>
                  <p className="mt-2 text-sm font-bold text-[var(--color-text)]">
                    {termCount}{" "}
                    {termCount === 1 ? "term" : "terms"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.section>
        {/* =====================================================
            TERM FORM
        ====================================================== */}
        {showTermForm && (
          <motion.section
            variants={itemVariants}
            className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm"
          >
            <div className="border-b border-[var(--color-border)] px-5 py-5 sm:px-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-primary-soft)]">
                      {editingTerm ? (
                        <Edit3 className="h-4 w-4 text-[var(--color-primary)]" />
                      ) : (
                        <Plus className="h-4 w-4 text-[var(--color-primary)]" />
                      )}
                    </div>
                    <h2 className="text-base font-bold text-[var(--color-text)] sm:text-lg">
                      {editingTerm
                        ? "Edit academic term"
                        : "Add academic term"}
                    </h2>
                  </div>
                  <p className="mt-2 text-xs leading-5 text-[var(--color-text-muted)] sm:text-sm">
                    {editingTerm
                      ? "Update the details and status of this academic term."
                      : "Create a term within this academic session and configure its dates."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeTermForm}
                  disabled={isTermFormLoading}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-lg text-[var(--color-text-muted)] transition hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-text)] disabled:cursor-not-allowed disabled:opacity-50"
                  aria-label="Close term form"
                >
                  ×
                </button>
              </div>
            </div>
            <div className="p-5 sm:p-6">
              <TermForm
                term={editingTerm ?? undefined}
                nextSequence={terms.length + 1}
                loading={isTermFormLoading}
                onSubmit={handleTermSubmit}
                onCancel={closeTermForm}
              />
            </div>
          </motion.section>
        )}
        {/* =====================================================
            TERMS
        ====================================================== */}
        <motion.section
          variants={itemVariants}
          className="space-y-4"
        >
          {/* Section heading */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-[var(--color-text)]">
                  Academic terms
                </h2>
                <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-[var(--color-primary-soft)] px-2 text-xs font-bold text-[var(--color-primary)]">
                  {termCount}
                </span>
              </div>
              <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                Manage the academic periods within this session.
              </p>
            </div>
            {!showTermForm && (
              <button
                type="button"
                onClick={openCreateTerm}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 active:scale-[0.98] sm:w-auto"
              >
                <Plus className="h-4 w-4" />
                Add term
              </button>
            )}
          </div>
          {/* Term loading */}
          {termsLoading ? (
            <div className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-primary-soft)]">
                <Loader2 className="h-5 w-5 animate-spin text-[var(--color-primary)]" />
              </div>
              <p className="mt-3 text-sm font-medium text-[var(--color-text-muted)]">
                Loading academic terms...
              </p>
            </div>
          ) : (
            <TermList
              terms={terms}
              onAdd={openCreateTerm}
              onEdit={openEditTerm}
              onDelete={handleDeleteTerm}
            />
          )}
        </motion.section>
        {/* =====================================================
            FOOTER INFORMATION
        ====================================================== */}
        <motion.div
          variants={itemVariants}
          className="flex items-start gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-primary-soft)]/30 p-4"
        >
          <Settings2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" />
          <div>
            <p className="text-sm font-semibold text-[var(--color-text)]">
              Academic calendar
            </p>
            <p className="mt-0.5 text-xs leading-5 text-[var(--color-text-muted)]">
              Keep the session dates and terms aligned with your
              school's official academic calendar.
            </p>
          </div>
        </motion.div>
      </motion.div>
      {/* =====================================================
          DELETE TERM CONFIRMATION
      ====================================================== */}
      {termToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          role="presentation"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !deleteTerm.isPending
            ) {
              cancelDeleteTerm();
            }
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-term-title"
            className="w-full max-w-md rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-xl sm:p-6"
          >
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-500/10 text-red-600 dark:text-red-400">
                <Trash2 className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h2
                  id="delete-term-title"
                  className="text-base font-bold text-[var(--color-text)]"
                >
                  Delete academic term?
                </h2>
                <p className="mt-1.5 text-sm leading-6 text-[var(--color-text-muted)]">
                  Are you sure you want to delete{" "}
                  <span className="font-semibold text-[var(--color-text)]">
                    "{termToDelete.name}"
                  </span>
                  ? This action cannot be undone.
                </p>
              </div>
            </div>
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={cancelDeleteTerm}
                disabled={deleteTerm.isPending}
                className="inline-flex h-10 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-semibold text-[var(--color-text)] transition hover:bg-[var(--color-primary-soft)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteTerm}
                disabled={deleteTerm.isPending}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleteTerm.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="h-4 w-4" />
                    Delete term
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </>
  );
}