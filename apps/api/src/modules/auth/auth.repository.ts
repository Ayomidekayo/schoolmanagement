
// import { prisma } from "../../database/prisma.js";

// import type {
//   RegisterSchoolInput,
// } from "./auth.schema.js";

// import type {
//   RegisterSchoolResult,
// } from "./auth.types.js";

// import type { Prisma } from "../../generated/prisma/client.js";

// // -----------------------------------------------------------------------------
// // SCHOOL SLUG HELPERS
// // -----------------------------------------------------------------------------

// function createSlug(value: string): string {
//   return value
//     .toLowerCase()
//     .trim()
//     .replace(/[^a-z0-9\s-]/g, "")
//     .replace(/\s+/g, "-")
//     .replace(/-+/g, "-")
//     .replace(/^-|-$/g, "");
// }

// async function createUniqueSchoolSlug(
//   tx: Prisma.TransactionClient,
//   schoolName: string,
// ): Promise<string> {
//   const base =
//     createSlug(schoolName) || `school-${Date.now()}`;

//   let slug = base;
//   let counter = 1;

//   while (await tx.school.findUnique({ where: { slug } })) {
//     slug = `${base}-${counter}`;
//     counter += 1;
//   }

//   return slug;
// }

// // -----------------------------------------------------------------------------
// // SCHOOL ROLE TEMPLATE CREATION
// // -----------------------------------------------------------------------------

// /**
//  * SchoolRole is the live, tenant-owned role model.
//  * Role is only the global template catalogue.
//  *
//  * New schools receive copies of the global templates before
//  * their owner membership is assigned SCHOOL_OWNER.
//  */
// async function createSchoolRoleTemplates(
//   tx: Prisma.TransactionClient,
//   schoolId: string,
// ): Promise<string> {
//   const templates = await tx.role.findMany({
//     where: { isActive: true },
//     include: {
//       permissions: {
//         where: {
//           permission: { isActive: true },
//         },
//         select: {
//           permissionId: true,
//           scope: true,
//         },
//       },
//     },
//     orderBy: { name: "asc" },
//   });

//   const ownerTemplate = templates.find(
//     (template) => template.name === "SCHOOL_OWNER",
//   );

//   if (!ownerTemplate) {
//     throw new Error(
//       "SCHOOL_OWNER role template is missing. Run the SchoolOS RBAC seed before registering schools.",
//     );
//   }

//   const now = new Date();
//   let ownerSchoolRoleId: string | null = null;

//   for (const template of templates) {
//     const isOwnerRole =
//       template.name === "SCHOOL_OWNER";

//     const schoolRole = await tx.schoolRole.create({
//       data: {
//         schoolId,
//         templateRoleId: template.id,
//         code: template.name,
//         name: template.name.replaceAll("_", " "),
//         description: template.description,
//         isSystemDefault: true,
//         isProtected: isOwnerRole,
//         isLocked: isOwnerRole,
//         isActive: true,
//         isDeleted: false,
//         lockedAt: isOwnerRole ? now : null,
//         templateVersion: template.version,
//         lastTemplateSyncAt: now,
//       },
//       select: { id: true },
//     });

//     if (isOwnerRole) {
//       ownerSchoolRoleId = schoolRole.id;
//     }

//     if (template.permissions.length > 0) {
//       await tx.schoolRolePermission.createMany({
//         data: template.permissions.map((grant) => ({
//           schoolId,
//           roleId: schoolRole.id,
//           permissionId: grant.permissionId,
//           scope: grant.scope,
//           isEnabled: true,
//           isCustomized: false,
//           isLocked: isOwnerRole,
//           lockedAt: isOwnerRole ? now : null,
//           createdAt: now,
//           updatedAt: now,
//         })),
//       });
//     }
//   }

//   if (!ownerSchoolRoleId) {
//     throw new Error(
//       "SCHOOL_OWNER school role could not be created.",
//     );
//   }

//   return ownerSchoolRoleId;
// }

// // -----------------------------------------------------------------------------
// // USER LOOKUP
// // -----------------------------------------------------------------------------

// export async function findUserByEmail(email: string) {
//   return prisma.user.findUnique({
//     where: {
//       email: email.toLowerCase().trim(),
//     },
//   });
// }

// // -----------------------------------------------------------------------------
// // SCHOOL REGISTRATION
// // -----------------------------------------------------------------------------

// export async function createSchoolRegistration(
//   input: RegisterSchoolInput,
//   passwordHash: string,
//   verificationTokenHash: string | null,
//   verificationExpiresAt: Date | null,
//   emailVerificationRequired: boolean,
// ): Promise<RegisterSchoolResult> {
//   return prisma.$transaction(
//     async (tx) => {
//       const normalizedEmail = input.email.toLowerCase().trim();
//       const normalizedSchoolEmail = input.schoolEmail.toLowerCase().trim();

//       const existingUser = await tx.user.findUnique({
//         where: { email: normalizedEmail },
//       });

//       if (existingUser) {
//         throw new Error("A user with this email already exists");
//       }

//       const activeTemplateCount = await tx.role.count({
//         where: { isActive: true },
//       });

//       if (activeTemplateCount === 0) {
//         throw new Error(
//           "SchoolOS role templates have not been seeded. Run the RBAC seed before registering schools.",
//         );
//       }

//       const slug = await createUniqueSchoolSlug(tx, input.schoolName);

//       const school = await tx.school.create({
//         data: {
//           name: input.schoolName.trim(),
//           slug,
//           email: normalizedSchoolEmail,
//           phone: input.phone,
//         },
//       });

//       const now = new Date();

//       // When verification is disabled, activate the school owner immediately.
//       const user = await tx.user.create({
//         data: {
//           email: normalizedEmail,
//           passwordHash,
//           firstName: input.firstName.trim(),
//           lastName: input.lastName.trim(),
//           phone: input.phone,
//           status: emailVerificationRequired ? "INVITED" : "ACTIVE",
//           emailVerifiedAt: null,
//           emailVerificationSentAt: emailVerificationRequired ? now : null,
//         },
//       });

//       const membership = await tx.schoolMembership.create({
//         data: {
//           schoolId: school.id,
//           userId: user.id,
//           status: emailVerificationRequired ? "INVITED" : "ACTIVE",
//           ...(!emailVerificationRequired ? { joinedAt: now } : {}),
//         },
//       });

//       const ownerSchoolRoleId = await createSchoolRoleTemplates(
//         tx,
//         school.id,
//       );

//       await tx.userRole.create({
//         data: {
//           schoolId: school.id,
//           membershipId: membership.id,
//           roleId: ownerSchoolRoleId,
//         },
//       });

//       await tx.schoolSetting.create({
//         data: {
//           schoolId: school.id,
//         },
//       });

//       // Store only the token hash, and only when verification is enabled.
//       if (emailVerificationRequired) {
//         if (!verificationTokenHash || !verificationExpiresAt) {
//           throw new Error("Verification token details are missing.");
//         }

//         await tx.emailVerificationToken.create({
//           data: {
//             userId: user.id,
//             tokenHash: verificationTokenHash,
//             expiresAt: verificationExpiresAt,
//             purpose: "SCHOOL_REGISTRATION",
//           },
//         });
//       }

//       return {
//         requiresEmailVerification: emailVerificationRequired,
//         user: {
//           id: user.id,
//           firstName: user.firstName,
//           lastName: user.lastName,
//           email: user.email,
//         },
//         school: {
//           id: school.id,
//           name: school.name,
//           slug: school.slug,
//         },
//       };
//     },
//     { timeout: 30000 },
//   );
// }

// // -----------------------------------------------------------------------------
// // SHARED MEMBERSHIP ACCESS INCLUDE
// // -----------------------------------------------------------------------------

// /**
//  * Shared nested include for login and /me.
//  * Follows the RBAC v2 tenant-owned SchoolRole ->
//  * SchoolRolePermission relationship.
//  */
// const membershipAccessInclude = {
//   school: true,
//   roles: {
//     include: {
//       role: {
//         include: {
//           permissions: {
//             include: {
//               permission: true,
//             },
//           },
//         },
//       },
//     },
//   },
//   permissionOverrides: {
//     where: { isActive: true },
//     include: {
//       permission: true,
//     },
//   },
// } satisfies Prisma.SchoolMembershipInclude;

// // -----------------------------------------------------------------------------
// // LOGIN USER LOOKUP
// // -----------------------------------------------------------------------------

// export async function findUserForLogin(email: string) {
//   return prisma.user.findUnique({
//     where: {
//       email: email.toLowerCase().trim(),
//     },
//     include: {
//       memberships: {
//         where: {
//           status: "ACTIVE",
//           isDeleted: false,
//           school: {
//             isDeleted: false,
//             status: "ACTIVE",
//           },
//         },
//         include: membershipAccessInclude,
//         orderBy: {
//           joinedAt: "asc",
//         },
//       },
//     },
//   });
// }

// // -----------------------------------------------------------------------------
// // EMAIL VERIFICATION TOKEN LOOKUP
// // -----------------------------------------------------------------------------

// export async function findVerificationToken(
//   tokenHash: string,
// ) {
//   return prisma.emailVerificationToken.findUnique({
//     where: { tokenHash },
//     include: { user: true },
//   });
// }

// // -----------------------------------------------------------------------------
// // COMPLETE EMAIL VERIFICATION
// // -----------------------------------------------------------------------------

// /**
//  * Consumes exactly one unexpired verification token.
//  *
//  * Token consumption, user activation and pending membership
//  * activation happen inside one transaction.
//  *
//  * If any operation fails, the transaction rolls back.
//  */
// export async function completeEmailVerification(
//   tokenId: string,
//   userId: string,
// ) {
//   return prisma.$transaction(async (tx) => {
//     const now = new Date();

//     // Atomically consume the token.
//     // Only one concurrent request can delete this token.
//     const consumed =
//       await tx.emailVerificationToken.deleteMany({
//         where: {
//           id: tokenId,
//           userId,
//           expiresAt: {
//             gt: now,
//           },
//         },
//       });

//     if (consumed.count !== 1) {
//       throw new Error(
//         "This verification link is invalid, expired or has already been used.",
//       );
//     }

//     const existingUser = await tx.user.findUnique({
//       where: { id: userId },
//       select: {
//         id: true,
//         email: true,
//         emailVerifiedAt: true,
//         status: true,
//       },
//     });

//     if (!existingUser) {
//       throw new Error("User not found.");
//     }

//     // Handles an account that was already verified.
//     if (existingUser.emailVerifiedAt) {
//       await tx.emailVerificationToken.deleteMany({
//         where: { userId },
//       });

//       return {
//         id: existingUser.id,
//         email: existingUser.email,
//       };
//     }

//     // Do not reactivate suspended or deactivated accounts.
//     const activated = await tx.user.updateMany({
//       where: {
//         id: userId,
//         status: {
//           in: ["INVITED", "ACTIVE"],
//         },
//         emailVerifiedAt: null,
//       },
//       data: {
//         status: "ACTIVE",
//         emailVerifiedAt: now,
//         emailVerificationSentAt: null,
//       },
//     });

//     if (activated.count !== 1) {
//       throw new Error(
//         "This account cannot be activated.",
//       );
//     }

//     // Activate only pending, non-deleted memberships.
//     await tx.schoolMembership.updateMany({
//       where: {
//         userId,
//         status: "INVITED",
//         isDeleted: false,
//       },
//       data: {
//         status: "ACTIVE",
//         joinedAt: now,
//       },
//     });

//     // Remove any other outstanding verification tokens.
//     await tx.emailVerificationToken.deleteMany({
//       where: { userId },
//     });

//     return {
//       id: existingUser.id,
//       email: existingUser.email,
//     };
//   });
// }

// // -----------------------------------------------------------------------------
// // DELETE USER VERIFICATION TOKENS
// // -----------------------------------------------------------------------------

// export async function deleteVerificationTokens(
//   userId: string,
// ) {
//   await prisma.emailVerificationToken.deleteMany({
//     where: { userId },
//   });
// }

// // -----------------------------------------------------------------------------
// // AUTHENTICATED USER LOOKUP (/me)
// // -----------------------------------------------------------------------------

// export async function findAuthenticatedUser(
//   userId: string,
//   membershipId: string,
//   schoolId: string,
//   emailVerificationRequired = true,
// ) {
//   return prisma.user.findFirst({
//     where: {
//       id: userId,
//       status: "ACTIVE",
//       ...(emailVerificationRequired
//         ? { emailVerifiedAt: { not: null } }
//         : {}),
//       memberships: {
//         some: {
//           id: membershipId,
//           schoolId,
//           status: "ACTIVE",
//           isDeleted: false,
//           school: {
//             isDeleted: false,
//             status: "ACTIVE",
//           },
//         },
//       },
//     },
//     include: {
//       memberships: {
//         where: {
//           id: membershipId,
//           schoolId,
//           status: "ACTIVE",
//           isDeleted: false,
//           school: {
//             isDeleted: false,
//             status: "ACTIVE",
//           },
//         },
//         include: membershipAccessInclude,
//       },
//     },
//   });
// }



import { prisma } from "../../database/prisma.js";

import type {
  RegisterSchoolInput,
} from "./auth.schema.js";

import type {
  RegisterSchoolResult,
} from "./auth.types.js";

import type { Prisma } from "../../generated/prisma/client.js";

// -----------------------------------------------------------------------------
// SCHOOL SLUG HELPERS
// -----------------------------------------------------------------------------

function createSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

async function createUniqueSchoolSlug(
  tx: Prisma.TransactionClient,
  schoolName: string,
): Promise<string> {
  const base =
    createSlug(schoolName) || `school-${Date.now()}`;

  let slug = base;
  let counter = 1;

  while (await tx.school.findUnique({ where: { slug } })) {
    slug = `${base}-${counter}`;
    counter += 1;
  }

  return slug;
}

// -----------------------------------------------------------------------------
// SCHOOL ROLE TEMPLATE CREATION
// -----------------------------------------------------------------------------

/**
 * SchoolRole is the live, tenant-owned role model.
 * Role is only the global template catalogue.
 *
 * New schools receive copies of the global templates before
 * their owner membership is assigned SCHOOL_OWNER.
 */
async function createSchoolRoleTemplates(
  tx: Prisma.TransactionClient,
  schoolId: string,
): Promise<string> {
  const templates = await tx.role.findMany({
    where: { isActive: true },
    include: {
      permissions: {
        where: {
          permission: { isActive: true },
        },
        select: {
          permissionId: true,
          scope: true,
        },
      },
    },
    orderBy: { name: "asc" },
  });

  const ownerTemplate = templates.find(
    (template) => template.name === "SCHOOL_OWNER",
  );

  if (!ownerTemplate) {
    throw new Error(
      "SCHOOL_OWNER role template is missing. Run the SchoolOS RBAC seed before registering schools.",
    );
  }

  const now = new Date();
  let ownerSchoolRoleId: string | null = null;

  for (const template of templates) {
    const isOwnerRole =
      template.name === "SCHOOL_OWNER";

    const schoolRole = await tx.schoolRole.create({
      data: {
        schoolId,
        templateRoleId: template.id,
        code: template.name,
        name: template.name.replaceAll("_", " "),
        description: template.description,
        isSystemDefault: true,
        isProtected: isOwnerRole,
        isLocked: isOwnerRole,
        isActive: true,
        isDeleted: false,
        lockedAt: isOwnerRole ? now : null,
        templateVersion: template.version,
        lastTemplateSyncAt: now,
      },
      select: { id: true },
    });

    if (isOwnerRole) {
      ownerSchoolRoleId = schoolRole.id;
    }

    if (template.permissions.length > 0) {
      await tx.schoolRolePermission.createMany({
        data: template.permissions.map((grant) => ({
          schoolId,
          roleId: schoolRole.id,
          permissionId: grant.permissionId,
          scope: grant.scope,
          isEnabled: true,
          isCustomized: false,
          isLocked: isOwnerRole,
          lockedAt: isOwnerRole ? now : null,
          createdAt: now,
          updatedAt: now,
        })),
      });
    }
  }

  if (!ownerSchoolRoleId) {
    throw new Error(
      "SCHOOL_OWNER school role could not be created.",
    );
  }

  return ownerSchoolRoleId;
}

// -----------------------------------------------------------------------------
// USER LOOKUP
// -----------------------------------------------------------------------------

export async function findUserByEmail(email: string) {
  return prisma.user.findUnique({
    where: {
      email: email.toLowerCase().trim(),
    },
  });
}

// -----------------------------------------------------------------------------
// SCHOOL REGISTRATION
// -----------------------------------------------------------------------------

export async function createSchoolRegistration(
  input: RegisterSchoolInput,
  passwordHash: string,
  verificationTokenHash: string | null,
  verificationExpiresAt: Date | null,
  emailVerificationRequired: boolean,
): Promise<RegisterSchoolResult> {
  return prisma.$transaction(
    async (tx) => {
      const normalizedEmail = input.email.toLowerCase().trim();
      const normalizedSchoolEmail = input.schoolEmail.toLowerCase().trim();

      const existingUser = await tx.user.findUnique({
        where: { email: normalizedEmail },
      });

      if (existingUser) {
        throw new Error("A user with this email already exists");
      }

      const activeTemplateCount = await tx.role.count({
        where: { isActive: true },
      });

      if (activeTemplateCount === 0) {
        throw new Error(
          "SchoolOS role templates have not been seeded. Run the RBAC seed before registering schools.",
        );
      }

      const slug = await createUniqueSchoolSlug(tx, input.schoolName);

      const school = await tx.school.create({
        data: {
          name: input.schoolName.trim(),
          slug,
          email: normalizedSchoolEmail,
          phone: input.phone,
        },
      });

      const now = new Date();

      // When verification is disabled, activate the school owner immediately.
      const user = await tx.user.create({
        data: {
          email: normalizedEmail,
          passwordHash,
          firstName: input.firstName.trim(),
          lastName: input.lastName.trim(),
          phone: input.phone,
          status: emailVerificationRequired ? "INVITED" : "ACTIVE",
          emailVerifiedAt: null,
          emailVerificationSentAt: emailVerificationRequired ? now : null,
        },
      });

      const membership = await tx.schoolMembership.create({
        data: {
          schoolId: school.id,
          userId: user.id,
          status: emailVerificationRequired ? "INVITED" : "ACTIVE",
          ...(!emailVerificationRequired ? { joinedAt: now } : {}),
        },
      });

      const ownerSchoolRoleId = await createSchoolRoleTemplates(
        tx,
        school.id,
      );

      await tx.userRole.create({
        data: {
          schoolId: school.id,
          membershipId: membership.id,
          roleId: ownerSchoolRoleId,
        },
      });

      await tx.schoolSetting.create({
        data: {
          schoolId: school.id,
        },
      });

      // Store only the token hash, and only when verification is enabled.
      if (emailVerificationRequired) {
        if (!verificationTokenHash || !verificationExpiresAt) {
          throw new Error("Verification token details are missing.");
        }

        await tx.emailVerificationToken.create({
          data: {
            userId: user.id,
            tokenHash: verificationTokenHash,
            expiresAt: verificationExpiresAt,
            purpose: "SCHOOL_REGISTRATION",
          },
        });
      }

      return {
        requiresEmailVerification: emailVerificationRequired,
        user: {
          id: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
        },
        school: {
          id: school.id,
          name: school.name,
          slug: school.slug,
        },
      };
    },
    { timeout: 30000 },
  );
}

// -----------------------------------------------------------------------------
// SHARED MEMBERSHIP ACCESS INCLUDE
// -----------------------------------------------------------------------------

/**
 * Shared nested include for login and /me.
 * Follows the RBAC v2 tenant-owned SchoolRole ->
 * SchoolRolePermission relationship.
 */
const membershipAccessInclude = {
  school: true,
  roles: {
    include: {
      role: {
        include: {
          permissions: {
            include: {
              permission: true,
            },
          },
        },
      },
    },
  },
  permissionOverrides: {
    where: { isActive: true },
    include: {
      permission: true,
    },
  },
} satisfies Prisma.SchoolMembershipInclude;

// -----------------------------------------------------------------------------
// LOGIN USER LOOKUP
// -----------------------------------------------------------------------------

export async function findUserForLogin(
  email: string,
  includePendingMemberships = false,
) {
  return prisma.user.findUnique({
    where: {
      email: email.toLowerCase().trim(),
    },
    include: {
      memberships: {
        where: {
          status: includePendingMemberships
            ? { in: ["ACTIVE", "INVITED"] }
            : "ACTIVE",
          isDeleted: false,
          school: {
            isDeleted: false,
            status: "ACTIVE",
          },
        },
        include: membershipAccessInclude,
        orderBy: {
          joinedAt: "asc",
        },
      },
    },
  });
}

/**
 * Temporarily activates a school-registration account at first login when
 * email verification is not being enforced. This does not mark the email as
 * verified. Only an INVITED user with an unverified email and their matching
 * INVITED, non-deleted membership can be activated.
 */
export async function activateUnverifiedMembershipForLogin(
  userId: string,
  membershipId: string,
  schoolId: string,
) {
  return prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({
      where: { id: userId },
      select: { id: true, status: true, emailVerifiedAt: true },
    });

    if (
      !user ||
      user.status !== "INVITED" ||
      user.emailVerifiedAt !== null
    ) {
      throw new Error("This account cannot be activated for login.");
    }

    const membership = await tx.schoolMembership.findFirst({
      where: {
        id: membershipId,
        userId,
        schoolId,
        status: "INVITED",
        isDeleted: false,
        school: { isDeleted: false, status: "ACTIVE" },
      },
      select: { id: true },
    });

    if (!membership) {
      throw new Error("The pending school membership cannot be activated.");
    }

    await tx.user.update({
      where: { id: userId },
      data: { status: "ACTIVE" },
    });

    await tx.schoolMembership.update({
      where: { id: membershipId },
      data: {
        status: "ACTIVE",
        joinedAt: new Date(),
        leftAt: null,
      },
    });
  });
}

// -----------------------------------------------------------------------------
// EMAIL VERIFICATION TOKEN LOOKUP
// -----------------------------------------------------------------------------

export async function findVerificationToken(
  tokenHash: string,
) {
  return prisma.emailVerificationToken.findUnique({
    where: { tokenHash },
    include: { user: true },
  });
}

// -----------------------------------------------------------------------------
// COMPLETE EMAIL VERIFICATION
// -----------------------------------------------------------------------------

/**
 * Consumes exactly one unexpired verification token.
 *
 * Token consumption, user activation and pending membership
 * activation happen inside one transaction.
 *
 * If any operation fails, the transaction rolls back.
 */
export async function completeEmailVerification(
  tokenId: string,
  userId: string,
) {
  return prisma.$transaction(async (tx) => {
    const now = new Date();

    // Atomically consume the token.
    // Only one concurrent request can delete this token.
    const consumed =
      await tx.emailVerificationToken.deleteMany({
        where: {
          id: tokenId,
          userId,
          expiresAt: {
            gt: now,
          },
        },
      });

    if (consumed.count !== 1) {
      throw new Error(
        "This verification link is invalid, expired or has already been used.",
      );
    }

    const existingUser = await tx.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        emailVerifiedAt: true,
        status: true,
      },
    });

    if (!existingUser) {
      throw new Error("User not found.");
    }

    // Handles an account that was already verified.
    if (existingUser.emailVerifiedAt) {
      await tx.emailVerificationToken.deleteMany({
        where: { userId },
      });

      return {
        id: existingUser.id,
        email: existingUser.email,
      };
    }

    // Do not reactivate suspended or deactivated accounts.
    const activated = await tx.user.updateMany({
      where: {
        id: userId,
        status: {
          in: ["INVITED", "ACTIVE"],
        },
        emailVerifiedAt: null,
      },
      data: {
        status: "ACTIVE",
        emailVerifiedAt: now,
        emailVerificationSentAt: null,
      },
    });

    if (activated.count !== 1) {
      throw new Error(
        "This account cannot be activated.",
      );
    }

    // Activate only pending, non-deleted memberships.
    await tx.schoolMembership.updateMany({
      where: {
        userId,
        status: "INVITED",
        isDeleted: false,
      },
      data: {
        status: "ACTIVE",
        joinedAt: now,
      },
    });

    // Remove any other outstanding verification tokens.
    await tx.emailVerificationToken.deleteMany({
      where: { userId },
    });

    return {
      id: existingUser.id,
      email: existingUser.email,
    };
  });
}

// -----------------------------------------------------------------------------
// DELETE USER VERIFICATION TOKENS
// -----------------------------------------------------------------------------

export async function deleteVerificationTokens(
  userId: string,
) {
  await prisma.emailVerificationToken.deleteMany({
    where: { userId },
  });
}

// -----------------------------------------------------------------------------
// AUTHENTICATED USER LOOKUP (/me)
// -----------------------------------------------------------------------------

export async function findAuthenticatedUser(
  userId: string,
  membershipId: string,
  schoolId: string,
  emailVerificationRequired = true,
) {
  return prisma.user.findFirst({
    where: {
      id: userId,
      status: "ACTIVE",
      ...(emailVerificationRequired
        ? { emailVerifiedAt: { not: null } }
        : {}),
      memberships: {
        some: {
          id: membershipId,
          schoolId,
          status: "ACTIVE",
          isDeleted: false,
          school: {
            isDeleted: false,
            status: "ACTIVE",
          },
        },
      },
    },
    include: {
      memberships: {
        where: {
          id: membershipId,
          schoolId,
          status: "ACTIVE",
          isDeleted: false,
          school: {
            isDeleted: false,
            status: "ACTIVE",
          },
        },
        include: membershipAccessInclude,
      },
    },
  });
}
