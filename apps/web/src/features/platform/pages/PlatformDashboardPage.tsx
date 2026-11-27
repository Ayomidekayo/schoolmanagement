import {
  Building2,
  GraduationCap,
  School,
  Users,
} from "lucide-react";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";

import { getPlatformDashboardSummary } from "../api/platform.api";
import type { PlatformDashboardSummary } from "../api/platform.types";

import { PlatformStatCard } from "../components/PlatformStatCard";
import { PlatformDashboardSkeleton } from "../components/PlatformDashboardSkeleton";
import { SchoolStatusChart } from "../components/SchoolStatusChart";
import { PlatformOverviewCard } from "../components/PlatformOverviewCard";

export default function PlatformDashboardPage() {
  const [summary, setSummary] =
    useState<PlatformDashboardSummary | null>(null);

  const [error, setError] = useState("");

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem(
      "schoolos_platform_token",
    );

    if (!token) {
      setLoading(false);
      return;
    }

    getPlatformDashboardSummary(token)
      .then((response) => {
        setSummary(response.data);
      })
      .catch((err) => {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load dashboard.",
        );
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  /*
   * Loading state
   */
  if (loading) {
    return <PlatformDashboardSkeleton />;
  }

  /*
   * Error state
   */
  if (error) {
    return (
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 dark:border-red-900/50 dark:bg-red-950/30">
          <h2 className="font-semibold text-red-800 dark:text-red-300">
            Unable to load platform dashboard
          </h2>

          <p className="mt-2 text-sm text-red-700 dark:text-red-400">
            {error}
          </p>
        </div>
      </motion.section>
    );
  }

  /*
   * No data state
   */
  if (!summary) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900"
      >
        <p className="text-sm text-slate-500 dark:text-slate-400">
          No dashboard information is available.
        </p>
      </motion.div>
    );
  }

  /*
   * Dashboard statistic cards
   */
  const cards = [
    {
      label: "Total schools",
      value: summary.schools.total,
      icon: School,
      description: "Schools registered on SchoolOS",
    },
    {
      label: "Active schools",
      value: summary.schools.active,
      icon: Building2,
      description: "Currently active schools",
    },
    {
      label: "Active users",
      value: summary.users,
      icon: Users,
      description: "Users across the platform",
    },
    {
      label: "Students",
      value: summary.students,
      icon: GraduationCap,
      description: "Students currently registered",
    },
  ];

  return (
    <section className="space-y-6">
      {/* Page heading */}
      <motion.div
        initial={{
          opacity: 0,
          y: 10,
        }}
        animate={{
          opacity: 1,
          y: 0,
        }}
        transition={{
          duration: 0.35,
        }}
      >
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)]">
          Platform overview
        </p>

        <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
          Platform dashboard
        </h1>

        <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
          Monitor schools, users and students across the SchoolOS ecosystem.
        </p>
      </motion.div>

      {/* Statistic cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card, index) => (
          <PlatformStatCard
            key={card.label}
            label={card.label}
            value={card.value}
            icon={card.icon}
            description={card.description}
            delay={index * 0.07}
          />
        ))}
      </div>

      {/* Dashboard analytics */}
      <div className="grid gap-6 lg:grid-cols-3">
        <SchoolStatusChart
          total={summary.schools.total}
          active={summary.schools.active}
        />

        <div className="lg:col-span-2">
          <PlatformOverviewCard
            schools={summary.schools.total}
            activeSchools={summary.schools.active}
            users={summary.users}
            students={summary.students}
          />
        </div>
      </div>
    </section>
  );
}