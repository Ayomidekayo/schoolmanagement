import type { StudentStatus } from "../types/student.types";

interface Props {
  status: StudentStatus;
}

const statusLabels: Record<StudentStatus, string> = {
  ACTIVE: "Active",
  INACTIVE: "Inactive",
  GRADUATED: "Graduated",
  TRANSFERRED: "Transferred",
  WITHDRAWN: "Withdrawn",
};

export default function StudentStatusBadge({
  status,
}: Props) {
  return (
    <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
      {statusLabels[status]}
    </span>
  );
}