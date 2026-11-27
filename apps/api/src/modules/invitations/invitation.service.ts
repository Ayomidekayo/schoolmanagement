import crypto from 'node:crypto'
import bcrypt from 'bcrypt'

import {
  acceptInvitation,
  cancelInvitation,
  createInvitation,
  findExistingPendingInvitation,
  findInvitationByTokenHash,
  findParentForInvitation,
  findPermissionsByRoleId,
  findSchoolRoleByCode,
  findSchoolRoleById,
  findStaffForInvitation,
  findStudentForInvitation,
  listSchoolInvitations,
  updateInvitationMetadata,
} from './invitation.repository.js'

import type {
  AcceptInvitationInput,
  CreateInvitationInput,
} from './invitation.schema.js'

import { issueSchoolAccessToken } from '../auth/auth.service.js'
import { invitationEmailTemplate } from '../notifications/email.templates.js'
import { getEmailService } from '../notifications/email.factory.js'
import { sendWhatsAppInvitation } from '../notifications/whatsapp.service.js'

const INVITATION_TTL_DAYS = Number(process.env.INVITATION_TTL_DAYS ?? 7)
const BCRYPT_ROUNDS = Number(process.env.BCRYPT_ROUNDS ?? 12)

type NotificationChannel = 'EMAIL' | 'WHATSAPP'
type DeliveryState = 'NOT_REQUESTED' | 'QUEUED' | 'SENT' | 'FAILED'

interface InvitationDeliverySummary {
  [key: string]: string | undefined
  status: DeliveryState
  provider?: 'EMAIL' | 'META_WHATSAPP'
  providerMessageId?: string
  error?: string
  attemptedAt?: string
}

function hashInvitationToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex')
}

function generateInvitationToken(): string {
  return crypto.randomBytes(32).toString('base64url')
}

function getInvitationUrl(token: string): string {
  const webAppUrl = process.env.WEB_APP_URL?.trim()
  if (!webAppUrl) throw new Error('WEB_APP_URL is not configured')

  const baseUrl = webAppUrl.replace(/\/+$/, '')
  return `${baseUrl}/accept-invitation?token=${encodeURIComponent(token)}`
}

function getExpiresInLabel(expiresAt: Date): string {
  const remainingMs = Math.max(0, expiresAt.getTime() - Date.now())
  const days = Math.max(1, Math.ceil(remainingMs / (24 * 60 * 60 * 1000)))
  return `${days} ${days === 1 ? 'day' : 'days'}`
}



function getRequestedChannels(
  input: CreateInvitationInput,
): NotificationChannel[] {
  const channels: NotificationChannel[] =
    input.notificationChannels?.length
      ? input.notificationChannels
      : ['EMAIL'];

  const unique: NotificationChannel[] = [
    ...new Set<NotificationChannel>(channels),
  ];

  if (unique.length === 0) {
    throw new Error(
      'Select at least one invitation notification channel',
    );
  }

  return unique;
}

function safeDeliveryError(error: unknown): string {
  // Do not persist provider response bodies, tokens, or credentials in the DB.
  return error instanceof Error ? error.message.slice(0, 500) : 'Unknown delivery error'
}

export async function createSchoolInvitation(
  schoolId: string,
  invitedById: string,
  input: CreateInvitationInput,
) {
  let email: string
  let phone: string | undefined
  let firstName = ''
  let roleId: string
  let staffId: string | undefined
  let studentId: string | undefined
  let parentId: string | undefined

  const channels = getRequestedChannels(input)
  const wantsWhatsApp = channels.includes('WHATSAPP')
  const wantsEmail = channels.includes('EMAIL')

  // Email remains the account's unique login identifier in the current schema,
  // even when the administrator chooses WhatsApp as the only delivery channel.
  if (input.type === 'TEACHER' || input.type === 'STAFF') {
    const staff = await findStaffForInvitation(schoolId, input.targetId)
    if (!staff) throw new Error('Staff member not found')
    if (!staff.email) throw new Error('This staff member needs an email address to create a SchoolOS account')
    if (staff.userId) throw new Error('This staff member already has a SchoolOS account')

    email = staff.email
    phone = staff.phone ?? undefined
    firstName = staff.firstName
    staffId = staff.id

    if (input.roleId) {
      const role = await findSchoolRoleById(schoolId, input.roleId)
      if (!role) throw new Error('Selected school role was not found or is inactive')
      roleId = role.id
    } else if (input.type === 'TEACHER') {
      const teacherRole = await findSchoolRoleByCode(schoolId, 'TEACHER')
      if (!teacherRole) throw new Error('Teacher role is not configured for this school')
      roleId = teacherRole.id
    } else {
      throw new Error('A school role is required for staff invitations')
    }
  } else if (input.type === 'STUDENT') {
    const student = await findStudentForInvitation(schoolId, input.targetId)
    if (!student) throw new Error('Student not found')
    if (student.userId) throw new Error('This student already has a SchoolOS account')
    if (!student.email) throw new Error('This student needs an email address to create a SchoolOS account')

    email = student.email
    phone = student.phone ?? undefined
    firstName = student.firstName
    studentId = student.id

    const studentRole = await findSchoolRoleByCode(schoolId, 'STUDENT')
    if (!studentRole) throw new Error('Student role is not configured for this school')
    roleId = studentRole.id
  } else {
    const parent = await findParentForInvitation(schoolId, input.targetId)
    if (!parent) throw new Error('Parent not found')
    if (parent.userId) throw new Error('This parent already has a SchoolOS account')
    if (!parent.email) throw new Error('This parent needs an email address to create a SchoolOS account')

    email = parent.email
    phone = parent.phone
    firstName = parent.firstName
    parentId = parent.id

    const parentRole = await findSchoolRoleByCode(schoolId, 'PARENT')
    if (!parentRole) throw new Error('Parent role is not configured for this school')
    roleId = parentRole.id
  }

  if (wantsEmail && !email) {
    throw new Error('The selected person does not have an email address')
  }

  if (wantsWhatsApp) {
    if (!phone) throw new Error('The selected person does not have a WhatsApp phone number')
    if (!input.whatsappConsentConfirmed) {
      throw new Error('Confirm that the recipient has agreed to receive WhatsApp invitations')
    }
  }

  const existingInvitation = await findExistingPendingInvitation(
    schoolId,
    input.targetId,
    input.type,
  )
  if (existingInvitation) {
    throw new Error('There is already an active invitation for this account')
  }

  const role = await findSchoolRoleById(schoolId, roleId)
  if (!role) throw new Error('Invitation role is no longer active')
  if (role.code === 'SCHOOL_OWNER' || role.isProtected) {
    throw new Error('This protected school role cannot be assigned through an invitation')
  }

  if (!Number.isInteger(INVITATION_TTL_DAYS) || INVITATION_TTL_DAYS < 1 || INVITATION_TTL_DAYS > 30) {
    throw new Error('INVITATION_TTL_DAYS must be an integer between 1 and 30')
  }

  // Fail before creating a database record if the public URL is misconfigured.
  const token = generateInvitationToken()
  const invitationUrl = getInvitationUrl(token)
  const tokenHash = hashInvitationToken(token)
  const now = new Date()
  const expiresAt = new Date(now.getTime() + INVITATION_TTL_DAYS * 24 * 60 * 60 * 1000)

  const deliveryMetadata = {
    version: 1,
    channels,
    whatsappConsent: wantsWhatsApp
      ? { confirmed: true, confirmedBy: invitedById, confirmedAt: now.toISOString() }
      : null,
    deliveries: {
      EMAIL: { status: wantsEmail ? 'QUEUED' : 'NOT_REQUESTED' },
      WHATSAPP: { status: wantsWhatsApp ? 'QUEUED' : 'NOT_REQUESTED' },
    },
  }

  const invitation = await createInvitation({
    email,
    tokenHash,
    schoolId,
    invitedById,
    roleId,
    type: input.type,
    staffId,
    studentId,
    parentId,
    expiresAt,
    metadata: deliveryMetadata,
  })

  const delivery: {
    email: InvitationDeliverySummary
    whatsapp: InvitationDeliverySummary
  } = {
    email: { status: wantsEmail ? 'QUEUED' : 'NOT_REQUESTED' },
    whatsapp: { status: wantsWhatsApp ? 'QUEUED' : 'NOT_REQUESTED' },
  }

  const sendEmail = async () => {
    if (!wantsEmail) return
    try {
      const content = invitationEmailTemplate({
        invitationUrl,
        schoolName: invitation.school.name,
        roleName: role.name,
        firstName,
      })
      await getEmailService().send({
        to: email,
        subject: content.subject,
        html: content.html,
        text: content.text,
      })
      delivery.email = {
        status: 'SENT',
        provider: 'EMAIL',
        attemptedAt: new Date().toISOString(),
      }
    } catch (error) {
      delivery.email = {
        status: 'FAILED',
        provider: 'EMAIL',
        error: safeDeliveryError(error),
        attemptedAt: new Date().toISOString(),
      }
      console.error('[INVITATION_EMAIL_FAILED]', { invitationId: invitation.id, error })
    }
  }

  const sendWhatsApp = async () => {
    if (!wantsWhatsApp || !phone) return
    try {
   const result = await sendWhatsAppInvitation({
  phone,
  firstName,
  schoolName: invitation.school.name,
  roleName: role.name,
  token,
})
     delivery.whatsapp = {
  status: 'SENT',
  provider: 'META_WHATSAPP',
  providerMessageId: result.messageId,
  attemptedAt: new Date().toISOString(),
}
    } catch (error) {
      delivery.whatsapp = {
        status: 'FAILED',
        provider: 'META_WHATSAPP',
        error: safeDeliveryError(error),
        attemptedAt: new Date().toISOString(),
      }
      console.error('[INVITATION_WHATSAPP_FAILED]', { invitationId: invitation.id, error })
    }
  }

  // One channel failing does not cancel the invitation or the other channel.
  await Promise.allSettled([sendEmail(), sendWhatsApp()])

  const finalMetadata = {
    ...deliveryMetadata,
    deliveries: {
      EMAIL: delivery.email,
      WHATSAPP: delivery.whatsapp,
    },
  }

  try {
    await updateInvitationMetadata(invitation.id, finalMetadata)
  } catch (error) {
    // Invitation and provider sends have already happened; do not misreport
    // the whole create operation as failed because metadata persistence failed.
    console.error('[INVITATION_DELIVERY_METADATA_SAVE_FAILED]', { invitationId: invitation.id, error })
  }

  return {
    invitation: {
      ...invitation,
      metadata: finalMetadata,
    },
    deliveries: delivery,
    // Never return the raw token to the browser in any environment.
  }
}

export async function listInvitations(schoolId: string) {
  return listSchoolInvitations(schoolId)
}

export async function verifySchoolInvitation(token: string) {
  const tokenHash = hashInvitationToken(token)
  const invitation = await findInvitationByTokenHash(tokenHash)

  if (!invitation || invitation.isDeleted) throw new Error('Invitation not found')
  if (invitation.status !== 'PENDING') throw new Error('This invitation is no longer active')
  if (invitation.expiresAt <= new Date()) throw new Error('This invitation has expired')
  if (invitation.school.isDeleted) throw new Error('This school is no longer available')
  if (invitation.school.status !== 'ACTIVE') throw new Error('This school is not currently active')
  if (!invitation.role.isActive || invitation.role.isDeleted) throw new Error('The invited school role is no longer available')

  const linkedRecord = invitation.staff ?? invitation.student ?? invitation.parent
  if (!linkedRecord || linkedRecord.schoolId !== invitation.schoolId || linkedRecord.isDeleted) {
    throw new Error('The school record linked to this invitation is no longer available')
  }

  return {
    id: invitation.id,
    type: invitation.type,
    email: invitation.email,
    expiresAt: invitation.expiresAt,
    school: {
      id: invitation.school.id,
      name: invitation.school.name,
      slug: invitation.school.slug,
      logoUrl: invitation.school.logoUrl,
      branding: {
        primaryColor: invitation.school.primaryColor,
        secondaryColor: invitation.school.secondaryColor,
      },
    },
    role: {
      id: invitation.role.id,
      code: invitation.role.code,
      name: invitation.role.name,
    },
    firstName:
      invitation.staff?.firstName ??
      invitation.student?.firstName ??
      invitation.parent?.firstName ??
      null,
  }
}

export async function acceptSchoolInvitation(
  token: string,
  input: AcceptInvitationInput,
) {
  const tokenHash = hashInvitationToken(token)
  const invitation = await findInvitationByTokenHash(tokenHash)

  if (!invitation || invitation.isDeleted) throw new Error('Invitation not found')
  if (invitation.status !== 'PENDING') throw new Error('This invitation is no longer active')
  if (invitation.expiresAt <= new Date()) throw new Error('This invitation has expired')
  if (invitation.school.isDeleted || invitation.school.status !== 'ACTIVE') {
    throw new Error('This school is not currently available')
  }
  if (!invitation.role.isActive || invitation.role.isDeleted) {
    throw new Error('The invited school role is no longer available')
  }

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS)
  const result = await acceptInvitation(invitation.id, passwordHash)

  // RBAC identifiers are SchoolRole.code values, not display names.
  const roles = [result.role.code]
  const permissions = await findPermissionsByRoleId(
    result.school.id,
    result.role.id,
  )

  const accessToken = issueSchoolAccessToken({
    userId: result.user.id,
    membershipId: result.membership.id,
    schoolId: result.school.id,
    roles,
  })

  return {
    accessToken,
    user: {
      id: result.user.id,
      email: result.user.email,
      firstName: result.user.firstName,
      lastName: result.user.lastName,
    },
    school: {
      id: result.school.id,
      name: result.school.name,
      slug: result.school.slug,
    },
    roles,
    permissions,
    role: result.role,
  }
}

export async function cancelSchoolInvitation(
  schoolId: string,
  invitationId: string,
) {
  const result = await cancelInvitation(schoolId, invitationId)
  if (result.count === 0) {
    throw new Error('Invitation not found or cannot be cancelled')
  }
  return { success: true }
}
