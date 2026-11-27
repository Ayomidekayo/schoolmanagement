import { api } from '../../../lib/api'

export type InvitationType = 'TEACHER' | 'STUDENT' | 'PARENT' | 'STAFF'

export type InvitationStatus = 'PENDING' | 'ACCEPTED' | 'CANCELLED' | 'EXPIRED'

export interface InvitationPerson {
  id: string
  firstName: string
  lastName: string
}

export interface LookupPerson {
  id: string
  firstName: string
  lastName: string
  email?: string | null
  middleName?: string | null
  staffNumber?: string | null
  admissionNumber?: string | null
  phone?: string | null
  staffType?: string
}

interface LookupResponse<T> {
  success: boolean
  message: string
  data: T[]
}

export async function lookupStaff(search = '', staffType?: string) {
  const params = new URLSearchParams()

  if (search.trim()) {
    params.set('search', search.trim())
  }

  if (staffType) {
    params.set('staffType', staffType)
  }

  return api<LookupResponse<LookupPerson>>(`/staff/lookup?${params.toString()}`)
}

export async function lookupStudents(search = '') {
  const params = new URLSearchParams()

  if (search.trim()) {
    params.set('search', search.trim())
  }

  return api<LookupResponse<LookupPerson>>(
    `/students/lookup?${params.toString()}`,
  )
}

export async function lookupParents(search = '') {
  const params = new URLSearchParams()

  if (search.trim()) {
    params.set('search', search.trim())
  }

  return api<LookupResponse<LookupPerson>>(
    `/parents/lookup?${params.toString()}`,
  )
}

export interface RoleOption {
  id: string
  name: string
  description?: string | null
}

export async function lookupRoles(search = '') {
  const params = new URLSearchParams()

  if (search.trim()) {
    params.set('search', search.trim())
  }

  return api<LookupResponse<RoleOption>>(`/roles/lookup?${params.toString()}`)
}
export interface InvitationRole {
  id: string
  name: string
}

export interface Invitation {
  id: string
  email: string
  type: InvitationType
  status: InvitationStatus
  expiresAt: string
  createdAt: string
  acceptedAt: string | null

  role: InvitationRole

  staff: InvitationPerson | null
  student: InvitationPerson | null
  parent: InvitationPerson | null
}

export interface CreateInvitationInput {
  type: InvitationType
  targetId: string
  roleId?: string
}

export interface CreateInvitationResponse {
  success: boolean
  message: string
  data: {
    invitation: Invitation
    invitationToken?: string
  }
}

export interface ListInvitationsResponse {
  success: boolean
  message: string
  data: Invitation[]
}

export interface CancelInvitationResponse {
  success: boolean
  message: string
}

export async function getInvitations() {
  return api<ListInvitationsResponse>('/invitations')
}

export async function createInvitation(input: CreateInvitationInput) {
  return api<CreateInvitationResponse>('/invitations', {
    method: 'POST',
    body: input,
  })
}

export async function cancelInvitation(invitationId: string) {
  return api<CancelInvitationResponse>(`/invitations/${invitationId}`, {
    method: 'DELETE',
  })
}
