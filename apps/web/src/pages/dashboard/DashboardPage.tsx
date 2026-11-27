import {
  Activity,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  GraduationCap,
  Layers3,
  ArrowRight,
  UserRound,
  Users,
} from "lucide-react";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../components/ui/Card";

import { useAuth } from "../../features/auth/useAuth";

import {
  getDashboardOverview,
} from "../../features/dashboard/dashboard.api";

import type {
  DashboardOverview,
} from "../../features/dashboard/dashboard.types";

const numberFormatter = (
  value: unknown,
): string => {
  if (typeof value === "number") {
    return value.toLocaleString();
  }

  return String(value ?? "");
};

/* -------------------------------------------------------
   STAT CARD
------------------------------------------------------- */

function StatCard({
  label,
  value,
  description,
  icon: Icon,
}: {
  label: string;
  value: string;
  description: string;
  icon: typeof GraduationCap;
}) {
  return (
    <Card className="group overflow-hidden">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p
              className="
                text-xs
                font-medium
                text-[var(--color-text-muted)]
              "
            >
              {label}
            </p>

            <p
              className="
                mt-2
                text-2xl
                font-bold
                tracking-tight
                text-[var(--color-text)]
              "
            >
              {value}
            </p>

            <p
              className="
                mt-1
                text-xs
                text-[var(--color-text-muted)]
              "
            >
              {description}
            </p>
          </div>

          <div
            className="
              grid
              h-10
              w-10
              place-items-center
              rounded-xl
              bg-[var(--color-primary-soft)]
              text-[var(--color-primary)]
              transition-transform
              group-hover:scale-105
            "
          >
            <Icon
              size={19}
              strokeWidth={2}
            />
          </div>
        </div>

        <div
          className="
            mt-4
            flex
            items-center
            gap-1
            text-xs
            font-medium
            text-[var(--color-primary)]
          "
        >
          <ArrowUpRight size={14} />
          <span>View details</span>
        </div>
      </CardContent>
    </Card>
  );
}

/* -------------------------------------------------------
   DASHBOARD SKELETON
------------------------------------------------------- */

function DashboardSkeleton() {
  return (
    <div className="mx-auto max-w-[1600px] space-y-7">
      <div>
        <div
          className="
            h-3
            w-28
            animate-pulse
            rounded
            bg-[var(--color-surface-muted)]
          "
        />

        <div
          className="
            mt-3
            h-8
            w-64
            animate-pulse
            rounded
            bg-[var(--color-surface-muted)]
          "
        />

        <div
          className="
            mt-2
            h-4
            w-96
            max-w-full
            animate-pulse
            rounded
            bg-[var(--color-surface-muted)]
          "
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <Card
            key={item}
            className="h-36 animate-pulse"
          />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <Card className="h-[360px] animate-pulse xl:col-span-2" />
        <Card className="h-[360px] animate-pulse" />
      </div>
    </div>
  );
}

/* -------------------------------------------------------
   DASHBOARD ERROR
------------------------------------------------------- */

function DashboardError() {
  return (
    <div className="mx-auto max-w-[1600px]">
      <Card
        className="
          border-red-200
          dark:border-red-900/50
        "
      >
        <CardContent className="p-8">
          <div className="flex items-start gap-4">
            <div
              className="
                grid
                h-10
                w-10
                shrink-0
                place-items-center
                rounded-xl
                bg-red-50
                text-red-600
                dark:bg-red-950/30
                dark:text-red-400
              "
            >
              <Activity size={20} />
            </div>

            <div>
              <h2 className="font-semibold">
                Unable to load dashboard
              </h2>

              <p
                className="
                  mt-1
                  text-sm
                  text-[var(--color-text-muted)]
                "
              >
                We couldn't retrieve the latest
                school information. Please refresh
                the page and try again.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

/* -------------------------------------------------------
   ATTENDANCE OVERVIEW
------------------------------------------------------- */

function AttendanceOverview({
  dashboard,
}: {
  dashboard: DashboardOverview;
}) {
  const attendance = dashboard.attendance;

  const chartData = [
    {
      name: "Attendance",
      present: attendance.present,
      late: attendance.late,
      absent: attendance.absent,
      excused: attendance.excused,
    },
  ];

  return (
    <Card className="xl:col-span-2">
      <CardHeader>
        <div>
          <CardTitle>
            Attendance Overview
          </CardTitle>

          <CardDescription>
            Current attendance activity across
            recorded sessions.
          </CardDescription>
        </div>

        <div
          className="
            rounded-xl
            bg-[var(--color-primary-soft)]
            px-3
            py-2
            text-right
          "
        >
          <p
            className="
              text-[10px]
              font-medium
              uppercase
              tracking-wide
              text-[var(--color-text-muted)]
            "
          >
            Attendance rate
          </p>

          <p
            className="
              mt-0.5
              text-lg
              font-bold
              text-[var(--color-primary)]
            "
          >
            {attendance.rate}%
          </p>
        </div>
      </CardHeader>

      <CardContent>
        <div className="h-[260px] w-full">
          {attendance.totalRecords === 0 ? (
            <div
              className="
                flex
                h-full
                flex-col
                items-center
                justify-center
                text-center
              "
            >
              <div
                className="
                  grid
                  h-12
                  w-12
                  place-items-center
                  rounded-2xl
                  bg-[var(--color-surface-muted)]
                  text-[var(--color-text-muted)]
                "
              >
                <ClipboardCheck size={22} />
              </div>

              <p className="mt-3 text-sm font-medium">
                No attendance records yet
              </p>

              <p
                className="
                  mt-1
                  max-w-xs
                  text-xs
                  text-[var(--color-text-muted)]
                "
              >
                Attendance statistics will appear
                here once attendance has been recorded.
              </p>
            </div>
          ) : (
            <ResponsiveContainer
              width="100%"
              height="100%"
            >
              <BarChart
                data={chartData}
                margin={{
                  top: 10,
                  right: 10,
                  left: -20,
                  bottom: 0,
                }}
              >
                <CartesianGrid
                  vertical={false}
                  strokeDasharray="3 3"
                  stroke="currentColor"
                  className="
                    text-[var(--color-border)]
                  "
                />

                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fontSize: 12,
                  }}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                  tick={{
                    fontSize: 11,
                  }}
                />

                <Tooltip
                  formatter={numberFormatter}
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid var(--color-border)",
                    boxShadow:
                      "0 8px 24px rgba(15,23,42,0.08)",
                  }}
                />

                <Bar
                  dataKey="present"
                  name="Present"
                  radius={[6, 6, 0, 0]}
                  fill="var(--color-primary)"
                />

                <Bar
                  dataKey="late"
                  name="Late"
                  radius={[6, 6, 0, 0]}
                  fill="#f59e0b"
                />

                <Bar
                  dataKey="absent"
                  name="Absent"
                  radius={[6, 6, 0, 0]}
                  fill="#ef4444"
                />

                <Bar
                  dataKey="excused"
                  name="Excused"
                  radius={[6, 6, 0, 0]}
                  fill="#94a3b8"
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <AttendanceMetric
            label="Present"
            value={attendance.present}
          />

          <AttendanceMetric
            label="Late"
            value={attendance.late}
          />

          <AttendanceMetric
            label="Absent"
            value={attendance.absent}
          />

          <AttendanceMetric
            label="Excused"
            value={attendance.excused}
          />
        </div>
      </CardContent>
    </Card>
  );
}

/* -------------------------------------------------------
   ATTENDANCE METRIC
------------------------------------------------------- */

function AttendanceMetric({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div
      className="
        rounded-xl
        bg-[var(--color-surface-muted)]
        p-3
      "
    >
      <p
        className="
          text-[11px]
          text-[var(--color-text-muted)]
        "
      >
        {label}
      </p>

      <p className="mt-1 text-lg font-bold">
        {value.toLocaleString()}
      </p>
    </div>
  );
}

/* -------------------------------------------------------
   SCHOOL COMMUNITY
------------------------------------------------------- */

function StudentDistribution({
  dashboard,
}: {
  dashboard: DashboardOverview;
}) {
  const data = [
    {
      name: "Students",
      value: dashboard.students,
    },
    {
      name: "Teachers",
      value: dashboard.teachers,
    },
    {
      name: "Parents",
      value: dashboard.parents,
    },
  ];

  const total =
    dashboard.students +
    dashboard.teachers +
    dashboard.parents;

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>
            School Community
          </CardTitle>

          <CardDescription>
            Current active population.
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent>
        {total === 0 ? (
          <div
            className="
              flex
              h-[260px]
              items-center
              justify-center
              text-center
            "
          >
            <div>
              <Users
                className="
                  mx-auto
                  text-[var(--color-text-subtle)]
                "
                size={40}
              />

              <p className="mt-3 text-sm font-medium">
                No population data
              </p>

              <p
                className="
                  mt-1
                  text-xs
                  text-[var(--color-text-muted)]
                "
              >
                School statistics will appear here.
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="h-[220px]">
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <PieChart>
                  <Pie
                    data={data}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={65}
                    outerRadius={90}
                    paddingAngle={3}
                  >
                    {data.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={
                          index === 0
                            ? "var(--color-primary)"
                            : index === 1
                              ? "#8b5cf6"
                              : "#14b8a6"
                        }
                      />
                    ))}
                  </Pie>

                  <Tooltip
                    formatter={numberFormatter}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-3">
              {data.map((item, index) => (
                <div
                  key={item.name}
                  className="
                    flex
                    items-center
                    justify-between
                  "
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="
                        h-2.5
                        w-2.5
                        rounded-full
                      "
                      style={{
                        backgroundColor:
                          index === 0
                            ? "var(--color-primary)"
                            : index === 1
                              ? "#8b5cf6"
                              : "#14b8a6",
                      }}
                    />

                    <span
                      className="
                        text-xs
                        text-[var(--color-text-muted)]
                      "
                    >
                      {item.name}
                    </span>
                  </div>

                  <span className="text-sm font-semibold">
                    {item.value.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

/* -------------------------------------------------------
   QUICK OVERVIEW
------------------------------------------------------- */

function QuickOverview({
  dashboard,
}: {
  dashboard: DashboardOverview;
}) {
  const items = [
    {
      label: "Classes",
      value: dashboard.classes,
      icon: GraduationCap,
    },
    {
      label: "Subjects",
      value: dashboard.subjects,
      icon: BookOpen,
    },
    {
      label: "Attendance Sessions",
      value: dashboard.attendance.sessions,
      icon: ClipboardCheck,
    },
  ];

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>
            School Overview
          </CardTitle>

          <CardDescription>
            Key operational figures.
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {items.map(
          ({
            label,
            value,
            icon: Icon,
          }) => (
            <div
              key={label}
              className="
                flex
                items-center
                justify-between
                rounded-xl
                border
                border-[var(--color-border)]
                p-3
              "
            >
              <div className="flex items-center gap-3">
                <div
                  className="
                    grid
                    h-9
                    w-9
                    place-items-center
                    rounded-lg
                    bg-[var(--color-surface-muted)]
                    text-[var(--color-text-muted)]
                  "
                >
                  <Icon size={17} />
                </div>

                <span className="text-sm font-medium">
                  {label}
                </span>
              </div>

              <span className="text-sm font-bold">
                {value.toLocaleString()}
              </span>
            </div>
          ),
        )}
      </CardContent>
    </Card>
  );
}

/* -------------------------------------------------------
   EMPTY DASHBOARD CARD
------------------------------------------------------- */

function EmptyDashboardCard({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof CalendarDays;
  title: string;
  description: string;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {title}
        </CardTitle>
      </CardHeader>

      <CardContent>
        <div
          className="
            flex
            min-h-[180px]
            flex-col
            items-center
            justify-center
            text-center
          "
        >
          <div
            className="
              grid
              h-11
              w-11
              place-items-center
              rounded-xl
              bg-[var(--color-surface-muted)]
              text-[var(--color-text-muted)]
            "
          >
            <Icon size={20} />
          </div>

          <p className="mt-3 text-sm font-medium">
            Nothing to show yet
          </p>

          <p
            className="
              mt-1
              max-w-xs
              text-xs
              leading-5
              text-[var(--color-text-muted)]
            "
          >
            {description}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

/* -------------------------------------------------------
   SCHOOL ADMINISTRATION DASHBOARD
------------------------------------------------------- */

export default function DashboardPage() {
  const {
    user,
    school,
  } = useAuth();

  const {
    data,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["dashboard-overview"],
    queryFn: getDashboardOverview,
  });

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (isError || !data?.data) {
    return <DashboardError />;
  }

  const dashboard = data.data;

  const firstName =
    user?.firstName ?? "there";

  return (
    <div
      className="
        mx-auto
        max-w-[1600px]
        space-y-7
      "
    >
      {/* -------------------------------------------------
          HEADER
      ------------------------------------------------- */}

      <section>
        <p
          className="
            text-xs
            font-semibold
            uppercase
            tracking-[0.16em]
            text-[var(--color-primary)]
          "
        >
          School overview
        </p>

        <h1
          className="
            mt-1
            text-2xl
            font-bold
            tracking-tight
            text-[var(--color-text)]
            sm:text-3xl
          "
        >
          Good morning, {firstName}
        </h1>

        <p
          className="
            mt-1
            max-w-2xl
            text-sm
            text-[var(--color-text-muted)]
          "
        >
          Here is what is happening across{" "}
          <span
            className="
              font-medium
              text-[var(--color-text)]
            "
          >
            {school?.name ?? "your school"}
          </span>{" "}
          today.
        </p>
      </section>

      {/* -------------------------------------------------
          ACADEMIC ENVIRONMENT ENTRY POINT
      ------------------------------------------------- */}

      <section aria-labelledby="academic-setup-heading">
        <Link
          to="/academics/overview"
          className="group block rounded-2xl focus:outline-none focus-visible:ring-4 focus-visible:ring-[var(--color-primary)]/20"
          aria-label="Open Academic Overview"
        >
          <Card className="overflow-hidden border-[var(--color-border)] transition-all duration-200 group-hover:-translate-y-0.5 group-hover:border-[var(--color-primary)]/40 group-hover:shadow-lg">
            <CardContent className="relative flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div className="pointer-events-none absolute -right-10 -top-16 h-44 w-44 rounded-full bg-[var(--color-primary)]/5 blur-2xl" />

              <div className="relative flex min-w-0 items-start gap-4">
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[var(--color-primary-soft)] text-[var(--color-primary)] ring-1 ring-[var(--color-primary)]/10">
                  <Layers3 size={23} strokeWidth={1.9} />
                </div>

                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--color-primary)]">Academic environment</p>
                  <h2 id="academic-setup-heading" className="mt-1 text-lg font-bold tracking-tight text-[var(--color-text)] sm:text-xl">
                    Your school&apos;s academic setup
                  </h2>
                  <p className="mt-1 max-w-2xl text-sm leading-6 text-[var(--color-text-muted)]">
                    Explore your academic sessions, terms, levels, classes, sections and departments in one place.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {["Sessions & terms", "Levels & classes", "Sections", "Departments"].map((item) => (
                      <span key={item} className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-2.5 py-1 text-[11px] font-medium text-[var(--color-text-muted)]">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="relative flex shrink-0 items-center justify-between gap-4 sm:justify-end">
                <span className="text-xs font-semibold text-[var(--color-primary)]">View academic overview</span>
                <span className="grid h-10 w-10 place-items-center rounded-full border border-[var(--color-primary)]/20 bg-[var(--color-primary-soft)] text-[var(--color-primary)] transition-transform duration-200 group-hover:translate-x-1">
                  <ArrowRight size={17} />
                </span>
              </div>
            </CardContent>
          </Card>
        </Link>
      </section>

      {/* -------------------------------------------------
          STATISTICS
      ------------------------------------------------- */}

      <section
        className="
          grid
          grid-cols-1
          gap-4
          sm:grid-cols-2
          xl:grid-cols-4
        "
      >
        <StatCard
          label="Students"
          value={dashboard.students.toLocaleString()}
          description="Active students"
          icon={GraduationCap}
        />

        <StatCard
          label="Teachers"
          value={dashboard.teachers.toLocaleString()}
          description="Active teachers"
          icon={Users}
        />

        <StatCard
          label="Parents"
          value={dashboard.parents.toLocaleString()}
          description="Active parents"
          icon={UserRound}
        />

        <StatCard
          label="Attendance"
          value={`${dashboard.attendance.rate}%`}
          description="Current attendance rate"
          icon={ClipboardCheck}
        />
      </section>

      {/* -------------------------------------------------
          MAIN ANALYTICS
      ------------------------------------------------- */}

      <section
        className="
          grid
          grid-cols-1
          gap-5
          xl:grid-cols-3
        "
      >
        <AttendanceOverview
          dashboard={dashboard}
        />

        <StudentDistribution
          dashboard={dashboard}
        />
      </section>

      {/* -------------------------------------------------
          OPERATIONAL OVERVIEW
      ------------------------------------------------- */}

      <section
        className="
          grid
          grid-cols-1
          gap-5
          lg:grid-cols-2
          xl:grid-cols-3
        "
      >
        <QuickOverview
          dashboard={dashboard}
        />

        <EmptyDashboardCard
          icon={CalendarDays}
          title="Upcoming Events"
          description="
            School events, meetings, examinations
            and important dates will appear here.
          "
        />

        <EmptyDashboardCard
          icon={Activity}
          title="Recent Activity"
          description="
            Recent school activities and important
            operational updates will appear here.
          "
        />
      </section>
    </div>
  );
}