import { useEffect, useMemo, useState } from "react";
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
  useAcademicSections,
  useAcademicTerms,
} from "../hooks/useAcademicPlacement";
import {
  useBulkEnrollStudents,
  useEnrollments,
} from "../hooks/useEnrollments";
import { useSchoolConfiguration } from "../hooks/useSchoolConfiguration";
import type {
  AcademicClass,
  AcademicSection,
} from "../api/academic-placement.api";
import type { Enrollment } from "../api/enrollment.api";
import { useBulkEligibleEnrollments } from "../api/bulk-enrollment.api";

const PAGE_SIZE = 100;
const MAX_SELECTED_STUDENTS = 500;

type SelectOption = {
  id: string;
  name: string;
  code?: string;
};

export default function BulkEnrollmentPage() {
  const navigate = useNavigate();
  const [classId, setClassId] = useState("");
  const [sectionId, setSectionId] = useState("");
  const [page, setPage] = useState(1);
  const [selectedStudentIds, setSelectedStudentIds] = useState<Set<string>>(
    () => new Set(),
  );
  const [selectAllEligible, setSelectAllEligible] = useState(false);

  // This request resolves the destination academic period independently of
  // whether the school already has any enrollment records in that period.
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
    isError: termsError,
    error: termsQueryError,
    refetch: refetchTerms,
  } = useAcademicTerms(targetContext?.academicSessionId);

  const {
    data: classes = [],
    isLoading: classesLoading,
    isError: classesError,
    error: classesQueryError,
    refetch: refetchClasses,
  } = useAcademicClasses();

  const {
    data: configuration,
    isLoading: configurationLoading,
  } = useSchoolConfiguration();

  // Preserve legacy behaviour when section configuration is unavailable.
  // The backend remains authoritative and validates all section selections.
  const sectionsEnabled =
    (configuration as
      | (typeof configuration & { sectionEnabled?: boolean })
      | undefined)?.sectionEnabled ?? true;

  const currentPeriod = terms.find((term) => term.id === targetContext?.termId);
  const previousPeriod = currentPeriod
    ? terms
        .filter((term) => term.sequence < currentPeriod.sequence)
        .sort((a, b) => b.sequence - a.sequence)[0]
    : undefined;

  const {
    data: sections = [],
    isLoading: sectionsLoading,
    isError: sectionsError,
    error: sectionsQueryError,
    refetch: refetchSections,
  } = useAcademicSections(sectionsEnabled && classId ? classId : undefined);

  const eligibleQueryEnabled = Boolean(
    targetContext?.academicSessionId &&
      targetContext.termId &&
      previousPeriod?.id &&
      classId &&
      (!sectionsEnabled || sectionId),
  );

  const {
    data: eligibleData,
    isLoading: eligibleLoading,
    isFetching: eligibleFetching,
    isError: eligibleError,
    error: eligibleQueryError,
    refetch: refetchEligible,
  } = useBulkEligibleEnrollments(
    {
      sourceTermId: previousPeriod?.id ?? "",
      classId,
      ...(sectionsEnabled && sectionId ? { sectionId } : {}),
      page,
      limit: PAGE_SIZE,
    },
    eligibleQueryEnabled,
  );

  const bulkMutation = useBulkEnrollStudents();

  const classOptions = useMemo<SelectOption[]>(
    () =>
      (classes as AcademicClass[])
        .filter((item) => item.isActive)
        .map((item) => ({ id: item.id, name: item.name, code: item.code })),
    [classes],
  );

  const sectionOptions = useMemo<SelectOption[]>(
    () =>
      (sections as AcademicSection[])
        .filter((item) => item.isActive)
        .map((item) => ({ id: item.id, name: item.name, code: item.code })),
    [sections],
  );

  const enrollments: Enrollment[] = eligibleData?.enrollments ?? [];
  const total = eligibleData?.total ?? 0;
  const totalPages = eligibleData?.totalPages ?? 0;
  const sourceTotal = eligibleData?.sourceTotal ?? 0;
  const alreadyEnrolledCount = eligibleData?.alreadyEnrolledCount ?? 0;

  const visibleStudentIds = enrollments.map((item) => item.studentId);
  const allVisibleSelected =
    visibleStudentIds.length > 0 &&
    visibleStudentIds.every((id) => selectedStudentIds.has(id));
  const selectedCount = selectAllEligible ? total : selectedStudentIds.size;

  const selectedClass = classOptions.find((item) => item.id === classId);
  const selectedSection = sectionOptions.find((item) => item.id === sectionId);
  const periodLabel =
    configuration?.academicPeriodLabel?.trim() || "Academic period";

  useEffect(() => {
    if (totalPages > 0 && page > totalPages) {
      setPage(totalPages);
    }
    if (totalPages === 0 && page !== 1) {
      setPage(1);
    }
  }, [page, totalPages]);

  function resetSelection() {
    setSelectedStudentIds(new Set());
    setSelectAllEligible(false);
  }

  function changeClass(nextClassId: string) {
    setClassId(nextClassId);
    setSectionId("");
    setPage(1);
    resetSelection();
  }

  function changeSection(nextSectionId: string) {
    setSectionId(nextSectionId);
    setPage(1);
    resetSelection();
  }

  function toggleStudent(studentId: string) {
    if (selectAllEligible) return;
    setSelectedStudentIds((current) => {
      const next = new Set(current);
      if (next.has(studentId)) {
        next.delete(studentId);
      } else if (next.size < MAX_SELECTED_STUDENTS) {
        next.add(studentId);
      }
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
          if (next.size >= MAX_SELECTED_STUDENTS) break;
          next.add(id);
        }
      }
      return next;
    });
  }

  async function handleBulkEnrollment() {
    if (
      !classId ||
      !previousPeriod?.id ||
      selectedCount === 0 ||
      (sectionsEnabled && !sectionId)
    ) {
      return;
    }

    try {
      await bulkMutation.mutateAsync({
        sourceTermId: previousPeriod.id,
        classId,
        ...(sectionsEnabled ? { sectionId } : {}),
        ...(selectAllEligible
          ? { selectAll: true }
          : { studentIds: [...selectedStudentIds] }),
      });

      resetSelection();
      setPage(1);
      await refetchEligible();
    } catch {
      // The mutation hook owns error feedback. Keep the user's selection so
      // they can retry after a transient failure.
    }
  }

  const isBusy =
    targetContextLoading ||
    termsLoading ||
    classesLoading ||
    configurationLoading;

  if (isBusy) {
    return (
      <div className="flex min-h-[55vh] items-center justify-center px-4">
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

  if (termsError || classesError) {
    const error = termsQueryError ?? classesQueryError;
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-200">
          <h1 className="font-semibold">Unable to prepare enrollment options</h1>
          <p className="mt-2 leading-6">
            {error instanceof Error ? error.message : "Academic options could not be loaded."}
          </p>
          <button
            type="button"
            onClick={() => {
              void refetchTerms();
              void refetchClasses();
            }}
            className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-lg border border-rose-300 bg-white px-3 font-semibold text-rose-800 dark:border-rose-800 dark:bg-slate-900 dark:text-rose-200"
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
              Review students from the immediately preceding {periodLabel.toLowerCase()} and carry their existing class placement into the current {periodLabel.toLowerCase()}. Students already enrolled in the destination period are automatically excluded.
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
                ? "The immediately preceding period in the same academic session"
                : `No earlier ${periodLabel.toLowerCase()} exists in this session.`}
            </p>
          </div>
        </section>

        {!previousPeriod ? (
          <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
            <h2 className="font-semibold">No previous period to carry forward</h2>
            <p className="mt-2 leading-6">
              Bulk re-enrollment only carries students forward from an earlier period in the same academic session. It does not create first-time enrollments or promote students between classes. Use the normal student placement workflow for first-period enrollments.
            </p>
          </section>
        ) : (
          <>
            <section className="mb-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-5">
              <div className={`grid gap-4 ${sectionsEnabled ? "sm:grid-cols-2" : "grid-cols-1"}`}>
                <div>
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
                    Choose the class whose previous-period students should be reviewed.
                  </p>
                </div>

                {sectionsEnabled && (
                  <div>
                    <label
                      htmlFor="bulk-enrollment-section"
                      className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
                    >
                      Select section
                      <span className="ml-1 text-rose-500">*</span>
                    </label>
                    <select
                      id="bulk-enrollment-section"
                      value={sectionId}
                      onChange={(event) => changeSection(event.target.value)}
                      disabled={!classId || sectionsLoading || sectionOptions.length === 0}
                      required
                      className="h-12 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[var(--color-primary)]/15 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:disabled:bg-slate-900"
                    >
                      <option value="">
                        {!classId
                          ? "Choose a class first"
                          : sectionsLoading
                            ? "Loading sections…"
                            : sectionOptions.length === 0
                              ? "No active sections available"
                              : "Choose a section"}
                      </option>
                      {sectionOptions.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name} ({item.code})
                        </option>
                      ))}
                    </select>
                    <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-slate-400">
                      Students are listed one section at a time, keeping each group clearly separated.
                    </p>
                    {sectionsError && (
                      <div className="mt-2 flex items-center justify-between gap-2 text-xs text-rose-700 dark:text-rose-300">
                        <span>{sectionsQueryError instanceof Error ? sectionsQueryError.message : "Unable to load class sections."}</span>
                        <button type="button" onClick={() => void refetchSections()} className="font-semibold underline">
                          Retry
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </section>

            {classId && (!sectionsEnabled || sectionId) && (
              <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-col gap-3 border-b border-slate-100 p-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                  <div>
                    <h2 className="font-semibold text-slate-950 dark:text-white">
                      {selectedClass?.name ?? "Selected class"}
                      {sectionsEnabled && selectedSection ? ` · ${selectedSection.name}` : " · Whole class"}
                    </h2>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {eligibleData
                        ? `${total} student(s) still eligible for ${targetContext.termName}`
                        : "Checking destination-period enrollment status…"}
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
                        eligibleLoading ||
                        eligibleFetching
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

                {eligibleError ? (
                  <div className="p-5 text-sm text-rose-700 dark:text-rose-300">
                    <p>{eligibleQueryError instanceof Error ? eligibleQueryError.message : "Unable to load eligible students."}</p>
                    <button
                      type="button"
                      onClick={() => void refetchEligible()}
                      className="mt-3 inline-flex min-h-9 items-center gap-2 rounded-lg border border-rose-200 px-3 font-semibold"
                    >
                      <RefreshCw className="h-4 w-4" />
                      Retry
                    </button>
                  </div>
                ) : eligibleLoading ? (
                  <div className="flex items-center justify-center gap-2 p-10 text-sm text-slate-500">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Checking students against the destination period…
                  </div>
                ) : total === 0 ? (
                  <div className="p-10 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-300">
                      <CheckCircle2 className="h-6 w-6" />
                    </div>
                    <p className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
                      {sourceTotal > 0 && alreadyEnrolledCount >= sourceTotal
                        ? "All students are already enrolled"
                        : "No students available to re-enroll"}
                    </p>
                    <p className="mx-auto mt-1 max-w-lg text-xs leading-5 text-slate-500 dark:text-slate-400">
                      {sourceTotal > 0 && alreadyEnrolledCount >= sourceTotal
                        ? `Every student from ${previousPeriod.name} in this ${sectionsEnabled ? "section" : "class"} already has an enrollment in ${targetContext.termName}. There are no outstanding students to process.`
                        : `No eligible student placements were found in ${previousPeriod.name} for this ${sectionsEnabled ? "section" : "class"}.`}
                    </p>
                    {alreadyEnrolledCount > 0 && (
                      <p className="mt-3 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                        {alreadyEnrolledCount} already enrolled · 0 remaining
                      </p>
                    )}
                  </div>
                ) : (
                  <>
                    <div className="flex flex-col gap-3 border-b border-slate-100 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                        <span><strong className="text-slate-800 dark:text-slate-200">{total}</strong> remaining</span>
                        <span><strong className="text-emerald-700 dark:text-emerald-300">{alreadyEnrolledCount}</strong> already enrolled</span>
                        <span><strong className="text-slate-800 dark:text-slate-200">{sourceTotal}</strong> previous-period total</span>
                      </div>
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
                        Select all {total} eligible students in this {sectionsEnabled ? "section" : "class"}
                      </label>
                    </div>

                    <div className="flex items-center gap-3 border-b border-slate-100 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-950">
                      <input
                        type="checkbox"
                        checked={allVisibleSelected || selectAllEligible}
                        onChange={toggleVisibleStudents}
                        disabled={selectAllEligible}
                        aria-label="Select all eligible students on this page"
                        className="h-4 w-4 rounded border-slate-300 text-[var(--color-primary)]"
                      />
                      <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        Select all {enrollments.length} students on this page
                      </span>
                      {selectedStudentIds.size >= MAX_SELECTED_STUDENTS && (
                        <span className="ml-auto text-[11px] text-amber-700 dark:text-amber-300">
                          Selection limit reached ({MAX_SELECTED_STUDENTS})
                        </span>
                      )}
                    </div>

                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                      {enrollments.map((enrollment: Enrollment) => {
                        const student = enrollment.student;
                        const name = student
                          ? [student.firstName, student.middleName, student.lastName]
                              .filter(Boolean)
                              .join(" ")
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
                              {sectionsEnabled && (
                                <span className="block">{enrollment.section?.name ?? selectedSection?.name ?? "Selected section"}</span>
                              )}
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
                          disabled={page <= 1 || eligibleFetching}
                          className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-xs font-semibold disabled:opacity-40 dark:border-slate-700"
                        >
                          <ChevronLeft className="h-4 w-4" />
                          Previous
                        </button>
                        <button
                          type="button"
                          onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                          disabled={page >= totalPages || eligibleFetching}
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

            {sectionsEnabled && classId && !sectionId && !sectionsLoading && !sectionsError && (
              <section className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-900">
                <Users className="mx-auto h-8 w-8 text-slate-300" />
                <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-200">
                  Choose a section to view eligible students
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Each section is processed separately so students from different sections are not mixed together.
                </p>
              </section>
            )}
          </>
        )}

        <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs leading-5 text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
          <strong className="text-slate-700 dark:text-slate-200">Safe re-enrollment:</strong>{" "}
          Previous-period records are never edited. Only students without any enrollment record in the destination period are listed. The backend checks again during submission, so a student enrolled by another administrator after this page loaded will not receive a duplicate record. Existing class, section and department placements are retained.
        </div>
      </div>
    </div>
  );
}
