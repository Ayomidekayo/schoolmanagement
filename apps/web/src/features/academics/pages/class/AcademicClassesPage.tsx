import { useMemo, useState } from "react";
import { motion, type Variants } from "framer-motion";
import {
  BookOpen,
  CheckCircle2,
  Plus,
  RefreshCw,
  Search,
  XCircle,
} from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";

import {
  useAcademicClasses,
  useDeactivateAcademicClass,
  useReactivateAcademicClass,
} from "../../hooks/academic-class.hooks";

import AcademicClassTable from "../../components/class/AcademicClassTable";
import AcademicClassCard from "../../components/class/AcademicClassCard";
import AcademicClassErrorState from "../../components/class/AcademicClassErrorState";
import AcademicClassEmptyState from "../../components/class/AcademicClassEmptyState";

import type {
  AcademicClass,
  AcademicClassListQuery,
} from "../../types/academic-class.types";
import AcademicClassLoadingState from "../../components/class/AcademicClassLoadingState";
import { useSchoolConfiguration } from "../../../students/hooks/useSchoolConfiguration";

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
    },
  },
};

const itemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 12,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.25,
      ease: "easeOut",
    },
  },
};

type StatusFilter = "all" | "active" | "inactive";

export default function AcademicClassesPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const configurationQuery = useSchoolConfiguration();

  const initialSearch = searchParams.get("search") ?? "";
  const initialLevelId = searchParams.get("levelId") ?? "";

  const [search, setSearch] = useState(initialSearch);
  const [levelId, setLevelId] = useState(initialLevelId);
  const [status, setStatus] = useState<StatusFilter>("all");
  const [page, setPage] = useState(
    Number(searchParams.get("page") ?? "1") || 1,
  );

  const query = useMemo<AcademicClassListQuery>(
    () => ({
      search: search.trim() || undefined,
      levelId: levelId || undefined,
      isActive:
        status === "all" ? undefined : status === "active",
      page,
      limit: 20,
    }),
    [search, levelId, status, page],
  );

  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useAcademicClasses(query);

  const deactivateMutation = useDeactivateAcademicClass();
  const reactivateMutation = useReactivateAcademicClass();

  const classes = data?.items ?? [];
  const pagination = data?.pagination;

  const totalClasses = pagination?.total ?? 0;

  const activeClasses = classes.filter(
    (academicClass) => academicClass.isActive,
  ).length;

  const inactiveClasses = classes.filter(
    (academicClass) => !academicClass.isActive,
  ).length;

  const totalSections = classes.reduce(
    (total, academicClass) =>
      total + (academicClass._count?.sections ?? 0),
    0,
  );

  const totalStudents = classes.reduce(
    (total, academicClass) =>
      total + (academicClass._count?.enrollments ?? 0),
    0,
  );

  const hasFilters =
    Boolean(search.trim()) ||
    Boolean(levelId) ||
    status !== "all";

  const updateUrl = (
    nextSearch: string,
    nextLevelId: string,
    nextPage: number,
  ) => {
    const params = new URLSearchParams();

    if (nextSearch.trim()) {
      params.set("search", nextSearch.trim());
    }

    if (nextLevelId) {
      params.set("levelId", nextLevelId);
    }

    if (nextPage > 1) {
      params.set("page", String(nextPage));
    }

    setSearchParams(params);
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);

    updateUrl(value, levelId, 1);
  };

  const handleLevelChange = (value: string) => {
    setLevelId(value);
    setPage(1);

    updateUrl(search, value, 1);
  };

  const handleStatusChange = (value: StatusFilter) => {
    setStatus(value);
    setPage(1);
  };

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);

    updateUrl(search, levelId, nextPage);
  };

  const handleClearFilters = () => {
    setSearch("");
    setLevelId("");
    setStatus("all");
    setPage(1);
    setSearchParams({});
  };

  const handleDeactivate = (academicClass: AcademicClass) => {
    const confirmed = window.confirm(
      `Deactivate "${academicClass.name}"?`,
    );

    if (!confirmed) return;

    deactivateMutation.mutate(academicClass.id);
  };

  const handleReactivate = (academicClass: AcademicClass) => {
    const confirmed = window.confirm(
      `Reactivate "${academicClass.name}"?`,
    );

    if (!confirmed) return;

    reactivateMutation.mutate(academicClass.id);
  };

  const getErrorMessage = () => {
    if (error instanceof Error) {
      return error.message;
    }

    return "Unable to load academic classes. Please try again.";
  };

  /**
   * Schools that use sections keep the existing class -> sections workflow.
   * Schools that do not use sections go straight to the class detail page.
   * Resolve the setting before navigating so a quick click during initial
   * configuration loading cannot send a non-section school to the wrong page.
   */
  const handleViewSections = async (academicClass: AcademicClass) => {
    let sectionEnabled = configurationQuery.data?.sectionEnabled;

    if (typeof sectionEnabled !== "boolean") {
      const configurationResult = await configurationQuery.refetch();
      sectionEnabled = configurationResult.data?.sectionEnabled;
    }

    if (typeof sectionEnabled !== "boolean") {
      toast.error("Unable to confirm your school's class structure", {
        description:
          "Please try again. We could not determine whether this school uses class sections.",
      });
      return;
    }

    if (sectionEnabled === false) {
      navigate(`/classes/${academicClass.id}`);
      return;
    }

    const params = new URLSearchParams({
      levelId: academicClass.level.id,
      classId: academicClass.id,
    });

    navigate(`/classes/sections?${params.toString()}`);
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* Header */}
      <motion.div
        variants={itemVariants}
        className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
      >
        <div>
          <div className="flex items-center gap-2 text-sm text-[var(--color-text-muted)]">
            <span>Academics</span>
            <span>/</span>
            <span>Classes</span>
          </div>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
            Academic Classes
          </h1>

          <p className="mt-1 max-w-2xl text-sm text-[var(--color-text-muted)]">
            Manage classes within each academic level and organize
            your school's academic structure.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/classes/new")}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          New Class
        </button>
      </motion.div>

      {/* KPI cards */}
      <motion.div
        variants={itemVariants}
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"
      >
        <MetricCard
          label="Total Classes"
          value={totalClasses}
          icon={<BookOpen className="h-4 w-4" />}
        />

        <MetricCard
          label="Active"
          value={activeClasses}
          icon={<CheckCircle2 className="h-4 w-4" />}
        />

        <MetricCard
          label="Inactive"
          value={inactiveClasses}
          icon={<XCircle className="h-4 w-4" />}
        />

        <MetricCard
          label="Sections"
          value={totalSections}
          icon={<BookOpen className="h-4 w-4" />}
        />

        <MetricCard
          label="Students"
          value={totalStudents}
          icon={<BookOpen className="h-4 w-4" />}
          className="col-span-2 sm:col-span-1"
        />
      </motion.div>

      {/* Filters */}
      <motion.div
        variants={itemVariants}
        className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm"
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />

              <input
                type="search"
                value={search}
                onChange={(event) =>
                  handleSearchChange(event.target.value)
                }
                placeholder="Search classes by name or code..."
                className="h-11 w-full rounded-xl border border-[var(--color-border)] bg-transparent pl-10 pr-4 text-sm text-[var(--color-text)] outline-none transition placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/10"
              />
            </div>

            {/* Level filter */}
            <select
              value={levelId}
              onChange={(event) =>
                handleLevelChange(event.target.value)
              }
              className="h-11 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)] outline-none transition focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/10 lg:w-56"
            >
              <option value="">All levels</option>

              {classes
                .map((academicClass) => academicClass.level)
                .filter(
                  (level, index, levels) =>
                    levels.findIndex(
                      (item) => item.id === level.id,
                    ) === index,
                )
                .sort((a, b) => a.sequence - b.sequence)
                .map((level) => (
                  <option key={level.id} value={level.id}>
                    {level.name}
                  </option>
                ))}
            </select>

            {/* Refresh */}
            <button
              type="button"
              onClick={() => refetch()}
              disabled={isFetching}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] px-4 text-sm font-medium text-[var(--color-text)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw
                className={[
                  "h-4 w-4",
                  isFetching ? "animate-spin" : "",
                ].join(" ")}
              />
              Refresh
            </button>
          </div>

          {/* Status filters */}
          <div className="flex flex-wrap items-center gap-2">
            {(["all", "active", "inactive"] as StatusFilter[]).map(
              (filter) => {
                const isSelected = status === filter;

                return (
                  <button
                    key={filter}
                    type="button"
                    onClick={() =>
                      handleStatusChange(filter)
                    }
                    className={[
                      "rounded-lg px-3 py-2 text-sm font-medium transition",
                      isSelected
                        ? "bg-[var(--color-primary)] text-white"
                        : "bg-[var(--color-primary-soft)] text-[var(--color-text-muted)] hover:text-[var(--color-text)]",
                    ].join(" ")}
                  >
                    {filter === "all"
                      ? "All"
                      : filter === "active"
                        ? "Active"
                        : "Inactive"}
                  </button>
                );
              },
            )}

            {hasFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="ml-auto text-sm font-medium text-[var(--color-primary)] hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>
      </motion.div>

      {/* Content */}
      <motion.div variants={itemVariants}>
        {isLoading ? (
          <AcademicClassLoadingState />
        ) : isError ? (
          <AcademicClassErrorState
            message={getErrorMessage()}
            onRetry={() => refetch()}
          />
        ) : classes.length === 0 ? (
          <AcademicClassEmptyState hasFilters={hasFilters} />
        ) : (
          <>
            {/* Mobile */}
            <div className="space-y-3 md:hidden">
              {classes.map((academicClass) => (
               <AcademicClassCard
  key={academicClass.id}
  academicClass={academicClass}
  onView={handleViewSections}
  onEdit={(item) =>
    navigate(`/classes/${item.id}/edit`)
  }
  onDeactivate={handleDeactivate}
  onReactivate={handleReactivate}
/>
              ))}
            </div>

            {/* Desktop */}
          <AcademicClassTable
  classes={classes}
  onView={handleViewSections}
  onEdit={(item) =>
    navigate(`/classes/${item.id}/edit`)
  }
  onDeactivate={handleDeactivate}
  onReactivate={handleReactivate}
/>

            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
              <Pagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                onPageChange={handlePageChange}
              />
            )}
          </>
        )}
      </motion.div>
    </motion.div>
  );
}

interface MetricCardProps {
  label: string;
  value: number;
  icon: React.ReactNode;
  className?: string;
}

function MetricCard({
  label,
  value,
  icon,
  className = "",
}: MetricCardProps) {
  return (
    <div
      className={[
        "rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm",
        className,
      ].join(" ")}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[var(--color-text-muted)]">
          {label}
        </span>

        <span className="rounded-lg bg-[var(--color-primary-soft)] p-2 text-[var(--color-primary)]">
          {icon}
        </span>
      </div>

      <p className="mt-3 text-2xl font-bold tracking-tight text-[var(--color-text)]">
        {value}
      </p>
    </div>
  );
}

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

function Pagination({
  page,
  totalPages,
  onPageChange,
}: PaginationProps) {
  const pages = getPaginationPages(page, totalPages);

  return (
    <div className="mt-5 flex items-center justify-between gap-3">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        className="rounded-xl border border-[var(--color-border)] px-3 py-2 text-sm font-medium text-[var(--color-text)] transition hover:border-[var(--color-primary)] disabled:cursor-not-allowed disabled:opacity-40"
      >
        Previous
      </button>

      <div className="flex items-center gap-1">
        {pages.map((item, index) =>
          item === "..." ? (
            <span
              key={`ellipsis-${index}`}
              className="px-2 text-sm text-[var(--color-text-muted)]"
            >
              ...
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => onPageChange(item)}
              className={[
                "h-9 min-w-9 rounded-lg px-2 text-sm font-medium transition",
                item === page
                  ? "bg-[var(--color-primary)] text-white"
                  : "text-[var(--color-text-muted)] hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-text)]",
              ].join(" ")}
            >
              {item}
            </button>
          ),
        )}
      </div>

      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
        className="rounded-xl border border-[var(--color-border)] px-3 py-2 text-sm font-medium text-[var(--color-text)] transition hover:border-[var(--color-primary)] disabled:cursor-not-allowed disabled:opacity-40"
      >
        Next
      </button>
    </div>
  );
}

function getPaginationPages(
  currentPage: number,
  totalPages: number,
): Array<number | "..."> {
  if (totalPages <= 7) {
    return Array.from(
      { length: totalPages },
      (_, index) => index + 1,
    );
  }

  if (currentPage <= 4) {
    return [1, 2, 3, 4, 5, "...", totalPages];
  }

  if (currentPage >= totalPages - 3) {
    return [
      1,
      "...",
      totalPages - 4,
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ];
  }

  return [
    1,
    "...",
    currentPage - 1,
    currentPage,
    currentPage + 1,
    "...",
    totalPages,
  ];
}