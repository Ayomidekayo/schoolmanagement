import { CalendarDays, Plus, RefreshCw, Search, Sparkles } from 'lucide-react'
import { motion, type Variants } from 'framer-motion'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { AcademicSessionListQuery } from '../../types/academic.types'

import {
  useAcademicSessions,
  useDeleteAcademicSession,
} from '../../hooks/academic-session.hooks'
import Pagination from '../../components/Pagination'
import { AcademicSessionTable } from '../../components/session/AcademicSessionTable'
import SessionLoadingState from '../../../../components/SessionLoadingState'
import SessionErrorState from '../../components/session/SessionErrorState'
import SessionEmptyState from '../../components/session/SessionEmptyState'
import FilterButton from '../../components/FilterButton'
import MetricCard from '../../components/term/MetricCard'
import AcademicSessionCard from '../../components/session/AcademicSessionCard'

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

export default function AcademicSessionsPage() {
  const navigate = useNavigate()

  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<'all' | 'current' | 'active'>('all')

  const [page, setPage] = useState(1)

  const query = useMemo<AcademicSessionListQuery>(
    () => ({
      search: search.trim() || undefined,

      ...(status === 'current' ? { isCurrent: true } : {}),

      ...(status === 'active' ? { isActive: true } : {}),

      page,
      limit: PAGE_SIZE,
    }),
    [search, status, page],
  )

  const { data, isLoading, isFetching, isError, refetch } =
    useAcademicSessions(query)

  const deleteMutation = useDeleteAcademicSession()

  const sessions = data?.items ?? []
  const pagination = data?.pagination

  const currentSession = sessions.find((session) => session.isCurrent)

  const activeCount = sessions.filter((session) => session.isActive).length

  const totalPages = pagination?.totalPages ?? 0

  function handleSearch(value: string) {
    setSearch(value)
    setPage(1)
  }

  function handleStatusChange(value: 'all' | 'current' | 'active') {
    setStatus(value)
    setPage(1)
  }

  async function handleDelete(id: string) {
    await deleteMutation.mutateAsync(id)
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
              <CalendarDays className="h-4.5 w-4.5 text-[var(--color-primary)]" />
            </div>

            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)]">
              Academics
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
            Academic Sessions
          </h1>

          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-[var(--color-text-muted)]">
            Manage academic years, terms and the current academic period for
            your school.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/academics/sessions/new')}
          className="inline-flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 active:scale-[0.98] sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          New session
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
          label="Total Sessions"
          value={pagination?.total ?? 0}
          icon={CalendarDays}
        />

        <MetricCard
          label="Current Session"
          value={currentSession?.name ?? 'Not set'}
          icon={Sparkles}
          accent
        />

        <MetricCard
          label="Active Sessions"
          value={activeCount}
          icon={CalendarDays}
        />

        <MetricCard
          label="Inactive Sessions"
          value={Math.max(0, (pagination?.total ?? 0) - activeCount)}
          icon={CalendarDays}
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
              onChange={(event) => handleSearch(event.target.value)}
              placeholder="Search academic sessions..."
              className="h-11 w-full rounded-xl border border-[var(--color-border)] bg-transparent pl-10 pr-4 text-sm text-[var(--color-text)] outline-none transition placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[var(--color-primary-soft)]"
            />
          </div>

          <div className="flex w-full gap-2 overflow-x-auto pb-0.5 lg:w-auto">
            <FilterButton
              active={status === 'all'}
              onClick={() => handleStatusChange('all')}
            >
              All
            </FilterButton>

            <FilterButton
              active={status === 'current'}
              onClick={() => handleStatusChange('current')}
            >
              Current
            </FilterButton>

            <FilterButton
              active={status === 'active'}
              onClick={() => handleStatusChange('active')}
            >
              Active
            </FilterButton>

            <button
              type="button"
              onClick={() => refetch()}
              className="ml-auto inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] px-3 text-sm font-medium text-[var(--color-text-muted)] transition hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-text)]"
              aria-label="Refresh sessions"
            >
              <RefreshCw
                className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        </div>
      </motion.section>

      {/* Content */}
      {isLoading ? (
        <SessionLoadingState />
      ) : isError ? (
        <SessionErrorState onRetry={() => refetch()} />
      ) : sessions.length === 0 ? (
        <SessionEmptyState
          hasSearch={Boolean(search)}
          onCreate={() => navigate('/academics/sessions/new')}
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
            {sessions.map((session) => (
              <AcademicSessionCard
                key={session.id}
                session={session}
                onView={() => navigate(`/academics/sessions/${session.id}`)}
                onEdit={() =>
                  navigate(`/academics/sessions/${session.id}/edit`)
                }
                onDelete={() => handleDelete(session.id)}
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
            <AcademicSessionTable
              sessions={sessions}
              onView={(id) => navigate(`/academics/sessions/${id}`)}
              onEdit={(id) => navigate(`/academics/sessions/${id}/edit`)}
              onDelete={handleDelete}
            />
          </motion.div>

          <Pagination
            page={pagination?.page ?? page}
            totalPages={totalPages}
            onPrevious={() => setPage((value) => Math.max(1, value - 1))}
            onNext={() => setPage((value) => Math.min(totalPages, value + 1))}
          />
        </>
      )}
    </div>
  )
}
