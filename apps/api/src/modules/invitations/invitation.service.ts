import crypto from 'node:crypto'
import bcrypt from 'bcrypt'

import {
  acceptInvitation,
  cancelInvitation,
  createInvitation,
  findExistingPendingInvitation,
  findInvitationByTokenHash,
  findInvitationByActivationCodeHash,
  findActivationCodeDiagnosticsByEmail,
  findParentForInvitation,
  findPermissionsByRoleId,
  findSchoolRoleByCode,
  findSchoolRoleById,
  findActiveStaffInvitationRoles,
  findStaffForInvitation,
  findStudentForInvitation,
  listSchoolInvitations,
  reissueInvitationActivationCodes,
  updateInvitationMetadata,
} from './invitation.repository.js'

import type {
  AcceptInvitationInput,
  CreateBulkInvitationInput,
  CreateInvitationInput,
  InvitationType,
} from './invitation.schema.js'

import { issueSchoolAccessToken } from '../auth/auth.service.js'
import { getEmailService } from '../notifications/email.factory.js'
import { sendWhatsAppInvitation } from '../notifications/whatsapp.service.js'
import { invitationActivationEmailTemplate } from './invitation.email.template.js'

const INVITATION_TTL_DAYS = Number(process.env.INVITATION_TTL_DAYS ?? 7)
const BCRYPT_ROUNDS = Number(process.env.BCRYPT_ROUNDS ?? 12)
const ACTIVATION_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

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

function normalizeActivationCode(code: string): string {
  return code.trim().toUpperCase().replace(/[\s-]/g, '')
}

function hashActivationCode(code: string): string {
  const secret = process.env.INVITATION_CODE_SECRET?.trim()

  if (!secret || Buffer.byteLength(secret, 'utf8') < 32) {
    throw new Error(
      'INVITATION_CODE_SECRET must be configured with at least 32 characters',
    )
  }

  return crypto
    .createHmac('sha256', secret)
    .update(normalizeActivationCode(code))
    .digest('hex')
}


function maskEmailForLog(email: string): string {
  const [localPart, domain] = email.trim().toLowerCase().split('@')
  if (!localPart || !domain) return '[invalid-email]'
  return `${localPart.slice(0, 1)}${'*'.repeat(Math.max(3, localPart.length - 1))}@${domain}`
}

function getSafeErrorDetails(error: unknown) {
  return error instanceof Error
    ? { name: error.name, message: error.message, stack: error.stack }
    : { name: 'UnknownError', message: String(error) }
}

function generateActivationCode(): string {
  const raw = Array.from({ length: 16 }, () =>
    ACTIVATION_CODE_ALPHABET[crypto.randomInt(0, ACTIVATION_CODE_ALPHABET.length)],
  ).join('')

  return raw.match(/.{1,4}/g)?.join('-') ?? raw
}

function getInvitationUrl(token: string): string {
  const webAppUrl = process.env.WEB_APP_URL?.trim()
  if (!webAppUrl) throw new Error('WEB_APP_URL is not configured')

  const baseUrl = webAppUrl.replace(/\/+$/, '')
  return `${baseUrl}/accept-invitation?token=${encodeURIComponent(token)}`
}

function getActivationPageUrl(): string {
  const webAppUrl = process.env.WEB_APP_URL?.trim()
  if (!webAppUrl) throw new Error('WEB_APP_URL is not configured')

  return `${webAppUrl.replace(/\/+$/, '')}/accept-invitation`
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

  if (!unique.includes('EMAIL')) {
    throw new Error(
      'Email delivery is required because the activation code is sent to the registered email address',
    );
  }

  return unique;
}

function safeDeliveryError(error: unknown): string {
  // Do not persist provider response bodies, tokens, or credentials in the DB.
  return error instanceof Error ? error.message.slice(0, 500) : 'Unknown delivery error'
}
async function createSingleSchoolInvitation(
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

  // Email is the account's unique login identifier and the delivery channel
  // for the activation code. WhatsApp can be added as a secondary channel.
  if (input.type === 'TEACHER' || input.type === 'STAFF') {
    const staff = await findStaffForInvitation(schoolId, input.targetId)
    if (!staff) throw new Error('Staff member not found')
    if (!staff.email) throw new Error('This staff member needs an email address to create a SchoolOS account')
    if (staff.userId) throw new Error('This staff member already has a SchoolOS account')
      if (staff.status !== "ACTIVE") {
  throw new Error("Only active staff members can be invited");
}

if (input.type === "TEACHER" && staff.staffType !== "TEACHER") {
  throw new Error("The selected staff member is not a teacher");
}

if (input.type === "STAFF" && staff.staffType === "TEACHER") {
  throw new Error("Teachers must be invited using the teacher category");
}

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
  if (student.status !== "ACTIVE") {
  throw new Error("Only active students can be invited");
}
  } else {
    const parent = await findParentForInvitation(schoolId, input.targetId)
    if (!parent) throw new Error('Parent not found')
    if (!parent.isActive) throw new Error('Only active parents can be invited')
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
  if (
    input.type === 'STAFF' &&
    ['TEACHER', 'STUDENT', 'PARENT'].includes(role.code)
  ) {
    throw new Error('Choose an active staff access role. Teacher, Student and Parent roles are reserved for their own invitation categories.')
  }
  if (input.type === 'STAFF') {
    const activePermissions = await findPermissionsByRoleId(schoolId, roleId)
    if (activePermissions.length === 0) {
      throw new Error('This school role has no active permissions and cannot be assigned to a staff account.')
    }
  }

  if (!Number.isInteger(INVITATION_TTL_DAYS) || INVITATION_TTL_DAYS < 1 || INVITATION_TTL_DAYS > 30) {
    throw new Error('INVITATION_TTL_DAYS must be an integer between 1 and 30')
  }

  // Fail before creating a database record if the public URL is misconfigured.
  const token = generateInvitationToken()
  const invitationUrl = getInvitationUrl(token)
  const activationPageUrl = getActivationPageUrl()
  const tokenHash = hashInvitationToken(token)
  const activationCode = generateActivationCode()
  const activationCodeHash = hashActivationCode(activationCode)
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
    activationCodeHash,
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
      const content = invitationActivationEmailTemplate({
        invitationUrl,
        activationPageUrl,
        activationCode,
        schoolName: invitation.school.name,
        roleName: role.name,
        firstName,
        expiresIn: getExpiresInLabel(expiresAt),
        primaryColor: invitation.school.primaryColor,
        secondaryColor: invitation.school.secondaryColor,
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

  // The activation hash is never exposed. The plaintext code is returned only
  // in this immediate create response so the admin can preview/print it.
  const {
    activationCodeHash: _activationCodeHash,
    tokenHash: _tokenHash,
    ...safeInvitation
  } = invitation

  return {
    invitation: {
      ...safeInvitation,
      metadata: finalMetadata,
    },
    deliveries: delivery,
    activationCode,
    // The long URL token is never returned to the browser.
  }
}

// ============================================================
// SINGLE INVITATION
// ============================================================

export async function createSchoolInvitation(
  schoolId: string,
  invitedById: string,
  input: CreateInvitationInput,
) {
  return createSingleSchoolInvitation(
    schoolId,
    invitedById,
    input,
  );
}

// ============================================================
// BULK INVITATIONS
// ============================================================

export async function createSchoolInvitations(
  schoolId: string,
  invitedById: string,
  input: CreateBulkInvitationInput,
) {
  const results: Array<{
    targetId: string;
    status: "CREATED" | "FAILED";
    invitation?: {
      id: string;
      email: string;
      type: InvitationType;
      expiresAt: Date;
      activationCode: string;
      firstName: string;
      lastName: string;
      roleName: string;
      school: {
        name: string;
        logoUrl: string | null;
        primaryColor: string | null;
        secondaryColor: string | null;
      };
    };
    deliveries?: {
      email: InvitationDeliverySummary;
      whatsapp: InvitationDeliverySummary;
    };
    error?: string;
  }> = [];

  // Process sequentially to avoid overwhelming email and WhatsApp
  // providers when a school selects many recipients.
  for (const targetId of input.targetIds) {
    try {
      const singleInput: CreateInvitationInput = {
        type: input.type,
        targetId,
        notificationChannels: input.notificationChannels,
        whatsappConsentConfirmed: input.whatsappConsentConfirmed,
        ...(input.roleId ? { roleId: input.roleId } : {}),
      };

      const result = await createSingleSchoolInvitation(
        schoolId,
        invitedById,
        singleInput,
      );

      results.push({
        targetId,
        status: "CREATED",
        invitation: {
          id: result.invitation.id,
          email: result.invitation.email,
          type: result.invitation.type,
          expiresAt: result.invitation.expiresAt,
          activationCode: result.activationCode,
          firstName:
            result.invitation.staff?.firstName ??
            result.invitation.student?.firstName ??
            result.invitation.parent?.firstName ??
            '',
          lastName:
            result.invitation.staff?.lastName ??
            result.invitation.student?.lastName ??
            result.invitation.parent?.lastName ??
            '',
          roleName: result.invitation.role.name,
          school: {
            name: result.invitation.school.name,
            logoUrl: result.invitation.school.logoUrl,
            primaryColor: result.invitation.school.primaryColor,
            secondaryColor: result.invitation.school.secondaryColor,
          },
        },
        deliveries: result.deliveries,
      });
    } catch (error) {
      results.push({
        targetId,
        status: "FAILED",
        error:
          error instanceof Error
            ? error.message
            : "Unable to create invitation for this recipient",
      });
    }
  }

  const created = results.filter(
    (item) => item.status === "CREATED",
  ).length;

  const failed = results.length - created;

  return {
    total: results.length,
    created,
    failed,
    results,
  };
}
export async function lookupActiveStaffInvitationRoles(
  schoolId: string,
  search = '',
) {
  return findActiveStaffInvitationRoles(schoolId, search)
}

export async function listInvitations(
  schoolId: string,
  filters?: {
    type?: InvitationType
    classId?: string
    sectionId?: string
  },
) {
  const invitations = await listSchoolInvitations(schoolId, filters)

  return invitations.map(({
    activationCodeHash: _activationCodeHash,
    tokenHash: _tokenHash,
    ...invitation
  }) => invitation)
}

type ActivationCodeInvitation = NonNullable<
  Awaited<ReturnType<typeof findInvitationByActivationCodeHash>>
>

function assertInvitationCanBeActivated(invitation: ActivationCodeInvitation) {
  if (!invitation || invitation.isDeleted) {
    throw new Error('Invitation not found')
  }
  if (invitation.status !== 'PENDING') {
    throw new Error('This invitation is no longer active')
  }
  if (invitation.expiresAt <= new Date()) {
    throw new Error('This invitation has expired')
  }
  if (invitation.school.isDeleted || invitation.school.status !== 'ACTIVE') {
    throw new Error('This school is not currently active')
  }
  if (!invitation.role.isActive || invitation.role.isDeleted) {
    throw new Error('The invited school role is no longer available')
  }

  const linkedRecord = invitation.staff ?? invitation.student ?? invitation.parent
  if (!linkedRecord || linkedRecord.schoolId !== invitation.schoolId || linkedRecord.isDeleted) {
    throw new Error('The school record linked to this invitation is no longer available')
  }
  if (linkedRecord.userId) {
    throw new Error('This person already has a SchoolOS account')
  }
}

function toInvitationDetails(invitation: ActivationCodeInvitation) {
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

async function findInvitationForActivationCode(email: string, code: string) {
  const normalizedEmail = email.trim().toLowerCase()
  const normalizedCode = normalizeActivationCode(code)
  const logContext = {
    email: maskEmailForLog(normalizedEmail),
    codeLength: normalizedCode.length,
    codeFormatValid: /^[A-HJ-NP-Z2-9]{16}$/.test(normalizedCode),
    secretConfigured: Boolean(
      process.env.INVITATION_CODE_SECRET?.trim() &&
      Buffer.byteLength(process.env.INVITATION_CODE_SECRET.trim(), 'utf8') >= 32
    ),
  }

  if (!logContext.codeFormatValid) {
    console.warn('[INVITATION_CODE_LOOKUP] Invalid code format', logContext)
    throw new Error('Email or activation code is invalid or expired')
  }

  let activationCodeHash: string
  try {
    activationCodeHash = hashActivationCode(normalizedCode)
  } catch (error) {
    console.error('[INVITATION_CODE_LOOKUP] Unable to hash submitted code', {
      ...logContext,
      ...getSafeErrorDetails(error),
    })
    throw error
  }

  let invitation: Awaited<ReturnType<typeof findInvitationByActivationCodeHash>>
  try {
    invitation = await findInvitationByActivationCodeHash(activationCodeHash)
  } catch (error) {
    console.error('[INVITATION_CODE_LOOKUP] Database hash lookup failed', {
      ...logContext,
      ...getSafeErrorDetails(error),
    })
    throw error
  }

  if (!invitation) {
    // This diagnostic query checks recent invitations for this email without
    // exposing the stored hash or the submitted activation code.
    try {
      const candidates = await findActivationCodeDiagnosticsByEmail(normalizedEmail)
      console.warn('[INVITATION_CODE_LOOKUP] No invitation matched the submitted code hash', {
        ...logContext,
        emailInvitationCandidates: candidates.map((candidate) => ({
          id: candidate.id,
          status: candidate.status,
          expiresAt: candidate.expiresAt.toISOString(),
          hasActivationCodeHash: candidate.hasActivationCodeHash,
          createdAt: candidate.createdAt.toISOString(),
        })),
        likelyCauses: [
          'The activation-code hash was not saved when the invitation was created',
          'INVITATION_CODE_SECRET changed after the invitation was created',
          'The entered code does not match the code generated for this invitation',
        ],
      })
    } catch (diagnosticError) {
      console.error('[INVITATION_CODE_LOOKUP] Diagnostic query failed', {
        ...logContext,
        ...getSafeErrorDetails(diagnosticError),
      })
    }

    throw new Error('Email or activation code is invalid or expired')
  }

  if (invitation.email.trim().toLowerCase() !== normalizedEmail) {
    console.warn('[INVITATION_CODE_LOOKUP] Code hash matched but email did not match', {
      ...logContext,
      invitationId: invitation.id,
    })
    throw new Error('Email or activation code is invalid or expired')
  }

  try {
    assertInvitationCanBeActivated(invitation)
  } catch (error) {
    console.warn('[INVITATION_CODE_LOOKUP] Invitation matched but is not activatable', {
      ...logContext,
      invitationId: invitation.id,
      status: invitation.status,
      expiresAt: invitation.expiresAt.toISOString(),
      ...getSafeErrorDetails(error),
    })
    throw error
  }

  console.info('[INVITATION_CODE_LOOKUP] Invitation matched successfully', {
    ...logContext,
    invitationId: invitation.id,
    invitationStatus: invitation.status,
  })

  return invitation
}

export async function verifySchoolInvitationByCode(email: string, code: string) {
  const invitation = await findInvitationForActivationCode(email, code)
  return toInvitationDetails(invitation)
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

async function completeSchoolInvitationAcceptance(
  invitationId: string,
  password: string,
) {
  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS)
  const result = await acceptInvitation(invitationId, passwordHash)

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

export async function acceptSchoolInvitationByCode(
  email: string,
  code: string,
  input: Pick<AcceptInvitationInput, 'password'>,
) {
  const invitation = await findInvitationForActivationCode(email, code)
  return completeSchoolInvitationAcceptance(invitation.id, input.password)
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

  return completeSchoolInvitationAcceptance(invitation.id, input.password)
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

/**
 * Create one-time replacement activation codes for existing invitations.
 * Hashes are persisted; plaintext codes are returned only in this response.
 */
export async function reissueSchoolInvitationCodes(
  schoolId: string,
  invitationIds: string[],
) {
  const uniqueIds = [...new Set(invitationIds)]
  if (
    uniqueIds.length === 0 ||
    uniqueIds.length > 100 ||
    uniqueIds.length !== invitationIds.length
  ) {
    throw new Error('Select between 1 and 100 unique invitations')
  }

  const codes = uniqueIds.map((id) => ({
    id,
    activationCode: generateActivationCode(),
  }))

  const invitations = await reissueInvitationActivationCodes(
    schoolId,
    codes.map((item) => ({
      id: item.id,
      activationCodeHash: hashActivationCode(item.activationCode),
    })),
  )

  const invitationById = new Map(
    invitations.map((invitation) => [invitation.id, invitation]),
  )

  return {
    items: codes.map(({ id, activationCode }) => {
      const invitation = invitationById.get(id)
      if (!invitation) {
        throw new Error('Unable to prepare the invitation print record')
      }

      const person = invitation.student ?? invitation.staff ?? invitation.parent
      const isStudent = Boolean(invitation.studentId)
      const isStaff = Boolean(invitation.staffId)

      return {
        id: invitation.id,
        email: invitation.email,
        type: invitation.type,
        expiresAt: invitation.expiresAt.toISOString(),
        activationCode,
        firstName: person?.firstName ?? null,
        lastName: person?.lastName ?? null,
        roleName: invitation.role.name,
        school: {
          name: invitation.school.name,
          logoUrl: invitation.school.logoUrl,
          primaryColor: invitation.school.primaryColor,
          secondaryColor: invitation.school.secondaryColor,
        },
        identifierLabel: isStudent
          ? 'Admission number'
          : isStaff
            ? 'Staff number'
            : null,
        identifierValue: isStudent
          ? invitation.student?.admissionNumber ?? null
          : isStaff
            ? invitation.staff?.staffNumber ?? null
            : null,
      }
    }),
  }
}

