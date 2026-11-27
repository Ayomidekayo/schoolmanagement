import {
  GraduationCap,
  UserCheck,
  UserMinus,
  Users,
  UserX,
} from "lucide-react";

interface TeacherStatRecord {
  id: string;
  status: string;
}

interface TeacherStatsProps {
  teachers: readonly TeacherStatRecord[];
  total: number;
}

export default function TeacherStats({
  teachers,
  total,
}: TeacherStatsProps) {
  // These status figures describe the currently loaded page,
  // not the entire school.
  const stats = teachers.reduce(
    (result, teacher) => {
      const status = String(
        teacher?.status ?? "UNKNOWN",
      ).toUpperCase();

      if (status === "ACTIVE") {
        result.active += 1;
      } else if (status === "SUSPENDED") {
        result.suspended += 1;
      } else {
        result.other += 1;
      }

      return result;
    },
    {
      active: 0,
      suspended: 0,
      other: 0,
    },
  );

  const cards = [
    {
      label: "Total Teachers",
      value: total,
      description: "Across your school",
      icon: Users,
      iconClass:
        "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
    },
    {
      label: "Active",
      value: stats.active,
      description: "On this page",
      icon: UserCheck,
      iconClass:
        "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
    },
    {
      label: "Suspended",
      value: stats.suspended,
      description: "On this page",
      icon: UserX,
      iconClass:
        "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400",
    },
    {
      label: "Other Statuses",
      value: stats.other,
      description: "On this page",
      icon: UserMinus,
      iconClass:
        "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
    },
  ];

  return (
    <section
      aria-label="Teacher statistics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <article
            key={card.label}
            className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-950"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                {card.label}
              </p>

              <div
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${card.iconClass}`}
              >
                <Icon size={19} />
              </div>
            </div>

            <p className="mt-4 text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
              {card.value.toLocaleString()}
            </p>

            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {card.description}
            </p>
          </article>
        );
      })}
    </section>
  );
}