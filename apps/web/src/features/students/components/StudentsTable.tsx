import { Eye } from "lucide-react";
import { useNavigate } from "react-router-dom";

import type { Student } from "../types/student.types";
import StudentStatusBadge from "./StudentStatusBadge";

interface Props {
  students: Student[];
}

export default function StudentsTable({
  students,
}: Props) {
  const navigate = useNavigate();

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950">
            <tr>
              <th className="px-6 py-4 font-semibold">
                Student
              </th>

              <th className="px-6 py-4 font-semibold">
                Admission No.
              </th>

              <th className="px-6 py-4 font-semibold">
                Class
              </th>

              <th className="px-6 py-4 font-semibold">
                Section
              </th>

              <th className="px-6 py-4 font-semibold">
                Status
              </th>

              <th className="px-6 py-4 font-semibold text-right">
                Action
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {students.map((student) => {
              const enrollment =
                student.enrollments[0];

              return (
                <tr
                  key={student.id}
                  className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
                >
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white">
                        {student.firstName}{" "}
                        {student.middleName
                          ? `${student.middleName} `
                          : ""}
                        {student.lastName}
                      </p>

                      {student.email && (
                        <p className="mt-1 text-xs text-slate-500">
                          {student.email}
                        </p>
                      )}
                    </div>
                  </td>

                  <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                    {student.admissionNumber}
                  </td>

                  <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                    {enrollment?.class.name ?? "—"}
                  </td>

                  <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                    {enrollment?.section.name ?? "—"}
                  </td>

                  <td className="px-6 py-4">
                    <StudentStatusBadge
                      status={student.status}
                    />
                  </td>

                  <td className="px-6 py-4 text-right">
                    <button
                      type="button"
                      onClick={() =>
                        navigate(
                          `/students/${student.id}`,
                        )
                      }
                      className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <Eye size={16} />
                      View
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}