import {
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Layers3,
  Plus,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Users,
} from "lucide-react";

import { motion, type Variants } from "framer-motion";

import { useNavigate, useSearchParams } from "react-router-dom";

import {
  useAcademicSections,
  useDeactivateAcademicSection,
  useReactivateAcademicSection,
} from "../../hooks/academic-section.hooks";

import { useAcademicLevels } from "../../hooks/academic-level.hooks";

import { useAcademicClasses } from "../../hooks/academic-class.hooks";

import type {
  AcademicSection,
} from "../../types/academic-section.types";


import { AcademicSectionCard } from "../../components/section/AcademicSectionCard";
import { AcademicSectionLoadingState } from "../../components/section/AcademicSectionLoadingState";
import { AcademicSectionErrorState } from "../../components/section/AcademicSectionErrorState";
import { AcademicSectionEmptyState } from "../../components/section/AcademicSectionEmptyState";
import { AcademicSectionTable } from "../../components/section/AcademicSectionTable";


const PAGE_SIZE = 20;

const pageVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 8,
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

const sectionVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.04,
    },
  },
};

const itemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 6,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.2,
      ease: "easeOut",
    },
  },
};

const softHover = {
  y: -2,
  transition: { duration: 0.15 },
};



export function AcademicSectionsPage() {
  const navigate = useNavigate();

  const [
    searchParams,
    setSearchParams,
  ] = useSearchParams();


  // ============================================================
  // URL STATE
  // ============================================================

  const initialSearch =
    searchParams.get("search") ?? "";

  const initialLevelId =
    searchParams.get("levelId") ?? "";

  const initialClassId =
    searchParams.get("classId") ?? "";

  const initialStatus =
    searchParams.get("status") ?? "all";

  const initialPage =
    Number(
      searchParams.get("page") ?? "1",
    ) || 1;


  // ============================================================
  // LOCAL STATE
  // ============================================================

  const [search, setSearch] =
    useState(initialSearch);

  const [levelId, setLevelId] =
    useState(initialLevelId);

  const [classId, setClassId] =
    useState(initialClassId);

  const [status, setStatus] =
    useState(initialStatus);

  const [page, setPage] =
    useState(initialPage);


  // ============================================================
  // ACTIVE STATUS
  // ============================================================

  const isActive =
    status === "active"
      ? true
      : status === "inactive"
        ? false
        : undefined;


  // ============================================================
  // LEVELS
  // ============================================================

  const {
    data: levelsData,
  } = useAcademicLevels({
    isActive: true,
    page: 1,
    limit: 100,
  });

  const levels =
    levelsData?.items ?? [];


  // ============================================================
  // CLASSES
  // ============================================================

  const {
    data: classesData,
  } = useAcademicClasses({
    levelId: levelId || undefined,
    isActive: true,
    page: 1,
    limit: 100,
  });

  const classes =
    classesData?.items ?? [];


  // ============================================================
  // SECTIONS
  // ============================================================

  const query = useMemo(
    () => ({
      search:
        search.trim() || undefined,

      levelId:
        levelId || undefined,

      classId:
        classId || undefined,

      isActive,

      page,

      limit: PAGE_SIZE,
    }),
    [
      search,
      levelId,
      classId,
      isActive,
      page,
    ],
  );


  const {
    data,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useAcademicSections(query);


  const sections: AcademicSection[] =
    data?.items ?? [];

  const pagination =
    data?.pagination;


  // ============================================================
  // MUTATIONS
  // ============================================================

  const deactivateMutation =
    useDeactivateAcademicSection();

  const reactivateMutation =
    useReactivateAcademicSection();


  // ============================================================
  // URL SYNC
  // ============================================================

  useEffect(() => {
    const params =
      new URLSearchParams();

    if (search.trim()) {
      params.set(
        "search",
        search.trim(),
      );
    }

    if (levelId) {
      params.set(
        "levelId",
        levelId,
      );
    }

    if (classId) {
      params.set(
        "classId",
        classId,
      );
    }

    if (status !== "all") {
      params.set(
        "status",
        status,
      );
    }

    if (page > 1) {
      params.set(
        "page",
        String(page),
      );
    }

    setSearchParams(
      params,
      { replace: true },
    );
  }, [
    search,
    levelId,
    classId,
    status,
    page,
    setSearchParams,
  ]);


  // ============================================================
  // LEVEL CHANGE
  // ============================================================

  const handleLevelChange = (
    value: string,
  ) => {
    setLevelId(value);

    // A class belonging to another
    // level should never remain selected.
    setClassId("");

    setPage(1);
  };


  // ============================================================
  // CLASS CHANGE
  // ============================================================

  const handleClassChange = (
    value: string,
  ) => {
    setClassId(value);

    setPage(1);
  };


  // ============================================================
  // SEARCH
  // ============================================================

  const handleSearch = (
    value: string,
  ) => {
    setSearch(value);
    setPage(1);
  };


  // ============================================================
  // STATUS
  // ============================================================

  const handleStatusChange = (
    value: string,
  ) => {
    setStatus(value);
    setPage(1);
  };


  // ============================================================
  // ACTIONS
  // ============================================================

  const handleDeactivate = async (
    section: AcademicSection,
  ) => {
    const confirmed =
      window.confirm(
        `Deactivate "${section.name}"?`,
      );

    if (!confirmed) {
      return;
    }

    await deactivateMutation.mutateAsync(
      section.id,
    );
  };


  const handleReactivate = async (
    section: AcademicSection,
  ) => {
    await reactivateMutation.mutateAsync(
      section.id,
    );
  };


  const handleRefresh = () => {
    refetch();
  };


  // ============================================================
  // KPI VALUES
  // ============================================================

  const totalSections =
    pagination?.total ?? 0;

  const activeSections =
    sections.filter(
      (section) =>
        section.isActive,
    ).length;

  const totalCapacity =
    sections.reduce(
      (sum, section) =>
        sum +
        (section.capacity ?? 0),
      0,
    );

  const totalEnrolled =
    sections.reduce(
      (sum, section) =>
        sum +
        (section._count
          ?.enrollments ?? 0),
      0,
    );


  // ============================================================
  // LOADING
  // ============================================================

  if (isLoading) {
    return (
      <AcademicSectionLoadingState />
    );
  }


  // ============================================================
  // ERROR
  // ============================================================

  if (isError) {
    return (
      <AcademicSectionErrorState
        onRetry={refetch}
      />
    );
  }


  return (
    <div className="space-y-6 pb-8">
      {/* ======================================================
          HEADER
      ====================================================== */}

      <motion.div
        variants={pageVariants}
        initial="hidden"
        animate="visible"
        className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
      >
        <div className="flex min-w-0 items-start gap-3">
          <motion.button
            type="button"
            onClick={() => navigate("/classes")}
            whileHover={{ x: -2 }}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="
              mt-0.5 inline-flex h-9 w-9 shrink-0 items-center
              justify-center rounded-xl border border-[var(--color-border)]
              bg-[var(--color-surface)] text-[var(--color-text-muted)] shadow-sm
              transition-colors hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-text)]
              focus-visible:outline-none focus-visible:ring-2
              focus-visible:ring-[var(--color-primary)]/30
            "
            aria-label="Back to classes"
          >
            <ArrowLeft className="h-4 w-4" />
          </motion.button>

          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-medium text-[var(--color-text-muted)]">
              <span>Academics</span>
              <span className="text-[var(--color-text-muted)]/40">/</span>
              <span>Classes</span>
            </div>

            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--color-text)] sm:text-[28px]">
              Sections
            </h1>

            <p className="mt-1 max-w-2xl text-sm leading-6 text-[var(--color-text-muted)]">
              Organize classes into sections and monitor capacity,
              enrollment, and availability.
            </p>
          </div>
        </div>

        <motion.button
          type="button"
          onClick={() => navigate("/classes/sections/new")}
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.98 }}
          transition={{ duration: 0.15 }}
          className="
            inline-flex h-10 w-full items-center justify-center gap-2
            rounded-xl bg-[var(--color-primary)] px-4 text-sm font-medium
            text-white shadow-sm transition-shadow
            hover:shadow-md focus-visible:outline-none
            focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]/30
            sm:w-auto
          "
        >
          <Plus className="h-4 w-4" />
          New Section
        </motion.button>
      </motion.div>

      {/* ======================================================
          KPI CARDS
      ====================================================== */}

      <motion.div
        variants={sectionVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-2 gap-3 lg:grid-cols-4"
      >
        <KpiCard
          label="Total Sections"
          value={totalSections}
          icon={Layers3}
          description="Across filtered results"
        />

        <KpiCard
          label="Active"
          value={activeSections}
          icon={CheckCircle2}
          description="Currently available"
        />

        <KpiCard
          label="Capacity"
          value={totalCapacity}
          icon={Users}
          description="Configured seats"
        />

        <KpiCard
          label="Enrolled"
          value={totalEnrolled}
          icon={GraduationCap}
          description="Students assigned"
        />
      </motion.div>

      {/* ======================================================
          FILTERS
      ====================================================== */}

      <motion.section
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, delay: 0.08 }}
        className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm"
        aria-label="Filter sections"
      >
        <div className="border-b border-border px-4 py-3.5">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-primary-soft)] text-[var(--color-text-muted)]">
              <SlidersHorizontal className="h-4 w-4" />
            </div>

            <div>
              <p className="text-sm font-medium text-[var(--color-text)]">
                Filter sections
              </p>
              <p className="text-xs text-[var(--color-text-muted)]">
                Narrow results by level, class, or status.
              </p>
            </div>
          </div>
        </div>

        <div className="p-4">
          <div className="relative w-full">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]"
              aria-hidden="true"
            />

            <input
              value={search}
              onChange={(event) => handleSearch(event.target.value)}
              placeholder="Search sections or classes..."
              aria-label="Search sections or classes"
              className="
                h-10 w-full rounded-xl border border-[var(--color-border)]
                bg-[var(--color-surface)] pl-9 pr-4 text-sm outline-none
                transition-all placeholder:text-[var(--color-text-muted)]/70
                hover:border-[var(--color-border)]
                focus:border-[var(--color-primary)] focus:ring-2
                focus:ring-[var(--color-primary)]/20
              "
            />
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <FilterSelect
              value={levelId}
              onChange={handleLevelChange}
              label="Level"
            >
              <option value="">All levels</option>

              {levels.map((level) => (
                <option key={level.id} value={level.id}>
                  {level.name} ({level.code})
                </option>
              ))}
            </FilterSelect>

            <FilterSelect
              value={classId}
              onChange={handleClassChange}
              label="Class"
              disabled={!levelId}
            >
              <option value="">
                {levelId ? "All classes" : "Select level first"}
              </option>

              {classes.map((academicClass) => (
                <option key={academicClass.id} value={academicClass.id}>
                  {academicClass.name} ({academicClass.code})
                </option>
              ))}
            </FilterSelect>

            <FilterSelect
              value={status}
              onChange={handleStatusChange}
              label="Status"
            >
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </FilterSelect>

            <div className="flex items-end">
              <motion.button
                type="button"
                onClick={handleRefresh}
                disabled={isFetching}
                whileHover={!isFetching ? { y: -1 } : undefined}
                whileTap={!isFetching ? { scale: 0.98 } : undefined}
                className="
                  inline-flex h-10 w-full items-center justify-center
                  gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]
                  px-4 text-sm font-medium text-[var(--color-text)] shadow-sm
                  transition-colors hover:bg-[var(--color-primary-soft)]
                  focus-visible:outline-none focus-visible:ring-2
                  focus-visible:ring-[var(--color-primary)]/30
                  disabled:cursor-not-allowed disabled:opacity-60
                "
              >
                <RefreshCw
                  className={`h-4 w-4 ${
                    isFetching ? "animate-spin" : ""
                  }`}
                />
                {isFetching ? "Refreshing..." : "Refresh"}
              </motion.button>
            </div>
          </div>
        </div>
      </motion.section>

      {/* ======================================================
          RESULTS HEADER
      ====================================================== */}

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2, delay: 0.12 }}
        className="flex min-h-10 items-center justify-between gap-3"
      >
        <div>
          <p className="text-sm font-medium text-[var(--color-text)]">
            {pagination?.total ?? 0}{" "}
            {pagination?.total === 1 ? "section" : "sections"}
          </p>

          <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
            Showing page {pagination?.page ?? page} of{" "}
            {pagination?.totalPages ?? 1}
          </p>
        </div>

        {isFetching && (
          <div className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[var(--color-primary-soft)] px-3 py-1.5 text-xs font-medium text-[var(--color-primary)]">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--color-primary)]" />
            Updating
          </div>
        )}
      </motion.div>

      {/* ======================================================
          EMPTY / RESULTS
      ====================================================== */}

      {sections.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          <AcademicSectionEmptyState
            hasFilters={Boolean(
              search ||
                levelId ||
                classId ||
                status !== "all",
            )}
            onCreate={() => navigate("/classes/sections/new")}
          />
        </motion.div>
      ) : (
        <>
          {/* DESKTOP */}

          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="hidden overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm md:block"
          >
            <AcademicSectionTable
              sections={sections}
              onView={(section) =>
                navigate(`/classes/sections/${section.id}`)
              }
              onEdit={(section) =>
                navigate(`/classes/sections/${section.id}/edit`)
              }
              onDeactivate={handleDeactivate}
              onReactivate={handleReactivate}
            />
          </motion.div>

          {/* MOBILE */}

          <motion.div
            variants={sectionVariants}
            initial="hidden"
            animate="visible"
            className="grid gap-3 md:hidden"
          >
            {sections.map((section) => (
              <motion.div
                key={section.id}
                variants={itemVariants}
                whileHover={softHover}
              >
                <AcademicSectionCard
                  section={section}
                  onView={() =>
                    navigate(`/classes/sections/${section.id}`)
                  }
                  onEdit={() =>
                    navigate(`/classes/sections/${section.id}/edit`)
                  }
                  onDeactivate={handleDeactivate}
                  onReactivate={handleReactivate}
                />
              </motion.div>
            ))}
          </motion.div>

          {/* PAGINATION */}

          <Pagination
            page={pagination?.page ?? page}
            totalPages={pagination?.totalPages ?? 1}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}

// ============================================================
// KPI CARD
// ============================================================

function KpiCard({
  label,
  value,
  icon: Icon,
  description,
}: {
  label: string;
  value: number;
  icon: typeof Layers3;
  description: string;
}) {
  return (
    <motion.div
      variants={itemVariants}
      whileHover={softHover}
      className="
        group relative overflow-hidden rounded-xl
        border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm
        transition-shadow duration-200 hover:shadow-md
      "
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-text-muted)]">
            {label}
          </p>

          <p className="mt-2 text-2xl font-semibold tracking-tight text-[var(--color-text)]">
            {value.toLocaleString()}
          </p>

          <p className="mt-1 truncate text-xs text-[var(--color-text-muted)]">
            {description}
          </p>
        </div>

        <div
          className="
            flex h-9 w-9 shrink-0 items-center justify-center
            rounded-xl border border-[var(--color-border)] bg-[var(--color-primary-soft)]/50
            text-[var(--color-text-muted)] transition-colors
            group-hover:text-[var(--color-text)]
          "
        >
          <Icon className="h-4 w-4" />
        </div>
      </div>
    </motion.div>
  );
}

// ============================================================
// FILTER SELECT
// ============================================================

function FilterSelect({
  label,
  value,
  onChange,
  children,
  disabled,
}: {
  label: string;
  value: string;
  onChange: (
    value: string,
  ) => void;
  children: ReactNode;
  disabled?: boolean;
}) {
  return (
    <label className="block">

      <span className="mb-1.5 block text-xs font-medium text-[var(--color-text)]">
        {label}
      </span>

      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        className="
          h-10 w-full rounded-xl border border-[var(--color-border)]
          bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)] outline-none
          transition-all hover:border-[var(--color-border)]
          focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/20
          disabled:cursor-not-allowed disabled:bg-[var(--color-primary-soft)]/50
          disabled:opacity-60
        "
      >
        {children}
      </select>

    </label>
  );
}


// ============================================================
// PAGINATION
// ============================================================

function Pagination({
  page,
  totalPages,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  onPageChange: (
    page: number,
  ) => void;
}) {
  if (totalPages <= 1) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18 }}
      className="
        flex items-center justify-between gap-3
        rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]
        px-3 py-3 shadow-sm sm:px-4
      "
    >

      <button
        type="button"
        disabled={page <= 1}
        onClick={() =>
          onPageChange(
            Math.max(
              1,
              page - 1,
            ),
          )
        }
        className="
          inline-flex h-9 items-center gap-1 rounded-lg
          border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm font-medium
          text-[var(--color-text)] shadow-sm transition-colors
          hover:bg-[var(--color-primary-soft)] focus-visible:outline-none
          focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]/30
          disabled:cursor-not-allowed disabled:opacity-40
        "
      >
        <ChevronLeft className="h-4 w-4" />
        Previous
      </button>


      <span className="text-xs text-[var(--color-text-muted)] sm:text-sm">
        Page{" "}
        <span className="font-medium text-[var(--color-text)]">
          {page}
        </span>{" "}
        of{" "}
        <span className="font-medium text-[var(--color-text)]">
          {totalPages}
        </span>
      </span>


      <button
        type="button"
        disabled={
          page >= totalPages
        }
        onClick={() =>
          onPageChange(
            Math.min(
              totalPages,
              page + 1,
            ),
          )
        }
        className="
          inline-flex h-9 items-center gap-1 rounded-lg
          border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm font-medium
          text-[var(--color-text)] shadow-sm transition-colors
          hover:bg-[var(--color-primary-soft)] focus-visible:outline-none
          focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]/30
          disabled:cursor-not-allowed disabled:opacity-40
        "
      >
        Next
        <ChevronRight className="h-4 w-4" />
      </button>

    </motion.div>
  );
}