/**
 * Invitation repository for the SchoolRole-based schema.
 * Includes both secure URL-token and one-time activation-code lookups.
 */

import type { Prisma } from '../../generated/prisma/client.js'
import { prisma } from '../../database/prisma.js'
import type { CreateInvitationInput } from './invitation.schema.js'

export async function findSchoolRoleByCode(schoolId: string, code: string) {
  return prisma.schoolRole.findFirst({
    where: { schoolId, code, isActive: true, isDeleted: false },
  })
}

export async function findSchoolRoleById(schoolId: string, roleId: string) {
  return prisma.schoolRole.findFirst({
    where: { id: roleId, schoolId, isActive: true, isDeleted: false },
  })
}

export async function findExistingPendingInvitation(
  schoolId: string,
  targetId: string,
  type: CreateInvitationInput['type'],
) {
  const linkedRecordWhere =
    type === 'STAFF' || type === 'TEACHER'
      ? { staffId: targetId, staffSchoolId: schoolId }
      : type === 'STUDENT'
        ? { studentId: targetId, studentSchoolId: schoolId }
        : { parentId: targetId, parentSchoolId: schoolId }

  return prisma.invitation.findFirst({
    where: {
      schoolId,
      ...linkedRecordWhere,
      type,
      status: 'PENDING',
      isDeleted: false,
      expiresAt: { gt: new Date() },
    },
  })
}

export async function createInvitation(input: {
  email: string
  tokenHash: string
  activationCodeHash: string
  schoolId: string
  invitedById: string
  roleId: string
  type: CreateInvitationInput['type']
  staffId?: string
  studentId?: string
  parentId?: string
  expiresAt: Date
  metadata: Prisma.InputJsonValue
}) {
  return prisma.invitation.create({
    data: {
      email: input.email,
      tokenHash: input.tokenHash,
      activationCodeHash: input.activationCodeHash,
      schoolId: input.schoolId,
      invitedById: input.invitedById,
      roleId: input.roleId,
      type: input.type,
      staffId: input.staffId,
      staffSchoolId: input.staffId ? input.schoolId : undefined,
      studentId: input.studentId,
      studentSchoolId: input.studentId ? input.schoolId : undefined,
      parentId: input.parentId,
      parentSchoolId: input.parentId ? input.schoolId : undefined,
      expiresAt: input.expiresAt,
      metadata: input.metadata,
    },
    include: {
      school: {
        select: { id: true, name: true, slug: true, logoUrl: true, primaryColor: true, secondaryColor: true },
      },
      role: {
        select: { id: true, schoolId: true, code: true, name: true, isActive: true, isDeleted: true, isProtected: true },
      },
      staff: { select: { id: true, schoolId: true, firstName: true, lastName: true } },
      student: { select: { id: true, schoolId: true, firstName: true, lastName: true } },
      parent: { select: { id: true, schoolId: true, firstName: true, lastName: true } },
    },
  })
}

export async function updateInvitationMetadata(
  invitationId: string,
  metadata: Prisma.InputJsonValue,
) {
  return prisma.invitation.update({
    where: { id: invitationId },
    data: { metadata },
  })
}

export async function findPermissionsByRoleId(schoolId: string, roleId: string) {
  const grants = await prisma.schoolRolePermission.findMany({
    where: {
      schoolId,
      roleId,
      isEnabled: true,
      permission: { isActive: true },
    },
    select: { permission: { select: { name: true } } },
  })

  return grants.map((grant) => grant.permission.name)
}

// Update findInvitationByTokenHash's include to return the current school role:
export async function findInvitationByTokenHash(tokenHash: string) {
  return prisma.invitation.findUnique({
    where: { tokenHash },
    include: {
      school: true,
      role: true,
      staff: true,
      student: true,
      parent: true,
    },
  })
}

export async function findInvitationByActivationCodeHash(
  activationCodeHash: string,
) {
  return prisma.invitation.findUnique({
    where: { activationCodeHash },
    include: {
      school: true,
      role: true,
      staff: true,
      student: true,
      parent: true,
    },
  })
}


/**
 * Replace the existing acceptInvitation implementation with this transaction.
 * It uses SchoolRole/UserRole.schoolId from the migrated schema and claims the
 * invitation with a conditional update so only one concurrent request wins.
 */
export async function acceptInvitation(
  invitationId: string,
  passwordHash: string,
) {
  return prisma.$transaction(async (tx) => {
    const invitation = await tx.invitation.findUnique({
      where: { id: invitationId },
      include: {
        school: true,
        role: true,
        staff: true,
        student: true,
        parent: true,
      },
    })

    if (!invitation || invitation.isDeleted) {
      throw new Error('Invitation not found')
    }
    if (invitation.status !== 'PENDING' || invitation.expiresAt <= new Date()) {
      throw new Error('This invitation is no longer active')
    }
    if (invitation.school.isDeleted || invitation.school.status !== 'ACTIVE') {
      throw new Error('This school is not currently available')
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

    const claimed = await tx.invitation.updateMany({
      where: {
        id: invitation.id,
        schoolId: invitation.schoolId,
        status: 'PENDING',
        isDeleted: false,
        expiresAt: { gt: new Date() },
      },
      data: {
        status: 'ACCEPTED',
        acceptedAt: new Date(),
        activationCodeHash: null,
      },
    })
    if (claimed.count !== 1) {
      throw new Error('This invitation has already been used or is no longer active')
    }

    const existingUser = await tx.user.findUnique({
      where: { email: invitation.email },
    })
    if (existingUser) {
      // The current signup flow creates new global users only. A future
      // existing-account flow should authenticate the existing user and add
      // this school membership without changing their password.
      throw new Error('An account already exists with this email address. Sign in to the existing account to join this school.')
    }

    const firstName = linkedRecord.firstName
    const lastName = linkedRecord.lastName
    const user = await tx.user.create({
      data: {
        email: invitation.email,
        passwordHash,
        firstName,
        lastName,
        status: 'ACTIVE',
        // Do not mark email verified solely because a WhatsApp link was used.
        // Use the normal email-verification flow to verify the email address.
        emailVerifiedAt: null,
      },
    })

    const membership = await tx.schoolMembership.create({
      data: {
        schoolId: invitation.schoolId,
        userId: user.id,
        status: 'ACTIVE',
        joinedAt: new Date(),
      },
    })

    const userRole = await tx.userRole.create({
      data: {
        schoolId: invitation.schoolId,
        membershipId: membership.id,
        roleId: invitation.roleId,
      },
      include: { role: true },
    })

    if (invitation.staffId) {
      const updated = await tx.staff.updateMany({
        where: {
          id: invitation.staffId,
          schoolId: invitation.schoolId,
          userId: null,
          isDeleted: false,
        },
        data: { userId: user.id },
      })
      if (updated.count !== 1) throw new Error('Staff record is no longer available for account activation')
    } else if (invitation.studentId) {
      const updated = await tx.student.updateMany({
        where: {
          id: invitation.studentId,
          schoolId: invitation.schoolId,
          userId: null,
          isDeleted: false,
        },
        data: { userId: user.id },
      })
      if (updated.count !== 1) throw new Error('Student record is no longer available for account activation')
    } else if (invitation.parentId) {
      const updated = await tx.parent.updateMany({
        where: {
          id: invitation.parentId,
          schoolId: invitation.schoolId,
          userId: null,
          isDeleted: false,
        },
        data: { userId: user.id },
      })
      if (updated.count !== 1) throw new Error('Parent record is no longer available for account activation')
    } else {
      throw new Error('Invitation has no linked school record')
    }

    const updatedInvitation = await tx.invitation.findUniqueOrThrow({
      where: { id: invitation.id },
    })

    return {
      user,
      membership,
      role: userRole.role,
      school: invitation.school,
      invitation: updatedInvitation,
    }
  })
}

export async function listSchoolInvitations(
  schoolId: string,
  filters?: {
    type?: CreateInvitationInput['type']
    classId?: string
    sectionId?: string
  },
) {
  return prisma.invitation.findMany({
    where: {
      schoolId,
      isDeleted: false,
      ...(filters?.type ? { type: filters.type } : {}),
      ...(filters?.classId && filters.sectionId
        ? {
            student: {
              is: {
                schoolId,
                isDeleted: false,
                enrollments: {
                  some: {
                    classId: filters.classId,
                    sectionId: filters.sectionId,
                    status: 'ACTIVE',
                    isDeleted: false,
                    academicSession: {
                      is: {
                        schoolId,
                        isDeleted: false,
                        isCurrent: true,
                        isActive: true,
                      },
                    },
                    class: {
                      is: {
                        schoolId,
                        isDeleted: false,
                        isActive: true,
                        id: filters.classId,
                      },
                    },
                    section: {
                      is: {
                        classId: filters.classId,
                        id: filters.sectionId,
                        isDeleted: false,
                        isActive: true,
                      },
                    },
                    OR: [
                      { termId: null },
                      {
                        term: {
                          is: {
                            isDeleted: false,
                            isCurrent: true,
                            isActive: true,
                          },
                        },
                      },
                    ],
                  },
                },
              },
            },
          }
        : {}),
    },
    include: {
      role: {
        select: {
          id: true,
          code: true,
          name: true,
        },
      },
      staff: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
        },
      },
      student: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
        },
      },
      parent: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
        },
      },
      invitedBy: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  })
}



export async function findStaffForInvitation(
  schoolId: string,
  staffId: string,
) {
  return prisma.staff.findFirst({
    where: {
      id: staffId,
      schoolId,
      isDeleted: false,
    },
  })
}

export async function findStudentForInvitation(
  schoolId: string,
  studentId: string,
) {
  return prisma.student.findFirst({
    where: {
      id: studentId,
      schoolId,
      isDeleted: false,
    },
  })
}

export async function findParentForInvitation(
  schoolId: string,
  parentId: string,
) {
  return prisma.parent.findFirst({
    where: {
      id: parentId,
      schoolId,
      isDeleted: false,
    },
  })
}

export async function cancelInvitation(
  schoolId: string,
  invitationId: string,
) {
  return prisma.invitation.updateMany({
    where: {
      id: invitationId,
      schoolId,
      status: 'PENDING',
      isDeleted: false,
    },
    data: {
      status: 'CANCELLED',
    },
  })
}


export async function reissueInvitationActivationCodes(
  schoolId: string,
  replacements: Array<{ id: string; activationCodeHash: string }>,
) {
  const invitationIds = replacements.map((item) => item.id)
  if (
    invitationIds.length === 0 ||
    new Set(invitationIds).size !== invitationIds.length
  ) {
    throw new Error('Select one or more unique invitations')
  }

  return prisma.$transaction(async (tx) => {
    const now = new Date()
    const invitations = await tx.invitation.findMany({
      where: {
        schoolId,
        id: { in: invitationIds },
        isDeleted: false,
      },
      include: {
        school: true,
        role: true,
        staff: true,
        student: true,
        parent: true,
      },
    })

    if (invitations.length !== invitationIds.length) {
      throw new Error('One or more selected invitations could not be found')
    }

    const byId = new Map(invitations.map((invitation) => [invitation.id, invitation]))
    const orderedInvitations = invitationIds.map((id) => byId.get(id)!)

    for (const invitation of orderedInvitations) {
      if (invitation.status !== 'PENDING' || invitation.expiresAt <= now) {
        throw new Error('Only pending, unexpired invitations can be prepared for printing')
      }
      if (invitation.school.isDeleted || invitation.school.status !== 'ACTIVE') {
        throw new Error('The school is not currently active')
      }
      if (
        invitation.role.schoolId !== schoolId ||
        !invitation.role.isActive ||
        invitation.role.isDeleted
      ) {
        throw new Error('An invited school role is no longer available')
      }

      const linkedRecord = invitation.staff ?? invitation.student ?? invitation.parent
      if (
        !linkedRecord ||
        linkedRecord.schoolId !== schoolId ||
        linkedRecord.isDeleted ||
        linkedRecord.userId
      ) {
        throw new Error('A linked school record is no longer available for invitation activation')
      }
    }

    const replacementById = new Map(
      replacements.map((item) => [item.id, item.activationCodeHash]),
    )

    // Conditional writes prevent a code being rotated after another request
    // has accepted, cancelled or expired the invitation.
    for (const invitation of orderedInvitations) {
      const update = await tx.invitation.updateMany({
        where: {
          id: invitation.id,
          schoolId,
          status: 'PENDING',
          isDeleted: false,
          expiresAt: { gt: now },
          // Prevent concurrent reissue operations from returning a code that
          // is immediately replaced by another request.
          activationCodeHash: invitation.activationCodeHash,
        },
        data: {
          activationCodeHash: replacementById.get(invitation.id)!,
        },
      })

      if (update.count !== 1) {
        throw new Error('An invitation changed while its print copy was being prepared. Refresh and try again.')
      }
    }

    return orderedInvitations
  })
}

/**
 * List school roles that can be assigned to non-teaching staff invitations.
 * Protected/system roles are deliberately excluded from this lookup.
 */
export async function findActiveStaffInvitationRoles(
  schoolId: string,
  search = '',
) {
  const normalizedSearch = search.trim()

  return prisma.schoolRole.findMany({
    where: {
      schoolId,
      isActive: true,
      isDeleted: false,
      isProtected: false,
      ...(normalizedSearch
        ? {
            OR: [
              { name: { contains: normalizedSearch, mode: 'insensitive' } },
              { code: { contains: normalizedSearch, mode: 'insensitive' } },
            ],
          }
        : {}),
    },
    select: {
      id: true,
      code: true,
      name: true,
    },
    orderBy: { name: 'asc' },
    take: 50,
  })
}

/**
 * Return limited diagnostic metadata for recent invitations sent to an email.
 * The activation-code hash is never returned or logged; only its presence is
 * exposed so the service can help diagnose a failed code lookup.
 */
export async function findActivationCodeDiagnosticsByEmail(email: string) {
  const normalizedEmail = email.trim().toLowerCase()

  const candidates = await prisma.invitation.findMany({
    where: {
      email: { equals: normalizedEmail, mode: 'insensitive' },
      isDeleted: false,
    },
    select: {
      id: true,
      status: true,
      expiresAt: true,
      activationCodeHash: true,
      createdAt: true,
    },
    orderBy: { createdAt: 'desc' },
    take: 5,
  })

  return candidates.map(({ activationCodeHash, ...candidate }) => ({
    ...candidate,
    hasActivationCodeHash: Boolean(activationCodeHash),
  }))
}
