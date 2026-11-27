import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, CheckCircle2, GraduationCap, LockKeyhole, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { api } from "../../../lib/api";

type ExamTeacherAccessPolicy =
  | "ALL_ACTIVE_TEACHERS"
  | "CLASS_AND_SUBJECT_TEACHERS"
  | "SUBJECT_TEACHERS_ONLY";

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

interface ExamAccessPolicyData {
  policy: ExamTeacherAccessPolicy;
  updatedAt?: string;
}

const POLICY_OPTIONS: Array<{
  value: ExamTeacherAccessPolicy;
  title: string;
  description: string;
  detail: string;
}> = [
  {
    value: "ALL_ACTIVE_TEACHERS",
    title: "All active teachers",
    description: "Any active teacher in this school can prepare examinations for any active class.",
    detail: "Recommended for schools that want teachers to collaborate across classes.",
  },
  {
    value: "CLASS_AND_SUBJECT_TEACHERS",
    title: "Class teachers and subject teachers",
    description: "Only teachers assigned as the class teacher or to at least one subject in the class can manage its examination.",
    detail: "Class teachers can manage all subject papers in their class. Subject teachers can manage only their own subject papers.",
  },
  {
    value: "SUBJECT_TEACHERS_ONLY",
    title: "Subject teachers only",
    description: "Only teachers with an active subject assignment in the class can manage examinations for that class.",
    detail: "Teachers can manage only the examination papers for subjects assigned to them.",
  },
];

const queryKey = ["settings", "exam-teacher-access-policy"] as const;

export default function ExamAccessPolicySettingsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState<ExamTeacherAccessPolicy | null>(null);

  const policyQuery = useQuery({
    queryKey,
    queryFn: async () => {
      const response = await api<ApiResponse<ExamAccessPolicyData>>(
        "/exams/access-policy",
        { method: "GET" },
      );
      return response.data;
    },
    staleTime: 60_000,
  });

  useEffect(() => {
    if (policyQuery.data) setSelected(policyQuery.data.policy);
  }, [policyQuery.data]);

  const currentPolicy = policyQuery.data?.policy;
  const hasChanges = Boolean(selected && currentPolicy && selected !== currentPolicy);

  const saveMutation = useMutation({
    mutationFn: async (policy: ExamTeacherAccessPolicy) =>
      api<ApiResponse<ExamAccessPolicyData>>("/exams/access-policy", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ policy }),
      }),
    onSuccess: async (response) => {
      setSelected(response.data.policy);
      await queryClient.invalidateQueries({ queryKey });
      toast.success(response.message || "Examination access settings saved.");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Unable to save examination access settings.");
    },
  });

  const selectedOption = useMemo(
    () => POLICY_OPTIONS.find((option) => option.value === selected),
    [selected],
  );

  if (policyQuery.isLoading) {
    return (
      <main className="mx-auto w-full max-w-4xl space-y-5 px-3 py-5 sm:px-6 sm:py-7" aria-busy="true">
        <div className="h-4 w-36 animate-pulse rounded bg-[var(--color-primary-soft)]" />
        <div className="h-24 animate-pulse rounded-2xl bg-[var(--color-primary-soft)]/70" />
        <div className="space-y-3">
          {POLICY_OPTIONS.map((option) => (
            <div key={option.value} className="h-28 animate-pulse rounded-2xl bg-[var(--color-primary-soft)]/70" />
          ))}
        </div>
      </main>
    );
  }

  if (policyQuery.isError || !selected) {
    return (
      <main className="mx-auto w-full max-w-xl px-4 py-12 text-center">
        <ShieldCheck className="mx-auto h-10 w-10 text-[var(--color-text-muted)]" />
        <h1 className="mt-4 text-lg font-bold text-[var(--color-text)]">Unable to load examination settings</h1>
        <p className="mt-2 text-sm text-[var(--color-text-muted)]">Refresh the page or check your access to school settings.</p>
        <button type="button" onClick={() => void policyQuery.refetch()} className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--color-primary)] px-5 text-sm font-semibold text-white">Try again</button>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-4xl space-y-5 px-3 py-4 pb-10 sm:space-y-6 sm:px-6 sm:py-7">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex min-h-10 items-center gap-2 rounded-xl text-sm font-semibold text-[var(--color-text-muted)] transition hover:text-[var(--color-primary)]"
      >
        <ArrowLeft size={17} /> Back
      </button>

      <header className="rounded-2xl border p-4 shadow-sm sm:p-6" style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}>
        <div className="flex items-start gap-3 sm:gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)] sm:h-12 sm:w-12">
            <GraduationCap size={23} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-primary)]">School settings · Academics</p>
            <h1 className="mt-1 text-xl font-bold tracking-tight text-[var(--color-text)] sm:text-2xl">Examination access</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--color-text-muted)]">
              Choose which teachers can create and manage examinations. This policy applies to your school and is enforced by the backend.
            </p>
          </div>
        </div>
      </header>

      <section className="space-y-3" aria-labelledby="exam-access-policy-heading">
        <div>
          <h2 id="exam-access-policy-heading" className="text-base font-bold text-[var(--color-text)]">Who can manage examinations?</h2>
          <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">School Owners and School Admins always retain management access.</p>
        </div>

        <div className="space-y-3">
          {POLICY_OPTIONS.map((option) => {
            const active = selected === option.value;
            return (
              <label
                key={option.value}
                className={`flex cursor-pointer gap-3 rounded-2xl border p-4 shadow-sm transition sm:gap-4 sm:p-5 ${active ? "border-[var(--color-primary)] ring-2 ring-[var(--color-primary)]/10" : "hover:border-[var(--color-primary)]/50"}`}
                style={{ background: "var(--color-surface)", borderColor: active ? "var(--color-primary)" : "var(--color-border)" }}
              >
                <input
                  type="radio"
                  name="examTeacherAccessPolicy"
                  value={option.value}
                  checked={active}
                  onChange={() => setSelected(option.value)}
                  className="mt-1 h-4 w-4 shrink-0 accent-[var(--color-primary)]"
                />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-[var(--color-text)]">{option.title}</span>
                    {option.value === "ALL_ACTIVE_TEACHERS" && (
                      <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">Default · Recommended</span>
                    )}
                    {active && <CheckCircle2 size={16} className="ml-auto shrink-0 text-[var(--color-primary)]" />}
                  </span>
                  <span className="mt-2 block text-sm leading-6 text-[var(--color-text-muted)]">{option.description}</span>
                  <span className="mt-2 block text-xs leading-5 text-[var(--color-text-muted)]">{option.detail}</span>
                </span>
              </label>
            );
          })}
        </div>
      </section>

      <div className="flex items-start gap-3 rounded-2xl border p-4" style={{ background: "var(--color-primary-soft)", borderColor: "var(--color-border)" }}>
        <LockKeyhole size={18} className="mt-0.5 shrink-0 text-[var(--color-primary)]" />
        <div>
          <p className="text-sm font-semibold text-[var(--color-text)]">Question-paper access follows the same policy</p>
          <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">
            Teachers can edit only draft examinations with no student attempts. Under restricted policies, subject teachers manage their assigned subject papers; class teachers can manage all subject papers for their assigned class when that option is enabled.
          </p>
        </div>
      </div>

      <footer className="sticky bottom-2 flex flex-col-reverse gap-2 rounded-2xl border p-3 shadow-lg sm:static sm:flex-row sm:items-center sm:justify-between sm:rounded-xl sm:shadow-sm" style={{ background: "var(--color-surface)", borderColor: "var(--color-border)" }}>
        <p className="text-xs text-[var(--color-text-muted)]">{hasChanges ? `Selected: ${selectedOption?.title}` : "Your current policy is saved."}</p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setSelected(currentPolicy ?? "ALL_ACTIVE_TEACHERS")}
            disabled={!hasChanges || saveMutation.isPending}
            className="min-h-11 flex-1 rounded-xl border px-4 text-sm font-semibold text-[var(--color-text)] disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none"
            style={{ borderColor: "var(--color-border)" }}
          >
            Reset
          </button>
          <button
            type="button"
            onClick={() => saveMutation.mutate(selected)}
            disabled={!hasChanges || saveMutation.isPending}
            className="min-h-11 flex-1 rounded-xl bg-[var(--color-primary)] px-5 text-sm font-semibold text-white shadow-sm transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
          >
            {saveMutation.isPending ? "Saving…" : "Save changes"}
          </button>
        </div>
      </footer>
    </main>
  );
}
