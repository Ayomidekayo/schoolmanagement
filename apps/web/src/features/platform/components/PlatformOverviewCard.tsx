import {
  Activity,
  Building2,
  GraduationCap,
  Users,
} from "lucide-react";

interface PlatformOverviewCardProps {
  schools: number;
  activeSchools: number;
  users: number;
  students: number;
}

export function PlatformOverviewCard({
  schools,
  activeSchools,
  users,
  students,
}: PlatformOverviewCardProps) {
  const items = [
    {
      label: "Schools",
      value: schools,
      icon: Building2,
    },
    {
      label: "Active schools",
      value: activeSchools,
      icon: Activity,
    },
    {
      label: "Users",
      value: users,
      icon: Users,
    },
    {
      label: "Students",
      value: students,
      icon: GraduationCap,
    },
  ];

  return (
    <div
      className="
        rounded-2xl
        border border-slate-200
        bg-white
        p-6
        shadow-sm
        dark:border-slate-800
        dark:bg-slate-900
      "
    >
      <div className="mb-6">
        <h2 className="text-base font-semibold">
          Platform snapshot
        </h2>

        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Current platform-wide figures.
        </p>
      </div>

      <div className="space-y-5">
        {items.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="grid h-9 w-9 place-items-center rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  <Icon size={17} />
                </div>

                <span className="text-sm text-slate-600 dark:text-slate-300">
                  {item.label}
                </span>
              </div>

              <span className="text-sm font-semibold">
                {item.value}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}