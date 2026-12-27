
import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { motion } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  Edit3,
  Layers3,
  Plus,
  RefreshCw,
  Settings2,
  Sparkles,
  Trash2,
  Utensils,
  X,
} from "lucide-react";

import {
  useActivateTimetableConfiguration,
  useCreateTimetableBreak,
  useCreateTimetableConfiguration,
  useCreateTimetablePeriod,
  useDeactivateTimetableConfiguration,
  useDeactivateTimetablePeriod,
  useDeleteTimetableBreak,
  useGenerateTimetablePeriods,
  useReactivateTimetablePeriod,
  useTimetableConfigurationById,
  useTimetableConfigurations,
  useUpdateTimetableBreak,
  useUpdateTimetableConfiguration,
  useUpdateTimetablePeriod,
} from "../hooks/timetable-configuration.hooks";
import type {
  CreateTimetableBreakInput,
  CreateTimetableConfigurationInput,
  CreateTimetablePeriodInput,
  TimetableBreak,
  TimetableBreakType,
  TimetableConfiguration,
  TimetableDay,
  TimetableMode,
  TimetablePeriod,
  UpdateTimetableBreakInput,
  UpdateTimetableConfigurationInput,
  UpdateTimetablePeriodInput,
} from "../types/timetable-configuration.types";

const PAGE_SIZE = 20;
const DAYS: { value: TimetableDay; label: string; short: string }[] = [
  { value: "MONDAY", label: "Monday", short: "Mon" },
  { value: "TUESDAY", label: "Tuesday", short: "Tue" },
  { value: "WEDNESDAY", label: "Wednesday", short: "Wed" },
  { value: "THURSDAY", label: "Thursday", short: "Thu" },
  { value: "FRIDAY", label: "Friday", short: "Fri" },
  { value: "SATURDAY", label: "Saturday", short: "Sat" },
];

const inputClass = "h-11 w-full min-w-0 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)] outline-none transition placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/20 disabled:cursor-not-allowed disabled:opacity-50";
const labelClass = "mb-1.5 block text-xs font-semibold text-[var(--color-text-muted)] sm:text-sm";
const primaryButton = "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50";
const secondaryButton = "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 text-sm font-medium text-[var(--color-text)] transition hover:bg-[var(--color-primary-soft)] disabled:cursor-not-allowed disabled:opacity-50";

function StatusPill({ active }: { active: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${active ? "bg-emerald-500/10 text-emerald-700" : "bg-slate-500/10 text-[var(--color-text-muted)]"}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${active ? "bg-emerald-500" : "bg-slate-400"}`} />
      {active ? "Active" : "Inactive"}
    </span>
  );
}

function Modal({ title, description, onClose, children }: { title: string; description?: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <motion.div initial={{ opacity: 0, y: 16, scale: 0.99 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="max-h-[92dvh] w-full overflow-y-auto rounded-t-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl sm:max-w-xl sm:rounded-2xl" role="dialog" aria-modal="true" aria-label={title}>
        <div className="sticky top-0 z-10 flex items-start justify-between border-b border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-4">
          <div className="min-w-0 pr-3">
            <h2 className="text-base font-bold text-[var(--color-text)]">{title}</h2>
            {description ? <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">{description}</p> : null}
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-2 text-[var(--color-text-muted)] hover:bg-[var(--color-primary-soft)]" aria-label="Close dialog"><X size={18} /></button>
        </div>
        <div className="p-5">{children}</div>
      </motion.div>
    </div>
  );
}

function ConfigurationForm({ initial, pending, onCancel, onSubmit }: {
  initial?: TimetableConfiguration;
  pending: boolean;
  onCancel: () => void;
  onSubmit: (input: CreateTimetableConfigurationInput | UpdateTimetableConfigurationInput) => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [mode, setMode] = useState<TimetableMode>(initial?.mode ?? "AUTOMATIC");
  const [startTime, setStartTime] = useState(initial?.startTime ?? "08:00");
  const [duration, setDuration] = useState(String(initial?.periodDurationMinutes ?? 40));
  const [count, setCount] = useState(String(initial?.numberOfPeriods ?? 8));
  const [workingDays, setWorkingDays] = useState<TimetableDay[]>(initial?.workingDays ?? ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"]);

  function toggleDay(day: TimetableDay) {
    setWorkingDays((current) => current.includes(day) ? current.filter((item) => item !== day) : [...current, day]);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const common = {
      name: name.trim(),
      mode,
      startTime,
      periodDurationMinutes: mode === "AUTOMATIC" ? Number(duration) : null,
      numberOfPeriods: mode === "AUTOMATIC" ? Number(count) : null,
      workingDays,
    };
    onSubmit(initial ? common : { ...common, isActive: true });
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div>
        <label className={labelClass} htmlFor="configuration-name">Configuration name</label>
        <input id="configuration-name" className={inputClass} value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Standard School Timetable" required minLength={2} maxLength={100} />
      </div>
      <div>
        <label className={labelClass}>Timetable setup mode</label>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {(["AUTOMATIC", "MANUAL"] as const).map((item) => (
            <button key={item} type="button" onClick={() => setMode(item)} className={`rounded-xl border p-3 text-left transition ${mode === item ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)]" : "border-[var(--color-border)] hover:bg-[var(--color-primary-soft)]"}`}>
              <span className="block text-sm font-semibold text-[var(--color-text)]">{item === "AUTOMATIC" ? "Automatic periods" : "Manual periods"}</span>
              <span className="mt-1 block text-xs leading-5 text-[var(--color-text-muted)]">{item === "AUTOMATIC" ? "Generate equal-length periods from a start time." : "Enter each period's start and end time yourself."}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="configuration-start">School timetable starts</label>
          <input id="configuration-start" type="time" className={inputClass} value={startTime} onChange={(event) => setStartTime(event.target.value)} required />
        </div>
        {mode === "AUTOMATIC" ? <>
          <div>
            <label className={labelClass} htmlFor="period-duration">Period duration (minutes)</label>
            <input id="period-duration" type="number" min={5} max={240} className={inputClass} value={duration} onChange={(event) => setDuration(event.target.value)} required />
          </div>
          <div>
            <label className={labelClass} htmlFor="period-count">Number of periods</label>
            <input id="period-count" type="number" min={1} max={20} className={inputClass} value={count} onChange={(event) => setCount(event.target.value)} required />
          </div>
        </> : null}
      </div>
      <div>
        <label className={labelClass}>Working days</label>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {DAYS.map((day) => {
            const selected = workingDays.includes(day.value);
            return <button type="button" key={day.value} onClick={() => toggleDay(day.value)} className={`flex min-h-10 items-center justify-center gap-1 rounded-lg border px-2 text-xs font-semibold transition ${selected ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]" : "border-[var(--color-border)] text-[var(--color-text-muted)]"}`} aria-pressed={selected}>{selected ? <Check size={13} /> : null}{day.short}</button>;
          })}
        </div>
        {workingDays.length === 0 ? <p className="mt-2 text-xs text-red-600">Select at least one working day.</p> : null}
      </div>
      <div className="flex flex-col-reverse gap-2 border-t border-[var(--color-border)] pt-4 sm:flex-row sm:justify-end">
        <button type="button" className={secondaryButton} onClick={onCancel}>Cancel</button>
        <button type="submit" className={primaryButton} disabled={pending || workingDays.length === 0}>{pending ? "Saving…" : initial ? "Save changes" : "Create configuration"}</button>
      </div>
    </form>
  );
}

function PeriodForm({ initial, pending, onCancel, onSubmit }: {
  initial?: TimetablePeriod;
  pending: boolean;
  onCancel: () => void;
  onSubmit: (input: CreateTimetablePeriodInput | UpdateTimetablePeriodInput) => void;
}) {
  const [name, setName] = useState(initial?.name ?? "Period 1");
  const [startTime, setStartTime] = useState(initial?.startTime ?? "08:00");
  const [endTime, setEndTime] = useState(initial?.endTime ?? "08:40");
  const [sequence, setSequence] = useState(String(initial?.sequence ?? 1));
  const invalidTime = startTime >= endTime;
  return <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); onSubmit({ name, startTime, endTime, sequence: Number(sequence) }); }}>
    <div><label className={labelClass}>Period name</label><input className={inputClass} value={name} onChange={(event) => setName(event.target.value)} required minLength={2} maxLength={60} /></div>
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <div><label className={labelClass}>Start time</label><input type="time" className={inputClass} value={startTime} onChange={(event) => setStartTime(event.target.value)} required /></div>
      <div><label className={labelClass}>End time</label><input type="time" className={inputClass} value={endTime} onChange={(event) => setEndTime(event.target.value)} required /></div>
    </div>
    <div><label className={labelClass}>Sequence</label><input type="number" min={1} max={20} className={inputClass} value={sequence} onChange={(event) => setSequence(event.target.value)} required /></div>
    {invalidTime ? <p className="text-xs text-red-600">End time must be later than start time.</p> : null}
    <div className="flex flex-col-reverse gap-2 border-t border-[var(--color-border)] pt-4 sm:flex-row sm:justify-end"><button type="button" className={secondaryButton} onClick={onCancel}>Cancel</button><button type="submit" disabled={pending || invalidTime} className={primaryButton}>{pending ? "Saving…" : initial ? "Save period" : "Add period"}</button></div>
  </form>;
}

function BreakForm({ initial, pending, activePeriods, onCancel, onSubmit }: {
  initial?: TimetableBreak;
  pending: boolean;
  activePeriods: TimetablePeriod[];
  onCancel: () => void;
  onSubmit: (input: CreateTimetableBreakInput | UpdateTimetableBreakInput) => void;
}) {
  const [name, setName] = useState(initial?.name ?? "Morning Break");
  const [afterPeriod, setAfterPeriod] = useState(
    String(initial?.afterPeriod ?? activePeriods[0]?.sequence ?? 0),
  );
  const [durationMinutes, setDurationMinutes] = useState(String(initial?.durationMinutes ?? 20));
  const [type, setType] = useState<TimetableBreakType>(initial?.type ?? "BREAK");
  return <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); onSubmit({ name, afterPeriod: Number(afterPeriod), durationMinutes: Number(durationMinutes), type }); }}>
    <div><label className={labelClass}>Break name</label><input className={inputClass} value={name} onChange={(event) => setName(event.target.value)} required minLength={2} maxLength={60} /></div>
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <div><label className={labelClass}>Break position</label><select className={inputClass} value={afterPeriod} onChange={(event) => setAfterPeriod(event.target.value)} required><option value="0">Before Period 1</option>{activePeriods.map((period) => <option key={period.id} value={period.sequence}>After {period.name}</option>)}</select><p className="mt-1 text-xs text-[var(--color-text-muted)]">Only active teaching periods are available as break positions.</p></div>
      <div><label className={labelClass}>Duration (minutes)</label><input type="number" min={1} max={240} className={inputClass} value={durationMinutes} onChange={(event) => setDurationMinutes(event.target.value)} required /></div>
    </div>
    <div><label className={labelClass}>Break type</label><select className={inputClass} value={type} onChange={(event) => setType(event.target.value as TimetableBreakType)}><option value="BREAK">Break</option><option value="LUNCH">Lunch</option><option value="ASSEMBLY">Assembly</option><option value="OTHER">Other</option></select></div>
    <div className="flex flex-col-reverse gap-2 border-t border-[var(--color-border)] pt-4 sm:flex-row sm:justify-end"><button type="button" className={secondaryButton} onClick={onCancel}>Cancel</button><button type="submit" className={primaryButton} disabled={pending}>{pending ? "Saving…" : initial ? "Save break" : "Add break"}</button></div>
  </form>;
}

export default function TimetableConfigurationPage() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();
  const navigationState = location.state as { returnTo?: string; backTo?: string } | null;
  const returnTo = navigationState?.returnTo;
  const backTo = navigationState?.backTo;
  const [periodsNeedRegeneration, setPeriodsNeedRegeneration] = useState(false);

  // Refresh builder options after leaving configuration so newly activated
  // profiles and periods are visible immediately when returning.
  useEffect(() => {
    return () => {
      void queryClient.invalidateQueries({
        queryKey: ["timetable-builder", "options"],
      });
    };
  }, [queryClient]);

  function navigateToBuilder() {
    const state = backTo ? { returnTo: backTo } : undefined;

    if (returnTo) {
      navigate(returnTo, { state });
      return;
    }

    navigate("/academic/timetable/builder", { state });
  }

  function handleBack() {
    navigateToBuilder();
  }

  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [activeTab, setActiveTab] = useState<"periods" | "breaks">("periods");
  const [configurationModal, setConfigurationModal] = useState(false);
  const [editingConfiguration, setEditingConfiguration] = useState<TimetableConfiguration | undefined>();
  const [periodModal, setPeriodModal] = useState(false);
  const [editingPeriod, setEditingPeriod] = useState<TimetablePeriod | undefined>();
  const [breakModal, setBreakModal] = useState(false);
  const [editingBreak, setEditingBreak] = useState<TimetableBreak | undefined>();

  const listQuery = useMemo(() => ({ search: search.trim() || undefined, page: 1, limit: PAGE_SIZE }), [search]);
  const configurationsQuery = useTimetableConfigurations(listQuery);
  const configurations = configurationsQuery.data?.items ?? [];
  const effectiveSelectedId = selectedId || configurations.find((item) => item.isActive)?.id || configurations[0]?.id || "";
  const configurationQuery = useTimetableConfigurationById(effectiveSelectedId);
  const selected = configurationQuery.data ?? configurations.find((item) => item.id === effectiveSelectedId);

  useEffect(() => {
    setPeriodsNeedRegeneration(false);
  }, [effectiveSelectedId]);

  const activePeriodCount = selected?.periods.filter((period) => period.isActive).length ?? 0;
  const hasWorkingDays = (selected?.workingDays.length ?? 0) > 0;
  const configurationReady = Boolean(selected?.isActive && activePeriodCount > 0 && hasWorkingDays);
  const canContinue = configurationReady && !periodsNeedRegeneration;

  const createConfiguration = useCreateTimetableConfiguration();
  const updateConfiguration = useUpdateTimetableConfiguration();
  const activateConfiguration = useActivateTimetableConfiguration();
  const deactivateConfiguration = useDeactivateTimetableConfiguration();
  const createPeriod = useCreateTimetablePeriod(effectiveSelectedId);
  const updatePeriod = useUpdateTimetablePeriod(effectiveSelectedId);
  const deactivatePeriod = useDeactivateTimetablePeriod(effectiveSelectedId);
  const reactivatePeriod = useReactivateTimetablePeriod(effectiveSelectedId);
  const generatePeriods = useGenerateTimetablePeriods(effectiveSelectedId);
  const createBreak = useCreateTimetableBreak(effectiveSelectedId);
  const updateBreak = useUpdateTimetableBreak(effectiveSelectedId);
  const deleteBreak = useDeleteTimetableBreak(effectiveSelectedId);

  const activeConfiguration = configurations.find((item) => item.isActive);
  const workingDayLabels = selected?.workingDays.map((day) => DAYS.find((item) => item.value === day)?.short ?? day) ?? [];

  function openCreateConfiguration() { setEditingConfiguration(undefined); setConfigurationModal(true); }
  function openEditConfiguration(configuration: TimetableConfiguration) { setEditingConfiguration(configuration); setConfigurationModal(true); }

  async function handleConfigurationSubmit(input: CreateTimetableConfigurationInput | UpdateTimetableConfigurationInput) {
    if (editingConfiguration) {
      const hadGeneratedPeriods = Boolean(selected?.periods.some((period) => period.isActive));
      await updateConfiguration.mutateAsync({ id: editingConfiguration.id, input: input as UpdateTimetableConfigurationInput });
      setSelectedId(editingConfiguration.id);
      setPeriodsNeedRegeneration(input.mode === "AUTOMATIC" && hadGeneratedPeriods);
    } else {
      const result = await createConfiguration.mutateAsync(input as CreateTimetableConfigurationInput);
      setSelectedId(result.data.id);
      setPeriodsNeedRegeneration(false);
    }
    setConfigurationModal(false);
  }

  async function handlePeriodSubmit(input: CreateTimetablePeriodInput | UpdateTimetablePeriodInput) {
    if (editingPeriod) await updatePeriod.mutateAsync({ periodId: editingPeriod.id, input: input as UpdateTimetablePeriodInput });
    else await createPeriod.mutateAsync(input as CreateTimetablePeriodInput);
    setPeriodModal(false);
  }

  function openCreateBreak() {
    if (activePeriodCount === 0) {
      setActiveTab("periods");
      toast.error("Create or generate at least one active teaching period before adding a break.", {
        description: "A break must be placed before the first period or after an existing active period.",
      });
      return;
    }
    setEditingBreak(undefined);
    setBreakModal(true);
  }

  async function handleBreakSubmit(input: CreateTimetableBreakInput | UpdateTimetableBreakInput) {
    const hasActivePeriods = (selected?.periods.some((period) => period.isActive) ?? false);
    if (!hasActivePeriods) {
      setActiveTab("periods");
      toast.error("Create or generate at least one active teaching period before adding a break.");
      return;
    }

    const isValidPosition = input.afterPeriod === 0 || Boolean(
      selected?.periods.some((period) => period.isActive && period.sequence === input.afterPeriod),
    );
    if (!isValidPosition) {
      toast.error("Choose a break position that matches an active teaching period.");
      return;
    }

    if (editingBreak) await updateBreak.mutateAsync({ breakId: editingBreak.id, input: input as UpdateTimetableBreakInput });
    else await createBreak.mutateAsync(input as CreateTimetableBreakInput);

    if (selected?.mode === "AUTOMATIC" && selected.periods.some((period) => period.isActive)) {
      setPeriodsNeedRegeneration(true);
    }
    setBreakModal(false);
  }

  async function handleGeneratePeriods() {
    try {
      await generatePeriods.mutateAsync();
      setPeriodsNeedRegeneration(false);
    } catch {
      // The mutation hook reports the server error. Keep the warning visible.
    }
  }

  function confirmDeactivateConfiguration(configuration: TimetableConfiguration) {
    if (window.confirm(`Deactivate "${configuration.name}"? Existing published schedules will retain their configuration, but this profile will no longer be the active default.`)) {
      deactivateConfiguration.mutate(configuration.id);
    }
  }

  async function confirmDeleteBreak(item: TimetableBreak) {
    if (!window.confirm(`Remove "${item.name}" from this configuration?`)) return;
    try {
      await deleteBreak.mutateAsync(item.id);
      if (selected?.mode === "AUTOMATIC" && selected.periods.some((period) => period.isActive)) {
        setPeriodsNeedRegeneration(true);
      }
    } catch {
      // The mutation hook reports the server error.
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-5 px-3 py-4 sm:px-5 sm:py-6 lg:px-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <button
            type="button"
            onClick={handleBack}
            className="mb-4 inline-flex min-h-10 items-center gap-2 rounded-xl px-2 text-sm font-semibold text-[var(--color-text-muted)] transition hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
          >
            <ArrowLeft size={17} /> Back to timetable
          </button>
          <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[var(--color-primary)]"><Settings2 size={14} /> Academic operations</div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">Timetable configuration</h1>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-[var(--color-text-muted)]">Set school working days, teaching periods and breaks before building weekly schedules.</p>
        </div>
        <button type="button" onClick={openCreateConfiguration} className={`${primaryButton} w-full sm:w-auto`}><Plus size={17} /> New configuration</button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm"><div className="flex items-center justify-between"><span className="text-xs font-medium text-[var(--color-text-muted)]">Configurations</span><Layers3 size={17} className="text-[var(--color-primary)]" /></div><p className="mt-2 text-2xl font-bold text-[var(--color-text)]">{configurationsQuery.data?.pagination.total ?? 0}</p><p className="mt-1 text-xs text-[var(--color-text-muted)]">Saved timetable profiles</p></div>
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm"><div className="flex items-center justify-between"><span className="text-xs font-medium text-[var(--color-text-muted)]">Active configuration</span><CheckCircle2 size={17} className="text-emerald-600" /></div><p className="mt-2 truncate text-lg font-bold text-[var(--color-text)]">{activeConfiguration?.name ?? "Not configured"}</p><p className="mt-1 text-xs text-[var(--color-text-muted)]">Default for new schedules</p></div>
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm"><div className="flex items-center justify-between"><span className="text-xs font-medium text-[var(--color-text-muted)]">Selected periods</span><Clock3 size={17} className="text-[var(--color-primary)]" /></div><p className="mt-2 text-2xl font-bold text-[var(--color-text)]">{selected?.periods.filter((period) => period.isActive).length ?? 0}</p><p className="mt-1 text-xs text-[var(--color-text-muted)]">Active periods in selected profile</p></div>
      </div>

      <div className="grid min-w-0 grid-cols-1 items-start gap-4 xl:grid-cols-[320px_minmax(0,1fr)]">
        <section className="min-w-0 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 shadow-sm sm:p-4">
          <div className="mb-3 flex items-center justify-between gap-2"><div><h2 className="text-sm font-bold text-[var(--color-text)]">Saved configurations</h2><p className="mt-0.5 text-xs text-[var(--color-text-muted)]">Choose a profile to manage</p></div><span className="rounded-lg bg-[var(--color-primary-soft)] px-2 py-1 text-xs font-semibold text-[var(--color-primary)]">{configurations.length}</span></div>
          <input className={inputClass} value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search configurations…" aria-label="Search configurations" />
          {configurationsQuery.isError ? <div className="mt-3 rounded-xl border border-red-500/20 bg-red-500/5 p-3"><p className="text-xs font-semibold text-red-700">Unable to load timetable configurations.</p><button type="button" onClick={() => configurationsQuery.refetch()} className="mt-2 text-xs font-semibold text-[var(--color-primary)]">Try again</button></div> : null}
          <div className="mt-3 space-y-2">
            {configurationsQuery.isLoading ? <div className="space-y-2">{[1, 2, 3].map((item) => <div key={item} className="h-20 animate-pulse rounded-xl bg-[var(--color-primary-soft)]" />)}</div> : null}
            {!configurationsQuery.isLoading && configurations.length === 0 ? <div className="rounded-xl border border-dashed border-[var(--color-border)] px-4 py-8 text-center"><Settings2 className="mx-auto text-[var(--color-text-muted)]" size={24} /><p className="mt-2 text-sm font-semibold text-[var(--color-text)]">No configurations yet</p><p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">Create your school's first timetable profile.</p><button type="button" onClick={openCreateConfiguration} className={`${primaryButton} mt-4`}><Plus size={15} /> Create configuration</button></div> : null}
            {configurations.map((configuration) => {
              const active = configuration.id === effectiveSelectedId;
              return <button key={configuration.id} type="button" onClick={() => setSelectedId(configuration.id)} className={`w-full rounded-xl border p-3 text-left transition ${active ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)]/60" : "border-[var(--color-border)] hover:bg-[var(--color-primary-soft)]"}`}>
                <div className="flex items-start justify-between gap-2"><span className="min-w-0 truncate text-sm font-semibold text-[var(--color-text)]">{configuration.name}</span>{active ? <CheckCircle2 size={16} className="shrink-0 text-[var(--color-primary)]" /> : null}</div>
                <div className="mt-2 flex flex-wrap items-center gap-2"><StatusPill active={configuration.isActive} /><span className="rounded-full bg-[var(--color-primary-soft)] px-2 py-1 text-[10px] font-semibold text-[var(--color-text-muted)]">{configuration.mode === "AUTOMATIC" ? "Automatic" : "Manual"}</span></div>
                <p className="mt-2 text-xs text-[var(--color-text-muted)]">{configuration.periods.filter((period) => period.isActive).length} periods · {configuration.workingDays.length} working days</p>
              </button>;
            })}
          </div>
        </section>

        <section className="min-w-0 space-y-4">
          {!selected ? <div className="rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-12 text-center"><CalendarDays className="mx-auto text-[var(--color-text-muted)]" size={30} /><h2 className="mt-3 text-base font-bold text-[var(--color-text)]">Select a timetable configuration</h2><p className="mt-1 text-sm text-[var(--color-text-muted)]">Your configuration details and period settings will appear here.</p></div> : <>
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><StatusPill active={selected.isActive} /><span className="rounded-full bg-[var(--color-primary-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--color-text-muted)]">{selected.mode === "AUTOMATIC" ? "Automatic mode" : "Manual mode"}</span></div><h2 className="mt-3 break-words text-xl font-bold text-[var(--color-text)] sm:text-2xl">{selected.name}</h2><p className="mt-1 text-sm text-[var(--color-text-muted)]">School day begins at {selected.startTime}{selected.mode === "AUTOMATIC" && selected.periodDurationMinutes ? ` · ${selected.periodDurationMinutes}-minute periods` : ""}</p><div className="mt-3 flex flex-wrap gap-1.5">{workingDayLabels.map((day) => <span key={day} className="rounded-lg border border-[var(--color-border)] px-2 py-1 text-[11px] font-semibold text-[var(--color-text-muted)]">{day}</span>)}</div></div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => openEditConfiguration(selected)} className={secondaryButton}><Edit3 size={15} /> Edit settings</button>
                  {selected.isActive ? <button type="button" onClick={() => confirmDeactivateConfiguration(selected)} className={secondaryButton} disabled={deactivateConfiguration.isPending}>Deactivate</button> : <button type="button" onClick={() => activateConfiguration.mutate(selected.id)} className={primaryButton} disabled={activateConfiguration.isPending}>Set active</button>}
                </div>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
              <div className="flex flex-col gap-3 border-b border-[var(--color-border)] p-4 sm:flex-row sm:items-center sm:justify-between">
                <div><h3 className="text-sm font-bold text-[var(--color-text)]">Daily structure</h3><p className="mt-0.5 text-xs text-[var(--color-text-muted)]">Manage teaching periods and school breaks.</p></div>
                <div className="grid grid-cols-2 rounded-xl bg-[var(--color-primary-soft)] p-1">
                  <button type="button" onClick={() => setActiveTab("periods")} className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${activeTab === "periods" ? "bg-[var(--color-surface)] text-[var(--color-text)] shadow-sm" : "text-[var(--color-text-muted)]"}`}>Periods ({selected.periods.length})</button>
                  <button type="button" onClick={() => setActiveTab("breaks")} className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${activeTab === "breaks" ? "bg-[var(--color-surface)] text-[var(--color-text)] shadow-sm" : "text-[var(--color-text-muted)]"}`}>Breaks ({selected.breaks.length})</button>
                </div>
              </div>

              {activeTab === "periods" ? <div className="p-4 sm:p-5">
                <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div><h4 className="text-sm font-semibold text-[var(--color-text)]">Teaching periods</h4><p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">Each period must have a unique sequence and must not overlap another active period.</p></div><div className="flex flex-wrap gap-2">{selected.mode === "AUTOMATIC" ? <button type="button" className={secondaryButton} onClick={() => { if (window.confirm("Generate or regenerate periods from the configured start time, duration and breaks? Regeneration is blocked when timetable entries already use these periods.")) void handleGeneratePeriods(); }} disabled={generatePeriods.isPending}><Sparkles size={15} /> {generatePeriods.isPending ? "Generating…" : selected.periods.length ? "Regenerate periods" : "Generate periods"}</button> : <button type="button" className={primaryButton} onClick={() => { setEditingPeriod(undefined); setPeriodModal(true); }}><Plus size={15} /> Add period</button>}</div></div>
                {selected.periods.length === 0 ? <div className="rounded-xl border border-dashed border-[var(--color-border)] px-4 py-9 text-center"><Clock3 size={25} className="mx-auto text-[var(--color-text-muted)]" /><p className="mt-2 text-sm font-semibold text-[var(--color-text)]">No periods configured</p><p className="mt-1 text-xs text-[var(--color-text-muted)]">{selected.mode === "AUTOMATIC" ? "Generate periods using your configuration or add them manually." : "Add the periods used by your school day."}</p></div> : <div className="space-y-2">
                  {selected.periods.map((period) => <div key={period.id} className={`flex flex-col gap-3 rounded-xl border p-3 sm:flex-row sm:items-center sm:justify-between ${period.isActive ? "border-[var(--color-border)]" : "border-dashed border-[var(--color-border)] opacity-70"}`}>
                    <div className="flex min-w-0 items-center gap-3"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-sm font-bold text-[var(--color-primary)]">{period.sequence}</div><div className="min-w-0"><p className="truncate text-sm font-semibold text-[var(--color-text)]">{period.name}</p><p className="mt-0.5 text-xs text-[var(--color-text-muted)]">{period.startTime} – {period.endTime}</p></div></div>
                    <div className="flex items-center justify-between gap-2 sm:justify-end"><StatusPill active={period.isActive} />{selected.mode === "MANUAL" ? <div className="flex gap-1"><button type="button" onClick={() => { setEditingPeriod(period); setPeriodModal(true); }} className="rounded-lg p-2 text-[var(--color-text-muted)] hover:bg-[var(--color-primary-soft)]" aria-label={`Edit ${period.name}`}><Edit3 size={15} /></button>{period.isActive ? <button type="button" onClick={() => { if (window.confirm(`Deactivate ${period.name}?`)) deactivatePeriod.mutate(period.id); }} className="rounded-lg p-2 text-[var(--color-text-muted)] hover:bg-red-500/10 hover:text-red-600" aria-label={`Deactivate ${period.name}`}><X size={15} /></button> : <button type="button" onClick={() => reactivatePeriod.mutate(period.id)} className="rounded-lg p-2 text-emerald-600 hover:bg-emerald-500/10" aria-label={`Reactivate ${period.name}`}><RefreshCw size={15} /></button>}</div> : null}</div>
                  </div>)}
                </div>}
              </div> : <div className="p-4 sm:p-5">
                <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div><h4 className="text-sm font-semibold text-[var(--color-text)]">Breaks and non-teaching intervals</h4><p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">A break is placed after a period and shifts automatically generated periods that follow it.</p></div><button type="button" className={primaryButton} onClick={openCreateBreak} disabled={activePeriodCount === 0} title={activePeriodCount === 0 ? "Create or generate a period before adding a break" : undefined}><Plus size={15} /> Add break</button></div>
                {activePeriodCount === 0 ? <div className="mb-4 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-xs leading-5 text-[var(--color-text-muted)]">Create a manual period or generate automatic periods in the <strong>Periods</strong> tab before adding a break. Break positions must refer to an existing active period.</div> : null}
                {selected.mode === "AUTOMATIC" && selected.periods.length > 0 ? <div className="mb-4 flex flex-col gap-2 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 sm:flex-row sm:items-center sm:justify-between"><p className="text-xs leading-5 text-[var(--color-text-muted)]">After adding or changing breaks, regenerate periods so the break durations are reflected in the next period start times.</p><button type="button" className={secondaryButton} onClick={() => void handleGeneratePeriods()} disabled={generatePeriods.isPending}><RefreshCw size={14} /> {generatePeriods.isPending ? "Regenerating…" : "Regenerate periods"}</button></div> : null}
                {selected.breaks.length === 0 ? <div className="rounded-xl border border-dashed border-[var(--color-border)] px-4 py-9 text-center"><Utensils size={25} className="mx-auto text-[var(--color-text-muted)]" /><p className="mt-2 text-sm font-semibold text-[var(--color-text)]">No breaks configured</p><p className="mt-1 text-xs text-[var(--color-text-muted)]">Add morning break, lunch or assembly intervals.</p></div> : <div className="space-y-2">{selected.breaks.map((item) => <div key={item.id} className="flex flex-col gap-3 rounded-xl border border-[var(--color-border)] p-3 sm:flex-row sm:items-center sm:justify-between"><div className="flex min-w-0 items-center gap-3"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-700"><Utensils size={17} /></div><div className="min-w-0"><p className="truncate text-sm font-semibold text-[var(--color-text)]">{item.name}</p><p className="mt-0.5 text-xs text-[var(--color-text-muted)]">After Period {item.afterPeriod} · {item.durationMinutes} minutes · {item.type.toLowerCase()}</p></div></div><div className="flex justify-end gap-1"><button type="button" onClick={() => { setEditingBreak(item); setBreakModal(true); }} className="rounded-lg p-2 text-[var(--color-text-muted)] hover:bg-[var(--color-primary-soft)]" aria-label={`Edit ${item.name}`}><Edit3 size={15} /></button><button type="button" onClick={() => confirmDeleteBreak(item)} className="rounded-lg p-2 text-[var(--color-text-muted)] hover:bg-red-500/10 hover:text-red-600" aria-label={`Remove ${item.name}`}><Trash2 size={15} /></button></div></div>)}</div>}
              </div>}
            </div>

            {periodsNeedRegeneration ? (
              <div role="status" className="flex flex-col gap-3 rounded-xl border border-amber-500/25 bg-amber-500/5 p-3.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-2.5">
                  <RefreshCw size={16} className="mt-0.5 shrink-0 text-amber-700" />
                  <div>
                    <p className="text-xs font-semibold text-[var(--color-text)]">Regenerate periods before continuing</p>
                    <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">You changed the automatic timetable structure. Regenerate periods so the break durations and updated settings are reflected in the school day.</p>
                  </div>
                </div>
                <button type="button" className={secondaryButton} onClick={() => void handleGeneratePeriods()} disabled={generatePeriods.isPending}>
                  <RefreshCw size={14} className={generatePeriods.isPending ? "animate-spin" : ""} />
                  {generatePeriods.isPending ? "Regenerating…" : "Regenerate periods"}
                </button>
              </div>
            ) : null}

            <div className="flex items-start gap-3 rounded-xl border border-blue-500/20 bg-blue-500/5 p-3.5"><div className="rounded-lg bg-blue-500/10 p-2 text-blue-700"><Sparkles size={16} /></div><div><p className="text-xs font-semibold text-[var(--color-text)]">Configuration changes and published timetables</p><p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">When a published timetable uses this configuration, its periods and breaks are protected. Create a new configuration for future changes so the published timetable remains stable.</p></div></div>
          </>}
        </section>
      </div>


      <div
        className="sticky bottom-0 z-30 -mx-3 mt-5 border-t border-[var(--color-border)] bg-[var(--color-surface)]/95 px-3 py-2.5 shadow-[0_-8px_24px_rgba(15,23,42,0.08)] backdrop-blur-md sm:static sm:mx-0 sm:rounded-2xl sm:border sm:px-5 sm:py-4 sm:shadow-sm"
        style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
      >
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.11em] text-[var(--color-primary)] sm:text-[11px] sm:tracking-[0.12em]">
              <CheckCircle2 size={14} /> Step 1 of 2 · Prepare school day
            </div>
            <p className="mt-0.5 max-w-2xl text-[11px] leading-4 text-[var(--color-text-muted)] sm:mt-1 sm:text-xs sm:leading-5">
              {periodsNeedRegeneration
                ? "Regenerate automatic periods after changing breaks to continue."
                : !selected
                  ? "Create or select a timetable configuration to continue."
                  : !selected.isActive
                    ? "Activate this configuration before building a timetable."
                    : !hasWorkingDays
                      ? "Select at least one working day in the configuration settings."
                      : activePeriodCount === 0
                        ? "Add or generate at least one active teaching period. Breaks are optional."
                        : "Your timetable structure is ready. Continue to arrange subjects and teachers."}
            </p>
          </div>
          <div className="grid w-full grid-cols-2 gap-2 sm:w-auto sm:flex sm:shrink-0">
            <button type="button" onClick={handleBack} className={`${secondaryButton} min-w-0 w-full px-2 text-xs sm:w-auto sm:px-4 sm:text-sm`}>
              <ArrowLeft size={14} />
              <span className="sm:hidden">Back</span>
              <span className="hidden sm:inline">Back to timetable</span>
            </button>
            <button type="button" onClick={navigateToBuilder} disabled={!canContinue} className={`${primaryButton} min-w-0 w-full px-2 text-xs sm:min-w-[210px] sm:w-auto sm:px-4 sm:text-sm`}>
              <span className="sm:hidden">Continue</span>
              <span className="hidden sm:inline">Continue to timetable</span>
              <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </div>

      {configurationModal ? <Modal title={editingConfiguration ? "Edit timetable configuration" : "Create timetable configuration"} description="Define the standard school day. You can add or edit periods and breaks after saving." onClose={() => setConfigurationModal(false)}><ConfigurationForm initial={editingConfiguration} pending={createConfiguration.isPending || updateConfiguration.isPending} onCancel={() => setConfigurationModal(false)} onSubmit={handleConfigurationSubmit} /></Modal> : null}
      {periodModal && selected ? <Modal title={editingPeriod ? "Edit teaching period" : "Add teaching period"} description="Set a unique period sequence and a time range that does not overlap another active period." onClose={() => setPeriodModal(false)}><PeriodForm initial={editingPeriod} pending={createPeriod.isPending || updatePeriod.isPending} onCancel={() => setPeriodModal(false)} onSubmit={handlePeriodSubmit} /></Modal> : null}
      {breakModal && selected ? <Modal title={editingBreak ? "Edit break" : "Add break"} description="Choose where the break appears in the school day and how long it lasts." onClose={() => setBreakModal(false)}><BreakForm initial={editingBreak} pending={createBreak.isPending || updateBreak.isPending} activePeriods={selected.periods.filter((period) => period.isActive)} onCancel={() => setBreakModal(false)} onSubmit={handleBreakSubmit} /></Modal> : null}
    </div>
  );
}

