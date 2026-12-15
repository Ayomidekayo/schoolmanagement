


import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

import {
  MailPlus,
  Search,
  UserPlus,
  X,
  Clock3,
  CheckCircle2,
  XCircle,
  Users,
} from 'lucide-react'

import {
  cancelInvitation,
  createInvitation,
  getInvitations,
  lookupStudents,
  type CreateInvitationInput,
  type CreateInvitationResponse,
  type Invitation,
  type InvitationType,
  type SingleInvitationResult,
  type BulkInvitationRecipientResult,
  type LookupPerson,
  type RoleOption,
  type StaffType,
  type StudentLookupPerson,
  reissueInvitationCodes,
} from '../api/invitations.api'


import {
  useParentLookup,
  useRoleLookup,
  useStaffLookup,
  useStudentLookup,
  useTeacherLookup,
} from '../api/useInvitationLookups'
import { openInvitationPrintPreview, type InvitationPrintRecord } from '../components/invitation-print-preview'


interface PersonOption {
  id: string
  firstName: string
  lastName: string
  email?: string | null
}

const NON_TEACHING_STAFF_TYPES = new Set<StaffType>([
  "ADMINISTRATIVE",
  "ACCOUNTING",
  "SUPPORT",
  "OTHER",
]);

const RESERVED_INVITATION_ROLE_CODES = new Set([
  "SCHOOL_OWNER",
  "TEACHER",
  "STUDENT",
  "PARENT",
]);

function isAssignableStaffRole(role: RoleOption): boolean {
  return (
    role.isActive === true &&
    role.isDeleted === false &&
    role.isProtected === false &&
    !RESERVED_INVITATION_ROLE_CODES.has(role.code.toUpperCase())
  );
}

function isNonTeachingStaff(person: LookupPerson): boolean {
  return Boolean(person.staffType && NON_TEACHING_STAFF_TYPES.has(person.staffType));
}

type OrderedStudentEnrollment = StudentLookupPerson['enrollments'][number] & {
  class: StudentLookupPerson['enrollments'][number]['class'] & {
    sequence?: number | null
    level: StudentLookupPerson['enrollments'][number]['class']['level'] & {
      sequence?: number | null
    }
  }
  section: StudentLookupPerson['enrollments'][number]['section'] & {
    sequence?: number | null
  }
}

const academicCollator = new Intl.Collator(undefined, {
  numeric: true,
  sensitivity: 'base',
})

function getSequence(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

function getFallbackLevelOrder(name: string, code: string): number {
  const value = `${name} ${code}`.toLowerCase()

  if (/pre[- ]?nursery|creche|crèche|playgroup/.test(value)) return 0
  if (/nursery|kindergarten|\bkg\b|early years/.test(value)) return 10
  if (/reception|foundation/.test(value)) return 20
  if (/\bprimary\b|\bpry\b/.test(value)) return 30
  if (/\bbasic\b|\bgrade\b/.test(value)) return 40
  if (/\bjss\b|junior secondary/.test(value)) return 50
  if (/\bsss?\b|\bs[1-6]\b|senior secondary/.test(value)) return 60

  return 70
}

function compareAcademicNumber(
  left: number | null,
  right: number | null,
  leftLabel: string,
  rightLabel: string,
): number {
  if (left !== null && right !== null && left !== right) {
    return left - right
  }

  if (left !== null && right === null) return -1
  if (left === null && right !== null) return 1

  return academicCollator.compare(leftLabel, rightLabel)
}

function compareStudentsInGroup(
  left: StudentLookupPerson,
  right: StudentLookupPerson,
): number {
  return (
    academicCollator.compare(left.lastName, right.lastName) ||
    academicCollator.compare(left.firstName, right.firstName) ||
    academicCollator.compare(left.admissionNumber ?? '', right.admissionNumber ?? '')
  )
}

type Filter =
  | 'ALL'
  | 'PENDING'
  | 'ACCEPTED'
  | 'CANCELLED'
  | 'EXPIRED'

function getInvitationPerson(
  invitation: Invitation,
): PersonOption | null {
  if (invitation.staff) {
    return {
      ...invitation.staff,
    }
  }

  if (invitation.student) {
    return {
      ...invitation.student,
    }
  }

  if (invitation.parent) {
    return {
      ...invitation.parent,
    }
  }

  return null
}

function getTypeLabel(type: InvitationType) {
  switch (type) {
    case 'TEACHER':
      return 'Teacher'

    case 'STUDENT':
      return 'Student'

    case 'PARENT':
      return 'Parent'

    case 'STAFF':
      return 'Staff'

    default:
      return type
  }
}

function getStatusLabel(
  status: Invitation['status'],
) {
  switch (status) {
    case 'PENDING':
      return 'Pending'

    case 'ACCEPTED':
      return 'Accepted'

    case 'CANCELLED':
      return 'Cancelled'

    case 'EXPIRED':
      return 'Expired'

    default:
      return status
  }
}

function getStatusClasses(
  status: Invitation['status'],
) {
  switch (status) {
    case 'PENDING':
      return 'bg-amber-50 text-amber-700 border-amber-200'

    case 'ACCEPTED':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200'

    case 'CANCELLED':
      return 'bg-slate-100 text-slate-600 border-slate-200'

    case 'EXPIRED':
      return 'bg-red-50 text-red-700 border-red-200'

    default:
      return 'bg-slate-100 text-slate-600 border-slate-200'
  }
}

function getStatusIcon(
  status: Invitation['status'],
) {
  switch (status) {
    case 'PENDING':
      return Clock3

    case 'ACCEPTED':
      return CheckCircle2

    case 'CANCELLED':
      return XCircle

    case 'EXPIRED':
      return XCircle

    default:
      return Clock3
  }
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value))
}

const INVITATIONS_PAGE_SIZE = 10

function isInvitationPrintable(invitation: Invitation): boolean {
  return invitation.status === 'PENDING' && new Date(invitation.expiresAt).getTime() > Date.now()
}

function getInvitationName(invitation: Invitation): string {
  const person = getInvitationPerson(invitation)
  return person ? `${person.firstName} ${person.lastName}`.trim() : invitation.email
}

export default function InvitationsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const routeType = searchParams.get('type')
  const initialInvitationType: InvitationType | undefined =
    routeType === 'STUDENT' || routeType === 'TEACHER' || routeType === 'PARENT' || routeType === 'STAFF'
      ? routeType
      : undefined
  const routeClassId = searchParams.get('classId') ?? ''
  const routeSectionId = searchParams.get('sectionId') ?? ''
  const routeSectionLabel = searchParams.get('sectionLabel') ?? 'Selected section'
  const initialSectionFilter = routeClassId && routeSectionId
    ? { classId: routeClassId, sectionId: routeSectionId, label: routeSectionLabel }
    : undefined

  const [invitations, setInvitations] = useState<
    Invitation[]
  >([])

  const [loading, setLoading] = useState(true)

  const [error, setError] = useState('')

  const [search, setSearch] = useState('')

  const [filter, setFilter] =
    useState<Filter>('ALL')

  const [showCreate, setShowCreate] =
    useState(searchParams.get('create') === '1')
  const [invitationToView, setInvitationToView] = useState<Invitation | null>(null)
  const [selectedInvitationIds, setSelectedInvitationIds] = useState<string[]>([])
  const [printRequestIds, setPrintRequestIds] = useState<string[] | null>(null)
  const [reissuingCodes, setReissuingCodes] = useState(false)
  const [printError, setPrintError] = useState('')

  const [refreshing, setRefreshing] =
    useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [invitationToCancel, setInvitationToCancel] =
    useState<Invitation | null>(null)
  const [cancellingInvitation, setCancellingInvitation] = useState(false)
  const [cancelError, setCancelError] = useState('')

  async function loadInvitations() {
    try {
      setError('')

      const response = await getInvitations({
        ...(initialInvitationType ? { type: initialInvitationType } : {}),
        ...(initialSectionFilter
          ? {
              classId: initialSectionFilter.classId,
              sectionId: initialSectionFilter.sectionId,
            }
          : {}),
      })

      setInvitations(response.data)
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Unable to load invitations.',
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    void loadInvitations()
  }, [])

  const filteredInvitations = useMemo(() => {
    const query = search.trim().toLowerCase()

    return invitations.filter((invitation) => {
      if (
        filter !== 'ALL' &&
        invitation.status !== filter
      ) {
        return false
      }

      if (!query) {
        return true
      }

      const person =
        getInvitationPerson(invitation)

      const fullName = person
        ? `${person.firstName} ${person.lastName}`
        : ''

      return (
        invitation.email
          .toLowerCase()
          .includes(query) ||
        fullName.toLowerCase().includes(query) ||
        invitation.role.name
          .toLowerCase()
          .includes(query) ||
        getTypeLabel(invitation.type)
          .toLowerCase()
          .includes(query)
      )
    })
  }, [invitations, search, filter])

  const totalInvitationPages = Math.max(
    1,
    Math.ceil(filteredInvitations.length / INVITATIONS_PAGE_SIZE),
  )
  const pageOffset = (currentPage - 1) * INVITATIONS_PAGE_SIZE
  const paginatedInvitations = filteredInvitations.slice(
    pageOffset,
    pageOffset + INVITATIONS_PAGE_SIZE,
  )
  const firstVisibleInvitation =
    filteredInvitations.length === 0 ? 0 : pageOffset + 1
  const lastVisibleInvitation = Math.min(
    pageOffset + INVITATIONS_PAGE_SIZE,
    filteredInvitations.length,
  )

  useEffect(() => {
    setCurrentPage(1)
    setSelectedInvitationIds([])
  }, [search, filter])

  useEffect(() => {
    if (currentPage > totalInvitationPages) {
      setCurrentPage(totalInvitationPages)
    }
  }, [currentPage, totalInvitationPages])

  const counts = useMemo(
    () => ({
      all: invitations.length,

      pending: invitations.filter(
        (item) => item.status === 'PENDING',
      ).length,

      accepted: invitations.filter(
        (item) => item.status === 'ACCEPTED',
      ).length,

      cancelled: invitations.filter(
        (item) => item.status === 'CANCELLED',
      ).length,

      expired: invitations.filter(
        (item) => item.status === 'EXPIRED',
      ).length,
    }),
    [invitations],
  )

  function closeCreateModal() {
    setShowCreate(false)
    if (searchParams.has('create')) {
      const nextParams = new URLSearchParams(searchParams)
      nextParams.delete('create')
      setSearchParams(nextParams, { replace: true })
    }
  }

  function requestPrintInvitation(invitation: Invitation) {
    if (!isInvitationPrintable(invitation)) {
      setPrintError('Only pending invitations that have not expired can be prepared for printing.')
      return
    }
    setPrintError('')
    setPrintRequestIds([invitation.id])
  }

  function toggleInvitationSelection(invitationId: string) {
    setSelectedInvitationIds((current) =>
      current.includes(invitationId)
        ? current.filter((id) => id !== invitationId)
        : [...current, invitationId],
    )
  }

  const printableOnPage = paginatedInvitations.filter(isInvitationPrintable)
  const selectedPrintableIds = selectedInvitationIds.filter((id) =>
    invitations.some((item) => item.id === id && isInvitationPrintable(item)),
  )
  const allVisiblePrintableSelected = printableOnPage.length > 0 &&
    printableOnPage.every((item) => selectedInvitationIds.includes(item.id))

  function toggleVisiblePrintableInvitations() {
    const visibleIds = printableOnPage.map((item) => item.id)
    setSelectedInvitationIds((current) => {
      if (allVisiblePrintableSelected) {
        return current.filter((id) => !visibleIds.includes(id))
      }
      return Array.from(new Set([...current, ...visibleIds]))
    })
  }

  async function handleReissueAndPrint() {
    if (!printRequestIds?.length || reissuingCodes) return

    // Open the preview synchronously from the click so browser popup blockers
    // do not block the print window after the API request completes.
    const previewWindow = window.open('', '_blank')
    if (!previewWindow) {
      setPrintError('Allow pop-ups for this site to prepare the invitation print copy.')
      return
    }

    previewWindow.document.write('<!doctype html><title>Preparing invitation</title><p style="font-family:Arial;padding:32px">Preparing the invitation print copy...</p>')
    previewWindow.document.close()

    try {
      setReissuingCodes(true)
      setPrintError('')
      const response = await reissueInvitationCodes(printRequestIds)
      const printRecords: InvitationPrintRecord[] = response.data.items.map((item) => ({
        recipientName: `${item.firstName ?? ''} ${item.lastName ?? ''}`.trim() || item.email,
        email: item.email,
        type: item.type,
        roleName: item.roleName,
        activationCode: item.activationCode,
        expiresAt: item.expiresAt,
        schoolName: item.school.name,
        logoUrl: item.school.logoUrl,
        primaryColor: item.school.primaryColor,
        secondaryColor: item.school.secondaryColor,
        identifierLabel: item.identifierLabel ?? undefined,
        identifierValue: item.identifierValue,
      }))

      openInvitationPrintPreview(printRecords, previewWindow)
      setPrintRequestIds(null)
      setSelectedInvitationIds((current) => current.filter((id) => !printRequestIds.includes(id)))
      setRefreshing(true)
      await loadInvitations()
    } catch (error) {
      previewWindow.close()
      setPrintError(error instanceof Error ? error.message : 'Unable to prepare invitation print copies.')
    } finally {
      setReissuingCodes(false)
    }
  }

  function requestCancelInvitation(invitation: Invitation) {
    setCancelError('')
    setInvitationToCancel(invitation)
  }

  async function handleConfirmCancel() {
    if (!invitationToCancel || cancellingInvitation) {
      return
    }

    const invitation = invitationToCancel

    try {
      setCancellingInvitation(true)
      setCancelError('')
      setError('')

      await cancelInvitation(invitation.id)

      setInvitations((current) =>
        current.map((item) =>
          item.id === invitation.id
            ? {
                ...item,
                status: 'CANCELLED',
              }
            : item,
        ),
      )

      setInvitationToCancel(null)
    } catch (error) {
      setCancelError(
        error instanceof Error
          ? error.message
          : 'Unable to cancel invitation. Please try again.',
      )
    } finally {
      setCancellingInvitation(false)
    }
  }

  async function handleCreated() {
    setRefreshing(true)
    await loadInvitations()
  }

  return (
    <div className="space-y-6">
      {/* Header */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--color-primary)] text-[var(--color-primary-foreground)]">
              <MailPlus size={19} />
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text)]">
                Invitations
              </h1>

              <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                Invite people to activate their SchoolOS accounts.
              </p>
              {initialSectionFilter && (
                <p className="mt-1 text-xs font-medium text-[var(--color-primary)]">
                  Student invitations · {initialSectionFilter.label}
                </p>
              )}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--color-primary-foreground)] shadow-sm transition hover:opacity-90"
        >
          <UserPlus size={17} />
          New invitation
        </button>
      </div>

      {/* Error */}

      {error && (
        <div className="flex items-start justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>

          <button
            type="button"
            onClick={() => setError('')}
            className="shrink-0"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Summary cards */}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard
          label="Total invitations"
          value={counts.all}
          icon={Users}
        />

        <SummaryCard
          label="Pending"
          value={counts.pending}
          icon={Clock3}
        />

        <SummaryCard
          label="Accepted"
          value={counts.accepted}
          icon={CheckCircle2}
        />

        <SummaryCard
          label="Expired / cancelled"
          value={
            counts.expired + counts.cancelled
          }
          icon={XCircle}
        />
      </div>

      {/* Main card */}

      <div className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
        {/* Toolbar */}

        <div className="flex flex-col gap-4 border-b border-[var(--color-border)] p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-subtle)]"
            />

            <input
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search invitations..."
              className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] py-2.5 pl-10 pr-4 text-sm text-[var(--color-text)] outline-none transition placeholder:text-[var(--color-text-subtle)] focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/10"
            />
          </div>

          <div className="flex gap-1 overflow-x-auto rounded-xl bg-[var(--color-surface-muted)] p-1">
            <FilterButton
              label="All"
              count={counts.all}
              active={filter === 'ALL'}
              onClick={() => setFilter('ALL')}
            />

            <FilterButton
              label="Pending"
              count={counts.pending}
              active={filter === 'PENDING'}
              onClick={() =>
                setFilter('PENDING')
              }
            />

            <FilterButton
              label="Accepted"
              count={counts.accepted}
              active={filter === 'ACCEPTED'}
              onClick={() =>
                setFilter('ACCEPTED')
              }
            />

            <FilterButton
              label="Cancelled"
              count={counts.cancelled}
              active={filter === 'CANCELLED'}
              onClick={() =>
                setFilter('CANCELLED')
              }
            />

            <FilterButton
              label="Expired"
              count={counts.expired}
              active={filter === 'EXPIRED'}
              onClick={() =>
                setFilter('EXPIRED')
              }
            />
          </div>
        </div>

        {/* Loading */}

        {loading ? (
          <div className="space-y-4 p-6">
            {Array.from({ length: 5 }).map(
              (_, index) => (
                <div
                  key={index}
                  className="h-12 animate-pulse rounded-xl bg-[var(--color-surface-muted)]"
                />
              ),
            )}
          </div>
        ) : filteredInvitations.length ===
          0 ? (
          <div className="px-6 py-16 text-center">
            <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]">
              <MailPlus size={20} />
            </div>

            <h3 className="mt-4 text-sm font-semibold text-[var(--color-text)]">
              No invitations found
            </h3>

            <p className="mx-auto mt-1 max-w-sm text-sm text-[var(--color-text-muted)]">
              {search || filter !== 'ALL'
                ? 'Try changing your search or filter.'
                : 'Create your first invitation to get someone started with SchoolOS.'}
            </p>

            {!search && filter === 'ALL' && (
              <button
                type="button"
                onClick={() =>
                  setShowCreate(true)
                }
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--color-primary-foreground)]"
              >
                <UserPlus size={17} />
                New invitation
              </button>
            )}
          </div>
        ) : (
          <>
            {printError && (
              <div className="mx-4 mt-4 flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:mx-6">
                <span>{printError}</span>
                <button type="button" onClick={() => setPrintError('')} aria-label="Dismiss print error"><X size={16} /></button>
              </div>
            )}

            {selectedPrintableIds.length > 0 && (
              <div className="mx-4 mt-4 flex flex-col gap-3 rounded-xl border border-[var(--color-primary)]/20 bg-[var(--color-primary)]/5 p-3 sm:mx-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-[var(--color-text)]">{selectedPrintableIds.length} pending invitation{selectedPrintableIds.length === 1 ? '' : 's'} selected</p>
                  <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">Prepare replacement activation codes and print all selected copies together.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => setSelectedInvitationIds([])} className="rounded-lg border border-[var(--color-border)] px-3 py-2 text-xs font-semibold text-[var(--color-text)]">Clear selection</button>
                  <button type="button" onClick={() => { setPrintError(''); setPrintRequestIds(selectedPrintableIds) }} className="inline-flex items-center gap-2 rounded-lg bg-[var(--color-primary)] px-3 py-2 text-xs font-semibold text-[var(--color-primary-foreground)]">Prepare & print ({selectedPrintableIds.length})</button>
                </div>
              </div>
            )}

            {/* Desktop table */}

            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface-muted)]">
                    <th className="w-10 px-2 py-3 text-center">
                      <input type="checkbox" aria-label="Select all printable invitations on this page" checked={allVisiblePrintableSelected} onChange={toggleVisiblePrintableInvitations} disabled={printableOnPage.length === 0} className="h-4 w-4 rounded border-[var(--color-border)] accent-[var(--color-primary)] disabled:opacity-40" />
                    </th>
                    <th className="w-20 px-4 py-3 text-center text-xs font-semibold uppercase tracking-wide text-[var(--color-text-subtle)]">
                      S/N
                    </th>
                    <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-subtle)]">
                      Person
                    </th>

                    <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-subtle)]">
                      Type
                    </th>

                    <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-subtle)]">
                      Role
                    </th>

                    <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-subtle)]">
                      Status
                    </th>

                    <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-subtle)]">
                      Expires
                    </th>

                    <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wide text-[var(--color-text-subtle)]">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {paginatedInvitations.map(
                    (invitation, index) => {
                      const person =
                        getInvitationPerson(
                          invitation,
                        )

                      const StatusIcon =
                        getStatusIcon(
                          invitation.status,
                        )

                      return (
                        <tr
                          key={invitation.id}
                          className="border-b border-[var(--color-border)] last:border-0"
                        >
                          <td className="px-2 py-4 text-center">
                            <input type="checkbox" aria-label={`Select invitation for ${getInvitationName(invitation)}`} checked={selectedInvitationIds.includes(invitation.id)} onChange={() => toggleInvitationSelection(invitation.id)} disabled={!isInvitationPrintable(invitation)} className="h-4 w-4 rounded border-[var(--color-border)] accent-[var(--color-primary)] disabled:opacity-30" />
                          </td>
                          <td className="px-4 py-4 text-center text-xs font-semibold tabular-nums text-[var(--color-text-muted)]">
                            {pageOffset + index + 1}
                          </td>
                          <td className="px-6 py-4">
                            <div>
                              <p className="text-sm font-semibold text-[var(--color-text)]">
                                {person
                                  ? `${person.firstName} ${person.lastName}`
                                  : invitation.email}
                              </p>

                              <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                                {invitation.email}
                              </p>
                            </div>
                          </td>

                          <td className="px-6 py-4 text-sm text-[var(--color-text-muted)]">
                            {getTypeLabel(
                              invitation.type,
                            )}
                          </td>

                          <td className="px-6 py-4 text-sm text-[var(--color-text)]">
                            {invitation.role.name}
                          </td>

                          <td className="px-6 py-4">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${getStatusClasses(
                                invitation.status,
                              )}`}
                            >
                              <StatusIcon size={13} />

                              {getStatusLabel(
                                invitation.status,
                              )}
                            </span>
                          </td>

                          <td className="px-6 py-4 text-sm text-[var(--color-text-muted)]">
                            {formatDate(
                              invitation.expiresAt,
                            )}
                          </td>

                          <td className="px-4 py-4">
                            <div className="flex items-center justify-end gap-3 whitespace-nowrap">
                              <button type="button" onClick={() => setInvitationToView(invitation)} className="text-xs font-semibold text-[var(--color-primary)] transition hover:underline">View</button>
                              {isInvitationPrintable(invitation) && (
                                <button type="button" onClick={() => requestPrintInvitation(invitation)} className="text-xs font-semibold text-[var(--color-text)] transition hover:underline">Print copy</button>
                              )}
                              {invitation.status === 'PENDING' && (
                                <button type="button" onClick={() => requestCancelInvitation(invitation)} className="text-xs font-semibold text-red-600 transition hover:text-red-700">Cancel</button>
                              )}
                            </div>
                          </td>
                        </tr>
                      )
                    },
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}

            <div className="divide-y divide-[var(--color-border)] md:hidden">
              {paginatedInvitations.map(
                (invitation, index) => {
                  const person =
                    getInvitationPerson(
                      invitation,
                    )

                  const StatusIcon =
                    getStatusIcon(
                      invitation.status,
                    )

                  return (
                    <div
                      key={invitation.id}
                      className="p-4"
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <input type="checkbox" aria-label={`Select invitation for ${getInvitationName(invitation)}`} checked={selectedInvitationIds.includes(invitation.id)} onChange={() => toggleInvitationSelection(invitation.id)} disabled={!isInvitationPrintable(invitation)} className="h-4 w-4 rounded border-[var(--color-border)] accent-[var(--color-primary)] disabled:opacity-30" />
                          <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-lg bg-[var(--color-surface-muted)] px-2 text-[11px] font-bold tabular-nums text-[var(--color-text-muted)]">
                          {pageOffset + index + 1}
                          </span>
                        </div>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--color-text-subtle)]">
                          Invitation record
                        </span>
                      </div>
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[var(--color-text)]">
                            {person
                              ? `${person.firstName} ${person.lastName}`
                              : invitation.email}
                          </p>

                          <p className="mt-1 truncate text-xs text-[var(--color-text-muted)]">
                            {invitation.email}
                          </p>
                        </div>

                        <span
                          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${getStatusClasses(
                            invitation.status,
                          )}`}
                        >
                          <StatusIcon size={13} />

                          {getStatusLabel(
                            invitation.status,
                          )}
                        </span>
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-[11px] font-medium uppercase tracking-wide text-[var(--color-text-subtle)]">
                            Type
                          </p>

                          <p className="mt-1 text-sm text-[var(--color-text)]">
                            {getTypeLabel(
                              invitation.type,
                            )}
                          </p>
                        </div>

                        <div>
                          <p className="text-[11px] font-medium uppercase tracking-wide text-[var(--color-text-subtle)]">
                            Role
                          </p>

                          <p className="mt-1 text-sm text-[var(--color-text)]">
                            {invitation.role.name}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between">
                        <p className="text-xs text-[var(--color-text-muted)]">
                          Expires{' '}
                          {formatDate(
                            invitation.expiresAt,
                          )}
                        </p>

                        <div className="flex items-center gap-3">
                          <button type="button" onClick={() => setInvitationToView(invitation)} className="text-xs font-semibold text-[var(--color-primary)]">View</button>
                          {isInvitationPrintable(invitation) && (
                            <button type="button" onClick={() => requestPrintInvitation(invitation)} className="text-xs font-semibold text-[var(--color-text)]">Print</button>
                          )}
                          {invitation.status === 'PENDING' && (
                            <button type="button" onClick={() => requestCancelInvitation(invitation)} className="text-xs font-semibold text-red-600">Cancel</button>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                },
              )}
            </div>

            {/* Invitation list pagination */}
            <div className="flex flex-col gap-3 border-t border-[var(--color-border)] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <p className="text-xs text-[var(--color-text-muted)]" aria-live="polite">
                Showing{" "}
                <span className="font-semibold tabular-nums text-[var(--color-text)]">
                  {firstVisibleInvitation}–{lastVisibleInvitation}
                </span>{" "}
                of{" "}
                <span className="font-semibold tabular-nums text-[var(--color-text)]">
                  {filteredInvitations.length}
                </span>{" "}
                invitations
              </p>

              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:flex">
                <button
                  type="button"
                  onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                  disabled={currentPage <= 1}
                  className="inline-flex min-h-10 items-center justify-center rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs font-semibold text-[var(--color-text)] transition hover:bg-[var(--color-surface-muted)] disabled:cursor-not-allowed disabled:opacity-40 sm:min-w-24"
                >
                  Previous
                </button>

                <span className="px-2 text-center text-xs font-medium tabular-nums text-[var(--color-text-muted)]">
                  Page {currentPage} of {totalInvitationPages}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((page) => Math.min(totalInvitationPages, page + 1))
                  }
                  disabled={currentPage >= totalInvitationPages}
                  className="inline-flex min-h-10 items-center justify-center rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs font-semibold text-[var(--color-text)] transition hover:bg-[var(--color-surface-muted)] disabled:cursor-not-allowed disabled:opacity-40 sm:min-w-24"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {invitationToView && (
        <InvitationDetailsModal
          invitation={invitationToView}
          onClose={() => setInvitationToView(null)}
          onPreparePrint={() => {
            const target = invitationToView
            setInvitationToView(null)
            requestPrintInvitation(target)
          }}
        />
      )}

      {printRequestIds && (
        <ReissuePrintConfirmationModal
          count={printRequestIds.length}
          busy={reissuingCodes}
          error={printError}
          onClose={() => { if (!reissuingCodes) { setPrintRequestIds(null); setPrintError('') } }}
          onConfirm={() => void handleReissueAndPrint()}
        />
      )}

      {/* Cancel invitation confirmation modal */}
      {invitationToCancel && (
        <CancelInvitationModal
          invitation={invitationToCancel}
          busy={cancellingInvitation}
          error={cancelError}
          onClose={() => {
            if (!cancellingInvitation) {
              setInvitationToCancel(null)
              setCancelError('')
            }
          }}
          onConfirm={() => void handleConfirmCancel()}
        />
      )}

      {/* Create invitation modal */}

      {showCreate && (
        <CreateInvitationModal
          initialType={initialInvitationType}
          initialSectionFilter={initialSectionFilter}
          onClose={closeCreateModal}
          onCreated={handleCreated}
        />
      )}

      {refreshing && (
        <div className="fixed bottom-5 right-5 rounded-xl bg-[var(--color-text)] px-4 py-2.5 text-xs font-medium text-[var(--color-surface)] shadow-lg">
          Refreshing invitations...
        </div>
      )}
    </div>
  )
}

function InvitationDetailsModal({
  invitation,
  onClose,
  onPreparePrint,
}: {
  invitation: Invitation
  onClose: () => void
  onPreparePrint: () => void
}) {
  const person = getInvitationPerson(invitation)
  const pendingAndValid = isInvitationPrintable(invitation)

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-950/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby="invitation-details-title">
      <div className="w-full max-w-xl rounded-t-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-2xl sm:rounded-3xl sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-subtle)]">Invitation record</p>
            <h2 id="invitation-details-title" className="mt-1 text-xl font-bold text-[var(--color-text)]">{person ? `${person.firstName} ${person.lastName}` : invitation.email}</h2>
            <p className="mt-1 text-sm text-[var(--color-text-muted)]">{invitation.email}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close details" className="rounded-lg p-2 text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)]"><X size={18} /></button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <InvitationDetail label="Account type" value={getTypeLabel(invitation.type)} />
          <InvitationDetail label="School role" value={invitation.role.name} />
          <InvitationDetail label="Status" value={getStatusLabel(invitation.status)} />
          <InvitationDetail label="Created" value={formatDate(invitation.createdAt)} />
          <InvitationDetail label="Expires" value={formatDate(invitation.expiresAt)} />
          <InvitationDetail label="Accepted" value={invitation.acceptedAt ? formatDate(invitation.acceptedAt) : 'Not accepted'} />
        </div>

        {pendingAndValid ? (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            <p className="font-semibold">Activation code is protected</p>
            <p className="mt-1 text-xs leading-5">The original code is not stored in a recoverable form. Prepare a print copy to issue a new code for this same invitation. The previous code will stop working, and the existing expiry date will remain unchanged.</p>
          </div>
        ) : (
          <div className="mt-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4 text-xs leading-5 text-[var(--color-text-muted)]">
            Print copies are available only for pending invitations that have not expired.
          </div>
        )}

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className="rounded-xl border border-[var(--color-border)] px-4 py-2.5 text-sm font-semibold text-[var(--color-text)]">Close</button>
          {pendingAndValid && <button type="button" onClick={onPreparePrint} className="rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--color-primary-foreground)]">Prepare print copy</button>}
        </div>
      </div>
    </div>
  )
}

function InvitationDetail({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-[var(--color-border)] p-3">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--color-text-subtle)]">{label}</p>
      <p className="mt-1 break-words text-sm font-medium text-[var(--color-text)]">{value}</p>
    </div>
  )
}

function ReissuePrintConfirmationModal({
  count,
  busy,
  error,
  onClose,
  onConfirm,
}: {
  count: number
  busy: boolean
  error: string
  onClose: () => void
  onConfirm: () => void
}) {
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-[2px] sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby="reissue-print-title">
      <div className="w-full max-w-md rounded-t-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-2xl sm:rounded-3xl sm:p-6">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-100 text-amber-800"><MailPlus size={20} /></div>
        <h2 id="reissue-print-title" className="mt-4 text-lg font-bold text-[var(--color-text)]">Prepare {count === 1 ? 'invitation print copy' : `${count} invitation print copies`}?</h2>
        <p className="mt-2 text-sm leading-6 text-[var(--color-text-muted)]">A new activation code will be generated for each selected pending invitation. Any previously issued activation code for these invitations will become invalid. The invitation records and their current expiry dates will not change.</p>
        <p className="mt-3 rounded-xl bg-[var(--color-surface-muted)] p-3 text-xs leading-5 text-[var(--color-text-muted)]">The new codes are shown only in the print preview returned by this request. Keep the preview open until you have printed or saved the PDF.</p>
        {error && <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>}
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} disabled={busy} className="rounded-xl border border-[var(--color-border)] px-4 py-2.5 text-sm font-semibold text-[var(--color-text)] disabled:opacity-50">Cancel</button>
          <button type="button" onClick={onConfirm} disabled={busy} className="rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--color-primary-foreground)] disabled:opacity-60">{busy ? 'Preparing codes…' : 'Generate & open print preview'}</button>
        </div>
      </div>
    </div>
  )
}

function CancelInvitationModal({
  invitation,
  busy,
  error,
  onClose,
  onConfirm,
}: {
  invitation: Invitation
  busy: boolean
  error: string
  onClose: () => void
  onConfirm: () => void
}) {
  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center overflow-y-auto bg-slate-950/55 p-0 backdrop-blur-[3px] sm:items-center sm:p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) {
          onClose()
        }
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && !busy) {
          onClose()
        }
      }}
    >
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="cancel-invitation-title"
        aria-describedby="cancel-invitation-description"
        className="w-full max-w-md rounded-t-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[0_24px_80px_rgba(15,23,42,0.3)] sm:rounded-3xl sm:p-6"
      >
        <div className="flex items-start gap-3">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-red-50 text-red-600">
            <XCircle size={21} />
          </div>

          <div className="min-w-0 flex-1">
            <h2
              id="cancel-invitation-title"
              className="text-base font-bold tracking-tight text-[var(--color-text)]"
            >
              Cancel this invitation?
            </h2>
            <p
              id="cancel-invitation-description"
              className="mt-1 break-all text-sm leading-6 text-[var(--color-text-muted)]"
            >
              You are about to cancel the invitation for{" "}
              <span className="font-semibold text-[var(--color-text)]">
                {invitation.email}
              </span>
              . The recipient will no longer be able to use this pending invitation.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Close confirmation"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-[var(--color-text-muted)] transition hover:bg-[var(--color-surface-muted)] disabled:opacity-40"
          >
            <X size={18} />
          </button>
        </div>

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs leading-5 text-red-700"
          >
            {error}
          </p>
        )}

        <div className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="order-2 min-h-11 rounded-xl border border-[var(--color-border)] px-4 py-2.5 text-sm font-semibold text-[var(--color-text)] transition hover:bg-[var(--color-surface-muted)] disabled:cursor-not-allowed disabled:opacity-50 sm:order-1"
          >
            Keep invitation
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className="order-1 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60 sm:order-2"
          >
            {busy ? "Cancelling..." : "Yes, cancel invitation"}
          </button>
        </div>
      </section>
    </div>
  )
}

/*
 * -------------------------------------------------------
 * SUMMARY CARD
 * -------------------------------------------------------
 */

function SummaryCard({
  label,
  value,
  icon: Icon,
}: {
  label: string
  value: number
  icon: typeof Users
}) {
  return (
    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-[var(--color-text-muted)]">
          {label}
        </p>

        <div className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]">
          <Icon size={17} />
        </div>
      </div>

      <p className="mt-3 text-2xl font-bold tracking-tight text-[var(--color-text)]">
        {value}
      </p>
    </div>
  )
}

/*
 * -------------------------------------------------------
 * FILTER BUTTON
 * -------------------------------------------------------
 */

function FilterButton({
  label,
  count,
  active,
  onClick,
}: {
  label: string
  count: number
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        'whitespace-nowrap rounded-lg px-3 py-2 text-xs font-medium transition',
        active
          ? 'bg-[var(--color-surface)] text-[var(--color-text)] shadow-sm'
          : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]',
      ].join(' ')}
    >
      {label}

      <span className="ml-1.5 opacity-60">
        {count}
      </span>
    </button>
  )
}

/*
 * -------------------------------------------------------
 * CREATE INVITATION MODAL
 * -------------------------------------------------------
 */

function CreateInvitationModal({
  onClose,
  onCreated,
  initialType,
  initialSectionFilter,
}: {
  onClose: () => void
  onCreated: () => Promise<void>
  initialType?: InvitationType
  initialSectionFilter?: { classId: string; sectionId: string; label: string }
}) {
  const [type, setType] = useState<InvitationType>(initialType ?? "TEACHER")
  const skipInitialTypeEffect = useRef(true)
  const [personSearch, setPersonSearch] = useState("")
  const [selectedPeople, setSelectedPeople] = useState<Map<string, LookupPerson>>(
    () => new Map(),
  )
  const [studentPage, setStudentPage] = useState(1)
  const [selectingEntireSection, setSelectingEntireSection] = useState(false)
  const [sectionFilter, setSectionFilter] = useState<{
    classId: string
    sectionId: string
    label: string
  } | null>(initialSectionFilter ?? null)

  const [selectedRole, setSelectedRole] = useState<RoleOption | null>(null)
  const [roleSearch, setRoleSearch] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [submissionResult, setSubmissionResult] =
    useState<CreateInvitationResponse | null>(null)

  const [notificationChannels, setNotificationChannels] =
    useState<Array<"EMAIL" | "WHATSAPP">>(["EMAIL"])
  const [whatsappConsentConfirmed, setWhatsappConsentConfirmed] =
    useState(false)

  const isTeacher = type === "TEACHER"
  const isStaff = type === "STAFF"
  const isStudent = type === "STUDENT"
  const isParent = type === "PARENT"
  const submitted = Boolean(submissionResult)

  const teacherLookup = useTeacherLookup(personSearch, isTeacher && !submitted)
  // Other staff must choose the SchoolOS access role first. The lookup then
  // returns only ADMINISTRATIVE, ACCOUNTING, SUPPORT and OTHER staff profiles.
  const staffLookup = useStaffLookup(
    personSearch,
    isStaff && Boolean(selectedRole) && !submitted,
  )
  const studentLookup = useStudentLookup(
    personSearch,
    isStudent && !submitted,
    {
      page: studentPage,
      limit: 50,
      ...(sectionFilter
        ? {
            classId: sectionFilter.classId,
            sectionId: sectionFilter.sectionId,
          }
        : {}),
    },
  )
  const parentLookup = useParentLookup(personSearch, isParent && !submitted)
  const roleLookup = useRoleLookup(roleSearch, isStaff && !submitted)
  const assignableStaffRoles = useMemo(
    () => (roleLookup.data?.data ?? []).filter(isAssignableStaffRole),
    [roleLookup.data],
  )

  const personLabel =
    type === "TEACHER"
      ? "Teacher"
      : type === "STUDENT"
        ? "Student"
        : type === "PARENT"
          ? "Parent"
          : "Other staff"

  const personOptions: LookupPerson[] = isTeacher
    ? (teacherLookup.data?.data ?? []).filter((person) => person.staffType === "TEACHER")
    : isStaff
      ? selectedRole
        ? (staffLookup.data?.data ?? []).filter(isNonTeachingStaff)
        : []
      : isStudent
        ? studentLookup.data?.data.items ?? []
        : parentLookup.data?.data ?? []

  const personLoading =
    (isTeacher && teacherLookup.isLoading) ||
    (isStaff && Boolean(selectedRole) && staffLookup.isLoading) ||
    (isStudent && studentLookup.isLoading) ||
    (isParent && parentLookup.isLoading)

  const studentPagination = isStudent
    ? studentLookup.data?.data.pagination
    : undefined

  const selectedList = Array.from(selectedPeople.values())

  const studentGroups = useMemo(() => {
    if (!isStudent) return [];

    type StudentGroup = {
      classId: string;
      sectionId: string;
      className: string;
      sectionName: string;
      levelName: string;
      label: string;
      levelOrder: number;
      classSequence: number | null;
      sectionSequence: number | null;
      people: StudentLookupPerson[];
    };

    const groups = new Map<string, StudentGroup>();

    for (const item of studentLookup.data?.data.items ?? []) {
      // The lookup is already scoped to the current academic context. Use its
      // first active enrollment as the student's current class placement.
      const enrollment = item.enrollments?.[0] as OrderedStudentEnrollment | undefined;
      const classId = enrollment?.classId ?? '';
      const sectionId = enrollment?.sectionId ?? '';
      const className = enrollment?.class?.name?.trim() || 'Class not assigned';
      const sectionName = enrollment?.section?.name?.trim() || 'Unassigned';
      const levelName = enrollment?.class?.level?.name?.trim() || 'Other levels';
      const levelCode = enrollment?.class?.level?.code ?? '';
      const key = classId && sectionId
        ? `${classId}:${sectionId}`
        : `unassigned:${levelName}:${className}:${sectionName}`;

      const existing = groups.get(key);
      if (existing) {
        existing.people.push(item);
        continue;
      }

      const configuredLevelSequence = getSequence(enrollment?.class?.level?.sequence);
      const group: StudentGroup = {
        classId,
        sectionId,
        className,
        sectionName,
        levelName,
        label: `${className} · ${sectionName}`,
        levelOrder: configuredLevelSequence ?? getFallbackLevelOrder(levelName, levelCode),
        classSequence: getSequence(enrollment?.class?.sequence),
        sectionSequence: getSequence(enrollment?.section?.sequence),
        people: [item],
      };
      groups.set(key, group);
    }

    const orderedGroups = Array.from(groups.values());

    for (const group of orderedGroups) {
      group.people.sort(compareStudentsInGroup);
    }

    orderedGroups.sort((left, right) => {
      return (
        left.levelOrder - right.levelOrder ||
        compareAcademicNumber(
          left.classSequence,
          right.classSequence,
          left.className,
          right.className,
        ) ||
        compareAcademicNumber(
          left.sectionSequence,
          right.sectionSequence,
          left.sectionName,
          right.sectionName,
        ) ||
        academicCollator.compare(left.label, right.label)
      );
    });

    return orderedGroups;
  }, [isStudent, studentLookup.data]);

  const selectablePeople = personOptions.filter((person) => {
    if (isStaff && !isNonTeachingStaff(person)) return false;
    const student = isStudent ? (person as StudentLookupPerson) : null;
    const pending = Boolean(student?.pendingInvitation);
    const missingEmail =
      notificationChannels.includes("EMAIL") && !person.email;
    const missingPhone =
      notificationChannels.includes("WHATSAPP") && !person.phone;

    return !pending && !missingEmail && !missingPhone;
  });

  const allVisibleSelected =
    selectablePeople.length > 0 &&
    selectablePeople.every((person) => selectedPeople.has(person.id));

  useEffect(() => {
    if (skipInitialTypeEffect.current) {
      skipInitialTypeEffect.current = false
      return
    }
    setSelectedPeople(new Map());
    setPersonSearch("");
    setStudentPage(1);
    setSectionFilter(null);
    setSelectedRole(null);
    setRoleSearch("");
    setError("");
    setSubmissionResult(null);
    setNotificationChannels(["EMAIL"]);
    setWhatsappConsentConfirmed(false);
  }, [type]);

  function toggleNotificationChannel(channel: "EMAIL" | "WHATSAPP") {
    if (channel === "EMAIL") {
      // Email is required because the one-time activation code is sent there.
      return;
    }

    setNotificationChannels((current) =>
      current.includes(channel)
        ? current.filter((item) => item !== channel)
        : [...current, channel],
    );
    setError("");
  }

  function handlePersonSearch(value: string) {
    setPersonSearch(value);
    setStudentPage(1);
  }

  function togglePerson(person: LookupPerson) {
    setError("");

    setSelectedPeople((current) => {
      const next = new Map(current);

      if (next.has(person.id)) {
        next.delete(person.id);
        return next;
      }

      if (next.size >= 100) {
        setError("You can select a maximum of 100 recipients at a time.");
        return current;
      }

      next.set(person.id, person);
      return next;
    });
  }

  function toggleVisiblePeople(people: LookupPerson[]) {
    const eligible = people.filter((person) => {
      const student = isStudent ? (person as StudentLookupPerson) : null;
      return (
        !student?.pendingInvitation &&
        (!notificationChannels.includes("EMAIL") || Boolean(person.email)) &&
        (!notificationChannels.includes("WHATSAPP") || Boolean(person.phone))
      );
    });

    const allSelected =
      eligible.length > 0 &&
      eligible.every((person) => selectedPeople.has(person.id));

    if (allSelected) {
      setSelectedPeople((current) => {
        const next = new Map(current);
        eligible.forEach((person) => next.delete(person.id));
        return next;
      });
      return;
    }

    const newPeople = eligible.filter((person) => !selectedPeople.has(person.id));
    if (selectedPeople.size + newPeople.length > 100) {
      setError(
        "The selection limit is 100. Remove some recipients before selecting more.",
      );
      return;
    }

    setSelectedPeople((current) => {
      const next = new Map(current);
      eligible.forEach((person) => next.set(person.id, person));
      return next;
    });
    setError("");
  }

  function removeSelectedPerson(id: string) {
    setSelectedPeople((current) => {
      const next = new Map(current);
      next.delete(id);
      return next;
    });
  }

  function viewSection(group: {
    classId: string;
    sectionId: string;
    label: string;
  }) {
    if (!group.classId || !group.sectionId) return;

    setSectionFilter(group);
    setStudentPage(1);
    setPersonSearch("");
  }

  async function selectEntireSection() {
    if (!sectionFilter) return;

    try {
      setSelectingEntireSection(true);
      setError("");

      // Fetch without the search text so "entire section" really means
      // every eligible student in that section, not only search matches.
      const firstResponse = await lookupStudents("", {
        page: 1,
        limit: 50,
        classId: sectionFilter.classId,
        sectionId: sectionFilter.sectionId,
      });

      const total = firstResponse.data.pagination.total;
      const totalPages = firstResponse.data.pagination.totalPages;

      if (total > 100) {
        setError(
          `This section has ${total} lookup records. The bulk invitation limit is 100 recipients, so select up to 100 students across the section pages.`,
        );
        return;
      }

      const remainingPages = Array.from(
        { length: Math.max(0, totalPages - 1) },
        (_, index) => index + 2,
      );

      const remainingResponses = await Promise.all(
        remainingPages.map((page) =>
          lookupStudents("", {
            page,
            limit: 50,
            classId: sectionFilter.classId,
            sectionId: sectionFilter.sectionId,
          }),
        ),
      );

      const sectionPeople = [
        ...firstResponse.data.items,
        ...remainingResponses.flatMap((response) => response.data.items),
      ];

      const eligiblePeople = sectionPeople.filter((person) => {
        if (person.pendingInvitation) return false;
        if (notificationChannels.includes("EMAIL") && !person.email) return false;
        if (notificationChannels.includes("WHATSAPP") && !person.phone) return false;
        return true;
      });

      const newPeople = eligiblePeople.filter(
        (person) => !selectedPeople.has(person.id),
      );

      if (selectedPeople.size + newPeople.length > 100) {
        setError(
          "Selecting this section would exceed the 100-recipient limit. Clear some recipients or select fewer students.",
        );
        return;
      }

      setSelectedPeople((current) => {
        const next = new Map(current);
        eligiblePeople.forEach((person) => next.set(person.id, person));
        return next;
      });

      const skipped = sectionPeople.length - eligiblePeople.length;
      if (skipped > 0) {
        setError(
          `${eligiblePeople.length} eligible students selected. ${skipped} were skipped because they already have a pending invitation or lack contact details for the selected delivery channels.`,
        );
      }
    } catch (selectionError) {
      setError(
        selectionError instanceof Error
          ? selectionError.message
          : "Unable to select all students in this section.",
      );
    } finally {
      setSelectingEntireSection(false);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (selectedPeople.size === 0) {
      setError(`Please select at least one ${personLabel.toLowerCase()}.`);
      return;
    }

    if (type === "STAFF" && (!selectedRole || !isAssignableStaffRole(selectedRole))) {
      setError("Please select an active, assignable school role for this staff invitation.");
      return;
    }

    if (notificationChannels.length === 0) {
      setError("Select at least one delivery channel.");
      return;
    }

    if (
      notificationChannels.includes("WHATSAPP") &&
      !whatsappConsentConfirmed
    ) {
      setError("Confirm that recipients have agreed to receive WhatsApp invitations.");
      return;
    }

    const chosen = Array.from(selectedPeople.values());

    if (type === "STAFF" && chosen.some((person) => !isNonTeachingStaff(person))) {
      setError("Other staff invitations can only include Administrative, Accounting, Support or Other staff profiles. Teachers must be invited from the Teachers category.");
      return;
    }

    const invalidRecipients = chosen.filter(
      (person) =>
        (notificationChannels.includes("EMAIL") && !person.email) ||
        (notificationChannels.includes("WHATSAPP") && !person.phone),
    );

    if (invalidRecipients.length > 0) {
      setError(
        `${invalidRecipients.length} selected recipient(s) do not have the contact details required by the selected delivery channels. Remove them or update their records.`,
      );
      return;
    }

    try {
      setLoading(true);
      setError("");

      const base = {
        type,
        ...(type === "STAFF" && selectedRole
          ? { roleId: selectedRole.id }
          : {}),
        notificationChannels,
        whatsappConsentConfirmed,
      };

      const payload: CreateInvitationInput =
        chosen.length === 1
          ? {
              ...base,
              targetId: chosen[0].id,
            }
          : {
              ...base,
              targetIds: chosen.map((person) => person.id),
            };

      const result = await createInvitation(payload);
      setSubmissionResult(result);
      await onCreated();
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Unable to create invitations.",
      );
    } finally {
      setLoading(false);
    }
  }

  const resultIsBulk =
    submissionResult !== null && "results" in submissionResult.data;

  const invitationPrintRecords = useMemo<InvitationPrintRecord[]>(() => {
    if (!submissionResult) return [];

    const toRecord = (
      invitation: {
        email: string;
        type: InvitationType;
        expiresAt: string;
        activationCode: string;
        firstName?: string;
        lastName?: string;
        roleName?: string;
        school: {
          name: string;
          logoUrl: string | null;
          primaryColor: string | null;
          secondaryColor: string | null;
        };
      },
      person?: LookupPerson,
      roleName?: string,
    ): InvitationPrintRecord => ({
      recipientName: `${invitation.firstName ?? person?.firstName ?? ''} ${invitation.lastName ?? person?.lastName ?? ''}`.trim() || invitation.email,
      email: invitation.email,
      type: invitation.type,
      roleName: invitation.roleName ?? roleName ?? getTypeLabel(invitation.type),
      activationCode: invitation.activationCode,
      expiresAt: invitation.expiresAt,
      schoolName: invitation.school.name,
      logoUrl: invitation.school.logoUrl,
      primaryColor: invitation.school.primaryColor,
      secondaryColor: invitation.school.secondaryColor,
      identifierLabel: invitation.type === 'STUDENT' ? 'Admission number' : 'Staff number',
      identifierValue: invitation.type === 'STUDENT'
        ? person?.admissionNumber
        : person?.staffNumber,
    });

    if ('results' in submissionResult.data) {
      return submissionResult.data.results.flatMap((result) => {
        if (result.status !== 'CREATED' || !result.invitation) return [];
        return [toRecord(
          result.invitation,
          selectedPeople.get(result.targetId),
        )];
      });
    }

    const single = submissionResult.data as SingleInvitationResult;
    const person = selectedPeople.values().next().value as LookupPerson | undefined;
    return [toRecord({
      email: single.invitation.email,
      type: single.invitation.type,
      expiresAt: single.invitation.expiresAt,
      activationCode: single.activationCode,
      firstName: person?.firstName,
      lastName: person?.lastName,
      roleName: single.invitation.role.name,
      school: single.invitation.school,
    }, person)];
  }, [submissionResult, selectedPeople]);

  return (
    <div className="fixed inset-0 z-50 flex items-stretch justify-center overflow-hidden bg-slate-950/55 p-0 backdrop-blur-[3px] sm:items-center sm:p-4">
      <div className="flex h-[100dvh] max-h-[100dvh] w-full max-w-4xl flex-col overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[0_28px_90px_rgba(15,23,42,0.28)] sm:h-auto sm:max-h-[92dvh] sm:rounded-[1.75rem]">
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-4 sm:px-6">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-[var(--color-text)] sm:text-xl">
              {submitted ? "Invitation results" : "Create invitations"}
            </h2>
            <p className="mt-1 max-w-xl text-xs leading-5 text-[var(--color-text-muted)] sm:text-sm">
              {submitted
                ? "Review the invitation creation results."
                : "Choose a recipient category, select one or more existing records, and send account invitations."}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-[var(--color-text-muted)] transition hover:bg-[var(--color-surface-muted)] disabled:opacity-50"
            aria-label="Close invitation dialog"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain px-4 py-4 pb-6 sm:px-6 sm:py-6">
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {submissionResult && (
              <div className="space-y-3">
                {invitationPrintRecords.length > 0 && (
                  <div className="flex flex-col gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm font-semibold text-[var(--color-text)]">
                        {invitationPrintRecords.length} invitation{invitationPrintRecords.length === 1 ? '' : 's'} ready
                      </p>
                      <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                        Preview individual letters or save all created invitations as one multi-page PDF.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openInvitationPrintPreview(invitationPrintRecords)}
                      className="shrink-0 rounded-lg bg-[var(--color-primary)] px-3 py-2 text-xs font-semibold text-[var(--color-primary-foreground)]"
                    >
                      Preview all / Save as PDF
                    </button>
                  </div>
                )}
                {resultIsBulk ? (
                  <>
                    <div className="grid grid-cols-3 gap-2">
                      <ResultCount
                        label="Selected"
                        value={(submissionResult.data as { total: number }).total}
                      />
                      <ResultCount
                        label="Created"
                        value={(submissionResult.data as { created: number }).created}
                      />
                      <ResultCount
                        label="Failed"
                        value={(submissionResult.data as { failed: number }).failed}
                      />
                    </div>

                    <div className="max-h-[38vh] overflow-y-auto rounded-2xl border border-[var(--color-border)] sm:max-h-72">
                      {(submissionResult.data as {
                        results: BulkInvitationRecipientResult[];
                      }).results.map((item) => {
                        const person = selectedPeople.get(item.targetId);
                        const personName = person
                          ? `${person.firstName} ${person.lastName}`
                          : item.invitation?.email ?? item.targetId;

                        return (
                          <div
                            key={item.targetId}
                            className="flex items-start justify-between gap-3 border-b border-[var(--color-border)] px-4 py-3 last:border-0"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-[var(--color-text)]">
                                {personName}
                              </p>
                              {item.error && (
                                <p className="mt-1 text-xs text-red-600">
                                  {item.error}
                                </p>
                              )}
                              {item.status === 'CREATED' && item.invitation?.activationCode && (
                                <div className="mt-2 flex flex-wrap items-center gap-2">
                                  <span className="rounded-md bg-[var(--color-surface-muted)] px-2 py-1 font-mono text-xs font-bold tracking-wider text-[var(--color-text)]">
                                    {item.invitation.activationCode}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const record = invitationPrintRecords.find((entry) => entry.email === item.invitation?.email);
                                      if (record) openInvitationPrintPreview([record]);
                                    }}
                                    className="text-xs font-semibold text-[var(--color-primary)] underline underline-offset-2"
                                  >
                                    Preview / PDF
                                  </button>
                                </div>
                              )}
                            </div>
                            <span
                              className={[
                                "shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold",
                                item.status === "CREATED"
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-red-50 text-red-700",
                              ].join(" ")}
                            >
                              {item.status === "CREATED" ? "Created" : "Failed"}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </>
                ) : (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-4 text-sm text-emerald-800">
                    <p>Invitation created successfully for {(submissionResult.data as SingleInvitationResult).invitation.email}.</p>
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <span className="rounded-lg border border-emerald-200 bg-white px-3 py-2 font-mono text-sm font-bold tracking-wider text-emerald-900">
                        {(submissionResult.data as SingleInvitationResult).activationCode}
                      </span>
                      <button
                        type="button"
                        onClick={() => openInvitationPrintPreview(invitationPrintRecords)}
                        className="text-xs font-semibold underline underline-offset-2"
                      >
                        Preview / Save as PDF
                      </button>
                    </div>
                    <p className="mt-2 text-xs text-emerald-700">This code is shown only now. Keep a copy of the invitation PDF before closing this dialog.</p>
                  </div>
                )}
              </div>
            )}

            {!submitted && (
              <>
                <div>
                  <label
                    htmlFor="invitation-type"
                    className="mb-2 block text-sm font-semibold text-[var(--color-text)]"
                  >
                    Recipient category
                  </label>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {(
                      [
                        ["TEACHER", "Teachers"],
                        ["STUDENT", "Students"],
                        ["PARENT", "Parents"],
                        ["STAFF", "Other staff"],
                      ] as const
                    ).map(([value, label]) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setType(value)}
                        disabled={loading}
                        className={[
                          "min-h-11 rounded-xl border px-3 py-3 text-xs font-semibold transition duration-200 motion-reduce:transition-none sm:text-sm",
                          type === value
                            ? "border-[var(--color-primary)] bg-[var(--color-primary)]/10 text-[var(--color-primary)]"
                            : "border-[var(--color-border)] text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)]",
                        ].join(" ")}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {isStaff && (
                  <div>
                    <label
                      htmlFor="invitation-role-search"
                      className="mb-2 block text-sm font-medium text-[var(--color-text)]"
                    >
                      SchoolOS role
                    </label>
                    <p className="mb-3 text-xs leading-5 text-[var(--color-text-muted)]">
                      Choose one of this school's active roles. Then select an existing non-teaching staff profile. The selected role will be assigned when that person activates their SchoolOS account.
                    </p>
                    <input
                      id="invitation-role-search"
                      value={roleSearch}
                      onChange={(event) => setRoleSearch(event.target.value)}
                      placeholder="Search role..."
                      disabled={loading}
                      className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)]"
                    />

                    <div className="mt-2 max-h-40 overflow-y-auto rounded-xl border border-[var(--color-border)]">
                      {roleLookup.isLoading ? (
                        <div className="px-4 py-3 text-sm text-[var(--color-text-muted)]">
                          Loading roles...
                        </div>
                      ) : roleLookup.isError ? (
                        <div className="px-4 py-3 text-sm text-red-600">
                          Active school roles could not be loaded. Close and reopen this dialog, then try again.
                        </div>
                      ) : assignableStaffRoles.length === 0 ? (
                        <div className="px-4 py-3 text-sm text-[var(--color-text-muted)]">
                          No active, assignable school roles are available. Check the school's Roles and Permissions settings.
                        </div>
                      ) : (
                        assignableStaffRoles.map((role) => (
                          <button
                            key={role.id}
                            type="button"
                            onClick={() => {
                              if (selectedRole?.id !== role.id) {
                                setSelectedPeople(new Map())
                                setPersonSearch("")
                              }
                              setSelectedRole(role)
                              setError("")
                            }}
                            disabled={loading}
                            className={[
                              "block w-full border-b border-[var(--color-border)] px-4 py-3 text-left last:border-0 hover:bg-[var(--color-surface-muted)]",
                              selectedRole?.id === role.id
                                ? "bg-[var(--color-surface-muted)]"
                                : "",
                            ].join(" ")}
                          >
                            <span className="block text-sm font-medium text-[var(--color-text)]">
                              {role.name}
                            </span>
                            {role.description && (
                              <span className="mt-1 block text-xs text-[var(--color-text-muted)]">
                                {role.description}
                              </span>
                            )}
                          </button>
                        ))
                      )}
                    </div>

                    {selectedRole && (
                      <p className="mt-2 text-xs text-[var(--color-text-muted)]">
                        Selected role: {selectedRole.name}
                      </p>
                    )}
                  </div>
                )}

                <section className="space-y-3">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <label
                        htmlFor="invitation-person-search"
                        className="mb-2 block text-sm font-semibold text-[var(--color-text)]"
                      >
                        Find {personLabel.toLowerCase()}
                      </label>
                      <div className="relative">
                        <Search
                          size={16}
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-subtle)]"
                        />
                        <input
                          id="invitation-person-search"
                          value={personSearch}
                          onChange={(event) =>
                            handlePersonSearch(event.target.value)
                          }
                          placeholder={
                            isStaff && !selectedRole
                              ? "Select a SchoolOS role first..."
                              : `Search by name, email or ${isStudent ? "admission number" : "record number"}...`
                          }
                          disabled={loading || selectingEntireSection || (isStaff && !selectedRole)}
                          className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] py-3 pl-9 pr-4 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)]"
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleVisiblePeople(personOptions)}
                      disabled={loading || selectablePeople.length === 0 || (isStaff && !selectedRole)}
                      className="min-h-11 w-full shrink-0 rounded-xl border border-[var(--color-border)] px-3 py-3 text-xs font-semibold text-[var(--color-text)] transition duration-200 hover:border-[var(--color-primary)]/40 hover:bg-[var(--color-surface-muted)] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                    >
                      {allVisibleSelected
                        ? "Clear visible"
                        : `Select visible (${selectablePeople.length})`}
                    </button>
                  </div>

                  {isStudent && sectionFilter && (
                    <div className="space-y-2 rounded-xl bg-[var(--color-surface-muted)] px-3 py-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-medium text-[var(--color-text)]">
                          Showing: {sectionFilter.label}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setSectionFilter(null);
                            setStudentPage(1);
                          }}
                          className="text-xs font-semibold text-[var(--color-primary)]"
                        >
                          Clear section filter
                        </button>
                      </div>
                      {studentPagination && (
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-xs text-[var(--color-text-muted)]">
                            {studentPagination.total} matching student(s) in this section.
                          </p>
                          <button
                            type="button"
                            onClick={() => void selectEntireSection()}
                            disabled={
                              selectingEntireSection ||
                              studentPagination.total === 0 ||
                              studentPagination.total > 100
                            }
                            className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-xs font-semibold text-[var(--color-text)] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {selectingEntireSection
                              ? "Selecting section..."
                              : studentPagination.total > 100
                                ? "Section exceeds 100-recipient limit"
                                : `Select entire section (${studentPagination.total})`}
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {personLoading ? (
                    <div className="space-y-2 rounded-xl border border-[var(--color-border)] p-4">
                      {[1, 2, 3].map((item) => (
                        <div
                          key={item}
                          className="h-14 animate-pulse rounded-lg bg-[var(--color-surface-muted)]"
                        />
                      ))}
                    </div>
                  ) : isStaff && !selectedRole ? (
                    <div className="rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface-muted)]/50 px-4 py-8 text-center sm:py-10">
                      <Users
                        size={23}
                        className="mx-auto text-[var(--color-text-subtle)]"
                      />
                      <p className="mt-3 text-sm font-semibold text-[var(--color-text)]">
                        Select a SchoolOS role to continue
                      </p>
                      <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-[var(--color-text-muted)]">
                        Choose an active role above. SchoolOS will then show eligible staff profiles (Administrative, Accounting, Support or Other).
                      </p>
                    </div>
                  ) : personOptions.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface-muted)]/50 px-4 py-8 text-center sm:py-10">
                      <Users
                        size={23}
                        className="mx-auto text-[var(--color-text-subtle)]"
                      />
                      <p className="mt-3 text-sm font-semibold text-[var(--color-text)]">
                        {isStaff
                          ? personSearch.trim()
                            ? "No matching non-teaching staff found"
                            : `No eligible non-teaching staff profiles are registered for invitation`
                          : `No eligible ${personLabel.toLowerCase()} found`}
                      </p>
                      <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-[var(--color-text-muted)]">
                        {isStaff
                          ? "Register the person under Staff with the correct non-teaching staff category (Administrative, Accounting, Support or Other), an active status and an email address. Profiles with an existing SchoolOS account or pending invitation are not eligible. Teacher profiles remain under Teachers."
                          : "Try another search or check that the school record has the required contact details."}
                      </p>
                    </div>
                  ) : isStudent ? (
                    <div className="space-y-3">
                      {studentGroups.map((group, groupIndex) => {
                        const groupSelectable = group.people.filter((person) =>
                          !person.pendingInvitation &&
                          (!notificationChannels.includes("EMAIL") || Boolean(person.email)) &&
                          (!notificationChannels.includes("WHATSAPP") || Boolean(person.phone))
                        );
                        const groupAllSelected =
                          groupSelectable.length > 0 &&
                          groupSelectable.every((person) => selectedPeople.has(person.id));
                        const groupSelectedCount = group.people.filter((person) =>
                          selectedPeople.has(person.id)
                        ).length;

                        return (
                          <section
                            key={`${group.classId}:${group.sectionId}:${group.label}`}
                            className="group overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[0_4px_18px_rgba(15,23,42,0.035)] transition duration-200 hover:border-[var(--color-primary)]/25 hover:shadow-[0_9px_26px_rgba(15,23,42,0.065)] motion-reduce:transition-none"
                          >
                            <div className="flex flex-col gap-3 border-b border-[var(--color-border)] bg-[var(--color-surface-muted)]/75 px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-4">
                              <div className="flex min-w-0 items-start gap-3">
                                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-xs font-bold tabular-nums text-[var(--color-primary)] shadow-sm">
                                  {String(groupIndex + 1).padStart(2, "0")}
                                </div>
                                <div className="min-w-0">
                                  <div className="mb-1 flex flex-wrap items-center gap-2">
                                    <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--color-text-subtle)]">
                                      {group.levelName}
                                    </span>
                                    <span className="h-1 w-1 rounded-full bg-[var(--color-text-subtle)]/60" />
                                    <span className="text-[10px] font-medium text-[var(--color-text-muted)]">
                                      {group.people.length} visible student{group.people.length === 1 ? "" : "s"}
                                    </span>
                                  </div>
                                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                                    <h3 className="truncate text-sm font-bold tracking-tight text-[var(--color-text)] sm:text-[15px]">
                                      {group.className}
                                    </h3>
                                    <span className="inline-flex items-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 text-[10px] font-semibold text-[var(--color-text-muted)]">
                                      Section {group.sectionName}
                                    </span>
                                  </div>
                                  {groupSelectedCount > 0 && (
                                    <p className="mt-1 text-[11px] font-medium text-[var(--color-primary)]">
                                      {groupSelectedCount} selected in this section
                                    </p>
                                  )}
                                </div>
                              </div>

                              <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:justify-end">
                                {group.classId && group.sectionId && !sectionFilter && (
                                  <button
                                    type="button"
                                    onClick={() => viewSection(group)}
                                    className="min-h-9 flex-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-[11px] font-semibold text-[var(--color-text-muted)] transition hover:border-[var(--color-primary)]/40 hover:text-[var(--color-primary)] sm:flex-none"
                                  >
                                    View section
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => toggleVisiblePeople(group.people)}
                                  disabled={groupSelectable.length === 0}
                                  className="min-h-9 flex-1 rounded-lg bg-[var(--color-primary)] px-3 py-2 text-[11px] font-semibold text-[var(--color-primary-foreground)] shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45 sm:flex-none"
                                >
                                  {groupAllSelected ? "Clear section selection" : `Select section (${groupSelectable.length})`}
                                </button>
                              </div>
                            </div>

                            <div className="divide-y divide-[var(--color-border)]">
                              {group.people.map((person) => (
                                <RecipientRow
                                  key={person.id}
                                  person={person}
                                  selected={selectedPeople.has(person.id)}
                                  disabled={
                                    Boolean(person.pendingInvitation) ||
                                    (notificationChannels.includes("EMAIL") && !person.email) ||
                                    (notificationChannels.includes("WHATSAPP") && !person.phone)
                                  }
                                  pending={Boolean(person.pendingInvitation)}
                                  secondaryText={person.admissionNumber ?? undefined}
                                  onToggle={() => togglePerson(person)}
                                />
                              ))}
                            </div>
                          </section>
                        );
                      })}

                      {studentPagination && studentPagination.totalPages > 1 && (
                        <div className="flex flex-col gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-4">
                          <p className="text-xs text-[var(--color-text-muted)]">
                            Page {studentPagination.page} of{" "}
                            {studentPagination.totalPages} ·{" "}
                            {studentPagination.total} eligible students
                          </p>
                          <div className="grid grid-cols-2 gap-2 sm:flex">
                            <button
                              type="button"
                              onClick={() =>
                                setStudentPage((current) => Math.max(1, current - 1))
                              }
                              disabled={studentPage <= 1 || loading}
                              className="min-h-10 rounded-lg border border-[var(--color-border)] px-4 py-2 text-xs font-semibold transition hover:bg-[var(--color-surface-muted)] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              Previous
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setStudentPage((current) =>
                                  Math.min(
                                    studentPagination.totalPages,
                                    current + 1,
                                  ),
                                )
                              }
                              disabled={
                                studentPage >= studentPagination.totalPages ||
                                loading
                              }
                              className="min-h-10 rounded-lg border border-[var(--color-border)] px-4 py-2 text-xs font-semibold transition hover:bg-[var(--color-surface-muted)] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              Next
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="overflow-hidden rounded-xl border border-[var(--color-border)]">
                      <div className="divide-y divide-[var(--color-border)]">
                        {personOptions.map((person) => (
                          <RecipientRow
                            key={person.id}
                            person={person}
                            selected={selectedPeople.has(person.id)}
                            disabled={
                              (notificationChannels.includes("EMAIL") &&
                                !person.email) ||
                              (notificationChannels.includes("WHATSAPP") &&
                                !person.phone)
                            }
                            onToggle={() => togglePerson(person)}
                            secondaryText={[
                              person.staffNumber,
                              person.staffType
                                ? person.staffType.charAt(0) + person.staffType.slice(1).toLowerCase()
                                : undefined,
                            ].filter(Boolean).join(" · ") || person.admissionNumber || undefined}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-[var(--color-text-muted)]">
                      {selectedPeople.size} of 100 recipients selected. Your selection stays when you change student pages.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSelectedPeople(new Map())}
                      disabled={selectedPeople.size === 0}
                      className="text-xs font-semibold text-red-600 disabled:opacity-40"
                    >
                      Clear selection
                    </button>
                  </div>

                  {selectedList.length > 0 && (
                    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 sm:p-4">
                      <p className="mb-2 text-xs font-semibold text-[var(--color-text)]">
                        Selected recipients
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {selectedList.map((person) => (
                          <span
                            key={person.id}
                            className="inline-flex min-w-0 max-w-full items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface-muted)] py-1 pl-3 pr-1 text-xs text-[var(--color-text)]"
                          >
                            <span className="max-w-[180px] truncate">
                              {person.firstName} {person.lastName}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeSelectedPerson(person.id)}
                              className="grid h-6 w-6 shrink-0 place-items-center rounded-full hover:bg-[var(--color-border)]"
                              aria-label={`Remove ${person.firstName} ${person.lastName}`}
                            >
                              <X size={13} />
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </section>

                <section className="space-y-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 sm:p-4">
                  <div>
                    <h3 className="text-sm font-semibold text-[var(--color-text)]">
                      Delivery channels
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">
                      Each selected recipient must have the contact details required by the selected channels.
                    </p>
                  </div>

                  <label className="flex cursor-not-allowed items-start gap-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-3">
                    <input
                      type="checkbox"
                      checked={notificationChannels.includes("EMAIL")}
                      disabled
                      className="mt-0.5 h-4 w-4 accent-[var(--color-primary)]"
                    />
                    <span>
                      <span className="block text-sm font-medium text-[var(--color-text)]">
                        Email <span className="text-xs font-semibold text-[var(--color-primary)]">(Required)</span>
                      </span>
                      <span className="mt-0.5 block text-xs text-[var(--color-text-muted)]">
                        Send the secure link and one-time activation code to each registered email address.
                      </span>
                    </span>
                  </label>

                  <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-[var(--color-border)] p-3">
                    <input
                      type="checkbox"
                      checked={notificationChannels.includes("WHATSAPP")}
                      onChange={() => toggleNotificationChannel("WHATSAPP")}
                      disabled={loading}
                      className="mt-0.5 h-4 w-4 accent-[var(--color-primary)]"
                    />
                    <span>
                      <span className="block text-sm font-medium text-[var(--color-text)]">
                        WhatsApp
                      </span>
                      <span className="mt-0.5 block text-xs text-[var(--color-text-muted)]">
                        Send the activation link to each registered phone number.
                      </span>
                    </span>
                  </label>

                  {notificationChannels.includes("WHATSAPP") && (
                    <label className="flex cursor-pointer items-start gap-2 rounded-lg bg-[var(--color-surface-muted)] p-3">
                      <input
                        type="checkbox"
                        checked={whatsappConsentConfirmed}
                        onChange={(event) =>
                          setWhatsappConsentConfirmed(event.target.checked)
                        }
                        disabled={loading}
                        className="mt-0.5 h-4 w-4 accent-[var(--color-primary)]"
                      />
                      <span className="text-xs leading-5 text-[var(--color-text-muted)]">
                        I confirm that the selected recipients have already agreed to receive WhatsApp account-invitation messages from this school.
                      </span>
                    </label>
                  )}

                  {notificationChannels.length === 0 && (
                    <p className="text-xs font-medium text-red-600">
                      Select at least one delivery channel.
                    </p>
                  )}
                </section>
              </>
            )}
          </div>

          <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 pb-[max(0.85rem,env(safe-area-inset-bottom))] sm:flex-row sm:justify-end sm:px-6 sm:py-4">
            {submitted ? (
              <button
                type="button"
                onClick={onClose}
                className="min-h-11 w-full rounded-xl bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--color-primary-foreground)] shadow-sm transition hover:opacity-90 sm:w-auto"
              >
                Done
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onClose}
                  disabled={loading}
                  className="min-h-11 w-full rounded-xl border border-[var(--color-border)] px-4 py-2.5 text-sm font-semibold text-[var(--color-text)] transition hover:bg-[var(--color-surface-muted)] disabled:opacity-50 sm:w-auto"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    loading ||
                    selectedPeople.size === 0 ||
                    notificationChannels.length === 0 ||
                    (notificationChannels.includes("WHATSAPP") &&
                      !whatsappConsentConfirmed) ||
                    (type === "STAFF" && !selectedRole)
                  }
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--color-primary-foreground)] shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  <MailPlus size={16} />
                  {loading
                    ? "Creating invitations..."
                    : `Send ${selectedPeople.size} invitation${selectedPeople.size === 1 ? "" : "s"}`}
                </button>
              </>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

function RecipientRow({
  person,
  selected,
  disabled = false,
  pending = false,
  secondaryText,
  placement,
  onToggle,
}: {
  person: LookupPerson;
  selected: boolean;
  disabled?: boolean;
  pending?: boolean;
  secondaryText?: string;
  placement?: string;
  onToggle: () => void;
}) {
  const fullName = [person.firstName, person.middleName, person.lastName]
    .filter(Boolean)
    .join(" ");
  const initials = `${person.firstName?.[0] ?? ""}${person.lastName?.[0] ?? ""}`.toUpperCase();

  return (
    <label
      className={[
        "group/recipient flex min-w-0 items-start gap-3 border-l-[3px] px-3 py-3 transition-colors duration-150 sm:items-center sm:px-4",
        selected
          ? "border-l-[var(--color-primary)] bg-[var(--color-primary)]/[0.055]"
          : "border-l-transparent bg-[var(--color-surface)]",
        disabled
          ? "cursor-not-allowed opacity-55"
          : "cursor-pointer hover:bg-[var(--color-surface-muted)]/75",
        "motion-reduce:transition-none",
      ].join(" ")}
    >
      <input
        type="checkbox"
        checked={selected}
        onChange={onToggle}
        disabled={disabled}
        aria-label={`${selected ? "Deselect" : "Select"} ${fullName}`}
        className="mt-1 h-[18px] w-[18px] shrink-0 rounded border-[var(--color-border)] accent-[var(--color-primary)] sm:mt-0"
      />

      <span className={[
        "grid h-9 w-9 shrink-0 place-items-center rounded-xl text-[11px] font-bold transition-colors",
        selected
          ? "bg-[var(--color-primary)] text-[var(--color-primary-foreground)]"
          : "bg-[var(--color-surface-muted)] text-[var(--color-text-muted)] group-hover/recipient:bg-[var(--color-border)]",
      ].join(" ")}>
        {initials || <Users size={15} />}
      </span>

      <span className="min-w-0 flex-1">
        <span className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="min-w-0 break-words text-[13px] font-semibold leading-5 text-[var(--color-text)] sm:text-sm">
            {fullName}
          </span>
          {pending && (
            <span className="inline-flex shrink-0 items-center rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[9px] font-bold text-amber-800">
              Pending invitation
            </span>
          )}
          {selected && !pending && (
            <span className="inline-flex shrink-0 items-center rounded-full bg-[var(--color-primary)]/10 px-2 py-0.5 text-[9px] font-bold text-[var(--color-primary)]">
              Selected
            </span>
          )}
        </span>

        <span className="mt-0.5 flex min-w-0 flex-col gap-0.5 text-[11px] leading-4 text-[var(--color-text-muted)] sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-2">
          <span className="break-all sm:truncate">{person.email ?? "No email address"}</span>
          {secondaryText && (
            <span className="font-medium text-[var(--color-text-subtle)]">
              <span className="hidden sm:inline">· </span>{secondaryText}
            </span>
          )}
        </span>

        {placement && (
          <span className="mt-1 block text-[10px] text-[var(--color-text-subtle)]">
            {placement}
          </span>
        )}

        {disabled && !pending && (
          <span className="mt-1 block text-[10px] font-medium leading-4 text-amber-700">
            Missing contact detail for the selected delivery channel
          </span>
        )}
      </span>

      <span className="hidden shrink-0 text-[10px] font-semibold text-[var(--color-primary)] sm:block">
        {selected ? "Added" : ""}
      </span>
    </label>
  );
}

function ResultCount({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-xl border border-[var(--color-border)] p-3">
      <p className="text-[11px] text-[var(--color-text-muted)]">{label}</p>
      <p className="mt-1 text-xl font-bold tabular-nums text-[var(--color-text)]">
        {value}
      </p>
    </div>
  );
}
