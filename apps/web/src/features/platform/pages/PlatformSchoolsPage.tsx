import {
  Building2,
  RefreshCw,
} from "lucide-react";
import { motion } from "framer-motion";
import {
  useEffect,
  useState,
} from "react";

import { getPlatformSchools } from "../api/platform.api";
import type { PlatformSchool } from "../api/platform.types";

import {
  PlatformSchoolFilters,
  type SchoolStatusFilter,
} from "../components/PlatformSchoolFilters";

import { PlatformSchoolsSkeleton } from "../components/PlatformSchoolsSkeleton";

import { PlatformSchoolsTable } from "../components/PlatformSchoolsTable";

import { PlatformSchoolsMobileList } from "../components/PlatformSchoolsMobileList";

export default function PlatformSchoolsPage() {
  const [schools, setSchools] =
    useState<PlatformSchool[]>([]);

  const [search, setSearch] =
    useState("");

  const [status, setStatus] =
    useState<SchoolStatusFilter>("");

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [refreshing, setRefreshing] =
    useState(false);

  async function loadSchools(
    searchValue = search,
    statusValue = status,
  ) {
    const token = localStorage.getItem(
      "schoolos_platform_token",
    );

    if (!token) {
      setLoading(false);
      return;
    }

    setError("");

    try {
      const response =
        await getPlatformSchools(token, {
          search:
            searchValue.trim() || undefined,
          status:
            statusValue || undefined,
          page: 1,
          limit: 20,
        });

      setSchools(response.data.items);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load schools.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    void loadSchools("", "");
  }, []);

  function handleSearch() {
    setLoading(true);

    void loadSchools(
      search,
      status,
    );
  }

  function handleStatusChange(
    value: SchoolStatusFilter,
  ) {
    setStatus(value);
    setLoading(true);

    void loadSchools(
      search,
      value,
    );
  }

  function clearFilters() {
    setSearch("");
    setStatus("");
    setLoading(true);

    void loadSchools("", "");
  }

  function refresh() {
    setRefreshing(true);

    void loadSchools(
      search,
      status,
    );
  }

  const hasFilters =
    Boolean(search.trim()) ||
    Boolean(status);

  return (
    <section className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{
          opacity: 0,
          y: 8,
        }}
        animate={{
          opacity: 1,
          y: 0,
        }}
        transition={{
          duration: 0.3,
        }}
        className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)]">
            Management
          </p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            Schools
          </h1>

          <p className="mt-1 max-w-2xl text-sm text-slate-500 dark:text-slate-400">
            View and monitor schools registered on SchoolOS.
          </p>
        </div>

        <button
          type="button"
          onClick={refresh}
          disabled={refreshing}
          className="
            inline-flex
            items-center
            justify-center
            gap-2
            rounded-xl
            border border-slate-200
            bg-white
            px-4
            py-2.5
            text-sm
            font-semibold
            text-slate-700
            transition
            hover:bg-slate-50
            disabled:cursor-not-allowed
            disabled:opacity-60
            dark:border-slate-800
            dark:bg-slate-900
            dark:text-slate-200
            dark:hover:bg-slate-800
          "
        >
          <RefreshCw
            size={16}
            className={
              refreshing
                ? "animate-spin"
                : ""
            }
          />

          Refresh
        </button>
      </motion.div>

      {/* Filters */}
      <PlatformSchoolFilters
        search={search}
        status={status}
        hasFilters={hasFilters}
        onSearchChange={setSearch}
        onStatusChange={handleStatusChange}
        onSearch={handleSearch}
        onClear={clearFilters}
      />

      {/* Error */}
      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 dark:border-red-900/50 dark:bg-red-950/30">
          <p className="text-sm font-semibold text-red-800 dark:text-red-300">
            Unable to load schools
          </p>

          <p className="mt-1 text-sm text-red-700 dark:text-red-400">
            {error}
          </p>
        </div>
      )}

      {/* Content */}
      {loading ? (
        <PlatformSchoolsSkeleton />
      ) : schools.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="
            rounded-2xl
            border
            border-dashed
            border-slate-300
            bg-white
            px-6
            py-14
            text-center
            dark:border-slate-700
            dark:bg-slate-900
          "
        >
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
            <Building2 size={22} />
          </div>

          <h2 className="mt-4 text-sm font-semibold">
            No schools found
          </h2>

          <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
            Try adjusting your search or clearing the current filters.
          </p>

          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="
                mt-5
                rounded-xl
                bg-slate-950
                px-4
                py-2.5
                text-sm
                font-semibold
                text-white
                dark:bg-white
                dark:text-slate-950
              "
            >
              Clear filters
            </button>
          )}
        </motion.div>
      ) : (
        <>
          <PlatformSchoolsTable
            schools={schools}
          />

          <PlatformSchoolsMobileList
            schools={schools}
          />
        </>
      )}
    </section>
  );
}