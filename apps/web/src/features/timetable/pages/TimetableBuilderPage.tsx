


import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  GraduationCap,
  Loader2,
  Plus,
  School,
  Send,
  Settings2,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  timetableBuilderKeys,
  useCreateTimetableEntry,
  useCreateTimetableRevision,
  useCurrentTimetable,
  useDeleteTimetableEntry,
  useOpenTimetable,
  usePublishTimetable,
  useTimetable,
  useTimetableBuilderOptions,
  useUpdateTimetableEntry,
} from "../hooks/timetable-builder.hooks";
import type {
  TimetableClassSubjectOption,
  TimetableDay,
  TimetableEntry,
  TimetableScope,
  TimetableTargetInput,
  TimetableTeacherOption,
} from "../types/timetable-builder.types";

const DAY_LABELS: Record<TimetableDay, { label: string; short: string }> = {
  MONDAY: { label: "Monday", short: "Mon" },
  TUESDAY: { label: "Tuesday", short: "Tue" },
  WEDNESDAY: { label: "Wednesday", short: "Wed" },
  THURSDAY: { label: "Thursday", short: "Thu" },
  FRIDAY: { label: "Friday", short: "Fri" },
  SATURDAY: { label: "Saturday", short: "Sat" },
};
const DAY_ORDER: TimetableDay[] = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];

const inputClass = "h-11 w-full min-w-0 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)] outline-none transition focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/15 disabled:cursor-not-allowed disabled:opacity-60";
const labelClass = "mb-1.5 block text-xs font-semibold text-[var(--color-text-muted)]";
const primaryButton = "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50";
const secondaryButton = "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 text-sm font-semibold text-[var(--color-text)] transition hover:bg-[var(--color-primary-soft)] disabled:cursor-not-allowed disabled:opacity-50";

function fullName(person: Pick<TimetableTeacherOption, "firstName" | "middleName" | "lastName">) {
  return [person.firstName, person.middleName, person.lastName].filter(Boolean).join(" ");
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 p-0 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="flex max-h-[min(92dvh,850px)] w-full flex-col overflow-hidden rounded-t-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl sm:max-w-lg sm:rounded-2xl" role="dialog" aria-modal="true" aria-label={title}>
        <header className="z-10 flex shrink-0 items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3.5 sm:px-5 sm:py-4">
          <h2 className="text-base font-bold text-[var(--color-text)]">{title}</h2>
          <button type="button" onClick={onClose} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-[var(--color-text-muted)] transition hover:bg-[var(--color-primary-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]" aria-label="Close"><X size={18} /></button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5">{children}</div>
      </section>
    </div>
  );
}

function StatusBadge({ status }: { status: "DRAFT" | "PUBLISHED" | "ARCHIVED" }) {
  const isPublished = status === "PUBLISHED";
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${isPublished ? "bg-emerald-500/10 text-emerald-700" : "bg-amber-500/10 text-amber-700"}`}>
      {isPublished ? <CheckCircle2 size={13} /> : <Clock3 size={13} />}
      {isPublished ? "Published" : status === "DRAFT" ? "Draft" : "Archived"}
    </span>
  );
}

function getScopeFromSearchParams(searchParams: URLSearchParams): TimetableScope {
  const value = searchParams.get("scope");
  return value === "SECTION" || value === "SCHOOL" || value === "CLASS"
    ? value
    : "CLASS";
}

type TimetableProgramInfo = {
  id: string;
  name: string;
  code: string;
};

type TimetableAssignedTeacher = {
  id: string;
  staffId: string;
  validFrom: string;
  validUntil: string | null;
  staff: TimetableTeacherOption;
};

type EnrichedTimetableClassSubjectOption = Omit<
  TimetableClassSubjectOption,
  "teacherId" | "teacher"
> & {
  programId: string | null;
  program: TimetableProgramInfo | null;
  isCompulsory: boolean;
  isActive: boolean;
  currentTeacherAssignments: TimetableAssignedTeacher[];
};

type EntryClassSubjectWithProgram = {
  program?: TimetableProgramInfo | null;
};

function getEntryProgram(entry?: TimetableEntry): TimetableProgramInfo | null {
  if (!entry?.classSubject) return null;
  return (
    entry.classSubject as NonNullable<TimetableEntry["classSubject"]> & EntryClassSubjectWithProgram
  ).program ?? null;
}

function getSubjectOptionLabel(
  item: EnrichedTimetableClassSubjectOption,
  programEnabled: boolean,
  programLabel: string,
) {
  const base = `${item.subject.name} (${item.subject.code})`;
  if (!programEnabled) return base;
  return `${base} · ${item.program ? `${programLabel}: ${item.program.name}` : "All students"}`;
}

function TimetableBuilderPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const navigationState = location.state as { returnTo?: string } | null;
  const [searchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const optionsQuery = useTimetableBuilderOptions();

  // The API now resolves the current academic session and term on the server.
  // Keep this local shape aligned with the builder-options response.
  type ExistingBuilderOptions = NonNullable<typeof optionsQuery.data>;
  type BuilderOptions = Omit<ExistingBuilderOptions, "classes"> & {
    classes: Array<
      Omit<ExistingBuilderOptions["classes"][number], "classSubjects"> & {
        classSubjects: EnrichedTimetableClassSubjectOption[];
      }
    >;
    programEnabled?: boolean;
    programLabel?: string;
    // Supplied by the school configuration in the builder-options response.
    // Fall back to returned section rows for backward compatibility until the
    // API exposes the setting on every deployment.
    sectionEnabled?: boolean;
    academicContext?: {
      campusId: string | null;
      academicSessionId: string;
      academicSessionName: string;
      termId: string | null;
      termName: string | null;
    };
  };

  const options = optionsQuery.data as BuilderOptions | undefined;
  const [scope, setScope] = useState<TimetableScope>(() =>
    getScopeFromSearchParams(searchParams),
  );
  const [classId, setClassId] = useState(() => searchParams.get("classId") ?? "");
  const [sectionId, setSectionId] = useState(() => searchParams.get("sectionId") ?? "");
  const [scheduleId, setScheduleId] = useState("");
  const [slot, setSlot] = useState<{ day: TimetableDay; periodId: string; entry?: TimetableEntry } | null>(null);

  const classes = options?.classes ?? [];
  // Respect the school's actual feature setting. The data fallback keeps this
  // UI compatible with older builder-options responses until sectionEnabled is
  // included by the API.
  const sectionEnabled = options?.sectionEnabled ??
    classes.some((item) => (item.sections ?? []).length > 0);

  useEffect(() => {
    const nextScope = getScopeFromSearchParams(searchParams);
    const nextClassId = searchParams.get("classId") ?? "";
    const nextSectionId = searchParams.get("sectionId") ?? "";

    setScope(nextScope);
    setClassId(nextClassId);
    setSectionId(nextSectionId);
    setScheduleId("");
    setSlot(null);
  }, [searchParams]);

  useEffect(() => {
    if (!options) return;
    if (!sectionEnabled && scope === "SECTION") {
      setScope("CLASS");
      setSectionId("");
      setScheduleId("");
      setSlot(null);
    }
  }, [options, sectionEnabled, scope]);

  const scheduleQuery = useTimetable(scheduleId);
  const schedule = scheduleQuery.data;
  const openMutation = useOpenTimetable();
  const revisionMutation = useCreateTimetableRevision();
  const publishMutation = usePublishTimetable(scheduleId);
  const createEntryMutation = useCreateTimetableEntry(scheduleId);
  const updateEntryMutation = useUpdateTimetableEntry(scheduleId);
  const deleteEntryMutation = useDeleteTimetableEntry(scheduleId);

  const teachers = options?.teachers ?? [];
  const configuration = options?.configuration ?? null;
  const academicContext = options?.academicContext ?? null;
  const programEnabled = options?.programEnabled ?? false;
  const programLabel = options?.programLabel?.trim() || "Program";

  const currentTarget = useMemo<TimetableTargetInput>(() => ({
    scope,
    classId: scope === "SCHOOL" ? null : classId || null,
    sectionId: scope === "SECTION" ? sectionId || null : null,
  }), [scope, classId, sectionId]);

  const hasCompleteTarget =
    (scope === "SCHOOL" || Boolean(classId)) &&
    (scope !== "SECTION" || (sectionEnabled && Boolean(sectionId)));

  const currentTimetableQuery = useCurrentTimetable(
    currentTarget,
    hasCompleteTarget &&
      Boolean(academicContext?.academicSessionId) &&
      Boolean(academicContext?.termId),
  );
  const currentTimetable = currentTimetableQuery.data;
  const publishedSchedule = currentTimetable?.publishedSchedule ?? null;
  const draftSchedule = currentTimetable?.draftSchedule ?? null;

  // A configuration is ready for building only when an active profile
  // exposes at least one active teaching period. Existing schedules remain
  // viewable from their own saved configuration snapshot.
  const configurationReady = Boolean(
    configuration && configuration.periods.length > 0,
  );
  const hasExistingSchedule = Boolean(
    schedule || publishedSchedule || draftSchedule,
  );
  const isResolvingExistingSchedule =
    hasCompleteTarget && currentTimetableQuery.isFetching;
  const showConfigurationGate =
    !configurationReady &&
    !hasExistingSchedule &&
    !isResolvingExistingSchedule &&
    !currentTimetableQuery.isError;

  const openConfiguration = () => {
    navigate("/academic/timetable/configuration", {
      state: {
        returnTo: `${location.pathname}${location.search}`,
        backTo: navigationState?.returnTo,
      },
    });
  };

  const handleBack = () => {
    // Return to the originating class/section workspace when the builder
    // was opened from there; otherwise use the selected target as a fallback.
    if (navigationState?.returnTo) {
      navigate(navigationState.returnTo);
      return;
    }

    if (scope === "SECTION" && sectionId) {
      navigate(`/classes/sections/${sectionId}`);
      return;
    }

    if (scope === "CLASS" && classId) {
      navigate(`/classes/${classId}`);
      return;
    }

    navigate("/academic/timetable");
  };

  // The official published version is the default view. If none exists,
  // resume the current draft instead of trying to create a duplicate.
  useEffect(() => {
    if (scheduleId || !currentTimetable) return;
    const preferredSchedule = publishedSchedule ?? draftSchedule;
    if (!preferredSchedule) return;

    queryClient.setQueryData(
      timetableBuilderKeys.detail(preferredSchedule.id),
      preferredSchedule,
    );
    setScheduleId(preferredSchedule.id);
  }, [
    currentTimetable,
    publishedSchedule,
    draftSchedule,
    scheduleId,
    queryClient,
  ]);

  const selectedClass = classes.find((item) => item.id === classId);
  const selectedSubjects = selectedClass?.classSubjects ?? [];
  const days = useMemo(() => {
    const available = schedule?.configuration.workingDays ?? options?.configuration?.workingDays ?? [];
    return DAY_ORDER.filter((day) => available.includes(day));
  }, [schedule?.configuration.workingDays, options?.configuration?.workingDays]);
  const periods = schedule?.configuration.periods ?? [];
  const isReadOnly = schedule?.status === "PUBLISHED" || schedule?.status === "ARCHIVED";

  const selectSchedule = (selected: NonNullable<typeof publishedSchedule>) => {
    queryClient.setQueryData(
      timetableBuilderKeys.detail(selected.id),
      selected,
    );
    setScheduleId(selected.id);
    setSlot(null);
  };

  const changeTarget = (action: () => void) => {
    action();
    setScheduleId("");
    setSlot(null);
  };

  const handleOpen = async () => {
    if (!configurationReady) {
      toast.error(
        "Set up and activate a timetable configuration with at least one active period before creating a timetable.",
      );
      openConfiguration();
      return;
    }
    if (!academicContext?.academicSessionId || !academicContext.termId) {
      return toast.error(
        "The current academic session and term are not configured. Configure them before creating a timetable.",
      );
    }
    if (!hasCompleteTarget) {
      return toast.error(scope === "SECTION" ? "Select a class and section." : "Select a class.");
    }
    if (currentTimetableQuery.isFetching) {
      return toast.info("Checking for an existing timetable. Please try again shortly.");
    }
    if (currentTimetableQuery.isError || !currentTimetable) {
      return toast.error("The existing timetable check did not complete. Refresh before creating a timetable.");
    }

    // Never attempt to create a new schedule when one already exists.
    if (publishedSchedule) return selectSchedule(publishedSchedule);
    if (draftSchedule) return selectSchedule(draftSchedule);
    if ((currentTimetable?.conflictingSchedules.length ?? 0) > 0) {
      return toast.error(
        "A timetable already exists at a different scope for this class. Open that timetable or resolve the scope conflict first.",
      );
    }

    try {
      const response = await openMutation.mutateAsync({
        scope,
        classId: scope === "SCHOOL" ? null : classId,
        sectionId: scope === "SECTION" ? sectionId : null,
      });
      queryClient.setQueryData(
        timetableBuilderKeys.detail(response.data.id),
        response.data,
      );
      setScheduleId(response.data.id);
      await currentTimetableQuery.refetch();
    } catch {
      // The mutation reports the server validation message.
      // A concurrent create may have won; refresh the target lookup.
      await currentTimetableQuery.refetch();
    }
  };

  const handlePrepareNextVersion = async () => {
    // Continuing an already-created draft does not require a new active
    // configuration; it already has its own saved configuration snapshot.
    if (draftSchedule) {
      return selectSchedule(draftSchedule);
    }

    if (!configurationReady) {
      toast.error(
        "Activate a timetable configuration with at least one active period before preparing a new version.",
      );
      openConfiguration();
      return;
    }

    const source = publishedSchedule ?? (schedule?.status === "PUBLISHED" ? schedule : null);
    if (!source) return handleOpen();

    try {
      const response = await revisionMutation.mutateAsync(source.id);
      queryClient.setQueryData(
        timetableBuilderKeys.detail(response.data.id),
        response.data,
      );
      setScheduleId(response.data.id);
      await currentTimetableQuery.refetch();
    } catch {
      await currentTimetableQuery.refetch();
    }
  };

  const openEntry = (day: TimetableDay, periodId: string, entry?: TimetableEntry) => {
    if (isReadOnly) return;
    setSlot({ day, periodId, entry });
  };

  const targetDescription = schedule?.scope === "SCHOOL"
    ? "School-wide activities"
    : schedule?.scope === "SECTION"
      ? `${selectedClass?.name ?? "Class"} · ${(selectedClass?.sections ?? []).find((section) => section.id === schedule.sectionId)?.name ?? "Section"}`
      : sectionEnabled
        ? `${selectedClass?.name ?? "Class"} · All sections`
        : `${selectedClass?.name ?? "Class"}`;

  if (optionsQuery.isLoading) {
    return <div className="flex min-h-[50vh] items-center justify-center text-sm text-[var(--color-text-muted)]"><Loader2 className="mr-2 animate-spin" size={18} /> Loading timetable setup…</div>;
  }

  if (optionsQuery.isError || !options) {
    return <div className="mx-auto max-w-4xl rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">Unable to load timetable setup. Refresh the page or try again.</div>;
  }

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-5 px-3 py-4 pb-[calc(5.5rem+env(safe-area-inset-bottom))] sm:space-y-6 sm:px-5 sm:py-6 sm:pb-10 lg:px-7">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <button
            type="button"
            onClick={handleBack}
            className="mb-4 inline-flex min-h-10 items-center gap-2 rounded-xl px-2 text-sm font-semibold text-[var(--color-text-muted)] transition hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
          >
            <ArrowLeft size={17} />
            {scope === "SECTION" && sectionId ? "Back to section" : "Back"}
          </button>
          <div className="mb-2 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[var(--color-primary)]"><CalendarDays size={15} /> Academics</div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">Timetable</h1>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-[var(--color-text-muted)]">View the official published timetable or manage a new draft version. Existing schedules load automatically for the selected academic period.</p>
        </div>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
          {schedule ? <div className="self-start sm:self-auto"><StatusBadge status={schedule.status} /></div> : null}
          <button type="button" onClick={openConfiguration} className={`${secondaryButton} w-full sm:w-auto`}>
            <Settings2 size={16} />
            Timetable configuration
          </button>
        </div>
      </header>

      {showConfigurationGate ? (
        <section className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="p-5 sm:p-7 lg:p-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-amber-700">
                <Settings2 size={14} /> Setup required
              </div>
              <div className="mt-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-primary-soft)] text-[var(--color-primary)] sm:h-14 sm:w-14">
                <CalendarDays size={25} />
              </div>
              <h2 className="mt-4 max-w-2xl text-xl font-bold tracking-tight text-[var(--color-text)] sm:text-2xl">
                Set up your timetable before building
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--color-text-muted)]">
                {configuration
                  ? "Your timetable configuration exists, but it does not have any active teaching periods yet. Complete the daily structure before creating a timetable."
                  : "Your school has not configured an active timetable structure yet. Set the working days, teaching periods and breaks first. Once the setup is active, you can return here to build and publish class or section timetables."}
              </p>

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-primary-soft)]/25 p-3.5">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-[var(--color-text-muted)]">Configuration profile</p>
                  <p className="mt-1 break-words text-sm font-semibold text-[var(--color-text)]">{configuration?.name ?? "Not configured"}</p>
                </div>
                <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-primary-soft)]/25 p-3.5">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-[var(--color-text-muted)]">Active teaching periods</p>
                  <p className="mt-1 text-sm font-semibold text-[var(--color-text)]">{configuration?.periods.length ?? 0} periods</p>
                </div>
              </div>

              <button
                type="button"
                onClick={openConfiguration}
                className={`${primaryButton} mt-6 min-h-12 w-full sm:w-auto`}
              >
                <Settings2 size={17} />
                {configuration ? "Complete timetable configuration" : "Configure timetable now"}
                <ArrowRight size={16} />
              </button>
              <p className="mt-3 text-xs leading-5 text-[var(--color-text-muted)]">
                Your current page and selected class or section will be preserved when you return.
              </p>
            </div>

            <aside className="border-t border-[var(--color-border)] bg-[var(--color-primary-soft)]/20 p-5 sm:p-6 lg:border-l lg:border-t-0">
              <h3 className="text-sm font-bold text-[var(--color-text)]">Configuration checklist</h3>
              <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">Complete these items in the configuration workspace.</p>
              <div className="mt-5 space-y-4">
                {[
                  { title: "Working days", description: "Choose the days your school operates." },
                  { title: "Teaching periods", description: "Generate automatic periods or add them manually." },
                  { title: "Breaks and intervals", description: "Add morning breaks, lunch and other non-teaching periods." },
                  { title: "Activate configuration", description: "Set the completed profile as the active timetable setup." },
                ].map((item, index) => (
                  <div key={item.title} className="flex items-start gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-xs font-bold text-[var(--color-primary)]">
                      {index + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[var(--color-text)]">{item.title}</p>
                      <p className="mt-0.5 text-xs leading-5 text-[var(--color-text-muted)]">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </aside>
          </div>
        </section>
      ) : (
        <>
      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:p-5">
        <div className="mb-4 flex items-center gap-2"><div className="rounded-xl bg-[var(--color-primary-soft)] p-2 text-[var(--color-primary)]"><School size={18} /></div><div><h2 className="text-sm font-bold text-[var(--color-text)]">Timetable setup</h2><p className="text-xs text-[var(--color-text-muted)]">The current academic context is selected automatically. Choose where this timetable should apply.</p></div></div>
        <div className="mb-4 grid grid-cols-1 gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-primary-soft)]/30 p-3 sm:grid-cols-2">
          <div><p className="text-[10px] font-bold uppercase tracking-wide text-[var(--color-text-muted)]">Academic session</p><p className="mt-1 text-sm font-semibold text-[var(--color-text)]">{academicContext?.academicSessionName ?? "Not configured"}</p></div>
          <div><p className="text-[10px] font-bold uppercase tracking-wide text-[var(--color-text-muted)]">Current term</p><p className="mt-1 text-sm font-semibold text-[var(--color-text)]">{academicContext?.termName ?? "Not configured"}</p></div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <label><span className={labelClass}>Timetable type</span><select className={inputClass} value={scope} onChange={(event) => changeTarget(() => { setScope(event.target.value as TimetableScope); setClassId(""); setSectionId(""); })}><option value="CLASS">{sectionEnabled ? "Class timetable · all sections" : "Class timetable"}</option>{sectionEnabled ? <option value="SECTION">Individual section timetable</option> : null}<option value="SCHOOL">School-wide timetable</option></select></label>
          {scope !== "SCHOOL" ? <label><span className={labelClass}>Class</span><select className={inputClass} value={classId} onChange={(event) => changeTarget(() => { setClassId(event.target.value); setSectionId(""); })}><option value="">Select class</option>{classes.map((item) => <option key={item.id} value={item.id}>{item.name} ({item.code})</option>)}</select></label> : <div className="flex items-end"><div className="w-full rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-primary-soft)]/40 px-3 py-3 text-xs leading-5 text-[var(--color-text-muted)]">School-wide timetables are for common activities such as assembly, sports, clubs and shared events.</div></div>}
          {scope === "SECTION" ? <label><span className={labelClass}>Section</span><select className={inputClass} value={sectionId} onChange={(event) => changeTarget(() => setSectionId(event.target.value))} disabled={!selectedClass}><option value="">Select section</option>{(selectedClass?.sections ?? []).map((section) => <option key={section.id} value={section.id}>{section.name} ({section.code})</option>)}</select></label> : null}
        </div>
        <div className="mt-4 flex flex-col gap-3 border-t border-[var(--color-border)] pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-5 text-[var(--color-text-muted)]">
            {scope === "SCHOOL"
              ? "School-wide activities such as assembly, sports, clubs and shared events."
              : scope === "CLASS" && !sectionEnabled
                ? "This timetable applies to the whole class. No section selection is required for this school."
                : "Existing published schedules open in read-only mode. Changes are made in a separate draft version."}
          </p>
          {!publishedSchedule && !draftSchedule ? (
            <button
              type="button"
              className={primaryButton}
              onClick={handleOpen}
              disabled={
                openMutation.isPending || currentTimetableQuery.isFetching ||
                !academicContext?.academicSessionId || !academicContext.termId ||
                !hasCompleteTarget || (currentTimetable?.conflictingSchedules.length ?? 0) > 0
              }
            >
              {openMutation.isPending || currentTimetableQuery.isFetching
                ? <Loader2 size={16} className="animate-spin" />
                : <CalendarDays size={16} />}
              {currentTimetableQuery.isFetching ? "Checking timetable…" : "Create first timetable"}
            </button>
          ) : null}
        </div>
        {currentTimetableQuery.isError ? (
          <div role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
            We could not check for an existing timetable. Refresh and try again before creating a new one.
          </div>
        ) : null}
        {currentTimetableQuery.data?.conflictingSchedules.length ? (
          <div role="status" className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm leading-5 text-amber-800">
            A {currentTimetableQuery.data.conflictingSchedules[0].scope.toLowerCase()} timetable already exists for this class and academic period. Avoid creating a second timetable at a conflicting scope.
          </div>
        ) : null}
        {!configurationReady ? (
          <div className="mt-4 flex flex-col gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2 text-xs leading-5 text-[var(--color-text-muted)]">
              <AlertCircle size={16} className="mt-0.5 shrink-0 text-amber-700" />
              <span>Existing timetables remain available to view. Configure and activate at least one teaching period before creating or revising a timetable.</span>
            </div>
            <button type="button" onClick={openConfiguration} className={`${secondaryButton} w-full shrink-0 sm:w-auto`}>
              <Settings2 size={15} /> Configure
            </button>
          </div>
        ) : null}
      </section>

      {schedule ? (
        <section className="space-y-4">
          <div className="flex flex-col gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div className="min-w-0"><h2 className="truncate text-lg font-bold text-[var(--color-text)]">{schedule.name}</h2><p className="mt-1 text-xs text-[var(--color-text-muted)]">{targetDescription} · {options.academicContext?.academicSessionName ?? "Academic session"} · {options.academicContext?.termName ?? "Term"} · {schedule.version === 1 ? "Version 1" : `Version ${schedule.version}`}</p></div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={schedule.status} />
              {publishedSchedule && draftSchedule ? (
                <>
                  {schedule.id !== publishedSchedule.id ? (
                    <button type="button" className={secondaryButton} onClick={() => selectSchedule(publishedSchedule)}>
                      View published v{publishedSchedule.version}
                    </button>
                  ) : null}
                  {schedule.id !== draftSchedule.id ? (
                    <button type="button" className={secondaryButton} onClick={() => selectSchedule(draftSchedule)}>
                      Continue draft v{draftSchedule.version}
                    </button>
                  ) : null}
                </>
              ) : null}
              {schedule.status === "DRAFT" ? (
                <button type="button" className={primaryButton} onClick={() => publishMutation.mutate()} disabled={publishMutation.isPending || schedule.entries.length === 0}>
                  {publishMutation.isPending ? <Loader2 size={16} className="animate-spin" /> : <Send size={15} />}
                  Publish timetable
                </button>
              ) : schedule.status === "PUBLISHED" ? (
                <button type="button" className={secondaryButton} onClick={handlePrepareNextVersion} disabled={revisionMutation.isPending || (!draftSchedule && !configurationReady)}>
                  {revisionMutation.isPending ? <Loader2 size={15} className="animate-spin" /> : <Plus size={15} />}
                  {draftSchedule ? "Continue draft" : "Create new version"}
                </button>
              ) : null}
            </div>
          </div>

          {schedule.configuration.periods.length === 0 ? <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">This timetable's configuration has no active periods. Update the configuration before continuing.</div> : null}
          {schedule.status === "PUBLISHED" ? (
            <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs leading-5 text-emerald-800">
              <CheckCircle2 size={15} className="mt-0.5 shrink-0" />
              This is the official published timetable. It is read-only; create a new version to make changes without altering this published copy.
            </div>
          ) : null}
          {schedule.status === "PUBLISHED" && !configurationReady ? (
            <div className="flex flex-col gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-5 text-[var(--color-text-muted)]">You can continue viewing this published timetable. To create a new version, first activate a timetable configuration with at least one active period.</p>
              <button type="button" onClick={openConfiguration} className={`${secondaryButton} w-full shrink-0 sm:w-auto`}>
                <Settings2 size={15} /> Configure timetable
              </button>
            </div>
          ) : null}

          {/* Desktop weekly grid */}
          <div className="hidden overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm md:block">
            <div className="grid border-b border-[var(--color-border)] bg-[var(--color-primary-soft)]/50" style={{ gridTemplateColumns: `118px repeat(${days.length || 1}, minmax(0, 1fr))` }}>
              <div className="p-3 text-xs font-bold text-[var(--color-text-muted)]">PERIOD</div>
              {days.map((day) => <div key={day} className="border-l border-[var(--color-border)] p-3 text-center text-xs font-bold text-[var(--color-text)]">{DAY_LABELS[day].label}</div>)}
            </div>
            {schedule.configuration.breaks.filter((item) => item.afterPeriod === 0).map((item) => <div key={item.id} className="flex items-center gap-2 border-b border-[var(--color-border)] bg-amber-500/[0.055] px-4 py-2 text-[10px] font-semibold text-amber-800"><Clock3 size={12} />{item.name} · {item.durationMinutes} minutes</div>)}
            {schedule.configuration.periods.map((period) => (
              <div key={period.id}>
                <div className="grid border-b border-[var(--color-border)] last:border-b-0" style={{ gridTemplateColumns: `118px repeat(${days.length || 1}, minmax(0, 1fr))` }}>
                  <div className="flex flex-col justify-center bg-[var(--color-primary-soft)]/20 px-3 py-3"><span className="text-xs font-bold text-[var(--color-text)]">{period.name}</span><span className="mt-1 text-[10px] text-[var(--color-text-muted)]">{period.startTime}–{period.endTime}</span></div>
                  {days.map((day) => {
                    const entry = schedule.entries.find((item) => item.dayOfWeek === day && item.periodId === period.id);
                    const subject = entry?.classSubject?.subject.name ?? entry?.customSubjectName;
                    const program = programEnabled ? getEntryProgram(entry) : null;
                    const teacher = entry?.teacher ? fullName(entry.teacher) : "Teacher not assigned";
                    return <button key={`${day}-${period.id}`} type="button" disabled={isReadOnly} onClick={() => openEntry(day, period.id, entry)} className={`min-h-[88px] border-l border-[var(--color-border)] p-2 text-left transition ${entry ? "bg-emerald-500/[0.035] hover:bg-emerald-500/[0.07]" : "hover:bg-[var(--color-primary-soft)]/40"} disabled:cursor-default`}>
                      {entry ? <div className="h-full rounded-lg border border-emerald-500/20 bg-emerald-500/[0.04] p-2"><p className="line-clamp-2 text-xs font-bold leading-4 text-[var(--color-text)]">{subject}</p>{program ? <p className="mt-1 line-clamp-1 text-[10px] font-semibold text-[var(--color-primary)]">{programLabel}: {program.name}</p> : null}<p className="mt-1 line-clamp-2 text-[10px] leading-4 text-[var(--color-text-muted)]">{teacher}</p></div> : <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[var(--color-text-muted)]"><Plus size={12} /> Add</span>}
                    </button>;
                  })}
                </div>
                {schedule.configuration.breaks.filter((item) => item.afterPeriod === period.sequence).map((item) => <div key={item.id} className="flex items-center gap-2 border-b border-[var(--color-border)] bg-amber-500/[0.055] px-4 py-2 text-[10px] font-semibold text-amber-800"><Clock3 size={12} />{item.name} · {item.durationMinutes} minutes</div>)}
              </div>
            ))}
          </div>

          {/* Mobile day cards; no horizontal scrolling */}
          <div className="space-y-3 md:hidden">
            {days.map((day) => <div key={day} className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
              <div className="border-b border-[var(--color-border)] bg-[var(--color-primary-soft)]/50 px-4 py-3 text-sm font-bold text-[var(--color-text)]">{DAY_LABELS[day].label}</div>
              <div className="divide-y divide-[var(--color-border)]">
                {schedule.configuration.breaks.filter((item) => item.afterPeriod === 0).map((item) => <div key={item.id} className="bg-amber-500/[0.055] px-4 py-2 text-xs font-semibold text-amber-800">{item.name} · {item.durationMinutes} minutes</div>)}
                {schedule.configuration.periods.map((period) => {
                  const entry = schedule.entries.find((item) => item.dayOfWeek === day && item.periodId === period.id);
                  const subject = entry?.classSubject?.subject.name ?? entry?.customSubjectName;
                  const program = programEnabled ? getEntryProgram(entry) : null;
                  const teacher = entry?.teacher ? fullName(entry.teacher) : "Teacher not assigned";
                  return <div key={period.id}>
                    <button type="button" disabled={isReadOnly} onClick={() => openEntry(day, period.id, entry)} className="flex w-full items-center gap-3 px-4 py-3 text-left disabled:cursor-default">
                      <div className="w-[92px] shrink-0"><p className="text-xs font-bold text-[var(--color-text)]">{period.name}</p><p className="mt-1 text-[10px] text-[var(--color-text-muted)]">{period.startTime}–{period.endTime}</p></div>
                      <div className="min-w-0 flex-1">{entry ? <><p className="truncate text-sm font-semibold text-[var(--color-text)]">{subject}</p>{program ? <p className="mt-0.5 truncate text-[10px] font-semibold text-[var(--color-primary)]">{programLabel}: {program.name}</p> : null}<p className="mt-0.5 truncate text-xs text-[var(--color-text-muted)]">{teacher}</p></> : <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-text-muted)]"><Plus size={13} /> Add subject or activity</span>}</div>
                      {entry ? <span className="text-[10px] font-semibold text-emerald-700">Edit</span> : null}
                    </button>
                    {schedule.configuration.breaks.filter((item) => item.afterPeriod === period.sequence).map((item) => <div key={item.id} className="bg-amber-500/[0.055] px-4 py-2 text-xs font-semibold text-amber-800">{item.name} · {item.durationMinutes} minutes</div>)}
                  </div>;
                })}
              </div>
            </div>)}
          </div>

          <div className="flex flex-wrap items-start gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 text-xs leading-5 text-[var(--color-text-muted)]"><AlertCircle className="mt-0.5 shrink-0" size={15} />Breaks are shown between periods based on your configuration. An empty slot is available for a subject or activity. Published timetables are read-only; prepare a new version to make changes.</div>
        </section>
      ) : (
        <section className="rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]"><GraduationCap size={22} /></div>
          {currentTimetableQuery.isFetching ? (
            <>
              <h2 className="mt-4 text-base font-bold text-[var(--color-text)]">Checking published timetable</h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[var(--color-text-muted)]">Looking for the latest schedule for this class, section and academic term.</p>
              <Loader2 size={18} className="mx-auto mt-4 animate-spin text-[var(--color-primary)]" />
            </>
          ) : currentTimetableQuery.isError ? (
            <>
              <h2 className="mt-4 text-base font-bold text-[var(--color-text)]">Unable to load timetable information</h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[var(--color-text-muted)]">Refresh the page and try again. We will not create a new timetable until the existing schedule check succeeds.</p>
              <button type="button" className={`${secondaryButton} mt-4`} onClick={() => void currentTimetableQuery.refetch()}>Retry</button>
            </>
          ) : currentTimetable?.conflictingSchedules.length ? (
            <>
              <h2 className="mt-4 text-base font-bold text-[var(--color-text)]">A timetable exists at another scope</h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[var(--color-text-muted)]">This class already has a {currentTimetable.conflictingSchedules[0].scope.toLowerCase()} timetable. Open that timetable instead of creating a conflicting section schedule.</p>
            </>
          ) : (
            <>
              <h2 className="mt-4 text-base font-bold text-[var(--color-text)]">No timetable has been created for this target</h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[var(--color-text-muted)]">Create the first draft for the selected academic session and term. Once published, it will appear here automatically whenever this section is opened.</p>
            </>
          )}
        </section>
      )}
        </>
      )}

      {slot && schedule && !isReadOnly ? (
        <TimetableEntryModal
          key={`${slot.day}-${slot.periodId}-${slot.entry?.id ?? "new"}`}
          day={slot.day}
          periodId={slot.periodId}
          entry={slot.entry}
          scope={schedule.scope}
          periods={periods}
          subjects={selectedSubjects}
          teachers={teachers}
          programEnabled={options.programEnabled ?? false}
          programLabel={options.programLabel?.trim() || "Program"}
          saving={createEntryMutation.isPending || updateEntryMutation.isPending || deleteEntryMutation.isPending}
          onClose={() => setSlot(null)}
          onSave={async (input) => {
            try {
              if (slot.entry) await updateEntryMutation.mutateAsync({ entryId: slot.entry.id, input });
              else await createEntryMutation.mutateAsync(input);
              setSlot(null);
            } catch {
              // The mutation displays the server validation message.
            }
          }}
          onDelete={slot.entry ? async () => {
            try { await deleteEntryMutation.mutateAsync(slot.entry!.id); setSlot(null); } catch { /* toast handled by mutation */ }
          } : undefined}
        />
      ) : null}
    </div>
  );
}

function TimetableEntryModal({
  day,
  periodId,
  entry,
  scope,
  periods,
  subjects,
  teachers,
  programEnabled,
  programLabel,
  saving,
  onClose,
  onSave,
  onDelete,
}: {
  day: TimetableDay;
  periodId: string;
  entry?: TimetableEntry;
  scope: TimetableScope;
  periods: { id: string; name: string; startTime: string; endTime: string }[];
  subjects: EnrichedTimetableClassSubjectOption[];
  teachers: TimetableTeacherOption[];
  programEnabled: boolean;
  programLabel: string;
  saving: boolean;
  onClose: () => void;
  onSave: (input: { dayOfWeek: TimetableDay; periodId: string; classSubjectId: string | null; customSubjectName: string | null; teacherId: string | null }) => Promise<void>;
  onDelete?: () => Promise<void>;
}) {
  const [selectedDay, setSelectedDay] = useState<TimetableDay>(day);
  const [selectedPeriodId, setSelectedPeriodId] = useState(periodId);
  const initialMode = scope === "SCHOOL" || !entry?.classSubjectId ? "CUSTOM" : "ASSIGNED";
  const [mode, setMode] = useState<"ASSIGNED" | "CUSTOM">(initialMode);
  const [classSubjectId, setClassSubjectId] = useState(entry?.classSubjectId ?? "");
  const [customSubjectName, setCustomSubjectName] = useState(entry?.customSubjectName ?? "");
  const [teacherId, setTeacherId] = useState(entry?.teacherId ?? "");

  const chosenSubject = subjects.find((subject) => subject.id === classSubjectId);
  const assignedTeachers = chosenSubject?.currentTeacherAssignments.map(
    (assignment) => assignment.staff,
  ) ?? [];
  const effectiveTeacherId = mode === "ASSIGNED"
    ? assignedTeachers.some((teacher) => teacher.id === teacherId)
      ? teacherId
      : assignedTeachers.length === 1
        ? assignedTeachers[0].id
        : ""
    : teacherId;
  const selectedPeriod = periods.find((period) => period.id === selectedPeriodId);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (mode === "ASSIGNED" && !classSubjectId) return toast.error("Choose a subject assigned to this class.");
    if (mode === "ASSIGNED" && assignedTeachers.length > 1 && !effectiveTeacherId) {
      return toast.error("Choose the teacher assigned to this subject allocation.");
    }
    if (mode === "CUSTOM" && customSubjectName.trim().length < 2) return toast.error("Enter a subject or activity name.");
    void onSave({
      dayOfWeek: selectedDay,
      periodId: selectedPeriodId,
      classSubjectId: mode === "ASSIGNED" ? classSubjectId : null,
      customSubjectName: mode === "CUSTOM" ? customSubjectName.trim() : null,
      teacherId: (mode === "ASSIGNED" ? effectiveTeacherId : teacherId) || null,
    });
  };

  return (
    <Modal title={entry ? "Edit timetable slot" : "Add to timetable"} onClose={onClose}>
      <form className="space-y-4" onSubmit={submit}>
        <div className="grid grid-cols-2 gap-3">
          <label><span className={labelClass}>Day</span><select className={inputClass} value={selectedDay} onChange={(event) => setSelectedDay(event.target.value as TimetableDay)}>{DAY_ORDER.map((item) => <option key={item} value={item}>{DAY_LABELS[item].label}</option>)}</select></label>
          <label><span className={labelClass}>Period</span><select className={inputClass} value={selectedPeriodId} onChange={(event) => setSelectedPeriodId(event.target.value)}>{periods.map((period) => <option key={period.id} value={period.id}>{period.name} · {period.startTime}–{period.endTime}</option>)}</select></label>
        </div>
        <div className="rounded-xl bg-[var(--color-primary-soft)]/50 p-3 text-xs text-[var(--color-text-muted)]">{selectedPeriod?.name} · {selectedPeriod?.startTime}–{selectedPeriod?.endTime}</div>

        {scope !== "SCHOOL" ? <div>
          <span className={labelClass}>What would you like to add?</span>
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-[var(--color-primary-soft)]/60 p-1">
            <button type="button" onClick={() => setMode("ASSIGNED")} className={`min-h-10 rounded-lg px-2 text-xs font-semibold transition ${mode === "ASSIGNED" ? "bg-[var(--color-surface)] text-[var(--color-text)] shadow-sm" : "text-[var(--color-text-muted)]"}`}>Class subject</button>
            <button type="button" onClick={() => setMode("CUSTOM")} className={`min-h-10 rounded-lg px-2 text-xs font-semibold transition ${mode === "CUSTOM" ? "bg-[var(--color-surface)] text-[var(--color-text)] shadow-sm" : "text-[var(--color-text-muted)]"}`}>Enter manually</button>
          </div>
        </div> : null}

        {mode === "ASSIGNED" && scope !== "SCHOOL" ? (
          <label>
            <span className={labelClass}>Subject allocation</span>
            <select
              className={inputClass}
              value={classSubjectId}
              onChange={(event) => {
                const value = event.target.value;
                const selected = subjects.find((item) => item.id === value);
                setClassSubjectId(value);
                setTeacherId(
                  selected?.currentTeacherAssignments.length === 1
                    ? selected.currentTeacherAssignments[0].staffId
                    : "",
                );
              }}
            >
              <option value="">Select subject allocation</option>
              {subjects.map((item) => (
                <option key={item.id} value={item.id}>
                  {getSubjectOptionLabel(item, programEnabled, programLabel)}
                </option>
              ))}
            </select>
            {subjects.length === 0 ? (
              <span className="mt-1 block text-xs text-amber-700">
                No active subject allocations are available for this class. Use “Enter manually” or allocate subjects first.
              </span>
            ) : null}
            {chosenSubject?.isCompulsory ? (
              <span className="mt-1 block text-[10px] text-[var(--color-text-muted)]">Compulsory subject</span>
            ) : chosenSubject ? (
              <span className="mt-1 block text-[10px] text-[var(--color-text-muted)]">Optional subject</span>
            ) : null}
          </label>
        ) : (
          <label>
            <span className={labelClass}>{scope === "SCHOOL" ? "Activity or school-wide item" : "Subject or activity name"}</span>
            <input
              className={inputClass}
              maxLength={100}
              value={customSubjectName}
              onChange={(event) => setCustomSubjectName(event.target.value)}
              placeholder={scope === "SCHOOL" ? "e.g. Morning assembly" : "e.g. Creative writing"}
            />
          </label>
        )}

        {mode === "ASSIGNED" && scope !== "SCHOOL" ? (
          <label>
            <span className={labelClass}>Teacher assigned to this allocation <span className="font-normal">(optional)</span></span>
            <select
              className={inputClass}
              value={effectiveTeacherId}
              onChange={(event) => setTeacherId(event.target.value)}
              disabled={!chosenSubject || assignedTeachers.length === 0 || assignedTeachers.length === 1}
            >
              <option value="">{!chosenSubject ? "Select a subject first" : assignedTeachers.length === 0 ? "No active teacher assignment" : "Select assigned teacher"}</option>
              {assignedTeachers.map((teacher) => (
                <option key={teacher.id} value={teacher.id}>{fullName(teacher)}</option>
              ))}
            </select>
            {chosenSubject && assignedTeachers.length === 0 ? (
              <span className="mt-1 block text-xs text-amber-700">
                No active teacher is assigned to this exact subject allocation for the current academic session. You can add the timetable slot without a teacher and assign one under Teaching Assignments.
              </span>
            ) : null}
            {assignedTeachers.length === 1 ? (
              <span className="mt-1 block text-xs text-emerald-700">{fullName(assignedTeachers[0])} is the active teacher for this allocation.</span>
            ) : null}
            {assignedTeachers.length > 1 ? (
              <span className="mt-1 block text-xs text-[var(--color-text-muted)]">This allocation has more than one active teacher. Select the teacher for this timetable slot.</span>
            ) : null}
          </label>
        ) : (
          <label>
            <span className={labelClass}>Teacher <span className="font-normal">(optional)</span></span>
            <select className={inputClass} value={teacherId} onChange={(event) => setTeacherId(event.target.value)}>
              <option value="">No teacher selected</option>
              {teachers.map((teacher) => <option key={teacher.id} value={teacher.id}>{fullName(teacher)}</option>)}
            </select>
          </label>
        )}

        <div
          className="sticky bottom-0 z-20 -mx-4 mt-5 border-t border-[var(--color-border)] bg-[var(--color-surface)]/95 px-4 pt-3 backdrop-blur-md sm:static sm:mx-0 sm:flex sm:items-center sm:justify-between sm:bg-transparent sm:px-0 sm:pb-0 sm:pt-4 sm:backdrop-blur-none"
          style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
        >
          {onDelete ? (
            <button
              type="button"
              className="mb-2 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold text-rose-600 transition hover:bg-rose-500/10 disabled:opacity-50 sm:mb-0 sm:w-auto"
              onClick={() => void onDelete()}
              disabled={saving}
            >
              <Trash2 size={15} /> Remove slot
            </button>
          ) : <span className="hidden sm:block" />}
          <div className="grid grid-cols-2 gap-2 sm:flex">
            <button type="button" className={`${secondaryButton} w-full sm:w-auto`} onClick={onClose} disabled={saving}>Cancel</button>
            <button type="submit" className={`${primaryButton} w-full sm:w-auto`} disabled={saving || !selectedPeriodId || (mode === "ASSIGNED" && assignedTeachers.length > 1 && !effectiveTeacherId)}>
              {saving ? <Loader2 size={15} className="animate-spin" /> : <CheckCircle2 size={15} />}
              {entry ? "Save changes" : "Add to timetable"}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}

export default TimetableBuilderPage;

