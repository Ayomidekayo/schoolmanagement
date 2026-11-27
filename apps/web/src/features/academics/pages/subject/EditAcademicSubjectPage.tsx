import {
  ArrowLeft,
  BookOpen,
  Check,
  Loader2,
  Save,
} from "lucide-react";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  useAcademicSubjectById,
  useUpdateAcademicSubject,
} from "../../hooks/academic-subject.hooks";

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
  disabled:cursor-not-allowed
  disabled:opacity-60
`;

export default function EditAcademicSubjectPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const {
    data,
    isLoading,
    isError,
    error: loadError,
  } = useAcademicSubjectById(id ?? "");

  const updateMutation = useUpdateAcademicSubject();

  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [isCompulsory, setIsCompulsory] = useState(true);
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!data) return;

    setName(data.name);
    setCode(data.code);
    setDescription(data.description ?? "");
    setIsCompulsory(data.isCompulsory);
    setIsActive(data.isActive);
  }, [data]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!id) {
      setError("Subject ID is missing.");
      return;
    }

    setError("");

    const trimmedName = name.trim();
    const trimmedCode = code.trim().toUpperCase();

    if (!trimmedName) {
      setError("Subject name is required.");
      return;
    }

    if (!trimmedCode) {
      setError("Subject code is required.");
      return;
    }

    updateMutation.mutate(
      {
        id,
        input: {
          name: trimmedName,
          code: trimmedCode,
          description: description.trim() || null,
          isCompulsory,
          isActive,
        },
      },
      {
        onSuccess: (response) => {
          const subjectId = response.data?.id ?? id;
          navigate(`/subjects/${subjectId}`);
        },
        onError: (mutationError) => {
          setError(
            mutationError instanceof Error
              ? mutationError.message
              : "Unable to update subject.",
          );
        },
      },
    );
  };

  if (!id) {
    return (
      <ErrorState
        message="Subject ID is missing."
        onBack={() => navigate("/subjects")}
      />
    );
  }

  if (isLoading) {
    return <PageLoadingState />;
  }

  if (isError || !data) {
    return (
      <ErrorState
        message={
          loadError instanceof Error
            ? loadError.message
            : "Unable to load this subject."
        }
        onBack={() => navigate("/subjects")}
      />
    );
  }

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
            onClick={() => navigate(`/subjects/${id}`)}
            whileTap={{ scale: 0.96 }}
            className="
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
          >
            <ArrowLeft className="h-4 w-4" />
          </motion.button>

          <div className="min-w-0">
            <p className="
              text-xs font-semibold uppercase
              tracking-[0.16em]
              text-[var(--color-primary)]
            ">
              Academics
            </p>

            <h1 className="
              mt-1 truncate
              text-2xl font-bold tracking-tight
              text-[var(--color-text)]
              sm:text-3xl
            ">
              Edit Subject
            </h1>

            <p className="
              mt-2 text-sm leading-6
              text-[var(--color-text-muted)]
            ">
              Update the information and availability of{" "}
              <span className="font-medium text-[var(--color-text)]">
                {data.name}
              </span>
              .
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
                  Update the subject details below.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-6 p-5 sm:p-6">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Field label="Subject Name" required>
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className={INPUT_CLASS}
                  maxLength={150}
                  disabled={updateMutation.isPending}
                />
              </Field>

              <Field label="Subject Code" required>
                <input
                  value={code}
                  onChange={(event) =>
                    setCode(event.target.value.toUpperCase())
                  }
                  className={`${INPUT_CLASS} uppercase`}
                  maxLength={50}
                  disabled={updateMutation.isPending}
                />
              </Field>
            </div>

            <Field label="Description">
              <textarea
                value={description}
                onChange={(event) =>
                  setDescription(event.target.value)
                }
                rows={4}
                maxLength={1000}
                className="
                  mt-1 min-h-28 w-full
                  resize-y
                  rounded-xl
                  border border-[var(--color-border)]
                  bg-[var(--color-surface)]
                  px-3 py-3
                  text-sm leading-6
                  text-[var(--color-text)]
                  outline-none
                  transition
                  placeholder:text-[var(--color-text-muted)]
                  focus:border-[var(--color-primary)]
                  focus:ring-2
                  focus:ring-[var(--color-primary)]/15
                  disabled:opacity-60
                "
                disabled={updateMutation.isPending}
              />
            </Field>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <ToggleCard
                title="Compulsory Subject"
                description="Students are normally required to take this subject."
                checked={isCompulsory}
                onChange={setIsCompulsory}
                disabled={updateMutation.isPending}
              />

              <ToggleCard
                title="Active Subject"
                description="Inactive subjects remain in history but cannot be used as active options."
                checked={isActive}
                onChange={setIsActive}
                disabled={updateMutation.isPending}
              />
            </div>

            {error && (
              <div className="
                rounded-xl
                border border-red-500/20
                bg-red-500/5
                px-4 py-3
                text-sm text-red-600
              ">
                {error}
              </div>
            )}
          </div>

          <div className="
            flex flex-col-reverse gap-3
            border-t border-[var(--color-border)]
            px-5 py-4
            sm:flex-row sm:justify-end
            sm:px-6
          ">
            <button
              type="button"
              onClick={() => navigate(`/subjects/${id}`)}
              disabled={updateMutation.isPending}
              className="
                h-11 rounded-xl
                border border-[var(--color-border)]
                px-5
                text-sm font-semibold
                text-[var(--color-text-muted)]
                transition
                hover:bg-[var(--color-primary-soft)]
                hover:text-[var(--color-primary)]
              "
            >
              Cancel
            </button>

            <motion.button
              type="submit"
              whileTap={{ scale: 0.98 }}
              disabled={updateMutation.isPending}
              className="
                inline-flex h-11
                items-center justify-center gap-2
                rounded-xl
                bg-[var(--color-primary)]
                px-5
                text-sm font-semibold
                text-white
                shadow-sm
                transition
                hover:opacity-90
                disabled:cursor-not-allowed
                disabled:opacity-60
              "
            >
              {updateMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save Changes
                </>
              )}
            </motion.button>
          </div>
        </motion.form>
      </div>
    </motion.main>
  );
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
        p-4
        text-left
        transition
        hover:border-[var(--color-primary)]/30
        hover:bg-[var(--color-primary-soft)]/20
        disabled:opacity-60
      "
    >
      <span
        className={`
          mt-0.5 flex h-5 w-5 shrink-0
          items-center justify-center
          rounded-md border
          ${
            checked
              ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white"
              : "border-[var(--color-border)]"
          }
        `}
      >
        {checked && <Check className="h-3.5 w-3.5" />}
      </span>

      <span>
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

function PageLoadingState() {
  return (
    <main className="
      min-h-full
      bg-[var(--color-background)]
      px-4 py-5
      sm:px-6 sm:py-6
      lg:px-8 lg:py-8
    ">
      <div className="mx-auto w-full max-w-4xl">
        <div className="
          h-8 w-48
          animate-pulse
          rounded-lg
          bg-[var(--color-primary-soft)]
        " />

        <div className="
          mt-6 h-[500px]
          animate-pulse
          rounded-2xl
          border border-[var(--color-border)]
          bg-[var(--color-surface)]
        " />
      </div>
    </main>
  );
}

function ErrorState({
  message,
  onBack,
}: {
  message: string;
  onBack: () => void;
}) {
  return (
    <main className="
      min-h-full
      bg-[var(--color-background)]
      px-4 py-8
      sm:px-6
    ">
      <div className="
        mx-auto max-w-lg
        rounded-2xl
        border border-red-500/15
        bg-[var(--color-surface)]
        p-8
        text-center
        shadow-sm
      ">
        <h2 className="
          text-lg font-semibold
          text-[var(--color-text)]
        ">
          Unable to load subject
        </h2>

        <p className="
          mt-2 text-sm leading-6
          text-[var(--color-text-muted)]
        ">
          {message}
        </p>

        <button
          type="button"
          onClick={onBack}
          className="
            mt-5 h-10 rounded-xl
            bg-[var(--color-primary)]
            px-4
            text-sm font-semibold text-white
          "
        >
          Back to Subjects
        </button>
      </div>
    </main>
  );
}