import { useMemo, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  RefreshCw,
  Users,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import {
  useAcademicClasses,
  useAcademicTerms,
} from "../hooks/useAcademicPlacement";
import {
  useBulkEnrollStudents,
  useEnrollments,
} from "../hooks/useEnrollments";
import { useSchoolConfiguration } from "../hooks/useSchoolConfiguration";
import type { AcademicClass } from "../api/academic-placement.api";
import type { Enrollment } from "../api/enrollment.api";

const PAGE_SIZE = 100;

export default function BulkEnrollmentPage() {
  const navigate = useNavigate();
  const [classId, setClassId] = useState("");
  const [page, setPage] = useState(1);
  const [selectedStudentIds, setSelectedStudentIds] = useState<Set<string>>(
    () => new Set(),
  );
  const [selectAllEligible, setSelectAllEligible] = useState(false);

  // Resolving this query without a student filter returns the current
  // academic session/period even when there are no current enrollments.
  const {
    data: targetContextData,
    isLoading: targetContextLoading,
    isError: targetContextError,
    error: targetContextQueryError,
    refetch: refetchTargetContext,
  } = useEnrollments({ page: 1, limit: 1 });

  const targetContext = targetContextData?.academicContext;

  const {
    data: terms = [],
    isLoading: termsLoading,
  } = useAcademicTerms(targetContext?.academicSessionId);

  const {
    data: classes = [],
    isLoading: classesLoading,
  } = useAcademicClasses();

  const { data: configuration } = useSchoolConfiguration();

  const currentPeriod = terms.find((term) => term.id === targetContext?.termId);
  const previousPeriod = currentPeriod
    ? terms
        .filter((term) => term.sequence < currentPeriod.sequence)
        .sort((a, b) => b.sequence - a.sequence)[0]
    : undefined;

  const {
    data: sourceData,
    isLoading: sourceLoading,
    isError: sourceError,
    error: sourceQueryError,
    refetch: refetchSource,
  } = useEnrollments(
    {
      academicSessionId: targetContext?.academicSessionId,
      termId: previousPeriod?.id,
      classId,
      includeCompleted: true,
      page,
      limit: PAGE_SIZE,
    },
    Boolean(targetContext?.academicSessionId && previousPeriod?.id && classId),
  );

  const bulkMutation = useBulkEnrollStudents();

  const classOptions = useMemo(
    () =>
      (classes as AcademicClass[])
        .filter((item) => item.isActive)
        .map((item) => ({ id: item.id, name: item.name, code: item.code })),
    [classes],
  );

  // Keep the API result strongly typed so callbacks below infer string IDs
  // instead of falling back to implicit any.
  const enrollments: Enrollment[] = sourceData?.enrollments ?? [];
  const total = sourceData?.total ?? 0;
  const totalPages = sourceData?.totalPages ?? 0;
  const visibleStudentIds = enrollments.map((item) => item.studentId);
  const allVisibleSelected =
    selectAllEligible || (visibleStudentIds.length > 0 &&
    visibleStudentIds.every((id) => selectedStudentIds.has(id)));
  const selectedCount = selectAllEligible ? total : selectedStudentIds.size;

  const selectedClass = classOptions.find((item) => item.id === classId);
  const periodLabel = configuration?.academicPeriodLabel?.trim() || "Academic period";

  function changeClass(nextClassId: string) {
    setClassId(nextClassId);
    setPage(1);
    setSelectedStudentIds(new Set());
    setSelectAllEligible(false);
  }

  function toggleStudent(studentId: string) {
    if (selectAllEligible) return;
    setSelectedStudentIds((current) => {
      const next = new Set(current);
      if (next.has(studentId)) next.delete(studentId);
      else if (next.size < 500) next.add(studentId);
      return next;
    });
  }

  function toggleVisibleStudents() {
    if (selectAllEligible) return;
    setSelectedStudentIds((current) => {
      const next = new Set(current);
      if (allVisibleSelected) {
        visibleStudentIds.forEach((id) => next.delete(id));
      } else {
        for (const id of visibleStudentIds) {
          if (next.size >= 500) break;
          next.add(id);
        }
      }
      return next;
    });
  }

  async function handleBulkEnrollment() {
    if (!classId || !previousPeriod?.id || selectedCount === 0) return;

    try {
      await bulkMutation.mutateAsync({
        sourceTermId: previousPeriod.id,
        classId,
        ...(selectAllEligible
          ? { selectAll: true }
          : { studentIds: [...selectedStudentIds] }),
      });

      setSelectedStudentIds(new Set());
      setSelectAllEligible(false);
      await refetchSource();
    } catch {
      // The mutation hook provides the error toast; retain selection for retry.
    }
  }

  const isBusy =
    targetContextLoading || termsLoading || classesLoading;

  if (isBusy) {
    return (
      <div className="flex min-h-[55vh] items-center justify-center">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-sm text-slate-600 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
          <Loader2 className="h-5 w-5 animate-spin text-[var(--color-primary)]" />
          Preparing bulk re-enrollment…
        </div>
      </div>
    );
  }

  if (targetContextError || !targetContext?.academicSessionId || !targetContext.termId) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
          <h1 className="font-semibold">Current academic period unavailable</h1>
          <p className="mt-2 leading-6">
            {targetContextQueryError instanceof Error
              ? targetContextQueryError.message
              : "Configure the school's active academic session and period before bulk re-enrollment."}
          </p>
          <button
            type="button"
            onClick={() => void refetchTargetContext()}
            className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-lg border border-amber-300 bg-white px-3 font-semibold text-amber-800 dark:border-amber-800 dark:bg-slate-900 dark:text-amber-200"
          >
            <RefreshCw className="h-4 w-4" />
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-[var(--color-background)] pb-10 text-[var(--color-text)]">
      <div className="mx-auto w-full max-w-6xl px-3 py-5 sm:px-6 sm:py-8 lg:px-8">
        <header className="mb-6 flex items-start gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Go back"
            className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="min-w-0">
            <span className="rounded-full bg-[var(--color-primary-soft)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--color-primary)]">
              Academic records
            </span>
            <h1 className="mt-2 text-xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-2xl">
              Bulk student re-enrollment
            </h1>
            <p className="mt-1 max-w-3xl text-sm leading-6 text-slate-500 dark:text-slate-400">
              Select students from the immediately preceding {periodLabel.toLowerCase()} and carry their existing class, section and department placements into the current {periodLabel.toLowerCase()}.
            </p>
          </div>
        </header>

        <section className="mb-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-[var(--color-primary)]/20 bg-[var(--color-primary-soft)] p-4">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-primary)]">
              Destination period
            </p>
            <p className="mt-1 text-base font-bold text-slate-900 dark:text-white">
              {targetContext.termName}
            </p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
              {targetContext.academicSessionName}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Source period
            </p>
            <p className="mt-1 text-base font-bold text-slate-900 dark:text-white">
              {previousPeriod?.name ?? "Not available"}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {previousPeriod
                ? "The previous period in the same academic session"
                : `No earlier ${periodLabel.toLowerCase()} exists in this session.`}
            </p>
          </div>
        </section>

        {!previousPeriod ? (
          <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
            <h2 className="font-semibold">No previous period to carry forward</h2>
            <p className="mt-2 leading-6">
              This bulk action only carries students forward within the same academic session. It does not promote students between classes or sessions. Use the normal placement workflow for first-period enrolments.
            </p>
          </section>
        ) : (
          <>
            <section className="mb-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-5">
              <label
                htmlFor="bulk-enrollment-class"
                className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Select class
              </label>
              <select
                id="bulk-enrollment-class"
                value={classId}
                onChange={(event) => changeClass(event.target.value)}
                className="h-12 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[var(--color-primary)]/15 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                <option value="">Choose a class</option>
                {classOptions.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} ({item.code})
                  </option>
                ))}
              </select>
              <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-slate-400">
                Choose specific students (up to 500) or select everyone in the class. Their individual section and department placements are retained automatically.
              </p>
            </section>

            {classId && (
              <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-col gap-3 border-b border-slate-100 p-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                  <div>
                    <h2 className="font-semibold text-slate-950 dark:text-white">
                      {selectedClass?.name ?? "Selected class"}
                    </h2>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {total} eligible student(s) in the previous period
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[var(--color-primary-soft)] px-3 py-1.5 text-xs font-bold text-[var(--color-primary)]">
                      {selectedCount} selected
                    </span>
                    <button
                      type="button"
                      onClick={handleBulkEnrollment}
                      disabled={
                        selectedCount === 0 ||
                        bulkMutation.isPending ||
                        sourceLoading
                      }
                      className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 text-sm font-semibold text-[var(--color-primary-foreground)] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {bulkMutation.isPending ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <CheckCircle2 className="h-4 w-4" />
                      )}
                      Enroll selected
                    </button>
                  </div>
                </div>

                {sourceError ? (
                  <div className="p-5 text-sm text-rose-700 dark:text-rose-300">
                    <p>{sourceQueryError instanceof Error ? sourceQueryError.message : "Unable to load students from the previous period."}</p>
                    <button
                      type="button"
                      onClick={() => void refetchSource()}
                      className="mt-3 inline-flex min-h-9 items-center gap-2 rounded-lg border border-rose-200 px-3 font-semibold"
                    >
                      <RefreshCw className="h-4 w-4" />
                      Retry
                    </button>
                  </div>
                ) : sourceLoading ? (
                  <div className="flex items-center justify-center gap-2 p-10 text-sm text-slate-500">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading previous-period students…
                  </div>
                ) : enrollments.length === 0 ? (
                  <div className="p-10 text-center">
                    <Users className="mx-auto h-8 w-8 text-slate-300" />
                    <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-200">
                      No active students found
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      There are no eligible placements for this class in {previousPeriod.name}.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-col gap-2 border-b border-slate-100 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between">
                      <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
                        <input
                          type="checkbox"
                          checked={selectAllEligible}
                          onChange={(event) => {
                            setSelectAllEligible(event.target.checked);
                            setSelectedStudentIds(new Set());
                          }}
                          className="h-4 w-4 rounded border-slate-300 text-[var(--color-primary)]"
                        />
                        Select all {total} eligible students across this class
                      </label>
                      {selectAllEligible && (
                        <span className="text-[11px] font-medium text-[var(--color-primary)]">
                          All pages selected. Students already enrolled in the destination period will be skipped.
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-3 border-b border-slate-100 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-950">
                      <input
                        type="checkbox"
                        checked={allVisibleSelected}
                        onChange={toggleVisibleStudents}
                        disabled={selectAllEligible}
                        aria-label="Select all students on this page"
                        className="h-4 w-4 rounded border-slate-300 text-[var(--color-primary)]"
                      />
                      <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        Select all {enrollments.length} students on this page
                      </span>
                    </div>

                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                      {enrollments.map((enrollment: Enrollment) => {
                        const student = enrollment.student;
                        const name = student
                          ? [student.firstName, student.middleName, student.lastName].filter(Boolean).join(" ")
                          : "Student";
                        return (
                          <label
                            key={enrollment.id}
                            className="flex cursor-pointer items-center gap-3 px-4 py-3.5 transition hover:bg-slate-50 dark:hover:bg-slate-950 sm:px-5"
                          >
                            <input
                              type="checkbox"
                              checked={selectAllEligible || selectedStudentIds.has(enrollment.studentId)}
                              disabled={selectAllEligible}
                              onChange={() => toggleStudent(enrollment.studentId)}
                              className="h-4 w-4 shrink-0 rounded border-slate-300 text-[var(--color-primary)]"
                            />
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-sm font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-200">
                              {student?.firstName?.charAt(0)?.toUpperCase() ?? "S"}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-semibold text-slate-900 dark:text-white">
                                {name}
                              </span>
                              <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">
                                {student?.admissionNumber ?? "No admission number"}
                              </span>
                            </span>
                            <span className="hidden text-right text-xs text-slate-500 dark:text-slate-400 sm:block">
                              <span className="block">{enrollment.section?.name ?? "Whole class"}</span>
                              <span className="block">{enrollment.program?.name ?? "No department"}</span>
                            </span>
                          </label>
                        );
                      })}
                    </div>

                    <div className="flex flex-col gap-3 border-t border-slate-100 p-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Page {page} of {totalPages || 1}
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setPage((current) => Math.max(1, current - 1))}
                          disabled={page <= 1 || sourceLoading}
                          className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-xs font-semibold disabled:opacity-40 dark:border-slate-700"
                        >
                          <ChevronLeft className="h-4 w-4" />
                          Previous
                        </button>
                        <button
                          type="button"
                          onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                          disabled={page >= totalPages || sourceLoading}
                          className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-xs font-semibold disabled:opacity-40 dark:border-slate-700"
                        >
                          Next
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </section>
            )}
          </>
        )}

        <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs leading-5 text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
          <strong className="text-slate-700 dark:text-slate-200">Safe re-enrollment:</strong>{" "}
          Previous-period records are never edited. A new enrollment is created for the current period. Students who already have a record in the destination period are skipped and left unchanged. This screen does not promote students to another class.
        </div>
      </div>
    </div>
  );
}
