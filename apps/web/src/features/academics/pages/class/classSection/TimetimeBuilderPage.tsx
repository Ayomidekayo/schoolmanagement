import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Clock3,
  GraduationCap,
  Loader2,
  Plus,
  School,
  Send,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  useCreateTimetableEntry,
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
      <section className="max-h-[92dvh] w-full overflow-y-auto rounded-t-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl sm:max-w-lg sm:rounded-2xl" role="dialog" aria-modal="true" aria-label={title}>
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-4">
          <h2 className="text-base font-bold text-[var(--color-text)]">{title}</h2>
          <button type="button" onClick={onClose} className="rounded-lg p-2 text-[var(--color-text-muted)] hover:bg-[var(--color-primary-soft)]" aria-label="Close"><X size={18} /></button>
        </header>
        <div className="p-5">{children}</div>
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

function TimetableBuilderPage() {
  const [searchParams] = useSearchParams();
  const optionsQuery = useTimetableBuilderOptions();

  // The API now resolves the current academic session and term on the server.
  // Keep this local shape aligned with the builder-options response.
  type BuilderOptions = NonNullable<typeof optionsQuery.data> & {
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

  const scheduleQuery = useTimetable(scheduleId);
  const schedule = scheduleQuery.data;
  const openMutation = useOpenTimetable();
  const publishMutation = usePublishTimetable(scheduleId);
  const createEntryMutation = useCreateTimetableEntry(scheduleId);
  const updateEntryMutation = useUpdateTimetableEntry(scheduleId);
  const deleteEntryMutation = useDeleteTimetableEntry(scheduleId);

  const classes = options?.classes ?? [];
  const teachers = options?.teachers ?? [];
  const configuration = options?.configuration ?? null;
  const academicContext = options?.academicContext ?? null;

  const selectedClass = classes.find((item) => item.id === classId);
  const selectedSubjects = selectedClass?.classSubjects ?? [];
  const days = useMemo(() => {
    const available = schedule?.configuration.workingDays ?? options?.configuration?.workingDays ?? [];
    return DAY_ORDER.filter((day) => available.includes(day));
  }, [schedule?.configuration.workingDays, options?.configuration?.workingDays]);
  const periods = schedule?.configuration.periods ?? [];
  const isReadOnly = schedule?.status === "PUBLISHED" || schedule?.status === "ARCHIVED";

  const changeTarget = (action: () => void) => {
    action();
    setScheduleId("");
    setSlot(null);
  };

  const handleOpen = async () => {
    if (!academicContext?.academicSessionId || !academicContext.termId) {
      return toast.error(
        "The current academic session and term are not configured. Configure them before creating a timetable.",
      );
    }
    if (scope !== "SCHOOL" && !classId) return toast.error("Select a class.");
    if (scope === "SECTION" && !sectionId) return toast.error("Select a section.");

    try {
      // Session and term are resolved by the API. Do not send them from the client.
      const response = await openMutation.mutateAsync({
        scope,
        classId: scope === "SCHOOL" ? null : classId,
        sectionId: scope === "SECTION" ? sectionId : null,
      });
      setScheduleId(response.data.id);
    } catch {
      // The mutation reports a helpful toast.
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
      : `${selectedClass?.name ?? "Class"} · All sections`;

  if (optionsQuery.isLoading) {
    return <div className="flex min-h-[50vh] items-center justify-center text-sm text-[var(--color-text-muted)]"><Loader2 className="mr-2 animate-spin" size={18} /> Loading timetable setup…</div>;
  }

  if (optionsQuery.isError || !options) {
    return <div className="mx-auto max-w-4xl rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">Unable to load timetable setup. Refresh the page or try again.</div>;
  }

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-6 pb-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[var(--color-primary)]"><CalendarDays size={15} /> Academics</div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">Timetable</h1>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-[var(--color-text-muted)]">Create a weekly timetable for a class, a section or the whole school. Subjects already assigned to the class appear automatically.</p>
        </div>
        {schedule ? <StatusBadge status={schedule.status} /> : null}
      </div>

      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:p-5">
        <div className="mb-4 flex items-center gap-2"><div className="rounded-xl bg-[var(--color-primary-soft)] p-2 text-[var(--color-primary)]"><School size={18} /></div><div><h2 className="text-sm font-bold text-[var(--color-text)]">Timetable setup</h2><p className="text-xs text-[var(--color-text-muted)]">The current academic context is selected automatically. Choose where this timetable should apply.</p></div></div>
        <div className="mb-4 grid grid-cols-1 gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-primary-soft)]/30 p-3 sm:grid-cols-2">
          <div><p className="text-[10px] font-bold uppercase tracking-wide text-[var(--color-text-muted)]">Academic session</p><p className="mt-1 text-sm font-semibold text-[var(--color-text)]">{academicContext?.academicSessionName ?? "Not configured"}</p></div>
          <div><p className="text-[10px] font-bold uppercase tracking-wide text-[var(--color-text-muted)]">Current term</p><p className="mt-1 text-sm font-semibold text-[var(--color-text)]">{academicContext?.termName ?? "Not configured"}</p></div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <label><span className={labelClass}>Timetable type</span><select className={inputClass} value={scope} onChange={(event) => changeTarget(() => { setScope(event.target.value as TimetableScope); setClassId(""); setSectionId(""); })}><option value="CLASS">Class timetable · all sections</option><option value="SECTION">Individual section timetable</option><option value="SCHOOL">School-wide timetable</option></select></label>
          {scope !== "SCHOOL" ? <label><span className={labelClass}>Class</span><select className={inputClass} value={classId} onChange={(event) => changeTarget(() => { setClassId(event.target.value); setSectionId(""); })}><option value="">Select class</option>{classes.map((item) => <option key={item.id} value={item.id}>{item.name} ({item.code})</option>)}</select></label> : <div className="flex items-end"><div className="w-full rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-primary-soft)]/40 px-3 py-3 text-xs leading-5 text-[var(--color-text-muted)]">School-wide timetables are for common activities such as assembly, sports, clubs and shared events.</div></div>}
          {scope === "SECTION" ? <label><span className={labelClass}>Section</span><select className={inputClass} value={sectionId} onChange={(event) => changeTarget(() => setSectionId(event.target.value))} disabled={!selectedClass}><option value="">Select section</option>{(selectedClass?.sections ?? []).map((section) => <option key={section.id} value={section.id}>{section.name} ({section.code})</option>)}</select></label> : null}
        </div>
        <div className="mt-4 flex flex-col gap-3 border-t border-[var(--color-border)] pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-5 text-[var(--color-text-muted)]">{scope === "SCHOOL" ? "This timetable is separate from individual class timetables." : "Choose an existing class subject or type a one-off subject/activity while adding a period."}</p>
          <button type="button" className={primaryButton} onClick={handleOpen} disabled={openMutation.isPending || !academicContext?.academicSessionId || !academicContext?.termId || (scope !== "SCHOOL" && !classId) || (scope === "SECTION" && !sectionId)}>
            {openMutation.isPending ? <Loader2 size={16} className="animate-spin" /> : <CalendarDays size={16} />}
            {schedule && isReadOnly ? "Prepare next draft" : "Open timetable"}
          </button>
        </div>
        {!configuration || configuration.periods.length === 0 ? (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-800"><AlertCircle size={16} className="mt-0.5 shrink-0" />No active timetable configuration or periods were found. Complete Timetable Configuration before creating a weekly timetable.</div>
        ) : null}
      </section>

      {schedule ? (
        <section className="space-y-4">
          <div className="flex flex-col gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div className="min-w-0"><h2 className="truncate text-lg font-bold text-[var(--color-text)]">{schedule.name}</h2><p className="mt-1 text-xs text-[var(--color-text-muted)]">{targetDescription} · {options.academicContext?.academicSessionName ?? "Academic session"} · {options.academicContext?.termName ?? "Term"} · {schedule.version === 1 ? "Version 1" : `Version ${schedule.version}`}</p></div>
            <div className="flex flex-wrap items-center gap-2"><StatusBadge status={schedule.status} />{!isReadOnly ? <button type="button" className={primaryButton} onClick={() => publishMutation.mutate()} disabled={publishMutation.isPending || schedule.entries.length === 0}>{publishMutation.isPending ? <Loader2 size={16} className="animate-spin" /> : <Send size={15} />}Publish timetable</button> : <button type="button" className={secondaryButton} onClick={handleOpen} disabled={openMutation.isPending}><Plus size={15} />Prepare next version</button>}</div>
          </div>

          {schedule.configuration.periods.length === 0 ? <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">This timetable's configuration has no active periods. Update the configuration before continuing.</div> : null}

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
                    const teacher = entry?.teacher ? fullName(entry.teacher) : entry?.classSubject?.teacher ? `${entry.classSubject.teacher.firstName} ${entry.classSubject.teacher.lastName}` : "Teacher not assigned";
                    return <button key={`${day}-${period.id}`} type="button" disabled={isReadOnly} onClick={() => openEntry(day, period.id, entry)} className={`min-h-[88px] border-l border-[var(--color-border)] p-2 text-left transition ${entry ? "bg-emerald-500/[0.035] hover:bg-emerald-500/[0.07]" : "hover:bg-[var(--color-primary-soft)]/40"} disabled:cursor-default`}>
                      {entry ? <div className="h-full rounded-lg border border-emerald-500/20 bg-emerald-500/[0.04] p-2"><p className="line-clamp-2 text-xs font-bold leading-4 text-[var(--color-text)]">{subject}</p><p className="mt-1 line-clamp-2 text-[10px] leading-4 text-[var(--color-text-muted)]">{teacher}</p></div> : <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[var(--color-text-muted)]"><Plus size={12} /> Add</span>}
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
                  const teacher = entry?.teacher ? fullName(entry.teacher) : entry?.classSubject?.teacher ? `${entry.classSubject.teacher.firstName} ${entry.classSubject.teacher.lastName}` : "Teacher not assigned";
                  return <div key={period.id}>
                    <button type="button" disabled={isReadOnly} onClick={() => openEntry(day, period.id, entry)} className="flex w-full items-center gap-3 px-4 py-3 text-left disabled:cursor-default">
                      <div className="w-[92px] shrink-0"><p className="text-xs font-bold text-[var(--color-text)]">{period.name}</p><p className="mt-1 text-[10px] text-[var(--color-text-muted)]">{period.startTime}–{period.endTime}</p></div>
                      <div className="min-w-0 flex-1">{entry ? <><p className="truncate text-sm font-semibold text-[var(--color-text)]">{subject}</p><p className="mt-0.5 truncate text-xs text-[var(--color-text-muted)]">{teacher}</p></> : <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-text-muted)]"><Plus size={13} /> Add subject or activity</span>}</div>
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
          <h2 className="mt-4 text-base font-bold text-[var(--color-text)]">Your weekly timetable will appear here</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[var(--color-text-muted)]">The current academic session and term are selected automatically. Choose the timetable scope and target class to get started.</p>
        </section>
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
  subjects: TimetableClassSubjectOption[];
  teachers: TimetableTeacherOption[];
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
  const [teacherId, setTeacherId] = useState(entry?.teacherId ?? entry?.classSubject?.teacher?.id ?? "");

  const chosenSubject = subjects.find((subject) => subject.id === classSubjectId);
  const lockedTeacherId = mode === "ASSIGNED" ? chosenSubject?.teacherId ?? "" : "";
  const effectiveTeacherId = lockedTeacherId || teacherId;
  const selectedPeriod = periods.find((period) => period.id === selectedPeriodId);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (mode === "ASSIGNED" && !classSubjectId) return toast.error("Choose a subject assigned to this class.");
    if (mode === "CUSTOM" && customSubjectName.trim().length < 2) return toast.error("Enter a subject or activity name.");
    void onSave({
      dayOfWeek: selectedDay,
      periodId: selectedPeriodId,
      classSubjectId: mode === "ASSIGNED" ? classSubjectId : null,
      customSubjectName: mode === "CUSTOM" ? customSubjectName.trim() : null,
      teacherId: effectiveTeacherId || null,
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

        {mode === "ASSIGNED" && scope !== "SCHOOL" ? <label><span className={labelClass}>Subject assigned to this class</span><select className={inputClass} value={classSubjectId} onChange={(event) => { const value = event.target.value; setClassSubjectId(value); setTeacherId(subjects.find((item) => item.id === value)?.teacherId ?? ""); }}><option value="">Select subject</option>{subjects.map((item) => <option key={item.id} value={item.id}>{item.subject.name} ({item.subject.code})</option>)}</select>{subjects.length === 0 ? <span className="mt-1 block text-xs text-amber-700">No active subjects are assigned to this class yet. Use “Enter manually” or assign subjects first.</span> : null}</label> : <label><span className={labelClass}>{scope === "SCHOOL" ? "Activity or school-wide item" : "Subject or activity name"}</span><input className={inputClass} maxLength={100} value={customSubjectName} onChange={(event) => setCustomSubjectName(event.target.value)} placeholder={scope === "SCHOOL" ? "e.g. Morning assembly" : "e.g. Creative writing"} /></label>}

        {mode === "ASSIGNED" && scope !== "SCHOOL" && chosenSubject?.teacher ? <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/[0.05] p-3"><p className="text-[10px] font-bold uppercase tracking-wide text-emerald-700">Assigned teacher</p><p className="mt-1 text-sm font-semibold text-[var(--color-text)]">{chosenSubject.teacher.firstName} {chosenSubject.teacher.lastName}</p></div> : <label><span className={labelClass}>Teacher <span className="font-normal">(optional)</span></span><select className={inputClass} value={effectiveTeacherId} onChange={(event) => setTeacherId(event.target.value)}><option value="">No teacher selected</option>{teachers.map((teacher) => <option key={teacher.id} value={teacher.id}>{fullName(teacher)}</option>)}</select></label>}

        <div className="flex flex-col-reverse gap-2 border-t border-[var(--color-border)] pt-4 sm:flex-row sm:items-center sm:justify-between">
          {onDelete ? <button type="button" className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold text-rose-600 hover:bg-rose-500/10 disabled:opacity-50" onClick={() => void onDelete()} disabled={saving}><Trash2 size={15} />Remove slot</button> : <span />}
          <div className="flex gap-2"><button type="button" className={secondaryButton} onClick={onClose} disabled={saving}>Cancel</button><button type="submit" className={primaryButton} disabled={saving || !selectedPeriodId}>{saving ? <Loader2 size={15} className="animate-spin" /> : <CheckCircle2 size={15} />}{entry ? "Save changes" : "Add to timetable"}</button></div>
        </div>
      </form>
    </Modal>
  );
}

export default TimetableBuilderPage;
