import {
  Layers3,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
} from 'lucide-react'
import {
  motion,
  type Variants,
} from 'framer-motion'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import type {
  AcademicLevelListQuery,
} from '../../types/academic-level.types'

import {
  useAcademicLevels,
  useDeactivateAcademicLevel,
  useReactivateAcademicLevel,
} from '../../hooks/academic-level.hooks'

import Pagination from '../../components/Pagination'

import AcademicLevelLoadingState from '../../components/level/AcademicLevelLoadingState'
import AcademicLevelErrorState from '../../components/level/AcademicLevelErrorState'
import AcademicLevelEmptyState from '../../components/level/AcademicLevelEmptyState'
import MetricCard from '../../components/term/MetricCard'
import FilterButton from '../../components/FilterButton'
import AcademicLevelCard from '../../components/level/AcademicLevelCard'
import { AcademicLevelTable } from '../../components/level/AcademicLevelTable'

const PAGE_SIZE = 12

const containerVariants: Variants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.05,
    },
  },
}

const itemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 10,
  },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.28,
      ease: 'easeOut',
    },
  },
}

export default function AcademicLevelsPage() {
  const navigate = useNavigate()

  const [search, setSearch] = useState('')

  const [status, setStatus] = useState<
    'all' | 'active' | 'inactive'
  >('all')

  const [page, setPage] = useState(1)

  const query = useMemo<AcademicLevelListQuery>(
    () => ({
      search: search.trim() || undefined,

      ...(status === 'active'
        ? { isActive: true }
        : {}),

      ...(status === 'inactive'
        ? { isActive: false }
        : {}),

      page,
      limit: PAGE_SIZE,
    }),
    [search, status, page],
  )

  const {
    data,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useAcademicLevels(query)

  const deactivateMutation =
    useDeactivateAcademicLevel()

  const reactivateMutation =
    useReactivateAcademicLevel()

  const levels = data?.items ?? []
  const pagination = data?.pagination

  const totalPages = pagination?.totalPages ?? 0

  const activeCount = levels.filter(
    (level) => level.isActive,
  ).length

  const inactiveCount = levels.filter(
    (level) => !level.isActive,
  ).length


  const totalClasses = levels.reduce(
  (total, level) =>
    total +
    (level._count?.classes ??
      level.classes?.length ??
      0),
  0,
)

  function handleSearch(value: string) {
    setSearch(value)
    setPage(1)
  }

  function handleStatusChange(
    value: 'all' | 'active' | 'inactive',
  ) {
    setStatus(value)
    setPage(1)
  }

  async function handleDeactivate(id: string) {
    await deactivateMutation.mutateAsync(id)
  }

  async function handleReactivate(id: string) {
    await reactivateMutation.mutateAsync(id)
  }

  return (
    <div className="mx-auto w-full max-w-[1400px] space-y-5">
      {/* Header */}

      <motion.div
        variants={itemVariants}
        initial="hidden"
        animate="show"
        className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
      >
        <div className="min-w-0">
          <div className="mb-2 flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-primary-soft)]">
              <Layers3 className="h-4.5 w-4.5 text-[var(--color-primary)]" />
            </div>

            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)]">
              Academics
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
            Academic Levels
          </h1>

          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-[var(--color-text-muted)]">
            Manage the academic levels that organize
            classes within your school.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            navigate('/academics/levels/new')
          }
          className="inline-flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 active:scale-[0.98] sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          New level
        </button>
      </motion.div>

      {/* KPI cards */}

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        <MetricCard
          label="Total Levels"
          value={pagination?.total ?? 0}
          icon={Layers3}
        />

        <MetricCard
          label="Active Levels"
          value={activeCount}
          icon={Sparkles}
          accent
        />

        <MetricCard
          label="Inactive Levels"
          value={inactiveCount}
          icon={Layers3}
        />

        <MetricCard
          label="Total Classes"
          value={totalClasses}
          icon={Layers3}
        />
      </motion.div>

      {/* Filters */}

      <motion.section
        variants={itemVariants}
        initial="hidden"
        animate="show"
        className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 shadow-sm sm:p-4"
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />

            <input
              value={search}
              onChange={(event) =>
                handleSearch(event.target.value)
              }
              placeholder="Search academic levels..."
              className="h-11 w-full rounded-xl border border-[var(--color-border)] bg-transparent pl-10 pr-4 text-sm text-[var(--color-text)] outline-none transition placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[var(--color-primary-soft)]"
            />
          </div>

          <div className="flex w-full gap-2 overflow-x-auto pb-0.5 lg:w-auto">
            <FilterButton
              active={status === 'all'}
              onClick={() =>
                handleStatusChange('all')
              }
            >
              All
            </FilterButton>

            <FilterButton
              active={status === 'active'}
              onClick={() =>
                handleStatusChange('active')
              }
            >
              Active
            </FilterButton>

            <FilterButton
              active={status === 'inactive'}
              onClick={() =>
                handleStatusChange('inactive')
              }
            >
              Inactive
            </FilterButton>

            <button
              type="button"
              onClick={() => refetch()}
              className="ml-auto inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] px-3 text-sm font-medium text-[var(--color-text-muted)] transition hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-text)]"
              aria-label="Refresh academic levels"
            >
              <RefreshCw
                className={`h-4 w-4 ${
                  isFetching
                    ? 'animate-spin'
                    : ''
                }`}
              />

              <span className="hidden sm:inline">
                Refresh
              </span>
            </button>
          </div>
        </div>
      </motion.section>

      {/* Content */}

      {isLoading ? (
        <AcademicLevelLoadingState />
      ) : isError ? (
        <AcademicLevelErrorState
          onRetry={() => refetch()}
        />
      ) : levels.length === 0 ? (
        <AcademicLevelEmptyState
          hasSearch={Boolean(search)}
          onCreate={() =>
            navigate('/academics/levels/new')
          }
        />
      ) : (
        <>
          {/* Mobile */}

          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="grid gap-3 md:hidden"
          >
            {levels.map((level) => (
              <AcademicLevelCard
                key={level.id}
                level={level}
                onView={() =>
                  navigate(
                    `/academics/levels/${level.id}`,
                  )
                }
                onEdit={() =>
                  navigate(
                    `/academics/levels/${level.id}/edit`,
                  )
                }
                onDeactivate={() =>
                  handleDeactivate(level.id)
                }
                onReactivate={() =>
                  handleReactivate(level.id)
                }
              />
            ))}
          </motion.div>

          {/* Desktop */}

          <motion.div
            variants={itemVariants}
            initial="hidden"
            animate="show"
            className="hidden md:block"
          >
            <AcademicLevelTable
              levels={levels}
              onView={(id) =>
                navigate(`/academics/levels/${id}`)
              }
              onEdit={(id) =>
                navigate(
                  `/academics/levels/${id}/edit`,
                )
              }
              onDeactivate={handleDeactivate}
              onReactivate={handleReactivate}
            />
          </motion.div>

          <Pagination
            page={pagination?.page ?? page}
            totalPages={totalPages}
            onPrevious={() =>
              setPage((value) =>
                Math.max(1, value - 1),
              )
            }
            onNext={() =>
              setPage((value) =>
                Math.min(
                  totalPages,
                  value + 1,
                ),
              )
            }
          />
        </>
      )}
    </div>
  )
}