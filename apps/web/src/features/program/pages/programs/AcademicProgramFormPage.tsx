import { ArrowLeft, Check, Loader2, Save, Search } from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";


import {
  useCreateSchoolProgram,
  useReplaceSchoolProgramClasses,
  useSchoolProgram,
  useUpdateSchoolProgram,
} from "../../hooks/program.hooks";
import { useAcademicClasses } from "../../../academics/hooks/academic-class.hooks";

const inputClass = "h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[var(--color-primary)]/10 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100";

function messageOf(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

export default function AcademicProgramFormPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);

  const programQuery = useSchoolProgram(id);
  const classesQuery = useAcademicClasses({ isActive: true, page: 1, limit: 100 });
  const createMutation = useCreateSchoolProgram();
  const updateMutation = useUpdateSchoolProgram();
  const replaceClassesMutation = useReplaceSchoolProgramClasses();

  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [selectedClassIds, setSelectedClassIds] = useState<string[]>([]);
  const [classSearch, setClassSearch] = useState("");
  const [formError, setFormError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const classes = classesQuery.data?.items ?? [];
  const filteredClasses = useMemo(() => {
    const needle = classSearch.trim().toLowerCase();
    if (!needle) return classes;
    return classes.filter((item) =>
      [item.name, item.code, item.level?.name ?? ""].join(" ").toLowerCase().includes(needle),
    );
  }, [classes, classSearch]);

  useEffect(() => {
    if (!programQuery.data) return;
    setName(programQuery.data.name);
    setCode(programQuery.data.code);
    setDescription(programQuery.data.description ?? "");
    setSelectedClassIds(
      (programQuery.data.programClasses ?? [])
        .filter((mapping) => mapping.isActive)
        .map((mapping) => mapping.classId),
    );
  }, [programQuery.data]);

  function toggleClass(classId: string) {
    setSelectedClassIds((current) =>
      current.includes(classId)
        ? current.filter((value) => value !== classId)
        : [...current, classId],
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    const cleanName = name.trim();
    const cleanCode = code.trim().toUpperCase();
    if (cleanName.length < 2 || !cleanCode) {
      setFormError("Enter a department name and code.");
      return;
    }
    if (selectedClassIds.length === 0) {
      setFormError("Select at least one class where this department should be available.");
      return;
    }
    if (classesQuery.isError || classesQuery.isLoading) {
      setFormError("Wait until the class directory has loaded successfully.");
      return;
    }

    setIsSaving(true);
    try {
      let savedProgramId = id;
      const input = {
        name: cleanName,
        code: cleanCode,
        description: description.trim() || undefined,
      };

      if (isEditing && id) {
        await updateMutation.mutateAsync({ id, input });
      } else {
        const created = await createMutation.mutateAsync(input);
        savedProgramId = created.id;
      }

      if (!savedProgramId) {
        throw new Error("The department was saved, but its ID was not returned by the server.");
      }

      await replaceClassesMutation.mutateAsync({
        id: savedProgramId,
        classIds: selectedClassIds,
      });

      navigate(`/academics/departments/${savedProgramId}`, { replace: true });
    } catch (error) {
      setFormError(messageOf(error, "Unable to save this department."));
    } finally {
      setIsSaving(false);
    }
  }

  const isLoading = classesQuery.isLoading || (isEditing && programQuery.isLoading);
  const hasLoadError = classesQuery.isError || (isEditing && programQuery.isError);

  if (isLoading) {
    return <div className="mx-auto max-w-3xl space-y-4"><div className="h-8 w-56 animate-pulse rounded bg-slate-200 dark:bg-slate-800" /><div className="h-96 animate-pulse rounded-2xl bg-white dark:bg-slate-950" /></div>;
  }

  if (hasLoadError || (isEditing && !programQuery.data)) {
    return (
      <main className="mx-auto max-w-xl rounded-2xl border border-red-200 bg-red-50 p-6 text-center dark:border-red-900/50 dark:bg-red-950/20">
        <h1 className="font-bold text-red-800 dark:text-red-300">Unable to load department setup</h1>
        <p className="mt-2 text-sm text-red-700 dark:text-red-400">{messageOf(programQuery.error ?? classesQuery.error, "Please check the department and class records.")}</p>
        <button type="button" onClick={() => navigate("/academics/departments")} className="mt-4 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-white">Back to Departments</button>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-4xl space-y-6 pb-8">
      <Link to={isEditing && id ? `/academics/departments/${id}` : "/academics/departments"} className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-[var(--color-primary)] dark:text-slate-400">
        <ArrowLeft size={16} /> {isEditing ? "Back to department" : "Back to departments"}
      </Link>

      <header>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--color-primary)]">Academics / Departments</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-3xl">{isEditing ? "Edit department" : "Add department"}</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">Maintain the department details and map it only to the classes where it applies.</p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-5">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950 sm:p-6">
          <div className="mb-5">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Department information</h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">The name and code identify this department in the school.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="program-name" className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200">Department name <span className="text-red-500">*</span></label>
              <input id="program-name" value={name} onChange={(event) => setName(event.target.value)} maxLength={100} required className={inputClass} placeholder="e.g. Science" />
            </div>
            <div>
              <label htmlFor="program-code" className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200">Department code <span className="text-red-500">*</span></label>
              <input id="program-code" value={code} onChange={(event) => setCode(event.target.value.toUpperCase())} maxLength={50} required className={inputClass} placeholder="e.g. SCI" />
            </div>
          </div>
          <div className="mt-4">
            <label htmlFor="program-description" className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200">Description <span className="font-normal text-slate-400">(optional)</span></label>
            <textarea id="program-description" value={description} onChange={(event) => setDescription(event.target.value)} rows={4} maxLength={500} className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[var(--color-primary)]/10 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100" placeholder="Briefly describe this department..." />
            <p className="mt-1 text-right text-[11px] text-slate-400">{description.length}/500</p>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Class applicability <span className="text-red-500">*</span></h2>
              <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">Select only the classes where students may belong to this department. Other classes will not see it.</p>
            </div>
            <span className="inline-flex min-h-8 items-center rounded-lg bg-[var(--color-primary)]/10 px-3 text-xs font-bold text-[var(--color-primary)]">{selectedClassIds.length} selected</span>
          </div>

          <div className="relative mt-4">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={classSearch} onChange={(event) => setClassSearch(event.target.value)} placeholder="Find a class or level..." className={`${inputClass} pl-10`} />
          </div>

          {classes.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">Create an academic class before mapping this department.</div>
          ) : filteredClasses.length === 0 ? (
            <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-500 dark:bg-slate-900 dark:text-slate-400">No classes match your search.</p>
          ) : (
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {filteredClasses.map((item) => {
                const checked = selectedClassIds.includes(item.id);
                return (
                  <label key={item.id} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition ${checked ? "border-[var(--color-primary)] bg-[var(--color-primary)]/5" : "border-slate-200 hover:border-slate-300 dark:border-slate-700 dark:hover:border-slate-600"}`}>
                    <input type="checkbox" checked={checked} onChange={() => toggleClass(item.id)} className="h-4 w-4 accent-[var(--color-primary)]" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-slate-800 dark:text-slate-100">{item.name}</span>
                      <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">{item.level?.name ?? "Academic level"} · {item.code}</span>
                    </span>
                    {checked && <Check size={16} className="shrink-0 text-[var(--color-primary)]" />}
                  </label>
                );
              })}
            </div>
          )}
        </section>

        {formError && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/20 dark:text-red-300">{formError}</div>}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={() => navigate(isEditing && id ? `/academics/departments/${id}` : "/academics/departments")} disabled={isSaving} className="min-h-11 rounded-xl border border-slate-200 px-5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-900">Cancel</button>
          <button type="submit" disabled={isSaving || classesQuery.isLoading || classesQuery.isError || selectedClassIds.length === 0} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50">
            {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            {isSaving ? "Saving department…" : isEditing ? "Save changes" : "Create department"}
          </button>
        </div>
      </form>
    </main>
  );
}
