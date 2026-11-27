import {
  BookOpen,
  CheckCircle2,
  Filter,
  Plus,
  RefreshCw,
  Search,
  XCircle,
} from "lucide-react";
import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import AcademicSubjectCard from "../../components/subject/AcademicSubjectCard";
import AcademicSubjectTable from "../../components/subject/AcademicSubjectTable";
import AcademicSubjectEmptyState from "../../components/subject/AcademicSubjectEmptyState";
import AcademicSubjectErrorState from "../../components/subject/AcademicSubjectErrorState";

import {
  useAcademicSubjects,
  useDeactivateAcademicSubject,
  useReactivateAcademicSubject,
} from "../../hooks/academic-subject.hooks";

import type { AcademicSubject } from "../../types/academic-subject.types";
import AcademicSubjectLoadingState from "../../components/subject/AcademicSubjectLoadingState";

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.04,
    },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 8,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.2,
      ease: "easeOut" as const,
    },
  },
};

export default function AcademicSubjectsPage() {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"all" | "active" | "inactive">("all");
  const [type, setType] = useState<"all" | "compulsory" | "elective">("all");
  const [page, setPage] = useState(1);

  const limit = 12;

  const query = useMemo(
    () => ({
      search: search.trim() || undefined,
      isActive:
        status === "all"
          ? undefined
          : status === "active",
      isCompulsory:
        type === "all"
          ? undefined
          : type === "compulsory",
      page,
      limit,
    }),
    [search, status, type, page],
  );

  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useAcademicSubjects(query);

  const deactivateMutation = useDeactivateAcademicSubject();
  const reactivateMutation = useReactivateAcademicSubject();

  const subjects = data?.items ?? [];
  const pagination = data?.pagination;

  const total = pagination?.total ?? 0;

  const activeCount = subjects.filter(
    (subject) => subject.isActive,
  ).length;

  const inactiveCount = subjects.filter(
    (subject) => !subject.isActive,
  ).length;

  const compulsoryCount = subjects.filter(
    (subject) => subject.isCompulsory,
  ).length;

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleStatusChange = (
    value: "all" | "active" | "inactive",
  ) => {
    setStatus(value);
    setPage(1);
  };

  const handleTypeChange = (
    value: "all" | "compulsory" | "elective",
  ) => {
    setType(value);
    setPage(1);
  };

  const handleDeactivate = (subject: AcademicSubject) => {
    deactivateMutation.mutate(subject.id);
  };

  const handleReactivate = (subject: AcademicSubject) => {
    reactivateMutation.mutate(subject.id);
  };

  const clearFilters = () => {
    setSearch("");
    setStatus("all");
    setType("all");
    setPage(1);
  };

  const hasFilters =
    search.trim() !== "" ||
    status !== "all" ||
    type !== "all";

  return (
    <motion.main
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="
        min-h-full
        bg-[var(--color-background)]
        px-4 py-5
        sm:px-6 sm:py-6
        lg:px-8 lg:py-8
      "
    >
      <div className="mx-auto w-full max-w-[1600px]">
        {/* HEADER */}
        <motion.div
          variants={itemVariants}
          className="
            flex flex-col gap-4
            lg:flex-row
            lg:items-end
            lg:justify-between
          "
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <div
                className="
                  flex h-10 w-10 shrink-0
                  items-center justify-center
                  rounded-xl
                  bg-[var(--color-primary-soft)]
                  text-[var(--color-primary)]
                "
              >
                <BookOpen className="h-5 w-5" />
              </div>

              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
                  Academics
                </p>

                <h1 className="
                  mt-0.5
                  truncate
                  text-2xl font-bold tracking-tight
                  text-[var(--color-text)]
                  sm:text-3xl
                ">
                  Subjects
                </h1>
              </div>
            </div>

            <p className="
              mt-3 max-w-2xl
              text-sm leading-6
              text-[var(--color-text-muted)]
            ">
              Manage the subjects offered by your school and
              organize them for class assignments.
            </p>
          </div>

          <motion.button
            type="button"
            onClick={() => navigate("/subjects/new")}
            whileTap={{ scale: 0.98 }}
            className="
              inline-flex h-11
              w-full items-center justify-center gap-2
              rounded-xl
              bg-[var(--color-primary)]
              px-4
              text-sm font-semibold
              text-white
              shadow-sm
              transition-all
              hover:opacity-90
              hover:shadow-md
              focus-visible:outline-none
              focus-visible:ring-2
              focus-visible:ring-[var(--color-primary)]/30
              sm:w-auto
            "
          >
            <Plus className="h-4 w-4" />
            Add Subject
          </motion.button>
        </motion.div>

        {/* KPI CARDS */}
        <motion.div
          variants={itemVariants}
          className="
            mt-6
            grid grid-cols-2 gap-3
            lg:grid-cols-4
          "
        >
          <KpiCard
            label="Total Subjects"
            value={total}
            icon={<BookOpen className="h-4 w-4" />}
          />

          <KpiCard
            label="Active"
            value={activeCount}
            icon={<CheckCircle2 className="h-4 w-4" />}
            positive
          />

          <KpiCard
            label="Inactive"
            value={inactiveCount}
            icon={<XCircle className="h-4 w-4" />}
            negative
          />

          <KpiCard
            label="Compulsory"
            value={compulsoryCount}
            icon={<Filter className="h-4 w-4" />}
          />
        </motion.div>

        {/* TOOLBAR */}
        <motion.div
          variants={itemVariants}
          className="
            mt-6
            rounded-2xl
            border border-[var(--color-border)]
            bg-[var(--color-surface)]
            p-3
            shadow-sm
            sm:p-4
          "
        >
          <div className="
            flex flex-col gap-3
            xl:flex-row xl:items-center
          ">
            {/* SEARCH */}
            <div className="relative min-w-0 flex-1">
              <Search
                className="
                  pointer-events-none
                  absolute left-3 top-1/2
                  h-4 w-4 -translate-y-1/2
                  text-[var(--color-text-muted)]
                "
              />

              <input
                type="search"
                value={search}
                onChange={(event) =>
                  handleSearchChange(event.target.value)
                }
                placeholder="Search subjects by name or code..."
                className="
                  h-11 w-full
                  rounded-xl
                  border border-[var(--color-border)]
                  bg-[var(--color-surface)]
                  pl-10 pr-10
                  text-sm
                  text-[var(--color-text)]
                  outline-none
                  transition
                  placeholder:text-[var(--color-text-muted)]
                  focus:border-[var(--color-primary)]
                  focus:ring-2
                  focus:ring-[var(--color-primary)]/15
                "
              />

              {search && (
                <button
                  type="button"
                  onClick={() => handleSearchChange("")}
                  className="
                    absolute right-3 top-1/2
                    -translate-y-1/2
                    text-[var(--color-text-muted)]
                    transition-colors
                    hover:text-[var(--color-text)]
                  "
                  aria-label="Clear search"
                >
                  <XCircle className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* FILTERS */}
            <div className="
              grid grid-cols-2 gap-2
              sm:flex sm:flex-wrap
            ">
              <FilterSelect
                value={status}
                onChange={handleStatusChange}
                options={[
                  { value: "all", label: "All status" },
                  { value: "active", label: "Active" },
                  { value: "inactive", label: "Inactive" },
                ]}
              />

              <FilterSelect
                value={type}
                onChange={handleTypeChange}
                options={[
                  { value: "all", label: "All types" },
                  {
                    value: "compulsory",
                    label: "Compulsory",
                  },
                  {
                    value: "elective",
                    label: "Elective",
                  },
                ]}
              />

              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="
                    col-span-2
                    h-11 rounded-xl
                    px-3
                    text-xs font-semibold
                    text-[var(--color-primary)]
                    transition-colors
                    hover:bg-[var(--color-primary-soft)]
                    sm:col-span-1
                  "
                >
                  Clear filters
                </button>
              )}

              <motion.button
                type="button"
                onClick={() => refetch()}
                whileTap={{ scale: 0.96 }}
                disabled={isFetching}
                className="
                  inline-flex h-11
                  items-center justify-center gap-2
                  rounded-xl
                  border border-[var(--color-border)]
                  px-3
                  text-[var(--color-text-muted)]
                  transition-all
                  hover:bg-[var(--color-primary-soft)]
                  hover:text-[var(--color-primary)]
                  disabled:cursor-not-allowed
                  disabled:opacity-50
                "
                aria-label="Refresh subjects"
              >
                <RefreshCw
                  className={`h-4 w-4 ${
                    isFetching ? "animate-spin" : ""
                  }`}
                />

                <span className="hidden sm:inline">
                  Refresh
                </span>
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* CONTENT */}
        <motion.div
          variants={itemVariants}
          className="mt-5"
        >
          {isLoading ? (
            <AcademicSubjectLoadingState />
          ) : isError ? (
            <AcademicSubjectErrorState
              message={
                error instanceof Error
                  ? error.message
                  : "Unable to load subjects."
              }
              onRetry={() => refetch()}
            />
          ) : subjects.length === 0 ? (
            <AcademicSubjectEmptyState
              hasFilters={hasFilters}
              onClearFilters={clearFilters}
              onCreate={() => navigate("/subjects/new")}
            />
          ) : (
            <>
              {/* MOBILE / TABLET CARDS */}
              <div className="
                grid grid-cols-1 gap-4
                sm:grid-cols-2
                lg:hidden
              ">
                {subjects.map((subject) => (
                  <AcademicSubjectCard
                    key={subject.id}
                    subject={subject}
                    onView={() =>
                      navigate(`/subjects/${subject.id}`)
                    }
                    onEdit={() =>
                      navigate(
                        `/subjects/${subject.id}/edit`,
                      )
                    }
                    onDeactivate={() =>
                      handleDeactivate(subject)
                    }
                    onReactivate={() =>
                      handleReactivate(subject)
                    }
                  />
                ))}
              </div>

              {/* DESKTOP TABLE */}
              <div className="hidden lg:block">
                <AcademicSubjectTable
                  subjects={subjects}
                  onView={(subject) =>
                    navigate(`/subjects/${subject.id}`)
                  }
                  onEdit={(subject) =>
                    navigate(
                      `/subjects/${subject.id}/edit`,
                    )
                  }
                  onDeactivate={handleDeactivate}
                  onReactivate={handleReactivate}
                />
              </div>

              {/* PAGINATION */}
              {pagination && pagination.totalPages > 1 && (
                <Pagination
                  page={pagination.page}
                  totalPages={pagination.totalPages}
                  onPageChange={setPage}
                />
              )}
            </>
          )}
        </motion.div>
      </div>
    </motion.main>
  );
}

function KpiCard({
  label,
  value,
  icon,
  positive = false,
  negative = false,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  positive?: boolean;
  negative?: boolean;
}) {
  return (
    <div
      className="
        rounded-2xl
        border border-[var(--color-border)]
        bg-[var(--color-surface)]
        p-4
        shadow-sm
      "
    >
      <div className="flex items-center justify-between gap-2">
        <p className="
          text-xs font-medium
          text-[var(--color-text-muted)]
        ">
          {label}
        </p>

        <span
          className={`
            flex h-8 w-8 items-center justify-center
            rounded-lg
            ${
              positive
                ? "bg-emerald-500/10 text-emerald-600"
                : negative
                  ? "bg-red-500/10 text-red-600"
                  : "bg-[var(--color-primary-soft)] text-[var(--color-primary)]"
            }
          `}
        >
          {icon}
        </span>
      </div>

      <p className="
        mt-3
        text-2xl font-bold
        text-[var(--color-text)]
      ">
        {value.toLocaleString()}
      </p>
    </div>
  );
}

function FilterSelect<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (value: T) => void;
  options: Array<{
    value: T;
    label: string;
  }>;
}) {
  return (
    <select
      value={value}
      onChange={(event) =>
        onChange(event.target.value as T)
      }
      className="
        h-11 min-w-0
        rounded-xl
        border border-[var(--color-border)]
        bg-[var(--color-surface)]
        px-3
        text-xs font-medium
        text-[var(--color-text)]
        outline-none
        transition
        focus:border-[var(--color-primary)]
        focus:ring-2
        focus:ring-[var(--color-primary)]/15
      "
    >
      {options.map((option) => (
        <option
          key={option.value}
          value={option.value}
        >
          {option.label}
        </option>
      ))}
    </select>
  );
}

function Pagination({
  page,
  totalPages,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}) {
  return (
    <div className="
      mt-5
      flex flex-col gap-3
      rounded-2xl
      border border-[var(--color-border)]
      bg-[var(--color-surface)]
      p-3
      shadow-sm
      sm:flex-row sm:items-center
      sm:justify-between
      sm:p-4
    ">
      <p className="
        text-xs
        text-[var(--color-text-muted)]
      ">
        Page{" "}
        <span className="font-semibold text-[var(--color-text)]">
          {page}
        </span>{" "}
        of{" "}
        <span className="font-semibold text-[var(--color-text)]">
          {totalPages}
        </span>
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="
            h-9 rounded-lg
            border border-[var(--color-border)]
            px-3
            text-xs font-semibold
            text-[var(--color-text-muted)]
            transition
            hover:bg-[var(--color-primary-soft)]
            hover:text-[var(--color-primary)]
            disabled:cursor-not-allowed
            disabled:opacity-40
          "
        >
          Previous
        </button>

        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="
            h-9 rounded-lg
            bg-[var(--color-primary)]
            px-3
            text-xs font-semibold
            text-white
            transition
            hover:opacity-90
            disabled:cursor-not-allowed
            disabled:opacity-40
          "
        >
          Next
        </button>
      </div>
    </div>
  );
}