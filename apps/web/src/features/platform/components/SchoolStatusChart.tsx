import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

interface SchoolStatusChartProps {
  total: number;
  active: number;
}

export function SchoolStatusChart({
  total,
  active,
}: SchoolStatusChartProps) {
  const inactive = Math.max(total - active, 0);

  const data = [
    {
      name: "Active",
      value: active,
    },
    {
      name: "Inactive",
      value: inactive,
    },
  ];

  const COLORS = [
    "var(--color-primary)",
    "#cbd5e1",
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
      <div className="mb-4">
        <h2 className="text-base font-semibold">
          School status
        </h2>

        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Current school status across the platform.
        </p>
      </div>

      {total === 0 ? (
        <div className="flex h-[240px] items-center justify-center text-sm text-slate-500">
          No school data available.
        </div>
      ) : (
        <div className="relative h-[250px]">
          <ResponsiveContainer
            width="100%"
            height="100%"
          >
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                innerRadius={70}
                outerRadius={95}
                paddingAngle={3}
                strokeWidth={0}
              >
                {data.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={COLORS[index]}
                  />
                ))}
              </Pie>

              <Tooltip />
            </PieChart>
          </ResponsiveContainer>

          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <p className="text-3xl font-bold">
                {total}
              </p>

              <p className="text-xs text-slate-500 dark:text-slate-400">
                Schools
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="mt-2 flex items-center justify-center gap-6 text-xs">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-primary)]" />
          <span className="text-slate-600 dark:text-slate-300">
            Active: {active}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-slate-600" />
          <span className="text-slate-600 dark:text-slate-300">
            Inactive: {inactive}
          </span>
        </div>
      </div>
    </div>
  );
}