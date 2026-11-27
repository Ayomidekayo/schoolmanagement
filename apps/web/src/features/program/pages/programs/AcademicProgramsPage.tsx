import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Eye,
  Layers3,
  Pencil,
  Plus,
  Search,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  useDeactivateSchoolProgram,
  useSchoolPrograms,
  useUpdateSchoolProgram,
} from "../../hooks/program.hooks";

const PAGE_SIZE = 12;

type StatusFilter = "all" | "active" | "inactive";

function errorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

export default function AcademicProgramsPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [page, setPage] = useState(1);

  const query = useMemo(
    () => ({
      search: search.trim() || undefined,
      isActive: status === "all" ? undefined : status === "active",
      page,
      limit: PAGE_SIZE,
    }),
    [search, status, page],
  );

  const programsQuery = useSchoolPrograms(query);
  const deactivateMutation = useDeactivateSchoolProgram();
  const updateMutation = useUpdateSchoolProgram();

  const programs = programsQuery.data?.programs ?? [];
  const total = programsQuery.data?.total ?? 0;
  const totalPages = programsQuery.data?.totalPages ?? 1;
  const activeCount = programs.filter((item) => item.isActive).length;

  async function toggleStatus(id: string, isActive: boolean, name: string) {
    const action = isActive ? "deactivate" : "activate";
    if (!window.confirm(`Are you sure you want to ${action} ${name}?`)) return;

    try {
      if (isActive) {
        await deactivateMutation.mutateAsync(id);
      } else {
        await updateMutation.mutateAsync({ id, input: { isActive: true } });
      }
    } catch (error) {
      window.alert(errorMessage(error, `Unable to ${action} this department.`));
    }
  }

  const isActionPending = deactivateMutation.isPending || updateMutation.isPending;

  return (
    <main className="mx-auto w-full max-w-[1500px] space-y-6 pb-8">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--color-primary)]">
            Academics / Academic Structure
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
            Departments
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
            Create and manage your school departments, and decide exactly which classes each department serves.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate("/academics/departments/new")}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 text-sm font-semibold text-white shadow-sm transition hover:opacity-90"
        >
          <Plus size={17} />
          Add Department
        </button>
      </header>

      <section className="grid gap-3 sm:grid-cols-3">
        <SummaryCard label="Departments on this page" value={programs.length} icon={<Layers3 size={18} />} />
        <SummaryCard label="Active on this page" value={activeCount} icon={<ToggleRight size={18} />} />
        <SummaryCard label="Total departments" value={total} icon={<BookOpen size={18} />} />
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-950 sm:p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative min-w-0 flex-1">
            <Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search departments by name, code or description..."
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[var(--color-primary)]/10 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
            />
          </div>
          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as StatusFilter);
              setPage(1);
            }}
            className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-[var(--color-primary)] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            aria-label="Filter departments by status"
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </section>

      {programsQuery.isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="h-48 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950" />
          ))}
        </div>
      ) : programsQuery.isError ? (
        <section role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-5 dark:border-red-900/50 dark:bg-red-950/20">
          <h2 className="text-sm font-bold text-red-800 dark:text-red-300">Unable to load departments</h2>
          <p className="mt-1 text-sm text-red-700 dark:text-red-400">{errorMessage(programsQuery.error, "Please try again.")}</p>
          <button type="button" onClick={() => void programsQuery.refetch()} className="mt-3 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-700 dark:border-red-900/50 dark:bg-transparent dark:text-red-300">
            Try again
          </button>
        </section>
      ) : programs.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center dark:border-slate-700 dark:bg-slate-950">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[var(--color-primary)]/10 text-[var(--color-primary)]"><Layers3 size={22} /></div>
          <h2 className="mt-4 text-base font-bold text-slate-900 dark:text-white">{search || status !== "all" ? "No matching departments" : "No departments created yet"}</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500 dark:text-slate-400">
            {search || status !== "all" ? "Try changing your search or status filter." : "Create your first department, then map it to the classes where it should be available."}
          </p>
          {!search && status === "all" && (
            <button type="button" onClick={() => navigate("/academics/departments/new")} className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 text-sm font-semibold text-white">
              <Plus size={16} /> Add Department
            </button>
          )}
        </section>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {programs.map((program) => (
              <article key={program.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-950">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="truncate text-base font-bold text-slate-950 dark:text-white">{program.name}</h2>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${program.isActive ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400" : "bg-slate-500/10 text-slate-500"}`}>
                        {program.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-semibold tracking-wide text-[var(--color-primary)]">{program.code}</p>
                  </div>
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)]"><Layers3 size={19} /></span>
                </div>
                <p className="mt-4 min-h-10 text-sm leading-5 text-slate-500 dark:text-slate-400">
                  {program.description || "No description has been added."}
                </p>
                <div className="mt-4 flex flex-wrap gap-4 border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1.5"><BookOpen size={14} /> {program._count?.programClasses ?? 0} mapped classes</span>
                  <span className="inline-flex items-center gap-1.5"><Layers3 size={14} /> {program._count?.enrollments ?? 0} enrollments</span>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button type="button" onClick={() => navigate(`/academics/departments/${program.id}`)} className="inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] dark:border-slate-700 dark:text-slate-200"><Eye size={14} /> View</button>
                  <button type="button" onClick={() => navigate(`/academics/departments/${program.id}/edit`)} className="inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] dark:border-slate-700 dark:text-slate-200"><Pencil size={14} /> Edit</button>
                  <button type="button" disabled={isActionPending} onClick={() => void toggleStatus(program.id, program.isActive, program.name)} title={program.isActive ? "Deactivate department" : "Activate department"} className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600 transition hover:border-amber-400 hover:text-amber-700 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300"><ToggleLeft size={14} /> {program.isActive ? "Deactivate" : "Activate"}</button>
                </div>
              </article>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-950">
              <p className="text-xs text-slate-500 dark:text-slate-400">Page {page} of {totalPages} · {total} departments</p>
              <div className="flex items-center gap-2">
                <button type="button" disabled={page <= 1 || programsQuery.isFetching} onClick={() => setPage((current) => Math.max(1, current - 1))} className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-xs font-semibold disabled:opacity-40 dark:border-slate-700"><ChevronLeft size={15} /> Previous</button>
                <button type="button" disabled={page >= totalPages || programsQuery.isFetching} onClick={() => setPage((current) => Math.min(totalPages, current + 1))} className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-xs font-semibold disabled:opacity-40 dark:border-slate-700">Next <ChevronRight size={15} /></button>
              </div>
            </div>
          )}
        </>
      )}
    </main>
  );
}

function SummaryCard({ label, value, icon }: { label: string; value: number; icon: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="flex items-center justify-between text-slate-500 dark:text-slate-400"><p className="text-xs font-medium">{label}</p><span className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--color-primary)]/10 text-[var(--color-primary)]">{icon}</span></div>
      <p className="mt-3 text-2xl font-bold text-slate-950 dark:text-white">{value.toLocaleString()}</p>
    </div>
  );
}
