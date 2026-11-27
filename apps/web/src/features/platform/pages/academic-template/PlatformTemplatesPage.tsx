import { useEffect, useState } from "react";
import type { AcademicTemplate } from "../../api/academic-template/template.types";
import { getAcademicTemplates } from "../../api/academic-template/template.api";


export default function PlatformTemplatesPage() {
  const [templates, setTemplates] = useState<AcademicTemplate[]>([]);
  const [search, setSearch] = useState("");
  const [country, setCountry] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadTemplates() {
    const token = localStorage.getItem("schoolos_platform_token");
    if (!token) return;

    setLoading(true);
    setError("");

    try {
      const response = await getAcademicTemplates(token, {
        page: 1,
        limit: 50,
        search: search || undefined,
        country: country || undefined,
      });

      setTemplates(response.data.items);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load academic templates.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadTemplates();
  }, []);

  return (
    <section>
      <div className="mb-7 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
            Academic templates
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Reusable academic structures used during school onboarding.
          </p>
        </div>
      </div>

      <div className="mb-5 grid gap-3 md:grid-cols-[1fr_220px_auto]">
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") void loadTemplates();
          }}
          placeholder="Search templates..."
          className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-slate-900 dark:border-slate-800 dark:bg-slate-900"
        />

        <input
          value={country}
          onChange={(event) => setCountry(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") void loadTemplates();
          }}
          placeholder="Country"
          className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-slate-900 dark:border-slate-800 dark:bg-slate-900"
        />

        <button
          type="button"
          onClick={() => void loadTemplates()}
          className="rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white"
        >
          Search
        </button>
      </div>

      {error && (
        <div className="mb-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
            Loading templates...
          </div>
        ) : templates.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
            No templates found.
          </div>
        ) : (
          templates.map((template) => (
            <article
              key={template.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-semibold">{template.name}</h2>
                  <p className="mt-1 text-xs text-slate-500">
                    {template.code} · {template.country}
                  </p>
                </div>

                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium dark:bg-slate-800">
                  {template.isActive ? "Active" : "Inactive"}
                </span>
              </div>

              {template.description && (
                <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">
                  {template.description}
                </p>
              )}

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950">
                  <p className="text-xs text-slate-500">Terms</p>
                  <p className="mt-1 text-lg font-bold">
                    {template.terms.length}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950">
                  <p className="text-xs text-slate-500">Levels</p>
                  <p className="mt-1 text-lg font-bold">
                    {template.levels.length}
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-2">
                {template.levels.slice(0, 5).map((level) => (
                  <div
                    key={level.id}
                    className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 text-sm dark:border-slate-800"
                  >
                    <span>{level.name}</span>
                    <span className="text-xs text-slate-500">
                      {level.classes.length} classes
                    </span>
                  </div>
                ))}
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
