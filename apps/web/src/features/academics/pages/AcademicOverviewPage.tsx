import {
  Activity,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Building2,
  CalendarDays,
  CalendarRange,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Clock3,
  GraduationCap,
  Layers3,
  LayoutGrid,
  Loader2,
  Network,
  School,
  Settings2,
  ShieldCheck,
} from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import type { AcademicSection } from '../types/academic-section.types'
import { useAcademicLevels } from '../hooks/academic-level.hooks'
import { useAcademicClasses } from '../hooks/academic-class.hooks'
import { useAcademicSessions, useAcademicTerms } from '../hooks/useAcademicPlacementOptions'
import { useSchoolPrograms } from '../../program/hooks/program.hooks'
import type { AcademicClass } from '../types/academic-class.types'
import { useSchoolConfiguration } from '../../students/hooks/useSchoolConfiguration'
import { api } from '../../../lib/api'



interface ApiResponse<T> {
  success: boolean
  message?: string
  data: T
}

type SchoolSection = AcademicSection

type SectionCollection = {
  classId: string
  sections: SchoolSection[]
}

/**
 * API list endpoints in this project return a few established envelopes:
 * a direct array, { items: [] }, or a named collection such as { sections: [] }.
 * Normalize those shapes so a valid response never becomes undefined data.
 */
function readList<T>(value: unknown, collectionKeys: string[]): T[] {
  if (Array.isArray(value)) return value as T[]

  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>

    for (const key of collectionKeys) {
      if (Array.isArray(record[key])) return record[key] as T[]
    }

    if (record.data && typeof record.data === 'object') {
      return readList<T>(record.data, collectionKeys)
    }
  }

  return []
}

const numberFormat = new Intl.NumberFormat()

function formatLabel(value?: string | null) {
  if (!value) return 'Not configured'
  return value
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

function formatDate(value?: string | Date | null) {
  if (!value) return 'Not set'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Not set'
  return new Intl.DateTimeFormat(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

function StatTile({
  label,
  value,
  detail,
  icon: Icon,
  tone = 'primary',
}: {
  label: string
  value: string | number
  detail: string
  icon: typeof GraduationCap
  tone?: 'primary' | 'secondary' | 'neutral' | 'success'
}) {
  const tones = {
    primary:
      'bg-[var(--color-primary-soft)] text-[var(--color-primary)] ring-[var(--color-primary)]/15',
    secondary:
      'bg-[var(--color-secondary-soft)] text-[var(--color-secondary)] ring-[var(--color-secondary)]/15',
    neutral:
      'bg-[var(--color-surface-muted)] text-[var(--color-text-muted)] ring-[var(--color-border)]',
    success:
      'bg-emerald-50 text-emerald-700 ring-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-300 dark:ring-emerald-900/50',
  }

  return (
    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.09em] text-[var(--color-text-muted)]">
            {label}
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
            {numberFormat.format(Number(value) || 0)}
          </p>
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">
            {detail}
          </p>
        </div>
        <span
          className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ring-1 ${tones[tone]}`}
        >
          <Icon size={20} />
        </span>
      </div>
    </div>
  )
}

function SectionHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && (
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-primary)]">
            {eyebrow}
          </p>
        )}
        <h2 className="mt-1 text-lg font-bold tracking-tight text-[var(--color-text)] sm:text-xl">
          {title}
        </h2>
        {description && (
          <p className="mt-1 max-w-2xl text-sm leading-6 text-[var(--color-text-muted)]">
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  )
}

function PageLoading() {
  return (
    <main className="mx-auto w-full max-w-[1500px] space-y-6 pb-10">
      <div className="h-36 animate-pulse rounded-3xl bg-[var(--color-surface-muted)]" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="h-32 animate-pulse rounded-2xl bg-[var(--color-surface-muted)]"
          />
        ))}
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="h-80 animate-pulse rounded-3xl bg-[var(--color-surface-muted)]" />
        <div className="h-80 animate-pulse rounded-3xl bg-[var(--color-surface-muted)]" />
      </div>
    </main>
  )
}

function EmptyState({
  title,
  description,
  icon: Icon = CircleHelp,
}: {
  title: string
  description: string
  icon?: typeof CircleHelp
}) {
  return (
    <div className="flex min-h-44 flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--color-border)] px-5 py-8 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]">
        <Icon size={22} />
      </span>
      <p className="mt-3 text-sm font-semibold text-[var(--color-text)]">
        {title}
      </p>
      <p className="mt-1 max-w-sm text-xs leading-5 text-[var(--color-text-muted)]">
        {description}
      </p>
    </div>
  )
}

export default function AcademicOverviewPage() {
  const [expandedLevels, setExpandedLevels] = useState<string[]>([])
  const configurationQuery = useSchoolConfiguration()
  const configuration = configurationQuery.data

  const levelsQuery = useAcademicLevels({
    isActive: true,
    page: 1,
    limit: 100,
  })

  // Session and term are resolved before requesting classes. The classes API
  // currently requires a current academic context to calculate enrollment counts.
  const sessionsQuery = useAcademicSessions()
  const sessions = sessionsQuery.data ?? []
  const currentSession = sessions.find((session) => session.isCurrent) ?? null

  const termsQuery = useAcademicTerms(currentSession?.id)
  const terms = termsQuery.data ?? []
  const currentTerm = terms.find((term) => term.isCurrent) ?? null

  const canLoadAcademicClasses =
    configuration?.onboardingCompleted === true &&
    Boolean(currentSession && currentTerm)

  const classesQuery = useAcademicClasses({}, canLoadAcademicClasses)
  const programsQuery = useSchoolPrograms({
    isActive: true,
    page: 1,
    limit: 100,
  })

  const levels = levelsQuery.data?.items ?? []
  const classes = readList<AcademicClass>(
    classesQuery.data,
    ["classes", "items"],
  ).filter((item) => item.isActive)
  const programs = programsQuery.data?.programs ?? []

  const classIds = useMemo(
    () => classes.map((item) => item.id).sort(),
    [classes],
  )

  const sectionsQuery = useQuery({
    queryKey: ['academic-overview', 'sections', classIds],
    enabled: canLoadAcademicClasses && classIds.length > 0,
    staleTime: 60_000,
    queryFn: async (): Promise<SchoolSection[]> => {
      const collections = await Promise.all(
        classIds.map(async (classId): Promise<SectionCollection> => {
          const response = await api<ApiResponse<unknown>>(
            `/sections?classId=${encodeURIComponent(classId)}`,
          )
          return {
            classId,
            sections: readList<SchoolSection>(response.data, [
              'sections',
              'items',
            ]),
          }
        }),
      )
      return collections.flatMap((collection) => collection.sections)
    },
  })

  const sections = sectionsQuery.data ?? []
  const activePrograms = programs.filter(
    (program) => program.isActive && !program.isDeleted,
  )
  const totalActiveSections = sections.filter(
    (section) => section.isActive,
  ).length

  const classesByLevel = useMemo(() => {
    const groups = new Map<string, AcademicClass[]>()
    for (const item of classes) {
      const existing = groups.get(item.levelId) ?? []
      existing.push(item)
      groups.set(item.levelId, existing)
    }
    for (const items of groups.values()) {
      items.sort(
        (a, b) =>
          (a.sequence ?? 0) - (b.sequence ?? 0) || a.name.localeCompare(b.name),
      )
    }
    return groups
  }, [classes])

  const sectionsByClass = useMemo(() => {
    const groups = new Map<string, SchoolSection[]>()
    for (const item of sections) {
      const existing = groups.get(item.classId) ?? []
      existing.push(item)
      groups.set(item.classId, existing)
    }
    for (const items of groups.values()) {
      items.sort((a, b) => a.name.localeCompare(b.name))
    }
    return groups
  }, [sections])

  const isLoading =
    configurationQuery.isLoading ||
    levelsQuery.isLoading ||
    sessionsQuery.isLoading ||
    Boolean(currentSession && termsQuery.isLoading) ||
    (canLoadAcademicClasses && classesQuery.isLoading) ||
    programsQuery.isLoading

  const hasCoreError =
    configurationQuery.isError ||
    levelsQuery.isError ||
    sessionsQuery.isError ||
    (Boolean(currentSession) && termsQuery.isError) ||
    (canLoadAcademicClasses && classesQuery.isError) ||
    programsQuery.isError

  if (isLoading) return <PageLoading />

  if (hasCoreError) {
    return (
      <main className="mx-auto w-full max-w-[1100px] px-4 py-8 sm:px-6">
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-200">
          <div className="flex items-start gap-3">
            <Activity className="mt-0.5 shrink-0" size={20} />
            <div>
              <h1 className="font-semibold">
                Unable to load academic overview
              </h1>
              <p className="mt-1 text-sm leading-6">
                One or more academic data requests failed. Refresh the page and
                check the browser network tab or API logs for the failing
                request.
              </p>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="mt-3 inline-flex items-center gap-2 rounded-lg bg-rose-700 px-3 py-2 text-xs font-semibold text-white hover:bg-rose-800"
              >
                Retry <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </main>
    )
  }

  const needsAcademicSetup =
    configuration?.onboardingCompleted !== true ||
    !currentSession ||
    !currentTerm

  if (needsAcademicSetup) {
    const setupDescription =
      configuration?.onboardingCompleted !== true
        ? "Your school has not completed its initial academic configuration. Complete the guided setup to activate the academic workspace."
        : !currentSession
          ? "Your school does not have a current academic session. Create or activate a session to continue."
          : "Your current academic session has no current term. Select a current term to continue."

    return (
      <main className="mx-auto flex min-h-[60vh] w-full max-w-4xl items-center justify-center px-4 py-10">
        <div className="w-full max-w-xl rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-7 text-center shadow-sm sm:p-10">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
            <CalendarRange size={26} />
          </div>
          <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-[var(--color-primary)]">
            SchoolOS Academic Administration
          </p>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-[var(--color-text)]">
            Academic configuration required
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[var(--color-text-muted)]">
            {setupDescription}
          </p>
          <Link
            to="/onboarding"
            className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 text-sm font-semibold text-[var(--color-primary-foreground)] shadow-sm transition hover:opacity-90"
          >
            Continue school setup <ArrowRight size={16} />
          </Link>
          <p className="mt-4 text-xs text-[var(--color-text-muted)]">
            You can return to your dashboard while setup is pending.
          </p>
        </div>
      </main>
    )
  }

  const toggleLevel = (levelId: string) => {
    setExpandedLevels((current) =>
      current.includes(levelId)
        ? current.filter((id) => id !== levelId)
        : [...current, levelId],
    )
  }

  const schoolType = formatLabel(configuration?.schoolType)
  const educationSystem = formatLabel(configuration?.educationSystem)
  const curriculum = configuration?.curriculumType?.trim()
    ? formatLabel(configuration.curriculumType)
    : 'Not specified'

  return (
    <main className="mx-auto w-full max-w-[1500px] space-y-7 pb-10">
      {/* Page header */}
      <header className="relative overflow-hidden rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
        <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full bg-[var(--color-primary)]/10 blur-3xl" />
        <div className="absolute -bottom-24 right-1/3 h-48 w-48 rounded-full bg-[var(--color-secondary-soft)] blur-3xl" />
        <div className="relative flex flex-col gap-6 p-5 sm:p-7 lg:flex-row lg:items-end lg:justify-between lg:p-8">
          <div className="max-w-3xl">
            <Link
              to="/dashboard/admin"
              className="mb-5 inline-flex items-center gap-2 text-xs font-semibold text-[var(--color-text-muted)] transition hover:text-[var(--color-primary)]"
            >
              <ArrowLeft size={14} /> Back to dashboard
            </Link>
            <div className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                <School size={19} />
              </span>
              <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--color-primary)]">
                Academic administration
              </span>
            </div>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl lg:text-4xl">
              Academic Overview
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--color-text-muted)] sm:text-base">
              A complete view of your school&apos;s academic environment: its
              current session, academic structure, classes, sections and
              departments.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              to="/academics/sessions"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-semibold text-[var(--color-text)] transition hover:bg-[var(--color-surface-muted)]"
            >
              <CalendarRange size={16} /> Sessions
            </Link>
            <Link
              to="/academics/departments"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 text-sm font-semibold text-[var(--color-primary-foreground)] shadow-sm transition hover:opacity-90"
            >
              <Settings2 size={16} /> Manage academics
            </Link>
          </div>
        </div>
      </header>

      {/* Metrics */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile
          label="Academic levels"
          value={levels.length}
          detail="Configured school stages"
          icon={Layers3}
          tone="primary"
        />
        <StatTile
          label="Active classes"
          value={classes.length}
          detail="Across all academic levels"
          icon={GraduationCap}
          tone="secondary"
        />
        <StatTile
          label="Active sections"
          value={sectionsQuery.isLoading ? '…' : totalActiveSections}
          detail={
            sectionsQuery.isLoading
              ? 'Loading class groups…'
              : sectionsQuery.isError
                ? 'Sections could not be loaded'
                : 'Class groups available'
          }
          icon={LayoutGrid}
          tone="neutral"
        />
        <StatTile
          label={configuration?.programLabel?.trim() || 'Departments'}
          value={configuration?.programEnabled ? activePrograms.length : 0}
          detail={
            configuration?.programEnabled
              ? 'Configured academic pathways'
              : 'Academic pathways are disabled'
          }
          icon={Network}
          tone="secondary"
        />
      </section>

      {/* Profile and current session */}
      <section className="grid gap-5 xl:grid-cols-[1.05fr_0.95fr]">
        <div className="rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm sm:p-6">
          <SectionHeading
            eyebrow="School configuration"
            title="Academic profile"
            description="The rules and terminology SchoolOS uses for this school."
            action={
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold ${configuration?.onboardingCompleted ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300' : 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300'}`}
              >
                {configuration?.onboardingCompleted ? (
                  <CheckCircle2 size={13} />
                ) : (
                  <Clock3 size={13} />
                )}
                {configuration?.onboardingCompleted
                  ? 'Setup completed'
                  : 'Setup pending'}
              </span>
            }
          />

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <ProfileItem
              icon={GraduationCap}
              label="School type"
              value={schoolType}
            />
            <ProfileItem
              icon={School}
              label="Education system"
              value={educationSystem}
            />
            <ProfileItem
              icon={BookOpen}
              label="Curriculum"
              value={curriculum}
            />
            <ProfileItem
              icon={CalendarDays}
              label="Academic period"
              value={`${configuration?.academicPeriodLabel || 'Term'} based`}
            />
            <ProfileItem
              icon={Layers3}
              label="Level terminology"
              value={configuration?.levelLabel || 'Level'}
            />
            <ProfileItem
              icon={Network}
              label="Department terminology"
              value={
                configuration?.programEnabled
                  ? configuration?.programLabel || 'Department'
                  : 'Disabled'
              }
            />
          </div>
        </div>

        <div className="relative isolate overflow-hidden rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 text-[var(--color-text)] shadow-sm sm:p-6">
          <div className="pointer-events-none absolute -right-12 -top-16 -z-10 h-56 w-56 rounded-full bg-[var(--color-primary-soft)] blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-10 -z-10 h-48 w-48 rounded-full bg-[var(--color-secondary-soft)] blur-3xl" />
          <div className="relative">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--color-text)]">
                <span className="grid h-8 w-8 place-items-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                  <CalendarRange size={17} />
                </span>
                Current academic session
              </div>
              <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${currentSession ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300' : 'bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]'}`}>
                {currentSession ? 'Active' : 'Not set'}
              </span>
            </div>

            <p className="mt-7 text-3xl font-bold tracking-tight text-[var(--color-text)] sm:text-4xl">
              {currentSession?.name ?? 'No current session'}
            </p>
            <p className="mt-2 text-xs text-[var(--color-text-muted)]">
              {currentSession
                ? `${formatDate(currentSession.startDate)} — ${formatDate(currentSession.endDate)}`
                : 'Create or activate an academic session to begin.'}
            </p>

            <div className="my-6 h-px bg-[var(--color-border)]" />
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-text-muted)]">
              Current{' '}
              {configuration?.academicPeriodLabel?.toLowerCase() || 'term'}
            </p>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xl font-semibold text-[var(--color-text)]">
                  {currentTerm?.name ?? 'Not selected'}
                </p>
                <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                  {currentTerm
                    ? `${formatDate(currentTerm.startDate)} — ${formatDate(currentTerm.endDate)}`
                    : 'The active period will appear here.'}
                </p>
              </div>
              <Link
                to={
                  currentSession
                    ? `/academics/sessions/${currentSession.id}`
                    : '/academics/sessions'
                }
                className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[var(--color-primary)]/25 bg-[var(--color-primary-soft)] px-3 text-xs font-semibold text-[var(--color-primary)] transition hover:border-[var(--color-primary)]/45 hover:bg-[var(--color-primary)]/10"
              >
                View session <ArrowUpRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Terms timeline */}
      {currentSession && (
        <section className="rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm sm:p-6">
          <SectionHeading
            eyebrow="Academic calendar"
            title={`${configuration?.academicPeriodLabel || 'Term'} timeline`}
            description={`Periods configured for ${currentSession.name}.`}
            action={
              <Link
                to={`/academics/sessions/${currentSession.id}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-primary)] hover:underline"
              >
                Manage periods <ArrowUpRight size={14} />
              </Link>
            }
          />
          {termsQuery.isLoading ? (
            <div className="mt-5 flex items-center gap-2 text-sm text-[var(--color-text-muted)]">
              <Loader2 size={16} className="animate-spin" /> Loading academic
              periods…
            </div>
          ) : termsQuery.isError ? (
            <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
              Academic periods could not be loaded. The rest of the academic
              overview is still available. Refresh this page after checking the
              academic terms API response.
            </div>
          ) : terms.length ? (
            <div className="mt-5 grid gap-3 md:grid-cols-3">
              {terms.map((term) => (
                <div
                  key={term.id}
                  className={`rounded-2xl border p-4 ${term.isCurrent ? 'border-[var(--color-primary)]/40 bg-[var(--color-primary-soft)]' : 'border-[var(--color-border)] bg-[var(--color-surface)]'}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[var(--color-text)]">
                      {term.name}
                    </span>
                    {term.isCurrent ? (
                      <span className="rounded-full bg-emerald-100 px-2 py-1 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                        Current
                      </span>
                    ) : (
                      <span className="text-[10px] font-medium text-[var(--color-text-muted)]">
                        {term.isActive ? 'Active' : 'Inactive'}
                      </span>
                    )}
                  </div>
                  <p className="mt-3 text-xs text-[var(--color-text-muted)]">
                    {formatDate(term.startDate)} — {formatDate(term.endDate)}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-5">
              <EmptyState
                title="No academic periods found"
                description="No terms or periods have been configured for the current session yet."
                icon={CalendarDays}
              />
            </div>
          )}
        </section>
      )}

      {/* Academic structure */}
      <section className="space-y-4">
        <SectionHeading
          eyebrow="School-owned structure"
          title="Academic structure"
          description="Explore each level, the classes within it and the sections available for every class."
          action={
            <Link
              to="/academics/levels"
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[var(--color-border)] px-3 text-xs font-semibold text-[var(--color-text)] transition hover:bg-[var(--color-surface-muted)]"
            >
              Manage levels <ArrowUpRight size={14} />
            </Link>
          }
        />

        {levels.length === 0 ? (
          <EmptyState
            title="No academic levels configured"
            description="Complete school onboarding or create an academic level to build the school's structure."
            icon={Layers3}
          />
        ) : (
          <div className="space-y-3">
            {levels.map((level) => {
              const levelClasses = classesByLevel.get(level.id) ?? []
              const isExpanded = expandedLevels.includes(level.id)
              const levelSectionCount = levelClasses.reduce(
                (total, academicClass) =>
                  total +
                  (sectionsByClass.get(academicClass.id) ?? []).filter(
                    (item) => item.isActive,
                  ).length,
                0,
              )

              return (
                <article
                  key={level.id}
                  className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm"
                >
                  <button
                    type="button"
                    onClick={() => toggleLevel(level.id)}
                    aria-expanded={isExpanded}
                    className="flex w-full items-center gap-4 p-4 text-left transition hover:bg-[var(--color-surface-muted)] sm:p-5"
                  >
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                      <Layers3 size={20} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-[var(--color-text)]">
                          {level.name}
                        </span>
                        {level.code && (
                          <span className="rounded-md bg-[var(--color-surface-muted)] px-2 py-0.5 text-[10px] font-semibold text-[var(--color-text-muted)]">
                            {level.code}
                          </span>
                        )}
                      </span>
                      <span className="mt-1 block text-xs text-[var(--color-text-muted)]">
                        {levelClasses.length}{' '}
                        {levelClasses.length === 1 ? 'class' : 'classes'} ·{' '}
                        {levelSectionCount} active sections
                      </span>
                    </span>
                    <span className="hidden items-center gap-1 text-xs font-semibold text-[var(--color-primary)] sm:inline-flex">
                      {isExpanded ? 'Collapse' : 'Explore'}
                    </span>
                    {isExpanded ? (
                      <ChevronDown
                        className="shrink-0 text-[var(--color-text-muted)]"
                        size={18}
                      />
                    ) : (
                      <ChevronRight
                        className="shrink-0 text-[var(--color-text-muted)]"
                        size={18}
                      />
                    )}
                  </button>

                  {isExpanded && (
                    <div className="border-t border-[var(--color-border)] bg-[var(--color-surface-muted)]/40 p-3 sm:p-4">
                      {levelClasses.length === 0 ? (
                        <p className="rounded-xl border border-dashed border-[var(--color-border)] p-5 text-center text-sm text-[var(--color-text-muted)]">
                          No active classes have been added to this level.
                        </p>
                      ) : (
                        <div className="grid gap-3 lg:grid-cols-2">
                          {levelClasses.map((academicClass) => {
                            const classSections = (
                              sectionsByClass.get(academicClass.id) ?? []
                            ).filter((item) => item.isActive)
                            return (
                              <div
                                key={academicClass.id}
                                className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4"
                              >
                                <div className="flex items-start justify-between gap-3">
                                  <div className="flex min-w-0 items-start gap-3">
                                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[var(--color-secondary-soft)] text-[var(--color-secondary)]">
                                      <BookOpen size={17} />
                                    </span>
                                    <div className="min-w-0">
                                      <p className="font-semibold text-[var(--color-text)]">
                                        {academicClass.name}
                                      </p>
                                      <p className="mt-0.5 text-[11px] text-[var(--color-text-muted)]">
                                        {academicClass.code}
                                      </p>
                                    </div>
                                  </div>
                                  <Link
                                    to={`/classes/${academicClass.id}`}
                                    aria-label={`Manage ${academicClass.name}`}
                                    className="rounded-lg p-2 text-[var(--color-text-muted)] transition hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-primary)]"
                                  >
                                    <ArrowUpRight size={16} />
                                  </Link>
                                </div>
                                <div className="mt-4 border-t border-[var(--color-border)] pt-3">
                                  <div className="mb-2 flex items-center justify-between gap-2">
                                    <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                                      Sections
                                    </span>
                                    <span className="text-[10px] font-semibold text-[var(--color-text-muted)]">
                                      {classSections.length} active
                                    </span>
                                  </div>
                                  {classSections.length ? (
                                    <div className="flex flex-wrap gap-2">
                                      {classSections.map((section) => (
                                        <Link
                                          key={section.id}
                                          to={`/classes/sections/${section.id}`}
                                          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--color-text)] transition hover:border-[var(--color-primary)]/40 hover:text-[var(--color-primary)]"
                                        >
                                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                          {section.name}
                                        </Link>
                                      ))}
                                    </div>
                                  ) : (
                                    <p className="text-xs text-[var(--color-text-muted)]">
                                      No active sections yet.
                                    </p>
                                  )}
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        )}
        {sectionsQuery.isError && (
          <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
            Class and level information loaded, but sections could not be
            retrieved. Check the sections API response format and request in the
            Network tab.
          </p>
        )}
      </section>

      {/* Departments */}
      <section className="space-y-4">
        <SectionHeading
          eyebrow="Academic pathways"
          title={configuration?.programLabel?.trim() || 'Departments'}
          description="School-owned departments and the classes they serve. These are the editable records created during onboarding."
          action={
            configuration?.programEnabled ? (
              <Link
                to="/academics/departments"
                className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[var(--color-primary)] px-3 text-xs font-semibold text-[var(--color-primary-foreground)] transition hover:opacity-90"
              >
                Manage departments <ArrowUpRight size={14} />
              </Link>
            ) : undefined
          }
        />

        {!configuration?.programEnabled ? (
          <div className="flex items-start gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4">
            <ShieldCheck className="mt-0.5 shrink-0 text-[var(--color-text-muted)]" size={19} />
            <div>
              <p className="text-sm font-semibold text-[var(--color-text)]">
                Academic departments are disabled
              </p>
              <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">
                This school&apos;s configuration does not currently use
                departments or academic pathways.
              </p>
            </div>
          </div>
        ) : activePrograms.length === 0 ? (
          <EmptyState
            title="No departments configured"
            description="Create departments and map them to the relevant classes to make them available across the academic workflows."
            icon={Network}
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {activePrograms.map((program) => {
              const mappings = (program.programClasses ?? []).filter(
                (mapping) => mapping.isActive,
              )
              const mappedNames = mappings
                .map((mapping) => mapping.academicClass?.name)
                .filter(Boolean)
              return (
                <Link
                  key={program.id}
                  to={`/academics/departments/${program.id}`}
                  className="group rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[var(--color-primary)]/40 hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-[var(--color-secondary-soft)] text-[var(--color-secondary)]">
                      <Building2 size={20} />
                    </span>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                      Active
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-bold text-[var(--color-text)]">
                    {program.name}
                  </h3>
                  <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                    {program.code}
                  </p>
                  {program.description && (
                    <p className="mt-3 line-clamp-2 text-xs leading-5 text-[var(--color-text-muted)]">
                      {program.description}
                    </p>
                  )}
                  <div className="mt-4 border-t border-[var(--color-border)] pt-3">
                    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                      Mapped classes · {mappings.length}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {mappedNames.slice(0, 4).map((name) => (
                        <span
                          key={name}
                          className="rounded-md bg-[var(--color-surface-muted)] px-2 py-1 text-[10px] font-medium text-[var(--color-text)]"
                        >
                          {name}
                        </span>
                      ))}
                      {mappedNames.length > 4 && (
                        <span className="rounded-md bg-[var(--color-surface-muted)] px-2 py-1 text-[10px] font-semibold text-[var(--color-text-muted)]">
                          +{mappedNames.length - 4} more
                        </span>
                      )}
                      {mappedNames.length === 0 && (
                        <span className="text-xs text-[var(--color-text-muted)]">
                          No class mappings
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between text-xs font-semibold text-[var(--color-primary)]">
                    View department{' '}
                    <ArrowRight
                      className="transition-transform group-hover:translate-x-1"
                      size={15}
                    />
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </section>

      {/* Management shortcuts */}
      <section className="space-y-4">
        <SectionHeading
          eyebrow="Workspace shortcuts"
          title="Manage your academic environment"
          description="Open the dedicated workspace for the area you want to update."
        />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <ManagementLink
            to="/academics/sessions"
            icon={CalendarRange}
            title="Academic sessions"
            description="Sessions, dates and academic periods"
          />
          <ManagementLink
            to="/academics/levels"
            icon={Layers3}
            title="Academic levels"
            description="School stages and progression"
          />
          <ManagementLink
            to="/classes"
            icon={GraduationCap}
            title="Classes"
            description="Class records and configurations"
          />
          <ManagementLink
            to="/classes/sections"
            icon={LayoutGrid}
            title="Sections"
            description="Groups within each class"
          />
        </div>
      </section>
    </main>
  )
}

function ProfileItem({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof GraduationCap
  label: string
  value: string
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)]/50 p-3">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[var(--color-surface)] text-[var(--color-text-muted)] shadow-sm">
        <Icon size={17} />
      </span>
      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--color-text-muted)]">
          {label}
        </p>
        <p className="mt-0.5 truncate text-sm font-semibold text-[var(--color-text)]">
          {value}
        </p>
      </div>
    </div>
  )
}

function ManagementLink({
  to,
  icon: Icon,
  title,
  description,
}: {
  to: string
  icon: typeof GraduationCap
  title: string
  description: string
}) {
  return (
    <Link
      to={to}
      className="group flex items-center gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm transition hover:border-[var(--color-primary)]/40 hover:shadow-md"
    >
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
        <Icon size={18} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-[var(--color-text)]">
          {title}
        </span>
        <span className="mt-0.5 block text-[11px] leading-4 text-[var(--color-text-muted)]">
          {description}
        </span>
      </span>
      <ChevronRight
        className="shrink-0 text-[var(--color-text-muted)] transition group-hover:translate-x-0.5 group-hover:text-[var(--color-primary)]"
        size={17}
      />
    </Link>
  )
}
