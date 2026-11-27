// import { useEffect, useMemo, useState } from 'react'

// import {
//   MailPlus,
//   Search,
//   UserPlus,
//   X,
//   Clock3,
//   CheckCircle2,
//   XCircle,
//   Users,
// } from 'lucide-react'

// import {
//   cancelInvitation,
//   createInvitation,
//   getInvitations,
//   type Invitation,
//   type InvitationType,
// } from '../api/invitations.api'

// import {
//   useParentLookup,
//   useRoleLookup,
//   useStaffLookup,
//   useStudentLookup,
//   useTeacherLookup,
// } from '../api/useInvitationLookups'

// import PersonSelect from '../../../components/forms/PersonSelect'
// import type { PersonSelectOption } from '../../../components/forms/PersonSelect'

// interface PersonOption {
//   id: string
//   firstName: string
//   lastName: string
//   email?: string | null
// }

// type Filter =
//   | 'ALL'
//   | 'PENDING'
//   | 'ACCEPTED'
//   | 'CANCELLED'
//   | 'EXPIRED'

// function getInvitationPerson(
//   invitation: Invitation,
// ): PersonOption | null {
//   if (invitation.staff) {
//     return {
//       ...invitation.staff,
//     }
//   }

//   if (invitation.student) {
//     return {
//       ...invitation.student,
//     }
//   }

//   if (invitation.parent) {
//     return {
//       ...invitation.parent,
//     }
//   }

//   return null
// }

// function getTypeLabel(type: InvitationType) {
//   switch (type) {
//     case 'TEACHER':
//       return 'Teacher'

//     case 'STUDENT':
//       return 'Student'

//     case 'PARENT':
//       return 'Parent'

//     case 'STAFF':
//       return 'Staff'

//     default:
//       return type
//   }
// }

// function getStatusLabel(
//   status: Invitation['status'],
// ) {
//   switch (status) {
//     case 'PENDING':
//       return 'Pending'

//     case 'ACCEPTED':
//       return 'Accepted'

//     case 'CANCELLED':
//       return 'Cancelled'

//     case 'EXPIRED':
//       return 'Expired'

//     default:
//       return status
//   }
// }

// function getStatusClasses(
//   status: Invitation['status'],
// ) {
//   switch (status) {
//     case 'PENDING':
//       return 'bg-amber-50 text-amber-700 border-amber-200'

//     case 'ACCEPTED':
//       return 'bg-emerald-50 text-emerald-700 border-emerald-200'

//     case 'CANCELLED':
//       return 'bg-slate-100 text-slate-600 border-slate-200'

//     case 'EXPIRED':
//       return 'bg-red-50 text-red-700 border-red-200'

//     default:
//       return 'bg-slate-100 text-slate-600 border-slate-200'
//   }
// }

// function getStatusIcon(
//   status: Invitation['status'],
// ) {
//   switch (status) {
//     case 'PENDING':
//       return Clock3

//     case 'ACCEPTED':
//       return CheckCircle2

//     case 'CANCELLED':
//       return XCircle

//     case 'EXPIRED':
//       return XCircle

//     default:
//       return Clock3
//   }
// }

// function formatDate(value: string) {
//   return new Intl.DateTimeFormat('en-NG', {
//     day: 'numeric',
//     month: 'short',
//     year: 'numeric',
//   }).format(new Date(value))
// }

// export default function InvitationsPage() {
//   const [invitations, setInvitations] = useState<
//     Invitation[]
//   >([])

//   const [loading, setLoading] = useState(true)

//   const [error, setError] = useState('')

//   const [search, setSearch] = useState('')

//   const [filter, setFilter] =
//     useState<Filter>('ALL')

//   const [showCreate, setShowCreate] =
//     useState(false)

//   const [refreshing, setRefreshing] =
//     useState(false)

//   async function loadInvitations() {
//     try {
//       setError('')

//       const response = await getInvitations()

//       setInvitations(response.data)
//     } catch (error) {
//       setError(
//         error instanceof Error
//           ? error.message
//           : 'Unable to load invitations.',
//       )
//     } finally {
//       setLoading(false)
//       setRefreshing(false)
//     }
//   }

//   useEffect(() => {
//     void loadInvitations()
//   }, [])

//   const filteredInvitations = useMemo(() => {
//     const query = search.trim().toLowerCase()

//     return invitations.filter((invitation) => {
//       if (
//         filter !== 'ALL' &&
//         invitation.status !== filter
//       ) {
//         return false
//       }

//       if (!query) {
//         return true
//       }

//       const person =
//         getInvitationPerson(invitation)

//       const fullName = person
//         ? `${person.firstName} ${person.lastName}`
//         : ''

//       return (
//         invitation.email
//           .toLowerCase()
//           .includes(query) ||
//         fullName.toLowerCase().includes(query) ||
//         invitation.role.name
//           .toLowerCase()
//           .includes(query) ||
//         getTypeLabel(invitation.type)
//           .toLowerCase()
//           .includes(query)
//       )
//     })
//   }, [invitations, search, filter])

//   const counts = useMemo(
//     () => ({
//       all: invitations.length,

//       pending: invitations.filter(
//         (item) => item.status === 'PENDING',
//       ).length,

//       accepted: invitations.filter(
//         (item) => item.status === 'ACCEPTED',
//       ).length,

//       cancelled: invitations.filter(
//         (item) => item.status === 'CANCELLED',
//       ).length,

//       expired: invitations.filter(
//         (item) => item.status === 'EXPIRED',
//       ).length,
//     }),
//     [invitations],
//   )

//   async function handleCancel(
//     invitation: Invitation,
//   ) {
//     const confirmed = window.confirm(
//       `Cancel the invitation for ${invitation.email}?`,
//     )

//     if (!confirmed) {
//       return
//     }

//     try {
//       setError('')

//       await cancelInvitation(invitation.id)

//       setInvitations((current) =>
//         current.map((item) =>
//           item.id === invitation.id
//             ? {
//                 ...item,
//                 status: 'CANCELLED',
//               }
//             : item,
//         ),
//       )
//     } catch (error) {
//       setError(
//         error instanceof Error
//           ? error.message
//           : 'Unable to cancel invitation.',
//       )
//     }
//   }

//   async function handleCreated() {
//     setShowCreate(false)
//     setRefreshing(true)

//     await loadInvitations()
//   }

//   return (
//     <div className="space-y-6">
//       {/* Header */}

//       <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
//         <div>
//           <div className="flex items-center gap-3">
//             <div className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--color-primary)] text-[var(--color-primary-foreground)]">
//               <MailPlus size={19} />
//             </div>

//             <div>
//               <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text)]">
//                 Invitations
//               </h1>

//               <p className="mt-1 text-sm text-[var(--color-text-muted)]">
//                 Invite people to activate their
//                 SchoolOS accounts.
//               </p>
//             </div>
//           </div>
//         </div>

//         <button
//           type="button"
//           onClick={() => setShowCreate(true)}
//           className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--color-primary-foreground)] shadow-sm transition hover:opacity-90"
//         >
//           <UserPlus size={17} />
//           New invitation
//         </button>
//       </div>

//       {/* Error */}

//       {error && (
//         <div className="flex items-start justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
//           <span>{error}</span>

//           <button
//             type="button"
//             onClick={() => setError('')}
//             className="shrink-0"
//           >
//             <X size={17} />
//           </button>
//         </div>
//       )}

//       {/* Summary cards */}

//       <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
//         <SummaryCard
//           label="Total invitations"
//           value={counts.all}
//           icon={Users}
//         />

//         <SummaryCard
//           label="Pending"
//           value={counts.pending}
//           icon={Clock3}
//         />

//         <SummaryCard
//           label="Accepted"
//           value={counts.accepted}
//           icon={CheckCircle2}
//         />

//         <SummaryCard
//           label="Expired / cancelled"
//           value={
//             counts.expired + counts.cancelled
//           }
//           icon={XCircle}
//         />
//       </div>

//       {/* Main card */}

//       <div className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
//         {/* Toolbar */}

//         <div className="flex flex-col gap-4 border-b border-[var(--color-border)] p-4 lg:flex-row lg:items-center lg:justify-between">
//           <div className="relative w-full lg:max-w-sm">
//             <Search
//               size={17}
//               className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-subtle)]"
//             />

//             <input
//               value={search}
//               onChange={(event) =>
//                 setSearch(event.target.value)
//               }
//               placeholder="Search invitations..."
//               className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] py-2.5 pl-10 pr-4 text-sm text-[var(--color-text)] outline-none transition placeholder:text-[var(--color-text-subtle)] focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/10"
//             />
//           </div>

//           <div className="flex gap-1 overflow-x-auto rounded-xl bg-[var(--color-surface-muted)] p-1">
//             <FilterButton
//               label="All"
//               count={counts.all}
//               active={filter === 'ALL'}
//               onClick={() => setFilter('ALL')}
//             />

//             <FilterButton
//               label="Pending"
//               count={counts.pending}
//               active={filter === 'PENDING'}
//               onClick={() =>
//                 setFilter('PENDING')
//               }
//             />

//             <FilterButton
//               label="Accepted"
//               count={counts.accepted}
//               active={filter === 'ACCEPTED'}
//               onClick={() =>
//                 setFilter('ACCEPTED')
//               }
//             />

//             <FilterButton
//               label="Cancelled"
//               count={counts.cancelled}
//               active={filter === 'CANCELLED'}
//               onClick={() =>
//                 setFilter('CANCELLED')
//               }
//             />

//             <FilterButton
//               label="Expired"
//               count={counts.expired}
//               active={filter === 'EXPIRED'}
//               onClick={() =>
//                 setFilter('EXPIRED')
//               }
//             />
//           </div>
//         </div>

//         {/* Loading */}

//         {loading ? (
//           <div className="space-y-4 p-6">
//             {Array.from({ length: 5 }).map(
//               (_, index) => (
//                 <div
//                   key={index}
//                   className="h-12 animate-pulse rounded-xl bg-[var(--color-surface-muted)]"
//                 />
//               ),
//             )}
//           </div>
//         ) : filteredInvitations.length ===
//           0 ? (
//           <div className="px-6 py-16 text-center">
//             <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]">
//               <MailPlus size={20} />
//             </div>

//             <h3 className="mt-4 text-sm font-semibold text-[var(--color-text)]">
//               No invitations found
//             </h3>

//             <p className="mx-auto mt-1 max-w-sm text-sm text-[var(--color-text-muted)]">
//               {search || filter !== 'ALL'
//                 ? 'Try changing your search or filter.'
//                 : 'Create your first invitation to get someone started with SchoolOS.'}
//             </p>

//             {!search && filter === 'ALL' && (
//               <button
//                 type="button"
//                 onClick={() =>
//                   setShowCreate(true)
//                 }
//                 className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--color-primary-foreground)]"
//               >
//                 <UserPlus size={17} />
//                 New invitation
//               </button>
//             )}
//           </div>
//         ) : (
//           <>
//             {/* Desktop table */}

//             <div className="hidden overflow-x-auto md:block">
//               <table className="w-full text-left">
//                 <thead>
//                   <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface-muted)]">
//                     <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-subtle)]">
//                       Person
//                     </th>

//                     <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-subtle)]">
//                       Type
//                     </th>

//                     <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-subtle)]">
//                       Role
//                     </th>

//                     <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-subtle)]">
//                       Status
//                     </th>

//                     <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-subtle)]">
//                       Expires
//                     </th>

//                     <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wide text-[var(--color-text-subtle)]">
//                       Action
//                     </th>
//                   </tr>
//                 </thead>

//                 <tbody>
//                   {filteredInvitations.map(
//                     (invitation) => {
//                       const person =
//                         getInvitationPerson(
//                           invitation,
//                         )

//                       const StatusIcon =
//                         getStatusIcon(
//                           invitation.status,
//                         )

//                       return (
//                         <tr
//                           key={invitation.id}
//                           className="border-b border-[var(--color-border)] last:border-0"
//                         >
//                           <td className="px-6 py-4">
//                             <div>
//                               <p className="text-sm font-semibold text-[var(--color-text)]">
//                                 {person
//                                   ? `${person.firstName} ${person.lastName}`
//                                   : invitation.email}
//                               </p>

//                               <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
//                                 {invitation.email}
//                               </p>
//                             </div>
//                           </td>

//                           <td className="px-6 py-4 text-sm text-[var(--color-text-muted)]">
//                             {getTypeLabel(
//                               invitation.type,
//                             )}
//                           </td>

//                           <td className="px-6 py-4 text-sm text-[var(--color-text)]">
//                             {invitation.role.name}
//                           </td>

//                           <td className="px-6 py-4">
//                             <span
//                               className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${getStatusClasses(
//                                 invitation.status,
//                               )}`}
//                             >
//                               <StatusIcon size={13} />

//                               {getStatusLabel(
//                                 invitation.status,
//                               )}
//                             </span>
//                           </td>

//                           <td className="px-6 py-4 text-sm text-[var(--color-text-muted)]">
//                             {formatDate(
//                               invitation.expiresAt,
//                             )}
//                           </td>

//                           <td className="px-6 py-4 text-right">
//                             {invitation.status ===
//                               'PENDING' && (
//                               <button
//                                 type="button"
//                                 onClick={() =>
//                                   void handleCancel(
//                                     invitation,
//                                   )
//                                 }
//                                 className="text-xs font-semibold text-red-600 transition hover:text-red-700"
//                               >
//                                 Cancel
//                               </button>
//                             )}
//                           </td>
//                         </tr>
//                       )
//                     },
//                   )}
//                 </tbody>
//               </table>
//             </div>

//             {/* Mobile cards */}

//             <div className="divide-y divide-[var(--color-border)] md:hidden">
//               {filteredInvitations.map(
//                 (invitation) => {
//                   const person =
//                     getInvitationPerson(
//                       invitation,
//                     )

//                   const StatusIcon =
//                     getStatusIcon(
//                       invitation.status,
//                     )

//                   return (
//                     <div
//                       key={invitation.id}
//                       className="p-4"
//                     >
//                       <div className="flex items-start justify-between gap-4">
//                         <div className="min-w-0">
//                           <p className="truncate text-sm font-semibold text-[var(--color-text)]">
//                             {person
//                               ? `${person.firstName} ${person.lastName}`
//                               : invitation.email}
//                           </p>

//                           <p className="mt-1 truncate text-xs text-[var(--color-text-muted)]">
//                             {invitation.email}
//                           </p>
//                         </div>

//                         <span
//                           className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${getStatusClasses(
//                             invitation.status,
//                           )}`}
//                         >
//                           <StatusIcon size={13} />

//                           {getStatusLabel(
//                             invitation.status,
//                           )}
//                         </span>
//                       </div>

//                       <div className="mt-4 grid grid-cols-2 gap-4">
//                         <div>
//                           <p className="text-[11px] font-medium uppercase tracking-wide text-[var(--color-text-subtle)]">
//                             Type
//                           </p>

//                           <p className="mt-1 text-sm text-[var(--color-text)]">
//                             {getTypeLabel(
//                               invitation.type,
//                             )}
//                           </p>
//                         </div>

//                         <div>
//                           <p className="text-[11px] font-medium uppercase tracking-wide text-[var(--color-text-subtle)]">
//                             Role
//                           </p>

//                           <p className="mt-1 text-sm text-[var(--color-text)]">
//                             {invitation.role.name}
//                           </p>
//                         </div>
//                       </div>

//                       <div className="mt-4 flex items-center justify-between">
//                         <p className="text-xs text-[var(--color-text-muted)]">
//                           Expires{' '}
//                           {formatDate(
//                             invitation.expiresAt,
//                           )}
//                         </p>

//                         {invitation.status ===
//                           'PENDING' && (
//                           <button
//                             type="button"
//                             onClick={() =>
//                               void handleCancel(
//                                 invitation,
//                               )
//                             }
//                             className="text-xs font-semibold text-red-600"
//                           >
//                             Cancel
//                           </button>
//                         )}
//                       </div>
//                     </div>
//                   )
//                 },
//               )}
//             </div>
//           </>
//         )}
//       </div>

//       {/* Create invitation modal */}

//       {showCreate && (
//         <CreateInvitationModal
//           onClose={() => setShowCreate(false)}
//           onCreated={handleCreated}
//         />
//       )}

//       {refreshing && (
//         <div className="fixed bottom-5 right-5 rounded-xl bg-[var(--color-text)] px-4 py-2.5 text-xs font-medium text-[var(--color-surface)] shadow-lg">
//           Refreshing invitations...
//         </div>
//       )}
//     </div>
//   )
// }

// /*
//  * -------------------------------------------------------
//  * SUMMARY CARD
//  * -------------------------------------------------------
//  */

// function SummaryCard({
//   label,
//   value,
//   icon: Icon,
// }: {
//   label: string
//   value: number
//   icon: typeof Users
// }) {
//   return (
//     <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm">
//       <div className="flex items-center justify-between">
//         <p className="text-sm text-[var(--color-text-muted)]">
//           {label}
//         </p>

//         <div className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]">
//           <Icon size={17} />
//         </div>
//       </div>

//       <p className="mt-3 text-2xl font-bold tracking-tight text-[var(--color-text)]">
//         {value}
//       </p>
//     </div>
//   )
// }

// /*
//  * -------------------------------------------------------
//  * FILTER BUTTON
//  * -------------------------------------------------------
//  */

// function FilterButton({
//   label,
//   count,
//   active,
//   onClick,
// }: {
//   label: string
//   count: number
//   active: boolean
//   onClick: () => void
// }) {
//   return (
//     <button
//       type="button"
//       onClick={onClick}
//       className={[
//         'whitespace-nowrap rounded-lg px-3 py-2 text-xs font-medium transition',
//         active
//           ? 'bg-[var(--color-surface)] text-[var(--color-text)] shadow-sm'
//           : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]',
//       ].join(' ')}
//     >
//       {label}

//       <span className="ml-1.5 opacity-60">
//         {count}
//       </span>
//     </button>
//   )
// }

// /*
//  * -------------------------------------------------------
//  * CREATE INVITATION MODAL
//  * -------------------------------------------------------
//  */

// function CreateInvitationModal({
//   onClose,
//   onCreated,
// }: {
//   onClose: () => void
//   onCreated: () => Promise<void>
// }) {
//   const [type, setType] =
//     useState<InvitationType>('TEACHER')

//   const [selectedPerson, setSelectedPerson] =
//     useState<PersonSelectOption | null>(null)

//   const [personSearch, setPersonSearch] =
//     useState('')

//   const [selectedRole, setSelectedRole] =
//     useState<{
//       id: string
//       name: string
//       description?: string | null
//     } | null>(null)

//   const [roleSearch, setRoleSearch] =
//     useState('')

//   const [loading, setLoading] =
//     useState(false)

//   const [error, setError] =
//     useState('')

//   const isTeacher = type === 'TEACHER'
//   const isStaff = type === 'STAFF'
//   const isStudent = type === 'STUDENT'
//   const isParent = type === 'PARENT'

//   const teacherLookup =
//     useTeacherLookup(
//       personSearch,
//       isTeacher,
//     )

//   const staffLookup =
//     useStaffLookup(
//       personSearch,
//       isStaff,
//     )

//   const studentLookup =
//     useStudentLookup(
//       personSearch,
//       isStudent,
//     )

//   const parentLookup =
//     useParentLookup(
//       personSearch,
//       isParent,
//     )

//   const roleLookup =
//     useRoleLookup(
//       roleSearch,
//       isStaff,
//     )

//   const personLabel =
//     type === 'TEACHER'
//       ? 'Teacher'
//       : type === 'STUDENT'
//         ? 'Student'
//         : type === 'PARENT'
//           ? 'Parent'
//           : 'Staff'

//   const personOptions =
//     isTeacher
//       ? teacherLookup.data?.data ?? []
//       : isStaff
//         ? staffLookup.data?.data ?? []
//         : isStudent
//           ? studentLookup.data?.data ?? []
//           : parentLookup.data?.data ?? []

//   const personLoading =
//     teacherLookup.isLoading ||
//     staffLookup.isLoading ||
//     studentLookup.isLoading ||
//     parentLookup.isLoading

//   useEffect(() => {
//     setSelectedPerson(null)
//     setPersonSearch('')
//     setSelectedRole(null)
//     setRoleSearch('')
//     setError('')
//   }, [type])

//   async function handleSubmit(
//     event: React.FormEvent<HTMLFormElement>,
//   ) {
//     event.preventDefault()

//     if (!selectedPerson) {
//       setError(
//         `Please select the ${personLabel.toLowerCase()} you want to invite.`,
//       )
//       return
//     }

//     if (
//       type === 'STAFF' &&
//       !selectedRole
//     ) {
//       setError(
//         'Please select a role for this staff invitation.',
//       )
//       return
//     }

//     try {
//       setLoading(true)
//       setError('')

//       await createInvitation({
//         type,
//         targetId: selectedPerson.id,
//         ...(type === 'STAFF' &&
//         selectedRole
//           ? {
//               roleId: selectedRole.id,
//             }
//           : {}),
//       })

//       await onCreated()
//     } catch (error) {
//       setError(
//         error instanceof Error
//           ? error.message
//           : 'Unable to create invitation.',
//       )
//     } finally {
//       setLoading(false)
//     }
//   }

//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 py-6">
//       <div className="w-full max-w-lg rounded-2xl bg-[var(--color-surface)] shadow-2xl">
//         <div className="flex items-center justify-between border-b border-[var(--color-border)] px-6 py-4">
//           <div>
//             <h2 className="text-lg font-bold text-[var(--color-text)]">
//               New invitation
//             </h2>

//             <p className="mt-1 text-xs text-[var(--color-text-muted)]">
//               Invite an existing school record to
//               activate a SchoolOS account.
//             </p>
//           </div>

//           <button
//             type="button"
//             onClick={onClose}
//             disabled={loading}
//             className="grid h-9 w-9 place-items-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)] disabled:opacity-50"
//           >
//             <X size={18} />
//           </button>
//         </div>

//         <form
//           onSubmit={handleSubmit}
//           className="space-y-5 p-6"
//         >
//           {error && (
//             <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
//               {error}
//             </div>
//           )}

//           <div>
//             <label
//               htmlFor="invitation-type"
//               className="mb-2 block text-sm font-medium text-[var(--color-text)]"
//             >
//               Invitation type
//             </label>

//             <select
//               id="invitation-type"
//               value={type}
//               onChange={(event) =>
//                 setType(
//                   event.target
//                     .value as InvitationType,
//                 )
//               }
//               disabled={loading}
//               className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)]"
//             >
//               <option value="TEACHER">
//                 Teacher
//               </option>

//               <option value="STUDENT">
//                 Student
//               </option>

//               <option value="PARENT">
//                 Parent
//               </option>

//               <option value="STAFF">
//                 Staff
//               </option>
//             </select>
//           </div>

//           <PersonSelect
//             label={personLabel}
//             placeholder={`Search ${personLabel.toLowerCase()}...`}
//             value={selectedPerson}
//             options={personOptions.map(
//               (person) => ({
//                 ...person,
//                 secondaryText:
//                   'staffNumber' in person
//                     ? person.staffNumber ??
//                       null
//                     : 'admissionNumber' in
//                         person
//                       ? person.admissionNumber ??
//                         null
//                       : null,
//               }),
//             )}
//             loading={personLoading}
//             disabled={loading}
//             search={personSearch}
//             onSearchChange={
//               setPersonSearch
//             }
//             onChange={
//               setSelectedPerson
//             }
//           />

//           {type === 'STAFF' && (
//             <div>
//               <label
//                 htmlFor="invitation-role-search"
//                 className="mb-2 block text-sm font-medium text-[var(--color-text)]"
//               >
//                 SchoolOS role
//               </label>

//               <input
//                 id="invitation-role-search"
//                 value={roleSearch}
//                 onChange={(event) =>
//                   setRoleSearch(
//                     event.target.value,
//                   )
//                 }
//                 placeholder="Search role..."
//                 disabled={loading}
//                 className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)]"
//               />

//               <div className="mt-2 max-h-48 overflow-y-auto rounded-xl border border-[var(--color-border)]">
//                 {roleLookup.isLoading ? (
//                   <div className="px-4 py-3 text-sm text-[var(--color-text-muted)]">
//                     Loading roles...
//                   </div>
//                 ) : (
//                   (
//                     roleLookup.data?.data ??
//                     []
//                   ).length === 0 ? (
//                     <div className="px-4 py-3 text-sm text-[var(--color-text-muted)]">
//                       No roles found.
//                     </div>
//                   ) : (
//                     (
//                       roleLookup.data
//                         ?.data ?? []
//                     ).map((role) => (
//                       <button
//                         key={role.id}
//                         type="button"
//                         onClick={() =>
//                           setSelectedRole(
//                             role,
//                           )
//                         }
//                         disabled={loading}
//                         className={[
//                           'block w-full px-4 py-3 text-left transition hover:bg-[var(--color-surface-muted)]',
//                           selectedRole?.id ===
//                           role.id
//                             ? 'bg-[var(--color-surface-muted)]'
//                             : '',
//                         ].join(' ')}
//                       >
//                         <div className="text-sm font-medium text-[var(--color-text)]">
//                           {role.name}
//                         </div>

//                         {role.description && (
//                           <div className="mt-1 text-xs text-[var(--color-text-muted)]">
//                             {
//                               role.description
//                             }
//                           </div>
//                         )}
//                       </button>
//                     ))
//                   )
//                 )}
//               </div>

//               {selectedRole && (
//                 <p className="mt-2 text-xs text-[var(--color-text-muted)]">
//                   Selected:{' '}
//                   {selectedRole.name}
//                 </p>
//               )}
//             </div>
//           )}

//           <div className="flex justify-end gap-3 border-t border-[var(--color-border)] pt-5">
//             <button
//               type="button"
//               onClick={onClose}
//               disabled={loading}
//               className="rounded-xl border border-[var(--color-border)] px-4 py-2.5 text-sm font-semibold text-[var(--color-text)] hover:bg-[var(--color-surface-muted)]"
//             >
//               Cancel
//             </button>

//             <button
//               type="submit"
//               disabled={
//                 loading ||
//                 !selectedPerson ||
//                 (type === 'STAFF' &&
//                   !selectedRole)
//               }
//               className="inline-flex items-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--color-primary-foreground)] disabled:cursor-not-allowed disabled:opacity-60"
//             >
//               <MailPlus size={16} />

//               {loading
//                 ? 'Sending...'
//                 : 'Send invitation'}
//             </button>
//           </div>
//         </form>
//       </div>
//     </div>
//   )
// }


import { useEffect, useMemo, useState } from 'react'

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
  type Invitation,
  type InvitationType,
} from '../api/invitations.api'

import {
  useParentLookup,
  useRoleLookup,
  useStaffLookup,
  useStudentLookup,
  useTeacherLookup,
} from '../api/useInvitationLookups'

import PersonSelect from '../../../components/forms/PersonSelect'
import type { PersonSelectOption } from '../../../components/forms/PersonSelect'

interface PersonOption {
  id: string
  firstName: string
  lastName: string
  email?: string | null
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

export default function InvitationsPage() {
  const [invitations, setInvitations] = useState<
    Invitation[]
  >([])

  const [loading, setLoading] = useState(true)

  const [error, setError] = useState('')

  const [search, setSearch] = useState('')

  const [filter, setFilter] =
    useState<Filter>('ALL')

  const [showCreate, setShowCreate] =
    useState(false)

  const [refreshing, setRefreshing] =
    useState(false)

  async function loadInvitations() {
    try {
      setError('')

      const response = await getInvitations()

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

  async function handleCancel(
    invitation: Invitation,
  ) {
    const confirmed = window.confirm(
      `Cancel the invitation for ${invitation.email}?`,
    )

    if (!confirmed) {
      return
    }

    try {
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
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Unable to cancel invitation.',
      )
    }
  }

  async function handleCreated() {
    setShowCreate(false)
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
                Invite people to activate their
                SchoolOS accounts.
              </p>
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
            {/* Desktop table */}

            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface-muted)]">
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
                  {filteredInvitations.map(
                    (invitation) => {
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

                          <td className="px-6 py-4 text-right">
                            {invitation.status ===
                              'PENDING' && (
                              <button
                                type="button"
                                onClick={() =>
                                  void handleCancel(
                                    invitation,
                                  )
                                }
                                className="text-xs font-semibold text-red-600 transition hover:text-red-700"
                              >
                                Cancel
                              </button>
                            )}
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
              {filteredInvitations.map(
                (invitation) => {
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

                        {invitation.status ===
                          'PENDING' && (
                          <button
                            type="button"
                            onClick={() =>
                              void handleCancel(
                                invitation,
                              )
                            }
                            className="text-xs font-semibold text-red-600"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  )
                },
              )}
            </div>
          </>
        )}
      </div>

      {/* Create invitation modal */}

      {showCreate && (
        <CreateInvitationModal
          onClose={() => setShowCreate(false)}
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
}: {
  onClose: () => void
  onCreated: () => Promise<void>
}) {
  const [type, setType] =
    useState<InvitationType>('TEACHER')

  const [selectedPerson, setSelectedPerson] =
    useState<PersonSelectOption | null>(null)

  const [personSearch, setPersonSearch] =
    useState('')

  const [selectedRole, setSelectedRole] =
    useState<{
      id: string
      name: string
      description?: string | null
    } | null>(null)

  const [roleSearch, setRoleSearch] =
    useState('')

  const [loading, setLoading] =
    useState(false)

  const [error, setError] =
    useState('')

  const [notificationChannels, setNotificationChannels] =
    useState<Array<'EMAIL' | 'WHATSAPP'>>(['EMAIL'])

  const [whatsappConsentConfirmed, setWhatsappConsentConfirmed] =
    useState(false)

  const isTeacher = type === 'TEACHER'
  const isStaff = type === 'STAFF'
  const isStudent = type === 'STUDENT'
  const isParent = type === 'PARENT'

  const teacherLookup =
    useTeacherLookup(
      personSearch,
      isTeacher,
    )

  const staffLookup =
    useStaffLookup(
      personSearch,
      isStaff,
    )

  const studentLookup =
    useStudentLookup(
      personSearch,
      isStudent,
    )

  const parentLookup =
    useParentLookup(
      personSearch,
      isParent,
    )

  const roleLookup =
    useRoleLookup(
      roleSearch,
      isStaff,
    )

  const personLabel =
    type === 'TEACHER'
      ? 'Teacher'
      : type === 'STUDENT'
        ? 'Student'
        : type === 'PARENT'
          ? 'Parent'
          : 'Staff'

  const personOptions =
    isTeacher
      ? teacherLookup.data?.data ?? []
      : isStaff
        ? staffLookup.data?.data ?? []
        : isStudent
          ? studentLookup.data?.data ?? []
          : parentLookup.data?.data ?? []

  const personLoading =
    teacherLookup.isLoading ||
    staffLookup.isLoading ||
    studentLookup.isLoading ||
    parentLookup.isLoading

  useEffect(() => {
    setSelectedPerson(null)
    setPersonSearch('')
    setSelectedRole(null)
    setRoleSearch('')
    setError('')
    setNotificationChannels(['EMAIL'])
    setWhatsappConsentConfirmed(false)
  }, [type])

  function toggleNotificationChannel(channel: 'EMAIL' | 'WHATSAPP') {
    setNotificationChannels((current) =>
      current.includes(channel)
        ? current.filter((item) => item !== channel)
        : [...current, channel],
    )
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()

    if (!selectedPerson) {
      setError(
        `Please select the ${personLabel.toLowerCase()} you want to invite.`,
      )
      return
    }

    if (
      type === 'STAFF' &&
      !selectedRole
    ) {
      setError(
        'Please select a role for this staff invitation.',
      )
      return
    }

    try {
      setLoading(true)
      setError('')

      await createInvitation({
        type,
        targetId: selectedPerson.id,
        ...(type === 'STAFF' &&
        selectedRole
          ? {
              roleId: selectedRole.id,
            }
          : {}),
        notificationChannels,
        whatsappConsentConfirmed,
      })

      await onCreated()
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Unable to create invitation.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 py-6">
      <div className="w-full max-w-lg rounded-2xl bg-[var(--color-surface)] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[var(--color-border)] px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-[var(--color-text)]">
              New invitation
            </h2>

            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              Invite an existing school record to
              activate a SchoolOS account.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="grid h-9 w-9 place-items-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)] disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5 p-6"
        >
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="invitation-type"
              className="mb-2 block text-sm font-medium text-[var(--color-text)]"
            >
              Invitation type
            </label>

            <select
              id="invitation-type"
              value={type}
              onChange={(event) =>
                setType(
                  event.target
                    .value as InvitationType,
                )
              }
              disabled={loading}
              className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)]"
            >
              <option value="TEACHER">
                Teacher
              </option>

              <option value="STUDENT">
                Student
              </option>

              <option value="PARENT">
                Parent
              </option>

              <option value="STAFF">
                Staff
              </option>
            </select>
          </div>

          <PersonSelect
            label={personLabel}
            placeholder={`Search ${personLabel.toLowerCase()}...`}
            value={selectedPerson}
            options={personOptions.map(
              (person) => ({
                ...person,
                secondaryText:
                  'staffNumber' in person
                    ? person.staffNumber ??
                      null
                    : 'admissionNumber' in
                        person
                      ? person.admissionNumber ??
                        null
                      : null,
              }),
            )}
            loading={personLoading}
            disabled={loading}
            search={personSearch}
            onSearchChange={
              setPersonSearch
            }
            onChange={
              setSelectedPerson
            }
          />

          {type === 'STAFF' && (
            <div>
              <label
                htmlFor="invitation-role-search"
                className="mb-2 block text-sm font-medium text-[var(--color-text)]"
              >
                SchoolOS role
              </label>

              <input
                id="invitation-role-search"
                value={roleSearch}
                onChange={(event) =>
                  setRoleSearch(
                    event.target.value,
                  )
                }
                placeholder="Search role..."
                disabled={loading}
                className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)]"
              />

              <div className="mt-2 max-h-48 overflow-y-auto rounded-xl border border-[var(--color-border)]">
                {roleLookup.isLoading ? (
                  <div className="px-4 py-3 text-sm text-[var(--color-text-muted)]">
                    Loading roles...
                  </div>
                ) : (
                  (
                    roleLookup.data?.data ??
                    []
                  ).length === 0 ? (
                    <div className="px-4 py-3 text-sm text-[var(--color-text-muted)]">
                      No roles found.
                    </div>
                  ) : (
                    (
                      roleLookup.data
                        ?.data ?? []
                    ).map((role) => (
                      <button
                        key={role.id}
                        type="button"
                        onClick={() =>
                          setSelectedRole(
                            role,
                          )
                        }
                        disabled={loading}
                        className={[
                          'block w-full px-4 py-3 text-left transition hover:bg-[var(--color-surface-muted)]',
                          selectedRole?.id ===
                          role.id
                            ? 'bg-[var(--color-surface-muted)]'
                            : '',
                        ].join(' ')}
                      >
                        <div className="text-sm font-medium text-[var(--color-text)]">
                          {role.name}
                        </div>

                        {role.description && (
                          <div className="mt-1 text-xs text-[var(--color-text-muted)]">
                            {
                              role.description
                            }
                          </div>
                        )}
                      </button>
                    ))
                  )
                )}
              </div>

              {selectedRole && (
                <p className="mt-2 text-xs text-[var(--color-text-muted)]">
                  Selected:{' '}
                  {selectedRole.name}
                </p>
              )}
            </div>
          )}


          {/* INVITATION DELIVERY CHANNELS */}
          <section className="space-y-3 rounded-xl border border-[var(--color-border)] p-4">
            <div>
              <h3 className="text-sm font-semibold text-[var(--color-text)]">
                Delivery channels
              </h3>
              <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">
                Choose how this person should receive the account activation link.
              </p>
            </div>

            <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-[var(--color-border)] p-3">
              <input
                type="checkbox"
                checked={notificationChannels.includes('EMAIL')}
                onChange={() => toggleNotificationChannel('EMAIL')}
                disabled={loading}
                className="mt-0.5 h-4 w-4 accent-[var(--color-primary)]"
              />
              <span>
                <span className="block text-sm font-medium text-[var(--color-text)]">
                  Email
                </span>
                <span className="mt-0.5 block text-xs text-[var(--color-text-muted)]">
                  Send the activation link to the registered email address.
                </span>
              </span>
            </label>

            <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-[var(--color-border)] p-3">
              <input
                type="checkbox"
                checked={notificationChannels.includes('WHATSAPP')}
                onChange={() => toggleNotificationChannel('WHATSAPP')}
                disabled={loading}
                className="mt-0.5 h-4 w-4 accent-[var(--color-primary)]"
              />
              <span>
                <span className="block text-sm font-medium text-[var(--color-text)]">
                  WhatsApp
                </span>
                <span className="mt-0.5 block text-xs text-[var(--color-text-muted)]">
                  Send the activation link to the phone number saved on this school record.
                </span>
              </span>
            </label>

            {notificationChannels.includes('WHATSAPP') && (
              <label className="flex cursor-pointer items-start gap-2 rounded-lg bg-[var(--color-surface-muted)] p-3">
                <input
                  type="checkbox"
                  checked={whatsappConsentConfirmed}
                  onChange={(event) => setWhatsappConsentConfirmed(event.target.checked)}
                  disabled={loading}
                  className="mt-0.5 h-4 w-4 accent-[var(--color-primary)]"
                />
                <span className="text-xs leading-5 text-[var(--color-text-muted)]">
                  I confirm that the recipient has already agreed to receive WhatsApp account-invitation messages from this school.
                </span>
              </label>
            )}

            {notificationChannels.length === 0 && (
              <p className="text-xs font-medium text-red-600">
                Select at least one delivery channel.
              </p>
            )}
          </section>

          <div className="flex justify-end gap-3 border-t border-[var(--color-border)] pt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-xl border border-[var(--color-border)] px-4 py-2.5 text-sm font-semibold text-[var(--color-text)] hover:bg-[var(--color-surface-muted)]"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                loading ||
                !selectedPerson ||
                notificationChannels.length === 0 ||
                (notificationChannels.includes('WHATSAPP') && !whatsappConsentConfirmed) ||
                (type === 'STAFF' &&
                  !selectedRole)
              }
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--color-primary-foreground)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <MailPlus size={16} />

              {loading
                ? 'Sending...'
                : 'Send invitation'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}