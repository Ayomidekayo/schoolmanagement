import type { PlatformSchool } from "../api/platform.types";
import { PlatformSchoolRow } from "./PlatformSchoolRow";

interface PlatformSchoolsTableProps {
  schools: PlatformSchool[];
}

export function PlatformSchoolsTable({
  schools,
}: PlatformSchoolsTableProps) {
  return (
    <div
      className="
        hidden
        overflow-hidden
        rounded-2xl
        border border-slate-200
        bg-white
        shadow-sm
        dark:border-slate-800
        dark:bg-slate-900
        lg:block
      "
    >
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead
            className="
              border-b
              border-slate-200
              bg-slate-50/80
              dark:border-slate-800
              dark:bg-slate-950/70
            "
          >
            <tr>
              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                School
              </th>

              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Location
              </th>

              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Status
              </th>

              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Students
              </th>

              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Created
              </th>
            </tr>
          </thead>

          <tbody>
            {schools.map((school, index) => (
              <PlatformSchoolRow
                key={school.id}
                school={school}
                index={index}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}