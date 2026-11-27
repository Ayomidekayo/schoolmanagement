import {
  ArrowLeft,
  BookOpen,
  Check,
  Loader2,
  Save,
} from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { useCreateAcademicSubject } from "../../hooks/academic-subject.hooks";

const INPUT_CLASS = `
  mt-1 h-11 w-full
  rounded-xl
  border border-[var(--color-border)]
  bg-[var(--color-surface)]
  px-3
  text-sm
  text-[var(--color-text)]
  outline-none
  transition
  placeholder:text-[var(--color-text-muted)]
  focus:border-[var(--color-primary)]
  focus:ring-2
  focus:ring-[var(--color-primary)]/15
`;

export default function CreateAcademicSubjectPage() {
  const navigate = useNavigate();
  const location = useLocation();

  // Return to the workflow that opened this page. Direct visits still return
  // to the subject catalogue, preserving the original behaviour.
  const requestedReturnTo = new URLSearchParams(location.search).get("returnTo");
  const returnTo = getSafeReturnTo(requestedReturnTo);

  const createMutation = useCreateAcademicSubject();

  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [isCompulsory, setIsCompulsory] = useState(true);
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState("");

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");

    const trimmedName = name.trim();
    const trimmedCode = code.trim().toUpperCase();

    if (!trimmedName) {
      setError("Subject name is required.");
      return;
    }

    if (trimmedName.length < 2) {
      setError("Subject name must be at least 2 characters.");
      return;
    }

    if (!trimmedCode) {
      setError("Subject code is required.");
      return;
    }

    createMutation.mutate(
      {
        name: trimmedName,
        code: trimmedCode,
        description: description.trim() || undefined,
        isCompulsory,
        isActive,
      },
      {
        onSuccess: () => {
          navigate(returnTo, { replace: true });
        },
        onError: (mutationError) => {
          setError(
            mutationError instanceof Error
              ? mutationError.message
              : "Unable to create subject.",
          );
        },
      },
    );
  };

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="
        min-h-full
        bg-[var(--color-background)]
        px-4 py-5
        sm:px-6 sm:py-6
        lg:px-8 lg:py-8
      "
    >
      <div className="mx-auto w-full max-w-4xl">
        {/* HEADER */}
        <div className="flex items-start gap-3">
          <motion.button
            type="button"
            onClick={() => navigate(returnTo)}
            whileTap={{ scale: 0.96 }}
            className="
              mt-0.5
              flex h-10 w-10 shrink-0
              items-center justify-center
              rounded-xl
              border border-[var(--color-border)]
              bg-[var(--color-surface)]
              text-[var(--color-text-muted)]
              shadow-sm
              transition
              hover:bg-[var(--color-primary-soft)]
              hover:text-[var(--color-primary)]
            "
            aria-label="Back to subjects"
          >
            <ArrowLeft className="h-4 w-4" />
          </motion.button>

          <div>
            <p className="
              text-xs font-semibold uppercase
              tracking-[0.16em]
              text-[var(--color-primary)]
            ">
              Academics
            </p>

            <h1 className="
              mt-1
              text-2xl font-bold tracking-tight
              text-[var(--color-text)]
              sm:text-3xl
            ">
              Add Subject
            </h1>

            <p className="
              mt-2
              max-w-2xl
              text-sm leading-6
              text-[var(--color-text-muted)]
            ">
              Create a subject that can later be assigned to
              classes and teachers.
            </p>
          </div>
        </div>

        {/* FORM */}
        <motion.form
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
          onSubmit={handleSubmit}
          className="
            mt-6
            overflow-hidden
            rounded-2xl
            border border-[var(--color-border)]
            bg-[var(--color-surface)]
            shadow-sm
          "
        >
          {/* FORM HEADER */}
          <div className="
            border-b border-[var(--color-border)]
            px-5 py-5
            sm:px-6
          ">
            <div className="flex items-center gap-3">
              <div className="
                flex h-10 w-10
                items-center justify-center
                rounded-xl
                bg-[var(--color-primary-soft)]
                text-[var(--color-primary)]
              ">
                <BookOpen className="h-5 w-5" />
              </div>

              <div>
                <h2 className="
                  text-sm font-semibold
                  text-[var(--color-text)]
                ">
                  Subject Information
                </h2>

                <p className="
                  mt-0.5 text-xs
                  text-[var(--color-text-muted)]
                ">
                  Provide the basic information for this subject.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-6 p-5 sm:p-6">
            {/* NAME + CODE */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Field label="Subject Name" required>
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="e.g. Mathematics"
                  className={INPUT_CLASS}
                  maxLength={150}
                  disabled={createMutation.isPending}
                />
              </Field>

              <Field label="Subject Code" required>
                <input
                  value={code}
                  onChange={(event) =>
                    setCode(event.target.value.toUpperCase())
                  }
                  placeholder="e.g. MAT101"
                  className={`${INPUT_CLASS} uppercase`}
                  maxLength={50}
                  disabled={createMutation.isPending}
                />
              </Field>
            </div>

            {/* DESCRIPTION */}
            <Field label="Description">
              <textarea
                value={description}
                onChange={(event) =>
                  setDescription(event.target.value)
                }
                placeholder="Briefly describe this subject..."
                rows={4}
                maxLength={1000}
                disabled={createMutation.isPending}
                className="
                  mt-1 min-h-28 w-full
                  resize-y
                  rounded-xl
                  border border-[var(--color-border)]
                  bg-[var(--color-surface)]
                  px-3 py-3
                  text-sm
                  leading-6
                  text-[var(--color-text)]
                  outline-none
                  transition
                  placeholder:text-[var(--color-text-muted)]
                  focus:border-[var(--color-primary)]
                  focus:ring-2
                  focus:ring-[var(--color-primary)]/15
                "
              />
            </Field>

            {/* OPTIONS */}
            <div className="
              grid grid-cols-1 gap-3
              sm:grid-cols-2
            ">
              <ToggleCard
                title="Compulsory Subject"
                description="Students are normally required to take this subject."
                checked={isCompulsory}
                onChange={setIsCompulsory}
                disabled={createMutation.isPending}
              />

              <ToggleCard
                title="Active Subject"
                description="Make this subject available for school operations."
                checked={isActive}
                onChange={setIsActive}
                disabled={createMutation.isPending}
              />
            </div>

            {/* ERROR */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="
                  rounded-xl
                  border border-red-500/20
                  bg-red-500/5
                  px-4 py-3
                  text-sm
                  text-red-600
                "
              >
                {error}
              </motion.div>
            )}
          </div>

          {/* ACTIONS */}
          <div className="
            flex flex-col-reverse gap-3
            border-t border-[var(--color-border)]
            px-5 py-4
            sm:flex-row sm:justify-end
            sm:px-6
          ">
            <button
              type="button"
              onClick={() => navigate(returnTo)}
              disabled={createMutation.isPending}
              className="
                h-11 rounded-xl
                border border-[var(--color-border)]
                px-5
                text-sm font-semibold
                text-[var(--color-text-muted)]
                transition
                hover:bg-[var(--color-primary-soft)]
                hover:text-[var(--color-primary)]
                disabled:opacity-50
              "
            >
              Cancel
            </button>

            <motion.button
              type="submit"
              whileTap={{ scale: 0.98 }}
              disabled={createMutation.isPending}
              className="
                inline-flex h-11
                items-center justify-center gap-2
                rounded-xl
                bg-[var(--color-primary)]
                px-5
                text-sm font-semibold
                text-white
                shadow-sm
                transition-all
                hover:opacity-90
                hover:shadow-md
                disabled:cursor-not-allowed
                disabled:opacity-60
              "
            >
              {createMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Create Subject
                </>
              )}
            </motion.button>
          </div>
        </motion.form>
      </div>
    </motion.main>
  );
}

function getSafeReturnTo(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return "/subjects";
  }

  try {
    const destination = new URL(value, window.location.origin);

    if (destination.origin !== window.location.origin) {
      return "/subjects";
    }

    return `${destination.pathname}${destination.search}${destination.hash}`;
  } catch {
    return "/subjects";
  }
}

function Field({
  label,
  required = false,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="
        text-sm font-medium
        text-[var(--color-text)]
      ">
        {label}

        {required && (
          <span className="ml-1 text-red-500">*</span>
        )}
      </span>

      {children}
    </label>
  );
}

function ToggleCard({
  title,
  description,
  checked,
  onChange,
  disabled,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      disabled={disabled}
      className="
        flex w-full items-start gap-3
        rounded-2xl
        border border-[var(--color-border)]
        bg-[var(--color-surface)]
        p-4
        text-left
        transition-all
        hover:border-[var(--color-primary)]/30
        hover:bg-[var(--color-primary-soft)]/20
        disabled:cursor-not-allowed
        disabled:opacity-60
      "
    >
      <span
        className={`
          mt-0.5 flex h-5 w-5 shrink-0
          items-center justify-center
          rounded-md border
          transition
          ${
            checked
              ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white"
              : "border-[var(--color-border)] bg-[var(--color-surface)]"
          }
        `}
      >
        {checked && <Check className="h-3.5 w-3.5" />}
      </span>

      <span className="min-w-0">
        <span className="
          block text-sm font-semibold
          text-[var(--color-text)]
        ">
          {title}
        </span>

        <span className="
          mt-1 block text-xs leading-5
          text-[var(--color-text-muted)]
        ">
          {description}
        </span>
      </span>
    </button>
  );
}