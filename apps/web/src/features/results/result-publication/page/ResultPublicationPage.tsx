import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  GraduationCap,
  Layers3,
  LoaderCircle,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Users,
  XCircle,
} from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

import AcademicContextSelector from "../../../academic-context/components/AcademicContextSelector";
import { useAcademicContext } from "../../../academic-context/AcademicContextProvider";
import {
  useAcademicClasses,
  useAcademicClassById,
} from "../../../academics/hooks/academic-class.hooks";
import { useAcademicSections } from "../../../academics/hooks/academic-section.hooks";
import { useClassSubjects } from "../../../academics/hooks/class-subject.hooks";
import { api } from "../../../../lib/api";
import type {
  ApiResponse,
  ClassSubjectOption,
} from "../../result-entry/types/result-entry.types";

interface PublicationBatch {
  id: string;
  scope: "SUBJECT" | "TERM";
  status: "SUBMITTED" | "APPROVED" | "REJECTED" | "PUBLISHED";
  academicSession: { id: string; name: string };
  term: { id: string; name: string };
  class: { id: string; name: string };
  classSubject: { id: string; subjectName: string; subjectCode: string } | null;
  itemCount: number;
  submittedById: string;
  reviewedById: string | null;
  publishedById: string | null;
  submittedAt: string;
  reviewedAt: string | null;
  publishedAt: string | null;
  submissionNote: string | null;
  reviewNote: string | null;
  publicationNote: string | null;
}

interface PublicationList {
  items: PublicationBatch[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
}

type BatchAction = "APPROVE" | "REJECT" | "PUBLISH";
type PublicationScope = "" | "SUBJECT" | "TERM";

const PAGE_SIZE = 10;

const cardStyle = {
  backgroundColor: "var(--color-surface, #fff)",
  borderColor: "var(--color-border, #e2e8f0)",
} as const;

const inputStyle = {
  backgroundColor: "var(--color-surface, #fff)",
  borderColor: "var(--color-border, #cbd5e1)",
  color: "var(--color-text, #0f172a)",
} as const;

const inputClass =
  "mt-1 w-full min-w-0 rounded-xl border px-3 py-2.5 text-sm outline-none transition focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[var(--color-primary-soft)] disabled:cursor-not-allowed disabled:opacity-60";

const primaryClass =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50";

const secondaryClass =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold text-[var(--color-text)] transition hover:bg-slate-500/5 disabled:cursor-not-allowed disabled:opacity-50";

function statusStyles(status: PublicationBatch["status"]) {
  switch (status) {
    case "SUBMITTED":
      return "bg-amber-500/10 text-amber-700 dark:text-amber-300";
    case "APPROVED":
      return "bg-blue-500/10 text-blue-700 dark:text-blue-300";
    case "REJECTED":
      return "bg-rose-500/10 text-rose-700 dark:text-rose-300";
    case "PUBLISHED":
      return "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
  }
}

function dateLabel(value: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("en-NG", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(date);
}

function StepHeading({
  step,
  title,
  description,
}: {
  step: string;
  title: string;
  description: string;
}) {
  return (
    <div>
      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-primary)]">
        {step}
      </p>
      <h2 className="mt-1 text-base font-bold text-[var(--color-text)]">
        {title}
      </h2>
      <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">
        {description}
      </p>
    </div>
  );
}

export default function ResultPublicationPage() {
  const queryClient = useQueryClient();
  const { academicSessionId, selectedSession, selectedTerm } = useAcademicContext();
  const sessionId = selectedSession?.id ?? academicSessionId ?? "";
  const termId = selectedTerm?.id ?? "";

  // Submission selection follows Result Entry:
  // AcademicClass -> Section/Arm -> ClassSubject (for subject batches).
  const [classSearch, setClassSearch] = useState("");
  const [classPage, setClassPage] = useState(1);
  const [selectedClassId, setSelectedClassId] = useState("");
  const [selectedSectionId, setSelectedSectionId] = useState("");
  const [subjectSearch, setSubjectSearch] = useState("");
  const [subjectPage, setSubjectPage] = useState(1);
  const [classSubjectId, setClassSubjectId] = useState("");
  const [submissionNote, setSubmissionNote] = useState("");

  const [statusFilter, setStatusFilter] = useState("");
  const [scopeFilter, setScopeFilter] = useState<PublicationScope>("");
  const [page, setPage] = useState(1);

  const [action, setAction] = useState<{
    type: BatchAction;
    batch: PublicationBatch;
  } | null>(null);
  const [actionNote, setActionNote] = useState("");
  const [formError, setFormError] = useState("");

  const classesQuery = useAcademicClasses({
    search: classSearch.trim() || undefined,
    isActive: true,
    page: classPage,
    limit: PAGE_SIZE,
  });
  const classOptions = classesQuery.data?.items ?? [];
  const classPagination = classesQuery.data?.pagination;
  const classPageCount = Math.max(1, classPagination?.totalPages ?? 1);
  const selectedClassQuery = useAcademicClassById(selectedClassId);
  const selectedClass =
    selectedClassQuery.data ??
    classOptions.find((item) => item.id === selectedClassId);

  const sectionsQuery = useAcademicSections({
    classId: selectedClassId || undefined,
    isActive: true,
    page: 1,
    limit: 100,
  });
  const sectionOptions = sectionsQuery.data?.items ?? [];
  const selectedSection = sectionOptions.find(
    (section) => section.id === selectedSectionId,
  );

  const classSubjectsQuery = useClassSubjects({
    classId: selectedClassId || undefined,
    search: subjectSearch.trim() || undefined,
    isActive: true,
    page: subjectPage,
    limit: PAGE_SIZE,
  });
  const classSubjects = (classSubjectsQuery.data?.items ?? []) as ClassSubjectOption[];
  const subjectPagination = classSubjectsQuery.data?.pagination;
  const subjectPageCount = Math.max(
    1,
    subjectPagination?.totalPages ?? 1,
  );
  const selectedClassSubject = classSubjects.find(
    (item) => item.id === classSubjectId,
  );

  const sectionContextReady = Boolean(
    selectedClassId && selectedSectionId && selectedSection,
  );

  useEffect(() => {
    setSelectedSectionId("");
    setSubjectSearch("");
    setSubjectPage(1);
    setClassSubjectId("");
    setSubmissionNote("");
  }, [selectedClassId]);

  useEffect(() => {
    setClassSubjectId("");
    setSubjectSearch("");
    setSubjectPage(1);
    setSubmissionNote("");
  }, [selectedSectionId]);

  const listQuery = useQuery({
    queryKey: [
      "results",
      "publication-batches",
      sessionId,
      termId,
      statusFilter,
      scopeFilter,
      page,
    ],
    enabled: Boolean(sessionId && termId),
    queryFn: async () => {
      const params = new URLSearchParams({
        academicSessionId: sessionId,
        termId,
        page: String(page),
        pageSize: "20",
      });
      if (statusFilter) params.set("status", statusFilter);
      if (scopeFilter) params.set("scope", scopeFilter);

      const response = await api<ApiResponse<PublicationList>>(
        `/results/publication?${params.toString()}`,
        { method: "GET" },
      );
      return response.data;
    },
  });

  const submitMutation = useMutation({
    mutationFn: async (scope: "SUBJECT" | "TERM") => {
      if (!sessionId || !termId) {
        throw new Error("Select an academic session and term first.");
      }
      if (!selectedClassId || !selectedSectionId) {
        throw new Error("Select a class and section/arm first.");
      }

      const path =
        scope === "SUBJECT"
          ? "/results/publication/subjects/submit"
          : "/results/publication/terms/submit";

      if (scope === "SUBJECT" && !selectedClassSubject) {
        throw new Error("Select a subject before submitting subject results.");
      }

      const body =
        scope === "SUBJECT"
          ? {
              academicSessionId: sessionId,
              termId,
              classSubjectId: selectedClassSubject!.id,
              ...(submissionNote.trim()
                ? { note: submissionNote.trim() }
                : {}),
            }
          : {
              academicSessionId: sessionId,
              termId,
              classId: selectedClassId,
              ...(submissionNote.trim()
                ? { note: submissionNote.trim() }
                : {}),
            };

      return api<ApiResponse<PublicationBatch>>(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
    },
    onSuccess: async (response) => {
      toast.success(
        response.message || "Result batch submitted for review.",
      );
      setSubmissionNote("");
      await queryClient.invalidateQueries({
        queryKey: ["results", "publication-batches"],
      });
    },
    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to submit results.",
      );
    },
  });

  const actionMutation = useMutation({
    mutationFn: async () => {
      if (!action) throw new Error("Select an action.");
      if (
        action.type === "REJECT" &&
        actionNote.trim().length < 5
      ) {
        throw new Error(
          "Provide a rejection reason of at least 5 characters.",
        );
      }

      const suffix =
        action.type === "APPROVE"
          ? "approve"
          : action.type === "REJECT"
            ? "reject"
            : "publish";
      const body =
        action.type === "REJECT"
          ? { reason: actionNote.trim() }
          : { note: actionNote.trim() || undefined };

      return api<ApiResponse<PublicationBatch>>(
        `/results/publication/${action.batch.id}/${suffix}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        },
      );
    },
    onSuccess: async (response) => {
      toast.success(response.message || "Publication workflow updated.");
      setAction(null);
      setActionNote("");
      setFormError("");
      await queryClient.invalidateQueries({
        queryKey: ["results", "publication-batches"],
      });
    },
    onError: (error) => {
      setFormError(
        error instanceof Error
          ? error.message
          : "Unable to complete this action.",
      );
    },
  });

  const batches = listQuery.data?.items ?? [];
  const totalPages = Math.max(
    1,
    listQuery.data?.pagination.totalPages ?? 1,
  );
  const pendingCount = useMemo(
    () => batches.filter((batch) => batch.status === "SUBMITTED").length,
    [batches],
  );
  const approvedCount = useMemo(
    () => batches.filter((batch) => batch.status === "APPROVED").length,
    [batches],
  );
  const selectedActionTitle =
    action?.type === "APPROVE"
      ? "Approve result batch"
      : action?.type === "REJECT"
        ? "Reject result batch"
        : "Publish result batch";
  const noteRequired = action?.type === "REJECT";

  const canSubmitSubject = Boolean(
    sessionId &&
      termId &&
      selectedClassId &&
      selectedSectionId &&
      selectedClassSubject &&
      !submitMutation.isPending,
  );
  const canSubmitTerm = Boolean(
    sessionId &&
      termId &&
      selectedClassId &&
      selectedSectionId &&
      !submitMutation.isPending,
  );

  return (
    <main className="mx-auto w-full max-w-[1600px] space-y-6 px-3 pb-10 sm:px-6 lg:px-8">
      <div>
        <Link
          to="/results"
          className="inline-flex min-h-9 items-center gap-2 text-xs font-semibold text-[var(--color-text-muted)] transition hover:text-[var(--color-primary)]"
        >
          <ArrowLeft size={15} /> Back to Results
        </Link>
        <div className="mt-3">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--color-primary)]">
            Results Management / Governance
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
            Review & Publication
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--color-text-muted)]">
            Submit calculated results for independent review, manage approval
            decisions and publish approved result batches.
          </p>
        </div>
      </div>

      <section
        className="rounded-2xl border p-4 sm:p-5"
        style={cardStyle}
      >
        <div className="mb-3">
          <h2 className="text-sm font-bold text-[var(--color-text)]">
            Academic period
          </h2>
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">
            Choose the session and term before selecting a class group.
          </p>
        </div>
        <AcademicContextSelector />
      </section>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border p-4" style={cardStyle}>
          <p className="text-xs text-[var(--color-text-muted)]">
            Total publication batches
          </p>
          <p className="mt-2 text-2xl font-bold tabular-nums text-[var(--color-text)]">
            {listQuery.data?.pagination.totalItems ?? "—"}
          </p>
        </div>
        <div className="rounded-2xl border p-4" style={cardStyle}>
          <p className="text-xs text-[var(--color-text-muted)]">
            Awaiting review on this page
          </p>
          <p className="mt-2 text-2xl font-bold tabular-nums text-amber-700 dark:text-amber-300">
            {pendingCount}
          </p>
        </div>
        <div className="rounded-2xl border p-4" style={cardStyle}>
          <p className="text-xs text-[var(--color-text-muted)]">
            Approved, awaiting publication on this page
          </p>
          <p className="mt-2 text-2xl font-bold tabular-nums text-blue-700 dark:text-blue-300">
            {approvedCount}
          </p>
        </div>
      </section>

      {!sessionId || !termId ? (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm text-amber-800 dark:text-amber-300">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold">
              Select an academic session and term
            </p>
            <p className="mt-1 text-xs leading-5">
              Result submission and publication records are specific to an
              academic period.
            </p>
          </div>
        </div>
      ) : (
        <>
          <section
            className="rounded-2xl border p-4 sm:p-5"
            style={cardStyle}
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <StepHeading
                step="Step 1 of 3"
                title="Select a class"
                description="Start with the academic class level, such as JSS 1, JSS 2 or SS 1."
              />
              <div className="relative w-full sm:max-w-xs">
                <Search
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
                />
                <input
                  value={classSearch}
                  onChange={(event) => {
                    setClassSearch(event.target.value);
                    setClassPage(1);
                  }}
                  placeholder="Find a class..."
                  className={`${inputClass} pl-9`}
                  style={inputStyle}
                  aria-label="Search classes"
                />
              </div>
            </div>

            {classesQuery.isLoading ? (
              <div className="flex items-center justify-center gap-2 py-10 text-sm text-[var(--color-text-muted)]">
                <LoaderCircle size={18} className="animate-spin" />
                Loading classes…
              </div>
            ) : classesQuery.isError ? (
              <div className="mt-4 rounded-xl border border-rose-500/20 bg-rose-500/5 p-4 text-xs text-rose-700 dark:text-rose-300">
                Unable to load academic classes.{" "}
                {classesQuery.error instanceof Error
                  ? classesQuery.error.message
                  : "Please refresh and try again."}
              </div>
            ) : classOptions.length === 0 ? (
              <div className="mt-4 rounded-xl border border-dashed p-8 text-center text-xs text-[var(--color-text-muted)]">
                No active classes match your search.
              </div>
            ) : (
              <>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {classOptions.map((academicClass) => {
                    const active = selectedClassId === academicClass.id;
                    return (
                      <button
                        key={academicClass.id}
                        type="button"
                        onClick={() =>
                          setSelectedClassId(academicClass.id)
                        }
                        aria-pressed={active}
                        className={`flex min-h-[104px] items-start justify-between gap-3 rounded-xl border p-4 text-left transition ${
                          active
                            ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)] ring-2 ring-[var(--color-primary)]/10"
                            : "border-[var(--color-border)] hover:border-[var(--color-primary)]/50 hover:bg-[var(--color-surface-muted)]"
                        }`}
                      >
                        <span className="flex min-w-0 items-start gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-surface-muted)] text-[var(--color-primary)]">
                            <GraduationCap size={20} />
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-bold text-[var(--color-text)]">
                              {academicClass.name}
                            </span>
                            <span className="mt-1 block text-[10px] text-[var(--color-text-muted)]">
                              {academicClass.code}
                            </span>
                          </span>
                        </span>
                        {active ? (
                          <CheckCircle2
                            size={18}
                            className="shrink-0 text-[var(--color-primary)]"
                          />
                        ) : (
                          <ChevronRight
                            size={18}
                            className="shrink-0 text-[var(--color-text-muted)]"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-4 flex items-center justify-between gap-3 border-t border-[var(--color-border)] pt-3">
                  <p className="text-[11px] text-[var(--color-text-muted)]">
                    {classPagination?.total ?? classOptions.length} active
                    class(es)
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      className={`${secondaryClass} min-h-8 px-3 py-1.5 text-xs`}
                      disabled={classPage <= 1 || classesQuery.isFetching}
                      onClick={() =>
                        setClassPage((current) => Math.max(1, current - 1))
                      }
                    >
                      Previous
                    </button>
                    <span className="text-[11px] text-[var(--color-text-muted)]">
                      {classPage} / {classPageCount}
                    </span>
                    <button
                      type="button"
                      className={`${secondaryClass} min-h-8 px-3 py-1.5 text-xs`}
                      disabled={
                        classPage >= classPageCount ||
                        classesQuery.isFetching
                      }
                      onClick={() =>
                        setClassPage((current) =>
                          Math.min(classPageCount, current + 1),
                        )
                      }
                    >
                      Next
                    </button>
                  </div>
                </div>
              </>
            )}
          </section>

          {selectedClass && (
            <section
              className="rounded-2xl border p-4 sm:p-5"
              style={cardStyle}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <StepHeading
                  step="Step 2 of 3"
                  title="Choose a section / arm"
                  description={`${selectedClass.name} · Select the arm to establish the class-group context for this submission.`}
                />
                <button
                  type="button"
                  onClick={() => {
                    setSelectedClassId("");
                    setSelectedSectionId("");
                    setClassSubjectId("");
                  }}
                  className={`${secondaryClass} shrink-0`}
                >
                  Change class
                </button>
              </div>

              {sectionsQuery.isLoading ? (
                <div className="flex items-center justify-center gap-2 py-8 text-sm text-[var(--color-text-muted)]">
                  <LoaderCircle size={18} className="animate-spin" />
                  Loading sections…
                </div>
              ) : sectionsQuery.isError ? (
                <div className="mt-4 rounded-xl border border-rose-500/20 bg-rose-500/5 p-4 text-xs text-rose-700 dark:text-rose-300">
                  Unable to load sections for this class.{" "}
                  {sectionsQuery.error instanceof Error
                    ? sectionsQuery.error.message
                    : "Please retry."}
                </div>
              ) : sectionOptions.length === 0 ? (
                <div className="mt-4 rounded-xl border border-dashed p-6 text-center">
                  <Layers3
                    size={24}
                    className="mx-auto text-[var(--color-text-muted)]"
                  />
                  <p className="mt-2 text-sm font-semibold text-[var(--color-text)]">
                    No active sections found
                  </p>
                  <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                    Create or activate the class arms before starting the
                    publication workflow.
                  </p>
                  <Link
                    to={`/classes/sections?classId=${encodeURIComponent(selectedClass.id)}`}
                    className="mt-3 inline-flex items-center text-xs font-semibold text-[var(--color-primary)]"
                  >
                    Manage class sections <ChevronRight size={13} />
                  </Link>
                </div>
              ) : (
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {sectionOptions.map((section) => {
                    const active = selectedSectionId === section.id;
                    return (
                      <button
                        key={section.id}
                        type="button"
                        onClick={() => setSelectedSectionId(section.id)}
                        aria-pressed={active}
                        className={`flex min-h-[96px] items-start justify-between gap-3 rounded-xl border p-4 text-left transition ${
                          active
                            ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)] ring-2 ring-[var(--color-primary)]/10"
                            : "border-[var(--color-border)] hover:border-[var(--color-primary)]/50 hover:bg-[var(--color-surface-muted)]"
                        }`}
                      >
                        <span className="flex min-w-0 items-start gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-surface-muted)] text-[var(--color-primary)]">
                            <Users size={19} />
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-bold text-[var(--color-text)]">
                              {selectedClass.name} {section.name}
                            </span>
                            <span className="mt-1 block text-[10px] text-[var(--color-text-muted)]">
                              Arm {section.code || section.name}
                            </span>
                          </span>
                        </span>
                        {active ? (
                          <CheckCircle2
                            size={18}
                            className="shrink-0 text-[var(--color-primary)]"
                          />
                        ) : (
                          <ChevronRight
                            size={18}
                            className="shrink-0 text-[var(--color-text-muted)]"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {sectionContextReady && selectedClass && (
            <section
              className="rounded-2xl border p-4 sm:p-5"
              style={cardStyle}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <StepHeading
                  step="Step 3 of 3"
                  title="Prepare results for review"
                  description={`${selectedClass.name} · ${selectedSection?.name} · Choose a subject for a subject batch, or submit the overall term results for the class.`}
                />
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSectionId("");
                    setClassSubjectId("");
                  }}
                  className={`${secondaryClass} shrink-0`}
                >
                  Change arm
                </button>
              </div>

              <div className="mt-4 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3">
                <div className="flex items-start gap-2 text-amber-800 dark:text-amber-300">
                  <AlertCircle size={16} className="mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-bold">
                      Important: current publication scope
                    </p>
                    <p className="mt-1 text-[11px] leading-5">
                      The publication API currently creates class-subject
                      batches for the relevant programme cohort across its
                      sections, and term batches for the entire class across
                      all arms. The selected arm helps you follow the same
                      navigation as Result Entry; it is not a separate
                      section-level publication filter.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-[var(--color-text)]">
                      Select a subject
                    </h3>
                    <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                      Subject batches are submitted one class-subject at a
                      time.
                    </p>
                  </div>
                  <div className="relative w-full sm:max-w-xs">
                    <Search
                      size={14}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
                    />
                    <input
                      value={subjectSearch}
                      onChange={(event) => {
                        setSubjectSearch(event.target.value);
                        setSubjectPage(1);
                        setClassSubjectId("");
                      }}
                      placeholder="Search subjects in this class..."
                      className={`${inputClass} pl-9`}
                      style={inputStyle}
                      aria-label="Search class subjects"
                    />
                  </div>
                </div>

                {classSubjectsQuery.isLoading ? (
                  <div className="flex items-center justify-center gap-2 py-8 text-sm text-[var(--color-text-muted)]">
                    <LoaderCircle size={18} className="animate-spin" />
                    Loading class subjects…
                  </div>
                ) : classSubjectsQuery.isError ? (
                  <div className="mt-4 rounded-xl border border-rose-500/20 bg-rose-500/5 p-4 text-xs text-rose-700 dark:text-rose-300">
                    Unable to load subjects.{" "}
                    {classSubjectsQuery.error instanceof Error
                      ? classSubjectsQuery.error.message
                      : "Please retry."}
                  </div>
                ) : classSubjects.length === 0 ? (
                  <div className="mt-4 rounded-xl border border-dashed p-8 text-center text-xs text-[var(--color-text-muted)]">
                    No active subjects are assigned to {selectedClass.name}.
                  </div>
                ) : (
                  <>
                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                      {classSubjects.map((item) => {
                        const active = classSubjectId === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setClassSubjectId(item.id)}
                            aria-pressed={active}
                            className={`flex min-h-[100px] items-start justify-between gap-3 rounded-xl border p-4 text-left transition ${
                              active
                                ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)] ring-2 ring-[var(--color-primary)]/10"
                                : "border-[var(--color-border)] hover:border-[var(--color-primary)]/50 hover:bg-[var(--color-surface-muted)]"
                            }`}
                          >
                            <span className="flex min-w-0 items-start gap-3">
                              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-surface-muted)] text-[var(--color-primary)]">
                                <BookOpen size={19} />
                              </span>
                              <span className="min-w-0">
                                <span className="block truncate text-sm font-bold text-[var(--color-text)]">
                                  {item.subject?.name ?? "Subject"}
                                </span>
                                <span className="mt-1 block text-[10px] text-[var(--color-text-muted)]">
                                  {item.subject?.code ?? "No subject code"}
                                </span>
                                {item.isCompulsory !== undefined && (
                                  <span className="mt-1 block text-[10px] text-[var(--color-text-muted)]">
                                    {item.isCompulsory
                                      ? "Compulsory subject"
                                      : "Elective subject"}
                                  </span>
                                )}
                              </span>
                            </span>
                            {active ? (
                              <CheckCircle2
                                size={18}
                                className="shrink-0 text-[var(--color-primary)]"
                              />
                            ) : (
                              <ChevronRight
                                size={18}
                                className="shrink-0 text-[var(--color-text-muted)]"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-3 border-t border-[var(--color-border)] pt-3">
                      <p className="text-[11px] text-[var(--color-text-muted)]">
                        {subjectPagination?.total ?? classSubjects.length}{" "}
                        subject assignment(s)
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          className={`${secondaryClass} min-h-8 px-3 py-1.5 text-xs`}
                          disabled={
                            subjectPage <= 1 ||
                            classSubjectsQuery.isFetching
                          }
                          onClick={() =>
                            setSubjectPage((current) =>
                              Math.max(1, current - 1),
                            )
                          }
                        >
                          Previous
                        </button>
                        <span className="text-[11px] text-[var(--color-text-muted)]">
                          {subjectPage} / {subjectPageCount}
                        </span>
                        <button
                          type="button"
                          className={`${secondaryClass} min-h-8 px-3 py-1.5 text-xs`}
                          disabled={
                            subjectPage >= subjectPageCount ||
                            classSubjectsQuery.isFetching
                          }
                          onClick={() =>
                            setSubjectPage((current) =>
                              Math.min(subjectPageCount, current + 1),
                            )
                          }
                        >
                          Next
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3 lg:grid-cols-2">
                <article className="flex flex-col rounded-xl border p-4" style={cardStyle}>
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                      <Send size={18} />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-[var(--color-text)]">
                        Subject result submission
                      </h3>
                      <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">
                        Submit the selected subject's calculated draft results
                        for independent review.
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 rounded-lg bg-[var(--color-surface-muted)] p-3 text-[11px] text-[var(--color-text-muted)]">
                    {selectedClassSubject
                      ? `Selected: ${selectedClassSubject.class.name} · ${selectedClassSubject.subject.name}`
                      : "Select a subject above to enable this submission."}
                  </p>
                  <button
                    type="button"
                    onClick={() => submitMutation.mutate("SUBJECT")}
                    disabled={!canSubmitSubject}
                    className={`${primaryClass} mt-4 w-full`}
                  >
                    {submitMutation.isPending ? (
                      <LoaderCircle size={15} className="animate-spin" />
                    ) : (
                      <Send size={15} />
                    )}
                    Submit subject results
                  </button>
                </article>

                <article className="flex flex-col rounded-xl border p-4" style={cardStyle}>
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-surface-muted)] text-[var(--color-primary)]">
                      <ClipboardCheck size={18} />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-[var(--color-text)]">
                        Overall term result submission
                      </h3>
                      <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">
                        Submit the calculated term results for the selected
                        class cohort.
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 rounded-lg bg-[var(--color-surface-muted)] p-3 text-[11px] text-[var(--color-text-muted)]">
                    Class: {selectedClass.name} · All arms are included in this
                    term batch.
                  </p>
                  <button
                    type="button"
                    onClick={() => submitMutation.mutate("TERM")}
                    disabled={!canSubmitTerm}
                    className={`${secondaryClass} mt-4 w-full`}
                  >
                    {submitMutation.isPending ? (
                      <LoaderCircle size={15} className="animate-spin" />
                    ) : (
                      <ClipboardCheck size={15} />
                    )}
                    Submit class term results
                  </button>
                </article>
              </div>

              <div className="mt-4">
                <label
                  htmlFor="publication-submission-note"
                  className="block text-sm font-semibold text-[var(--color-text)]"
                >
                  Submission note{" "}
                  <span className="font-normal text-[var(--color-text-muted)]">
                    (optional)
                  </span>
                </label>
                <textarea
                  id="publication-submission-note"
                  rows={3}
                  maxLength={2000}
                  value={submissionNote}
                  onChange={(event) => setSubmissionNote(event.target.value)}
                  placeholder="Add a note for the reviewer, if necessary..."
                  className={inputClass}
                  style={inputStyle}
                />
                <p className="mt-1 text-right text-[10px] text-[var(--color-text-muted)]">
                  {submissionNote.length}/2000
                </p>
              </div>

              {submitMutation.isError && (
                <p
                  role="alert"
                  className="mt-3 rounded-xl border border-rose-500/20 bg-rose-500/5 p-3 text-xs text-rose-700 dark:text-rose-300"
                >
                  {submitMutation.error instanceof Error
                    ? submitMutation.error.message
                    : "Unable to submit this result batch."}
                </p>
              )}
            </section>
          )}
        </>
      )}

      <section
        className="overflow-hidden rounded-2xl border"
        style={cardStyle}
      >
        <div className="flex flex-col gap-3 border-b border-[var(--color-border)] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-primary)]">
              Governance
            </p>
            <h2 className="mt-1 text-base font-bold text-[var(--color-text)]">
              Publication batches
            </h2>
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              Review submitted records, approve eligible batches, and publish
              approved results. The submitter cannot approve or publish their
              own batch.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void listQuery.refetch()}
            disabled={!sessionId || !termId || listQuery.isFetching}
            className={secondaryClass}
          >
            <RefreshCw
              size={14}
              className={listQuery.isFetching ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 border-b border-[var(--color-border)] p-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="publication-scope"
              className="block text-xs font-semibold text-[var(--color-text)]"
            >
              Batch type
            </label>
            <select
              id="publication-scope"
              value={scopeFilter}
              onChange={(event) => {
                setScopeFilter(event.target.value as PublicationScope);
                setPage(1);
              }}
              className={inputClass}
              style={inputStyle}
            >
              <option value="">All batch types</option>
              <option value="SUBJECT">Subject results</option>
              <option value="TERM">Overall term results</option>
            </select>
          </div>
          <div>
            <label
              htmlFor="publication-status"
              className="block text-xs font-semibold text-[var(--color-text)]"
            >
              Batch status
            </label>
            <select
              id="publication-status"
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value);
                setPage(1);
              }}
              className={inputClass}
              style={inputStyle}
            >
              <option value="">All statuses</option>
              <option value="SUBMITTED">Submitted</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
              <option value="PUBLISHED">Published</option>
            </select>
          </div>
        </div>

        {!sessionId || !termId ? (
          <div className="p-10 text-center text-xs text-[var(--color-text-muted)]">
            Select an academic session and term to view publication records.
          </div>
        ) : listQuery.isLoading ? (
          <div className="p-10 text-center text-sm text-[var(--color-text-muted)]">
            <LoaderCircle
              className="mx-auto mb-2 animate-spin"
              size={22}
            />
            Loading publication batches…
          </div>
        ) : listQuery.isError ? (
          <div className="p-6 text-sm text-rose-600 dark:text-rose-300">
            <p className="font-semibold">
              Unable to load publication batches
            </p>
            <p className="mt-1 text-xs">
              {listQuery.error instanceof Error
                ? listQuery.error.message
                : "Please refresh and try again."}
            </p>
          </div>
        ) : batches.length === 0 ? (
          <div className="p-10 text-center">
            <ShieldCheck
              className="mx-auto h-9 w-9 text-[var(--color-text-muted)]"
            />
            <h3 className="mt-3 text-sm font-bold text-[var(--color-text)]">
              No publication batches found
            </h3>
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              Submitted result batches will appear here for review and
              publication.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[var(--color-border)]">
            {batches.map((batch) => (
              <article key={batch.id} className="p-4 sm:p-5">
                <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-start">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[var(--color-surface-muted)] px-2.5 py-1 text-[10px] font-bold text-[var(--color-text-muted)]">
                        {batch.scope === "SUBJECT"
                          ? "SUBJECT RESULTS"
                          : "TERM RESULTS"}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${statusStyles(batch.status)}`}
                      >
                        {batch.status}
                      </span>
                      <span className="text-[10px] text-[var(--color-text-muted)]">
                        {batch.itemCount} result record(s)
                      </span>
                    </div>
                    <h3 className="mt-2 text-sm font-bold text-[var(--color-text)]">
                      {batch.class.name}
                      {batch.classSubject
                        ? ` · ${batch.classSubject.subjectName}`
                        : " · Overall term results"}
                    </h3>
                    <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                      {batch.academicSession.name} · {batch.term.name}
                    </p>
                    <p className="mt-2 text-[10px] leading-5 text-[var(--color-text-muted)]">
                      Submitted {dateLabel(batch.submittedAt)} · Reviewed{" "}
                      {dateLabel(batch.reviewedAt)} · Published{" "}
                      {dateLabel(batch.publishedAt)}
                    </p>
                    {batch.submissionNote && (
                      <p className="mt-2 text-xs text-[var(--color-text-muted)]">
                        Submission note: {batch.submissionNote}
                      </p>
                    )}
                    {batch.reviewNote && (
                      <p className="mt-2 rounded-lg bg-[var(--color-surface-muted)] p-2.5 text-xs text-[var(--color-text-muted)]">
                        Review note: {batch.reviewNote}
                      </p>
                    )}
                    {batch.publicationNote && (
                      <p className="mt-2 text-xs text-[var(--color-text-muted)]">
                        Publication note: {batch.publicationNote}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-2">
                    {batch.status === "SUBMITTED" && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setAction({ type: "APPROVE", batch });
                            setActionNote("");
                            setFormError("");
                          }}
                          className={secondaryClass}
                        >
                          <CheckCircle2 size={14} />
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setAction({ type: "REJECT", batch });
                            setActionNote("");
                            setFormError("");
                          }}
                          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-rose-500/25 px-4 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-500/5 disabled:opacity-50 dark:text-rose-300"
                        >
                          <XCircle size={14} />
                          Reject
                        </button>
                      </>
                    )}
                    {batch.status === "APPROVED" && (
                      <button
                        type="button"
                        onClick={() => {
                          setAction({ type: "PUBLISH", batch });
                          setActionNote("");
                          setFormError("");
                        }}
                        className={primaryClass}
                      >
                        <Send size={14} />
                        Publish results
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        <div className="flex flex-col gap-3 border-t border-[var(--color-border)] p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[11px] text-[var(--color-text-muted)]">
            {listQuery.data?.pagination.totalItems ?? 0} batch(es) · Page {page}{" "}
            of {totalPages}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((value) => Math.max(1, value - 1))}
              disabled={page <= 1 || listQuery.isFetching}
              className={`${secondaryClass} min-h-8 px-3 py-1.5 text-xs`}
            >
              Previous
            </button>
            <button
              type="button"
              onClick={() =>
                setPage((value) => Math.min(totalPages, value + 1))
              }
              disabled={page >= totalPages || listQuery.isFetching}
              className={`${secondaryClass} min-h-8 px-3 py-1.5 text-xs`}
            >
              Next
            </button>
          </div>
        </div>
      </section>

      {action && (
        <div
          className="fixed inset-0 z-[80] flex items-end justify-center bg-slate-950/55 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="publication-action-title"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !actionMutation.isPending) {
              setAction(null);
            }
          }}
        >
          <div
            className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl border p-5 shadow-2xl sm:rounded-3xl sm:p-6"
            style={cardStyle}
          >
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-primary)]">
              Result governance
            </p>
            <h2
              id="publication-action-title"
              className="mt-1 text-lg font-bold text-[var(--color-text)]"
            >
              {selectedActionTitle}
            </h2>
            <p className="mt-2 text-xs leading-5 text-[var(--color-text-muted)]">
              {action.batch.class.name} · {action.batch.scope} batch ·{" "}
              {action.batch.itemCount} result record(s). The server rechecks
              the batch state and permissions before applying this action.
            </p>

            <label
              className="mt-4 block text-sm font-semibold text-[var(--color-text)]"
              htmlFor="publication-action-note"
            >
              {noteRequired ? "Rejection reason" : "Note (optional)"}
            </label>
            <textarea
              id="publication-action-note"
              rows={4}
              maxLength={2000}
              value={actionNote}
              onChange={(event) => setActionNote(event.target.value)}
              placeholder={
                noteRequired
                  ? "Explain why this batch is being rejected…"
                  : "Add a review or publication note…"
              }
              className={inputClass}
              style={inputStyle}
            />
            {noteRequired && (
              <p className="mt-1 text-[10px] text-[var(--color-text-muted)]">
                Enter at least 5 characters.
              </p>
            )}

            {formError && (
              <p
                role="alert"
                className="mt-2 rounded-lg bg-rose-500/5 p-2.5 text-xs text-rose-700 dark:text-rose-300"
              >
                {formError}
              </p>
            )}

            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setAction(null)}
                disabled={actionMutation.isPending}
                className={secondaryClass}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => actionMutation.mutate()}
                disabled={
                  actionMutation.isPending ||
                  (noteRequired && actionNote.trim().length < 5)
                }
                className={
                  action.type === "REJECT"
                    ? "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
                    : primaryClass
                }
              >
                {actionMutation.isPending && (
                  <LoaderCircle size={15} className="animate-spin" />
                )}
                {action.type === "APPROVE"
                  ? "Approve batch"
                  : action.type === "REJECT"
                    ? "Reject batch"
                    : "Publish batch"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
