import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  getAIUsageAnalytics,
} from "../ai.api";

import type {
  AIUsageAnalytics,
} from "../types";

function formatNumber(
  value: number,
) {
  return new Intl.NumberFormat().format(
    value,
  );
}

function formatDate(
  value: string,
) {
  return new Date(value).toLocaleDateString(
    undefined,
    {
      month: "short",
      day: "numeric",
    },
  );
}

function formatDateTime(
  value: string,
) {
  return new Date(value).toLocaleString(
    undefined,
    {
      dateStyle: "medium",
      timeStyle: "short",
    },
  );
}

function MetricCard({
  label,
  value,
  helper,
}: {
  label: string;
  value: string;
  helper?: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
        {label}
      </p>

      <p className="mt-2 text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
        {value}
      </p>

      {helper && (
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {helper}
        </p>
      )}
    </div>
  );
}

export default function AIUsageDashboardPage() {
  const [data, setData] =
    useState<AIUsageAnalytics | null>(
      null,
    );

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  const [period, setPeriod] =
    useState<"7" | "30" | "all">("30");

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        setError(null);

        let startDate: string | undefined;
        let endDate: string | undefined;

        if (period !== "all") {
          const start = new Date();

          start.setDate(
            start.getDate() -
              Number(period),
          );

          startDate = start
            .toISOString()
            .split("T")[0];

          endDate = new Date()
            .toISOString()
            .split("T")[0];
        }

        const result =
          await getAIUsageAnalytics({
            startDate,
            endDate,
          });

        setData(result);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load AI analytics",
        );
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, [period]);

  const dailyChartData = useMemo(() => {
    if (!data) return [];

    return data.dailyUsage.map((item) => ({
      ...item,
      displayDate: formatDate(item.date),
    }));
  }, [data]);

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-sm text-slate-500">
          Loading AI analytics...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">
        {error}
      </div>
    );
  }

  if (!data) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
            AI Intelligence
          </h1>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Monitor AI usage, performance and
            activity across your school.
          </p>
        </div>

        <select
          value={period}
          onChange={(event) =>
            setPeriod(
              event.target.value as
                | "7"
                | "30"
                | "all",
            )
          }
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none ring-0 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
        >
          <option value="7">
            Last 7 days
          </option>

          <option value="30">
            Last 30 days
          </option>

          <option value="all">
            All time
          </option>
        </select>
      </div>

      {/* Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="AI Requests"
          value={formatNumber(
            data.overview.totalRequests,
          )}
          helper="Total requests"
        />

        <MetricCard
          label="Success Rate"
          value={`${data.overview.successRate}%`}
          helper={`${formatNumber(data.overview.failedRequests)} failed`}
        />

        <MetricCard
          label="Total Tokens"
          value={formatNumber(
            data.overview.totalTokens,
          )}
          helper={`${formatNumber(data.overview.totalInputTokens)} input · ${formatNumber(data.overview.totalOutputTokens)} output`}
        />

        <MetricCard
          label="Avg. Latency"
          value={`${data.overview.averageLatencyMs} ms`}
          helper="Average response time"
        />
      </div>

      {/* Usage chart */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-5">
          <h2 className="font-semibold text-slate-950 dark:text-white">
            Daily AI Usage
          </h2>

          <p className="text-sm text-slate-500 dark:text-slate-400">
            Requests made over time
          </p>
        </div>

        <div className="h-[320px]">
          <ResponsiveContainer
            width="100%"
            height="100%"
          >
            <AreaChart
              data={dailyChartData}
            >
              <CartesianGrid
                strokeDasharray="3 3"
              />

              <XAxis
                dataKey="displayDate"
              />

              <YAxis
                allowDecimals={false}
              />

              <Tooltip />

              <Area
                type="monotone"
                dataKey="requests"
                stroke="currentColor"
                fill="currentColor"
                fillOpacity={0.12}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Breakdown */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Features */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-semibold text-slate-950 dark:text-white">
            Usage by Feature
          </h2>

          <div className="mt-4 space-y-3">
            {data.byFeature.length === 0 ? (
              <p className="text-sm text-slate-500">
                No AI usage recorded.
              </p>
            ) : (
              data.byFeature.map(
                (item) => (
                  <div
                    key={item.feature}
                    className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-800/60"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-900 dark:text-white">
                        {item.feature}
                      </p>

                      <p className="text-xs text-slate-500">
                        {formatNumber(
                          item.totalTokens,
                        )}{" "}
                        tokens
                      </p>
                    </div>

                    <span className="text-sm font-semibold text-slate-900 dark:text-white">
                      {formatNumber(
                        item.requests,
                      )}{" "}
                      requests
                    </span>
                  </div>
                ),
              )
            )}
          </div>
        </div>

        {/* Providers */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-semibold text-slate-950 dark:text-white">
            Usage by Provider
          </h2>

          <div className="mt-4 space-y-3">
            {data.byProvider.length ===
            0 ? (
              <p className="text-sm text-slate-500">
                No providers recorded.
              </p>
            ) : (
              data.byProvider.map(
                (item) => (
                  <div
                    key={item.provider}
                    className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-800/60"
                  >
                    <p className="text-sm font-medium capitalize text-slate-900 dark:text-white">
                      {item.provider}
                    </p>

                    <div className="text-right">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {formatNumber(
                          item.requests,
                        )}{" "}
                        requests
                      </p>

                      <p className="text-xs text-slate-500">
                        {formatNumber(
                          item.totalTokens,
                        )}{" "}
                        tokens
                      </p>
                    </div>
                  </div>
                ),
              )
            )}
          </div>
        </div>
      </div>

      {/* Recent requests */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 p-5 dark:border-slate-800">
          <h2 className="font-semibold text-slate-950 dark:text-white">
            Recent AI Activity
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/60">
              <tr>
                <th className="px-5 py-3 font-medium text-slate-500">
                  Feature
                </th>

                <th className="px-5 py-3 font-medium text-slate-500">
                  Provider
                </th>

                <th className="px-5 py-3 font-medium text-slate-500">
                  Model
                </th>

                <th className="px-5 py-3 font-medium text-slate-500">
                  Status
                </th>

                <th className="px-5 py-3 font-medium text-slate-500">
                  Tokens
                </th>

                <th className="px-5 py-3 font-medium text-slate-500">
                  Date
                </th>
              </tr>
            </thead>

            <tbody>
              {data.recentRequests.map(
                (item, index) => (
                  <tr
                    key={`${item.createdAt}-${index}`}
                    className="border-t border-slate-100 dark:border-slate-800"
                  >
                    <td className="px-5 py-4 font-medium text-slate-900 dark:text-white">
                      {item.feature}
                    </td>

                    <td className="px-5 py-4 capitalize">
                      {item.provider}
                    </td>

                    <td className="px-5 py-4">
                      {item.model}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={
                          item.status ===
                          "SUCCESS"
                            ? "rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700"
                            : "rounded-full bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700"
                        }
                      >
                        {item.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      {formatNumber(
                        item.totalTokens ?? 0,
                      )}
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap text-slate-500">
                      {formatDateTime(
                        item.createdAt,
                      )}
                    </td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}