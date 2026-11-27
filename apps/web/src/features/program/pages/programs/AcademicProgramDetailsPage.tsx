import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Edit3,
  Layers3,
  ToggleLeft,
  Users,
} from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";

import {
  useDeactivateSchoolProgram,
  useSchoolProgram,
  useUpdateSchoolProgram,
} from "../../hooks/program.hooks";

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "short", year: "numeric" }).format(date);
}

function errorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

export default function AcademicProgramDetailsPage() {
  const navigate = useNavigate();
  const { id = "" } = useParams<{ id: string }>();
  const query = useSchoolProgram(id);
  const deactivateMutation = useDeactivateSchoolProgram();
  const updateMutation = useUpdateSchoolProgram();
  const program = query.data;
  const mappings = program?.programClasses ?? [];

  async function changeStatus() {
    if (!program) return;
    const action = program.isActive ? "deactivate" : "activate";
    if (!window.confirm(`Are you sure you want to ${action} ${program.name}?`)) return;
    try {
      if (program.isActive) await deactivateMutation.mutateAsync(program.id);
      else await updateMutation.mutateAsync({ id: program.id, input: { isActive: true } });
    } catch (error) {
      window.alert(errorMessage(error, `Unable to ${action} this department.`));
    }
  }

  if (query.isLoading) {
    return <div className="mx-auto max-w-5xl space-y-4"><div className="h-8 w-64 animate-pulse rounded bg-slate-200 dark:bg-slate-800" /><div className="h-72 animate-pulse rounded-2xl bg-white dark:bg-slate-950" /></div>;
  }

  if (query.isError || !program) {
    return (
      <main className="mx-auto max-w-xl rounded-2xl border border-red-200 bg-red-50 p-6 text-center dark:border-red-900/50 dark:bg-red-950/20">
        <h1 className="font-bold text-red-800 dark:text-red-300">Department not found</h1>
        <p className="mt-2 text-sm text-red-700 dark:text-red-400">{errorMessage(query.error, "This department could not be loaded.")}</p>
        <button type="button" onClick={() => navigate("/academics/departments")} className="mt-4 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-white">Back to Departments</button>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 pb-8">
      <Link to="/academics/departments" className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-[var(--color-primary)] dark:text-slate-400"><ArrowLeft size={16} /> Back to Departments</Link>

      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--color-primary)]">Academics / Departments</p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-3xl">{program.name}</h1>
            <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${program.isActive ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400" : "bg-slate-500/10 text-slate-500"}`}>{program.isActive ? "Active" : "Inactive"}</span>
          </div>
          <p className="mt-2 text-sm font-semibold text-[var(--color-primary)]">{program.code}</p>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">{program.description || "No description has been added for this department."}</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <button type="button" onClick={() => void changeStatus()} disabled={deactivateMutation.isPending || updateMutation.isPending} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600 hover:border-amber-400 hover:text-amber-700 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300"><ToggleLeft size={16} /> {program.isActive ? "Deactivate" : "Activate"}</button>
          <button type="button" onClick={() => navigate(`/academics/departments/${program.id}/edit`)} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 text-sm font-semibold text-white shadow-sm hover:opacity-90"><Edit3 size={16} /> Edit Department</button>
        </div>
      </header>

      <section className="grid gap-3 sm:grid-cols-3">
        <MetricCard label="Mapped classes" value={mappings.length} icon={<Layers3 size={18} />} />
        <MetricCard label="Enrollments" value={program._count?.enrollments ?? 0} icon={<Users size={18} />} />
        <MetricCard label="Status" value={program.isActive ? "Active" : "Inactive"} icon={<CheckCircle2 size={18} />} />
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <div className="flex flex-col gap-2 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 sm:px-6">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Class applicability</h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Only these classes will offer this department in class-specific workflows.</p>
          </div>
          <Link to={`/academics/departments/${program.id}/edit`} className="inline-flex min-h-9 items-center justify-center rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600 hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] dark:border-slate-700 dark:text-slate-300">Manage classes</Link>
        </div>
        <div className="p-5 sm:p-6">
          {mappings.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 px-5 py-9 text-center dark:border-slate-700">
              <Layers3 className="mx-auto h-8 w-8 text-slate-400" />
              <h3 className="mt-3 text-sm font-bold text-slate-900 dark:text-white">No classes mapped</h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Edit this department to choose which classes it applies to.</p>
              <Link to={`/academics/departments/${program.id}/edit`} className="mt-4 inline-flex min-h-9 items-center rounded-lg bg-[var(--color-primary)] px-3 text-xs font-semibold text-white">Map classes</Link>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {mappings.map((mapping) => (
                <Link key={mapping.id} to={`/classes/${mapping.academicClass.id}`} className="group flex items-center gap-3 rounded-xl border border-slate-200 p-4 transition hover:border-[var(--color-primary)]/50 hover:bg-[var(--color-primary)]/5 dark:border-slate-700">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)]"><BookOpen size={18} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-slate-900 group-hover:text-[var(--color-primary)] dark:text-white">{mapping.academicClass.name}</span>
                    <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">{mapping.academicClass.level?.name ?? "Level"} · {mapping.academicClass.code}</span>
                  </span>
                  <CalendarDays size={15} className="shrink-0 text-slate-400" />
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950 sm:p-6">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white">Record information</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div><p className="text-xs text-slate-500 dark:text-slate-400">Created</p><p className="mt-1 text-sm font-medium text-slate-900 dark:text-white">{formatDate(program.createdAt)}</p></div>
          <div><p className="text-xs text-slate-500 dark:text-slate-400">Last updated</p><p className="mt-1 text-sm font-medium text-slate-900 dark:text-white">{formatDate(program.updatedAt)}</p></div>
        </div>
      </section>
    </main>
  );
}

function MetricCard({ label, value, icon }: { label: string; value: number | string; icon: React.ReactNode }) {
  return <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-950"><div className="flex items-center justify-between text-slate-500 dark:text-slate-400"><p className="text-xs font-medium">{label}</p><span className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--color-primary)]/10 text-[var(--color-primary)]">{icon}</span></div><p className="mt-3 text-xl font-bold text-slate-950 dark:text-white">{typeof value === "number" ? value.toLocaleString() : value}</p></div>;
}
