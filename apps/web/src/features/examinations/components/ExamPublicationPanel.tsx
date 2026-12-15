
import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  Ban,
  Clock,
  History,
  RotateCcw,
  Send,
  ShieldCheck,
  Undo2,
} from "lucide-react";
import { toast } from "sonner";

import {
  useCreateDraftRevision,
  useExamPublicationHistory,
  usePublishExam,
  useRepublishExam,
  useReturnExamToDraft,
  useWithdrawExam,
} from "../hooks/exam-publication.hooks";

type PublicationStatus =
  | "UNPUBLISHED"
  | "PUBLISHED"
  | "WITHDRAWN";

interface PublicationExam {
  id: string;
  name: string;
  status: string;
  publicationStatus?: PublicationStatus | null;
  publishedAt?: string | null;
  withdrawnAt?: string | null;
  withdrawalReason?: string | null;
  revisionNumber?: number;
  revisionOfId?: string | null;
}

type DialogAction =
  | "WITHDRAW"
  | "REPUBLISH"
  | "RETURN_TO_DRAFT"
  | null;

interface Props {
  exam: PublicationExam;
}

const cardStyle = {
  backgroundColor: "var(--color-surface, #ffffff)",
  borderColor: "var(--color-border, #e2e8f0)",
};

const textStyle = {
  color: "var(--color-text, #0f172a)",
};

const mutedStyle = {
  color: "var(--color-text-muted, #64748b)",
};

const primaryButton =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary,#2563eb)] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50";

const secondaryButton =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition hover:bg-slate-500/5 disabled:cursor-not-allowed disabled:opacity-50";

const dangerButton =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-rose-500/30 px-4 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-500/5 disabled:cursor-not-allowed disabled:opacity-50";

function formatDate(value?: string | null) {
  if (!value) return "Not recorded";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not recorded";

  return date.toLocaleString();
}

function StatusBadge({
  label,
  color,
}: {
  label: string;
  color: string;
}) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide ${color}`}
    >
      {label.replaceAll("_", " ")}
    </span>
  );
}

export default function ExamPublicationPanel({ exam }: Props) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const publicationStatus =
    exam.publicationStatus ??
    (exam.status === "PUBLISHED" ? "PUBLISHED" : "UNPUBLISHED");

  const publishMutation = usePublishExam(exam.id);
  const withdrawMutation = useWithdrawExam(exam.id);
  const republishMutation = useRepublishExam(exam.id);
  const draftMutation = useReturnExamToDraft(exam.id);
  const revisionMutation = useCreateDraftRevision(exam.id);

  const [dialog, setDialog] = useState<DialogAction>(null);
  const [confirmation, setConfirmation] = useState<"PUBLISH" | "REVISION" | null>(null);
  const [reason, setReason] = useState("");
  const [historyOpen, setHistoryOpen] = useState(false);

  const historyQuery = useExamPublicationHistory(
    exam.id,
    historyOpen,
  );

  const isPending =
    publishMutation.isPending ||
    withdrawMutation.isPending ||
    republishMutation.isPending ||
    draftMutation.isPending ||
    revisionMutation.isPending;

  const canPublish =
    exam.status === "DRAFT" &&
    publicationStatus === "UNPUBLISHED";

  const canWithdraw = publicationStatus === "PUBLISHED";

  const canRepublish =
    publicationStatus === "WITHDRAWN" &&
    exam.status !== "DRAFT" &&
    exam.status !== "CANCELLED";

  const canReturnToDraft =
    exam.status !== "DRAFT" &&
    exam.status !== "CANCELLED";

  const canCreateRevision =
    exam.status !== "DRAFT" &&
    exam.status !== "CANCELLED" &&
    (
      publicationStatus === "PUBLISHED" ||
      publicationStatus === "WITHDRAWN" ||
      exam.status === "CLOSED" ||
      exam.status === "PUBLISHED"
    );

  function handlePublish() {
    setConfirmation("PUBLISH");
  }

  function handleRevision() {
    setConfirmation("REVISION");
  }

  async function runConfirmedAction() {
    if (!confirmation) return;

    try {
      if (confirmation === "PUBLISH") {
        await publishMutation.mutateAsync();
      } else {
        const revision = await revisionMutation.mutateAsync();
        const context = searchParams.toString();
        navigate(`/academic/examinations/${revision.id}${context ? `?${context}` : ""}`);
      }
      setConfirmation(null);
    } catch {
      // The mutation displays the server's error message.
    }
  }

  async function submitReasonAction(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    const normalizedReason = reason.trim();

    if (
      dialog === "WITHDRAW" &&
      normalizedReason.length < 8
    ) {
      toast.error(
        "Enter a withdrawal reason of at least 8 characters.",
      );
      return;
    }

    if (
      normalizedReason.length > 0 &&
      normalizedReason.length < 8
    ) {
      toast.error(
        "A supplied reason must contain at least 8 characters.",
      );
      return;
    }

    if (normalizedReason.length > 500) {
      toast.error("The reason cannot exceed 500 characters.");
      return;
    }

    try {
      if (dialog === "WITHDRAW") {
        await withdrawMutation.mutateAsync(normalizedReason);
      } else if (dialog === "REPUBLISH") {
        await republishMutation.mutateAsync(
          normalizedReason || undefined,
        );
      } else if (dialog === "RETURN_TO_DRAFT") {
        await draftMutation.mutateAsync(
          normalizedReason || undefined,
        );
      }

      setDialog(null);
      setReason("");
    } catch {
      // The mutation displays the server's error message.
    }
  }

  const dialogContent = {
    WITHDRAW: {
      title: "Withdraw all published papers",
      description:
        "Students will no longer be able to start any currently published subject paper in this examination. Existing in-progress attempts remain resumable and historical records are preserved.",
      submit: "Withdraw all published papers",
      required: true,
    },
    REPUBLISH: {
      title: "Republish all withdrawn papers",
      description:
        "Restore student access to all currently withdrawn subject papers that pass the publication checks. Existing questions and historical records remain unchanged.",
      submit: "Republish all withdrawn papers",
      required: false,
    },
    RETURN_TO_DRAFT: {
      title: "Return examination to draft",
      description:
        "This will unlock the examination for editing. It can only proceed when no student attempts or result records exist. Otherwise, create a draft revision.",
      submit: "Return to draft",
      required: false,
    },
  } as const;

  return (
    <section
      className="overflow-hidden rounded-2xl border shadow-sm"
      style={cardStyle}
    >
      <div className="flex flex-col gap-4 border-b p-4 sm:p-5"
        style={{ borderColor: "var(--color-border, #e2e8f0)" }}
      >
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft,#eff6ff)] text-[var(--color-primary,#2563eb)]">
            <ShieldCheck size={20} />
          </div>

          <div className="min-w-0">
            <h2 className="text-base font-bold" style={textStyle}>
              Examination publication
            </h2>

            <p className="mt-1 text-xs leading-5" style={mutedStyle}>
              Control student access, manage publication changes and
              preserve a traceable record of every action.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <StatusBadge
            label={exam.status}
            color="bg-blue-500/10 text-blue-700 dark:text-blue-300"
          />

          <StatusBadge
            label={publicationStatus}
            color={
              publicationStatus === "PUBLISHED"
                ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                : publicationStatus === "WITHDRAWN"
                  ? "bg-rose-500/10 text-rose-700 dark:text-rose-300"
                  : "bg-slate-500/10 text-slate-600 dark:text-slate-300"
            }
          />

          {exam.revisionNumber !== undefined && (
            <span className="rounded-full bg-slate-500/10 px-3 py-1.5 text-[10px] font-bold text-slate-600 dark:text-slate-300">
              REVISION {exam.revisionNumber}
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 sm:p-5">
        <div className="rounded-xl bg-[var(--color-surface-muted,#f8fafc)] p-3">
          <p className="text-[10px] font-bold uppercase tracking-wide" style={mutedStyle}>
            Last published
          </p>
          <p className="mt-1 text-sm font-semibold" style={textStyle}>
            {formatDate(exam.publishedAt)}
          </p>
        </div>

        <div className="rounded-xl bg-[var(--color-surface-muted,#f8fafc)] p-3">
          <p className="text-[10px] font-bold uppercase tracking-wide" style={mutedStyle}>
            Last withdrawn
          </p>
          <p className="mt-1 text-sm font-semibold" style={textStyle}>
            {formatDate(exam.withdrawnAt)}
          </p>
        </div>
      </div>

      {publicationStatus === "WITHDRAWN" && exam.withdrawalReason && (
        <div className="mx-4 mb-4 flex items-start gap-2 rounded-xl border border-rose-500/20 bg-rose-500/5 p-3 text-xs sm:mx-5">
          <AlertTriangle size={16} className="mt-0.5 shrink-0 text-rose-600" />

          <div>
            <p className="font-bold text-rose-700 dark:text-rose-300">
              Withdrawal reason
            </p>
            <p className="mt-1 leading-5 text-rose-700/90 dark:text-rose-200/90">
              {exam.withdrawalReason}
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-2 border-t p-4 sm:p-5"
        style={{ borderColor: "var(--color-border, #e2e8f0)" }}
      >
        {canPublish && (
          <button
            type="button"
            onClick={handlePublish}
            disabled={isPending}
            className={primaryButton}
          >
            <Send size={15} />
            {publishMutation.isPending
              ? "Publishing..."
              : "Publish all unpublished papers"}
          </button>
        )}

        {canWithdraw && (
          <button
            type="button"
            onClick={() => setDialog("WITHDRAW")}
            disabled={isPending}
            className={dangerButton}
          >
            <Ban size={15} />
            Withdraw all published papers
          </button>
        )}

        {canRepublish && (
          <button
            type="button"
            onClick={() => setDialog("REPUBLISH")}
            disabled={isPending}
            className={primaryButton}
          >
            <RotateCcw size={15} />
            Republish all withdrawn papers
          </button>
        )}

        {canReturnToDraft && (
          <button
            type="button"
            onClick={() => setDialog("RETURN_TO_DRAFT")}
            disabled={isPending}
            className={secondaryButton}
          >
            <Undo2 size={15} />
            Return to draft
          </button>
        )}

        {canCreateRevision && (
          <button
            type="button"
            onClick={handleRevision}
            disabled={isPending}
            className={secondaryButton}
          >
            <ArrowRight size={15} />
            {revisionMutation.isPending
              ? "Creating revision..."
              : "Create draft revision"}
          </button>
        )}

        <button
          type="button"
          onClick={() => setHistoryOpen((current) => !current)}
          className={`${secondaryButton} sm:ml-auto`}
        >
          <History size={15} />
          {historyOpen ? "Hide history" : "Publication history"}
        </button>
      </div>

      <div className="border-t px-4 py-3 sm:px-5"
        style={{ borderColor: "var(--color-border, #e2e8f0)" }}
      >
        <p className="text-xs leading-5" style={mutedStyle}>
          Publication status controls student access. Examination status
          controls its scheduled lifecycle. Returning an examination to
          draft is blocked by the backend when attempts or results exist;
          use a new revision instead.
        </p>
      </div>

      {historyOpen && (
        <div className="border-t p-4 sm:p-5"
          style={{ borderColor: "var(--color-border, #e2e8f0)" }}
        >
          <div className="mb-4 flex items-center justify-between gap-3">
            <h3 className="text-sm font-bold" style={textStyle}>
              Publication activity
            </h3>

            <button
              type="button"
              onClick={() => void historyQuery.refetch()}
              className="text-xs font-semibold text-[var(--color-primary,#2563eb)]"
            >
              Refresh
            </button>
          </div>

          {historyQuery.isLoading ? (
            <p className="py-5 text-center text-sm" style={mutedStyle}>
              Loading publication history...
            </p>
          ) : historyQuery.isError ? (
            <div className="rounded-xl bg-rose-500/5 p-4 text-sm text-rose-600">
              Unable to load publication history.
              <button
                type="button"
                onClick={() => void historyQuery.refetch()}
                className="ml-2 font-bold underline"
              >
                Try again
              </button>
            </div>
          ) : historyQuery.data?.length ? (
            <div className="space-y-3">
              {historyQuery.data.map((event) => {
                const actor = event.actorMembership?.user;

                const actorName = actor
                  ? `${actor.firstName} ${actor.lastName}`.trim()
                  : "School member";

                return (
                  <article
                    key={event.id}
                    className="flex gap-3 rounded-xl border p-3"
                    style={cardStyle}
                  >
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary-soft,#eff6ff)] text-[var(--color-primary,#2563eb)]">
                      <Clock size={15} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-bold" style={textStyle}>
                          {event.action.replaceAll("_", " ")}
                        </p>

                        <time className="text-[10px]" style={mutedStyle}>
                          {formatDate(event.createdAt)}
                        </time>
                      </div>

                      <p className="mt-1 text-xs" style={mutedStyle}>
                        By {actorName}
                      </p>

                      {event.reason && (
                        <p className="mt-2 text-xs leading-5" style={textStyle}>
                          {event.reason}
                        </p>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <p className="py-5 text-center text-sm" style={mutedStyle}>
              No publication actions have been recorded yet.
            </p>
          )}
        </div>
      )}

      {dialog && (
        <div
          className="fixed inset-0 z-[90] flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isPending) {
              setDialog(null);
              setReason("");
            }
          }}
        >
          <form
            onSubmit={submitReasonAction}
            className="w-full max-w-lg rounded-t-3xl border p-5 shadow-2xl sm:rounded-3xl sm:p-6"
            style={cardStyle}
          >
            <h2 className="text-lg font-bold" style={textStyle}>
              {dialogContent[dialog].title}
            </h2>

            <p className="mt-2 text-sm leading-6" style={mutedStyle}>
              {dialogContent[dialog].description}
            </p>

            <label className="mt-5 block text-sm font-semibold" style={textStyle}>
              Reason
              {dialogContent[dialog].required ? " (required)" : " (optional)"}

              <textarea
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                required={dialogContent[dialog].required}
                minLength={dialogContent[dialog].required ? 8 : undefined}
                maxLength={500}
                rows={4}
                placeholder={
                  dialog === "WITHDRAW"
                    ? "Explain why this examination is being withdrawn..."
                    : "Add an explanation for the publication change..."
                }
                className="mt-2 w-full resize-y rounded-xl border p-3 text-sm outline-none focus:border-[var(--color-primary,#2563eb)] focus:ring-4 focus:ring-[var(--color-primary-soft,#dbeafe)]"
                style={cardStyle}
              />

              <span className="mt-1 block text-right text-[10px]" style={mutedStyle}>
                {reason.length}/500
              </span>
            </label>

            {dialog === "RETURN_TO_DRAFT" && (
              <div className="mt-3 flex items-start gap-2 rounded-xl bg-amber-500/10 p-3 text-xs leading-5 text-amber-700 dark:text-amber-300">
                <AlertTriangle size={16} className="mt-0.5 shrink-0" />
                Existing attempts or result records will prevent this action.
                Use a draft revision when historical records must be preserved.
              </div>
            )}

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={isPending}
                onClick={() => {
                  setDialog(null);
                  setReason("");
                }}
                className={secondaryButton}
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isPending}
                className={
                  dialog === "WITHDRAW"
                    ? dangerButton
                    : primaryButton
                }
              >
                {isPending
                  ? "Processing..."
                  : dialogContent[dialog].submit}
              </button>
            </div>
          </form>
        </div>
      )}

      {confirmation && (
        <div
          className="fixed inset-0 z-[95] flex items-end justify-center bg-slate-950/65 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isPending) setConfirmation(null);
          }}
        >
          <section role="dialog" aria-modal="true" aria-labelledby="publication-confirm-title" className="w-full max-w-md rounded-t-3xl border p-5 shadow-2xl sm:rounded-3xl sm:p-6" style={cardStyle}>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-primary-soft,#eff6ff)] text-[var(--color-primary,#2563eb)]">
              {confirmation === "PUBLISH" ? <Send size={19} /> : <ArrowRight size={19} />}
            </div>
            <h2 id="publication-confirm-title" className="mt-4 text-lg font-bold" style={textStyle}>
              {confirmation === "PUBLISH" ? "Publish all unpublished papers?" : "Create a draft revision?"}
            </h2>
            <p className="mt-2 text-sm leading-6" style={mutedStyle}>
              {confirmation === "PUBLISH"
                ? `Publish all currently unpublished papers in “${exam.name}”? Every selected paper must pass its own readiness checks. Use the subject controls to publish only selected papers.`
                : "A new draft revision will be created. The current examination and its historical student records will remain unchanged."}
            </p>
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button type="button" onClick={() => setConfirmation(null)} disabled={isPending} className={secondaryButton}>Cancel</button>
              <button type="button" onClick={() => void runConfirmedAction()} disabled={isPending} className={primaryButton}>
                {isPending ? "Processing..." : confirmation === "PUBLISH" ? "Publish all unpublished papers" : "Create revision"}
              </button>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}
