// import bcrypt from "bcrypt";
// import crypto from "node:crypto";
// import jwt from "jsonwebtoken";

// import { authConfig } from "../../config/auth.js";

// import {
//   completeEmailVerification,
//   createSchoolRegistration,
//   deleteVerificationTokens,
//   findAuthenticatedUser,
//   findUserByEmail,
//   findUserForLogin,
//   findVerificationToken,
// } from "./auth.repository.js";

// import type {
//   LoginInput,
//   RegisterSchoolInput,
//   VerifyEmailInput,
// } from "./auth.schema.js";

// import type {
//   LoginResult,
//   RegisterSchoolResult,
//   VerifyEmailResult,
// } from "./auth.types.js";
// import { verificationEmailTemplate } from "../notifications/email.templates.js";
// import { getEmailService } from "../notifications/email.factory.js";

// // -----------------------------------------------------------------------------
// // RBAC V2 ACCESS RESOLUTION
// // -----------------------------------------------------------------------------

// type AccessScope =
//   | "SCHOOL"
//   | "ASSIGNED_CAMPUS"
//   | "ASSIGNED_CLASSES"
//   | "ASSIGNED_SUBJECTS"
//   | "OWN_RECORDS"
//   | "LINKED_STUDENTS";

// type PermissionRecord = {
//   name: string;
//   isActive: boolean;
//   isDelegable: boolean;
// };

// type RolePermissionRecord = {
//   isEnabled: boolean;
//   scope: AccessScope;
//   permission: PermissionRecord;
// };

// type SchoolRoleRecord = {
//   code: string;
//   isActive: boolean;
//   isDeleted: boolean;
//   permissions: RolePermissionRecord[];
// };

// type MembershipRoleRecord = {
//   role: SchoolRoleRecord;
// };

// type PermissionOverrideRecord = {
//   effect: "GRANT" | "DENY";
//   scope: AccessScope;
//   isActive: boolean;
//   expiresAt: Date | null;
//   permission: PermissionRecord;
// };

// type MembershipAccessRecord = {
//   roles: MembershipRoleRecord[];
//   permissionOverrides: PermissionOverrideRecord[];
// };

// type ResolvedMembershipAccess = {
//   roles: string[];
//   permissions: string[];
//   permissionScopes: Record<string, AccessScope[]>;
// };

// /**
//  * Resolve school-specific role grants and membership overrides.
//  *
//  * Rules:
//  * - Role codes, not display names, are returned to the client and signed into JWTs.
//  * - Disabled role grants and inactive permissions are ignored.
//  * - Expired/inactive overrides are ignored.
//  * - Individual GRANT overrides only work for delegable permissions.
//  * - DENY overrides remove the matching permission scope.
//  * - Scope resolution is returned separately; controllers/services must enforce it
//  *   against actual records in addition to enforcing schoolId tenant isolation.
//  */
// function resolveMembershipAccess(
//   membership: MembershipAccessRecord,
// ): ResolvedMembershipAccess {
//   const now = new Date();

//   const activeRoles = membership.roles.filter(
//     ({ role }) => role.isActive && !role.isDeleted,
//   );

//   const roles = [
//     ...new Set(activeRoles.map(({ role }) => role.code)),
//   ];

//   const permissionScopes = new Map<string, Set<AccessScope>>();

//   const addScope = (permissionName: string, scope: AccessScope) => {
//     const scopes = permissionScopes.get(permissionName);

//     if (scopes) {
//       scopes.add(scope);
//       return;
//     }

//     permissionScopes.set(permissionName, new Set([scope]));
//   };

//   // Role grants are school-owned SchoolRolePermission records.
//   for (const { role } of activeRoles) {
//     for (const grant of role.permissions) {
//       if (!grant.isEnabled || !grant.permission.isActive) {
//         continue;
//       }

//       addScope(grant.permission.name, grant.scope);
//     }
//   }

//   const activeOverrides = membership.permissionOverrides.filter(
//     (override) =>
//       override.isActive &&
//       override.permission.isActive &&
//       (override.expiresAt === null || override.expiresAt > now),
//   );

//   // Individual grants are constrained by the permission catalogue's delegability.
//   for (const override of activeOverrides) {
//     if (
//       override.effect !== "GRANT" ||
//       !override.permission.isDelegable
//     ) {
//       continue;
//     }

//     addScope(override.permission.name, override.scope);
//   }

//   // A DENY takes precedence only for its matching scope.
//   for (const override of activeOverrides) {
//     if (override.effect !== "DENY") {
//       continue;
//     }

//     const scopes = permissionScopes.get(override.permission.name);
//     scopes?.delete(override.scope);

//     if (scopes && scopes.size === 0) {
//       permissionScopes.delete(override.permission.name);
//     }
//   }

//   const permissionScopesObject = Object.fromEntries(
//     [...permissionScopes.entries()].map(([name, scopes]) => [
//       name,
//       [...scopes],
//     ]),
//   ) as Record<string, AccessScope[]>;

//   return {
//     roles,
//     permissions: Object.keys(permissionScopesObject),
//     permissionScopes: permissionScopesObject,
//   };
// }

// // -----------------------------------------------------------------------------
// // EMAIL VERIFICATION HELPERS
// // -----------------------------------------------------------------------------

// function createVerificationToken(): string {
//   return crypto.randomBytes(32).toString("hex");
// }

// function hashToken(token: string): string {
//   return crypto.createHash("sha256").update(token).digest("hex");
// }

// /**
//  * Email verification is enabled by default.
//  * Set EMAIL_VERIFICATION_REQUIRED=false only for temporary development.
//  */
// function isEmailVerificationRequired(): boolean {
//   return (
//     process.env.EMAIL_VERIFICATION_REQUIRED?.trim().toLowerCase() !==
//     "false"
//   );
// }

// function getVerificationTtlMinutes(): number {
//   const value = Number(
//     process.env.EMAIL_VERIFICATION_TTL_MINUTES ?? 30,
//   );

//   if (
//     !Number.isInteger(value) ||
//     value < 1 ||
//     value > 1440
//   ) {
//     throw new Error(
//       "EMAIL_VERIFICATION_TTL_MINUTES must be an integer between 1 and 1440.",
//     );
//   }

//   return value;
// }

// function getVerificationExpiry(ttlMinutes: number): Date {
//   return new Date(Date.now() + ttlMinutes * 60 * 1000);
// }

// function buildVerificationUrl(rawToken: string): string {
//   const configuredWebAppUrl = process.env.WEB_APP_URL?.trim();

//   if (!configuredWebAppUrl) {
//     throw new Error("WEB_APP_URL is not configured.");
//   }

//   let webAppUrl: URL;

//   try {
//     webAppUrl = new URL(configuredWebAppUrl);
//   } catch {
//     throw new Error("WEB_APP_URL must be a valid absolute URL.");
//   }

//   if (
//     process.env.NODE_ENV === "production" &&
//     webAppUrl.protocol !== "https:"
//   ) {
//     throw new Error("WEB_APP_URL must use HTTPS in production.");
//   }

//   const verificationUrl = new URL("/verify-email", webAppUrl);
//   verificationUrl.searchParams.set("token", rawToken);
//   verificationUrl.searchParams.set("flow", "registration");

//   return verificationUrl.toString();
// }

// // -----------------------------------------------------------------------------
// // SCHOOL REGISTRATION
// // -----------------------------------------------------------------------------

// export async function registerSchool(
//   input: RegisterSchoolInput,
// ): Promise<RegisterSchoolResult> {
//   const normalizedEmail = input.email.toLowerCase().trim();
//   const emailVerificationRequired = isEmailVerificationRequired();

//   console.info("[AUTH] Starting school registration.");

//   const existingUser = await findUserByEmail(normalizedEmail);

//   if (existingUser) {
//     throw new Error("A user with this email already exists");
//   }

//   const passwordHash = await bcrypt.hash(input.password, 12);

//   let rawToken: string | null = null;
//   let tokenHash: string | null = null;
//   let verificationExpiresAt: Date | null = null;
//   let ttlMinutes: number | null = null;

//   if (emailVerificationRequired) {
//     rawToken = createVerificationToken();
//     tokenHash = hashToken(rawToken);
//     ttlMinutes = getVerificationTtlMinutes();
//     verificationExpiresAt = getVerificationExpiry(ttlMinutes);
//   }

//   const result = await createSchoolRegistration(
//     input,
//     passwordHash,
//     tokenHash,
//     verificationExpiresAt,
//     emailVerificationRequired,
//   );

//   console.info("[AUTH] School registration record created.", {
//     userId: result.user.id,
//     schoolId: result.school.id,
//     requiresEmailVerification: result.requiresEmailVerification,
//   });

//   // Temporary development mode: user and owner membership are already ACTIVE.
//   if (!emailVerificationRequired) {
//     return result;
//   }

//   try {
//     const verificationUrl = buildVerificationUrl(rawToken!);

//     // DEVELOPMENT ONLY: print the link so it can be opened manually while
//     // building the frontend verification flow. Never expose this URL in API
//     // responses, and never print it in production because it contains a token.
//     if (process.env.NODE_ENV !== "production") {
//       console.log("\n========== SCHOOLOS EMAIL VERIFICATION (DEV) ==========");
//       console.log("Recipient:", result.user.email);
//       console.log("Verification URL:", verificationUrl);
//       console.log("Expires at:", verificationExpiresAt?.toISOString());
//       console.log("Expires in (minutes):", ttlMinutes);
//       console.log("=======================================================\n");
//     }

//     const email = verificationEmailTemplate({
//       firstName: result.user.firstName,
//       verificationUrl,
//       expiresInMinutes: ttlMinutes!,
//     });

//     console.info("[EMAIL] Sending verification email.", {
//       userId: result.user.id,
//       recipient: result.user.email,
//       subject: email.subject,
//     });

//     await getEmailService().send({
//       to: result.user.email,
//       subject: email.subject,
//       html: email.html,
//       text: email.text,
//     });

//     console.info("[EMAIL] Verification email accepted by provider.", {
//       userId: result.user.id,
//       recipient: result.user.email,
//     });
//   } catch (error) {
//     // Registration remains committed. The account stays pending until verified.
//     console.error("[EMAIL] Verification email delivery failed.", {
//       userId: result.user.id,
//       recipient: result.user.email,
//       error:
//         error instanceof Error
//           ? error.message.slice(0, 300)
//           : "Unknown email provider error",
//     });
//   }

//   return result;
// }

// // -----------------------------------------------------------------------------
// // EMAIL VERIFICATION
// // -----------------------------------------------------------------------------

// export async function verifyEmail(
//   input: VerifyEmailInput,
// ): Promise<VerifyEmailResult> {
//   console.log("[EMAIL VERIFICATION] Verification attempt started");

//   const tokenHash = hashToken(input.token);
//   const record = await findVerificationToken(tokenHash);

//   if (!record) {
//     throw new Error(
//       "This verification link is invalid or has already been used",
//     );
//   }

//   if (record.expiresAt <= new Date()) {
//     await deleteVerificationTokens(record.userId);
//     throw new Error("This verification link has expired");
//   }

//   try {
//     const user = await completeEmailVerification(
//       record.id,
//       record.userId,
//     );

//     console.log(
//       `[EMAIL VERIFICATION] Email successfully verified for ${user.email}`,
//     );

//     return {
//       verified: true,
//       email: user.email,
//     };
//   } catch (error) {
//     console.error(
//       `[EMAIL VERIFICATION] Failed to verify email for user ${record.userId}:`,
//       error,
//     );
//     throw error;
//   }
// }

// // -----------------------------------------------------------------------------
// // JWT
// // -----------------------------------------------------------------------------

// export function issueSchoolAccessToken({
//   userId,
//   membershipId,
//   schoolId,
//   roles,
// }: {
//   userId: string;
//   membershipId: string;
//   schoolId: string;
//   roles: string[];
// }) {
//   return jwt.sign(
//     {
//       sub: userId,
//       membershipId,
//       schoolId,
//       roles,
//     },
//     authConfig.jwtSecret,
//     {
//       expiresIn: authConfig.jwtExpiresIn,
//     },
//   );
// }

// // -----------------------------------------------------------------------------
// // LOGIN
// // -----------------------------------------------------------------------------

// export async function login(
//   input: LoginInput,
// ): Promise<LoginResult> {
//   const email = input.email.toLowerCase().trim();
//   const user = await findUserForLogin(email);

//   if (!user) {
//     throw new Error("Invalid email or password");
//   }

//   if (isEmailVerificationRequired() && !user.emailVerifiedAt) {
//     throw new Error(
//       "Please verify your email address before signing in.",
//     );
//   }

//   if (user.status !== "ACTIVE") {
//     throw new Error("This account is not active.");
//   }

//   const passwordMatches = await bcrypt.compare(
//     input.password,
//     user.passwordHash,
//   );

//   if (!passwordMatches) {
//     throw new Error("Invalid email or password");
//   }

//   if (user.memberships.length === 0) {
//     throw new Error("User does not belong to an active school");
//   }

//   // Current product behaviour: use the first active membership.
//   // A school-selection flow can replace this when multi-school login is added.
//   const membership = user.memberships[0];

//   if (!membership) {
//     throw new Error("Active school membership not found");
//   }

//   const { roles, permissions } = resolveMembershipAccess(membership);

//   if (roles.length === 0) {
//     throw new Error(
//       "No active school role is assigned to this membership.",
//     );
//   }

//   console.info("[AUTH] Login access resolved", {
//     userId: user.id,
//     membershipId: membership.id,
//     schoolId: membership.schoolId,
//     roles,
//     permissionsCount: permissions.length,
//   });

//   const accessToken = issueSchoolAccessToken({
//     userId: user.id,
//     membershipId: membership.id,
//     schoolId: membership.schoolId,
//     roles,
//   });

//   return {
//     accessToken,
//     user: {
//       id: user.id,
//       firstName: user.firstName,
//       lastName: user.lastName,
//       email: user.email,
//     },
//     school: {
//       id: membership.school.id,
//       name: membership.school.name,
//       slug: membership.school.slug,
//     },
//     roles,
//     permissions,
//   };
// }

// // -----------------------------------------------------------------------------
// // CURRENT AUTHENTICATED USER (/me)
// // -----------------------------------------------------------------------------

// export async function getCurrentUser({
//   userId,
//   membershipId,
//   schoolId,
// }: {
//   userId: string;
//   membershipId: string;
//   schoolId: string;
// }) {
//   const user = await findAuthenticatedUser(
//     userId,
//     membershipId,
//     schoolId,
//     isEmailVerificationRequired(),
//   );

//   if (!user) {
//     throw new Error(
//       "Authenticated school membership is no longer active",
//     );
//   }

//   const membership = user.memberships[0];

//   if (
//     !membership ||
//     membership.id !== membershipId ||
//     membership.schoolId !== schoolId
//   ) {
//     throw new Error("Authenticated school membership not found");
//   }

//   const { roles, permissions } = resolveMembershipAccess(membership);

//   if (roles.length === 0) {
//     throw new Error(
//       "No active school role is assigned to this membership.",
//     );
//   }

//   console.info("[AUTH] Current user access resolved", {
//     userId: user.id,
//     membershipId: membership.id,
//     schoolId: membership.schoolId,
//     roles,
//     permissionsCount: permissions.length,
//   });

//   return {
//     user: {
//       id: user.id,
//       firstName: user.firstName,
//       lastName: user.lastName,
//       email: user.email,
//       phone: user.phone,
//       profilePhotoUrl: user.profilePhotoUrl,
//     },
//     school: {
//       id: membership.school.id,
//       name: membership.school.name,
//       slug: membership.school.slug,
//       logoUrl: membership.school.logoUrl,
//       primaryColor: membership.school.primaryColor,
//       secondaryColor: membership.school.secondaryColor,
//     },
//     membership: {
//       id: membership.id,
//       status: membership.status,
//       joinedAt: membership.joinedAt,
//     },
//     roles,
//     permissions,
//   };
// }
import bcrypt from "bcrypt";
import crypto from "node:crypto";
import jwt from "jsonwebtoken";

import { authConfig } from "../../config/auth.js";

import {
  activateUnverifiedMembershipForLogin,
  completeEmailVerification,
  createSchoolRegistration,
  deleteVerificationTokens,
  findAuthenticatedUser,
  findUserByEmail,
  findUserForLogin,
  findVerificationToken,
} from "./auth.repository.js";

import type {
  LoginInput,
  RegisterSchoolInput,
  VerifyEmailInput,
} from "./auth.schema.js";

import type {
  LoginResult,
  RegisterSchoolResult,
  VerifyEmailResult,
} from "./auth.types.js";
import { verificationEmailTemplate } from "../notifications/email.templates.js";
import { getEmailService } from "../notifications/email.factory.js";

// -----------------------------------------------------------------------------
// RBAC V2 ACCESS RESOLUTION
// -----------------------------------------------------------------------------

type AccessScope =
  | "SCHOOL"
  | "ASSIGNED_CAMPUS"
  | "ASSIGNED_CLASSES"
  | "ASSIGNED_SUBJECTS"
  | "OWN_RECORDS"
  | "LINKED_STUDENTS";

type PermissionRecord = {
  name: string;
  isActive: boolean;
  isDelegable: boolean;
};

type RolePermissionRecord = {
  isEnabled: boolean;
  scope: AccessScope;
  permission: PermissionRecord;
};

type SchoolRoleRecord = {
  code: string;
  isActive: boolean;
  isDeleted: boolean;
  permissions: RolePermissionRecord[];
};

type MembershipRoleRecord = {
  role: SchoolRoleRecord;
};

type PermissionOverrideRecord = {
  effect: "GRANT" | "DENY";
  scope: AccessScope;
  isActive: boolean;
  expiresAt: Date | null;
  permission: PermissionRecord;
};

type MembershipAccessRecord = {
  roles: MembershipRoleRecord[];
  permissionOverrides: PermissionOverrideRecord[];
};

type ResolvedMembershipAccess = {
  roles: string[];
  permissions: string[];
  permissionScopes: Record<string, AccessScope[]>;
};

/**
 * Resolve school-specific role grants and membership overrides.
 *
 * Rules:
 * - Role codes, not display names, are returned to the client and signed into JWTs.
 * - Disabled role grants and inactive permissions are ignored.
 * - Expired/inactive overrides are ignored.
 * - Individual GRANT overrides only work for delegable permissions.
 * - DENY overrides remove the matching permission scope.
 * - Scope resolution is returned separately; controllers/services must enforce it
 *   against actual records in addition to enforcing schoolId tenant isolation.
 */
function resolveMembershipAccess(
  membership: MembershipAccessRecord,
): ResolvedMembershipAccess {
  const now = new Date();

  const activeRoles = membership.roles.filter(
    ({ role }) => role.isActive && !role.isDeleted,
  );

  const roles = [
    ...new Set(activeRoles.map(({ role }) => role.code)),
  ];

  const permissionScopes = new Map<string, Set<AccessScope>>();

  const addScope = (permissionName: string, scope: AccessScope) => {
    const scopes = permissionScopes.get(permissionName);

    if (scopes) {
      scopes.add(scope);
      return;
    }

    permissionScopes.set(permissionName, new Set([scope]));
  };

  // Role grants are school-owned SchoolRolePermission records.
  for (const { role } of activeRoles) {
    for (const grant of role.permissions) {
      if (!grant.isEnabled || !grant.permission.isActive) {
        continue;
      }

      addScope(grant.permission.name, grant.scope);
    }
  }

  const activeOverrides = membership.permissionOverrides.filter(
    (override) =>
      override.isActive &&
      override.permission.isActive &&
      (override.expiresAt === null || override.expiresAt > now),
  );

  // Individual grants are constrained by the permission catalogue's delegability.
  for (const override of activeOverrides) {
    if (
      override.effect !== "GRANT" ||
      !override.permission.isDelegable
    ) {
      continue;
    }

    addScope(override.permission.name, override.scope);
  }

  // A DENY takes precedence only for its matching scope.
  for (const override of activeOverrides) {
    if (override.effect !== "DENY") {
      continue;
    }

    const scopes = permissionScopes.get(override.permission.name);
    scopes?.delete(override.scope);

    if (scopes && scopes.size === 0) {
      permissionScopes.delete(override.permission.name);
    }
  }

  const permissionScopesObject = Object.fromEntries(
    [...permissionScopes.entries()].map(([name, scopes]) => [
      name,
      [...scopes],
    ]),
  ) as Record<string, AccessScope[]>;

  return {
    roles,
    permissions: Object.keys(permissionScopesObject),
    permissionScopes: permissionScopesObject,
  };
}

// -----------------------------------------------------------------------------
// EMAIL VERIFICATION HELPERS
// -----------------------------------------------------------------------------

function createVerificationToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

/**
 * Email verification is temporarily optional.
 * Set EMAIL_VERIFICATION_REQUIRED=true when the product is ready to enforce it.
 * Unset or false keeps registration and login available before verification.
 */
function isEmailVerificationRequired(): boolean {
  return (
    process.env.EMAIL_VERIFICATION_REQUIRED?.trim().toLowerCase() ===
    "true"
  );
}

function getVerificationTtlMinutes(): number {
  const value = Number(
    process.env.EMAIL_VERIFICATION_TTL_MINUTES ?? 30,
  );

  if (
    !Number.isInteger(value) ||
    value < 1 ||
    value > 1440
  ) {
    throw new Error(
      "EMAIL_VERIFICATION_TTL_MINUTES must be an integer between 1 and 1440.",
    );
  }

  return value;
}

function getVerificationExpiry(ttlMinutes: number): Date {
  return new Date(Date.now() + ttlMinutes * 60 * 1000);
}

function buildVerificationUrl(rawToken: string): string {
  const configuredWebAppUrl = process.env.WEB_APP_URL?.trim();

  if (!configuredWebAppUrl) {
    throw new Error("WEB_APP_URL is not configured.");
  }

  let webAppUrl: URL;

  try {
    webAppUrl = new URL(configuredWebAppUrl);
  } catch {
    throw new Error("WEB_APP_URL must be a valid absolute URL.");
  }

  if (
    process.env.NODE_ENV === "production" &&
    webAppUrl.protocol !== "https:"
  ) {
    throw new Error("WEB_APP_URL must use HTTPS in production.");
  }

  const verificationUrl = new URL("/verify-email", webAppUrl);
  verificationUrl.searchParams.set("token", rawToken);
  verificationUrl.searchParams.set("flow", "registration");

  return verificationUrl.toString();
}

// -----------------------------------------------------------------------------
// SCHOOL REGISTRATION
// -----------------------------------------------------------------------------

export async function registerSchool(
  input: RegisterSchoolInput,
): Promise<RegisterSchoolResult> {
  const normalizedEmail = input.email.toLowerCase().trim();
  const emailVerificationRequired = isEmailVerificationRequired();

  console.info("[AUTH] Starting school registration.");

  const existingUser = await findUserByEmail(normalizedEmail);

  if (existingUser) {
    throw new Error("A user with this email already exists");
  }

  const passwordHash = await bcrypt.hash(input.password, 12);

  let rawToken: string | null = null;
  let tokenHash: string | null = null;
  let verificationExpiresAt: Date | null = null;
  let ttlMinutes: number | null = null;

  if (emailVerificationRequired) {
    rawToken = createVerificationToken();
    tokenHash = hashToken(rawToken);
    ttlMinutes = getVerificationTtlMinutes();
    verificationExpiresAt = getVerificationExpiry(ttlMinutes);
  }

  const result = await createSchoolRegistration(
    input,
    passwordHash,
    tokenHash,
    verificationExpiresAt,
    emailVerificationRequired,
  );

  console.info("[AUTH] School registration record created.", {
    userId: result.user.id,
    schoolId: result.school.id,
    requiresEmailVerification: result.requiresEmailVerification,
  });

  // Temporary development mode: user and owner membership are already ACTIVE.
  if (!emailVerificationRequired) {
    return result;
  }

  try {
    const verificationUrl = buildVerificationUrl(rawToken!);

    // DEVELOPMENT ONLY: print the link so it can be opened manually while
    // building the frontend verification flow. Never expose this URL in API
    // responses, and never print it in production because it contains a token.
    if (process.env.NODE_ENV !== "production") {
      console.log("\n========== SCHOOLOS EMAIL VERIFICATION (DEV) ==========");
      console.log("Recipient:", result.user.email);
      console.log("Verification URL:", verificationUrl);
      console.log("Expires at:", verificationExpiresAt?.toISOString());
      console.log("Expires in (minutes):", ttlMinutes);
      console.log("=======================================================\n");
    }

    const email = verificationEmailTemplate({
      firstName: result.user.firstName,
      verificationUrl,
      expiresInMinutes: ttlMinutes!,
    });

    console.info("[EMAIL] Sending verification email.", {
      userId: result.user.id,
      recipient: result.user.email,
      subject: email.subject,
    });

    await getEmailService().send({
      to: result.user.email,
      subject: email.subject,
      html: email.html,
      text: email.text,
    });

    console.info("[EMAIL] Verification email accepted by provider.", {
      userId: result.user.id,
      recipient: result.user.email,
    });
  } catch (error) {
    // Registration remains committed. The account stays pending until verified.
    console.error("[EMAIL] Verification email delivery failed.", {
      userId: result.user.id,
      recipient: result.user.email,
      error:
        error instanceof Error
          ? error.message.slice(0, 300)
          : "Unknown email provider error",
    });
  }

  return result;
}

// -----------------------------------------------------------------------------
// EMAIL VERIFICATION
// -----------------------------------------------------------------------------

export async function verifyEmail(
  input: VerifyEmailInput,
): Promise<VerifyEmailResult> {
  console.log("[EMAIL VERIFICATION] Verification attempt started");

  const tokenHash = hashToken(input.token);
  const record = await findVerificationToken(tokenHash);

  if (!record) {
    throw new Error(
      "This verification link is invalid or has already been used",
    );
  }

  if (record.expiresAt <= new Date()) {
    await deleteVerificationTokens(record.userId);
    throw new Error("This verification link has expired");
  }

  try {
    const user = await completeEmailVerification(
      record.id,
      record.userId,
    );

    console.log(
      `[EMAIL VERIFICATION] Email successfully verified for ${user.email}`,
    );

    return {
      verified: true,
      email: user.email,
    };
  } catch (error) {
    console.error(
      `[EMAIL VERIFICATION] Failed to verify email for user ${record.userId}:`,
      error,
    );
    throw error;
  }
}

// -----------------------------------------------------------------------------
// JWT
// -----------------------------------------------------------------------------

export function issueSchoolAccessToken({
  userId,
  membershipId,
  schoolId,
  roles,
}: {
  userId: string;
  membershipId: string;
  schoolId: string;
  roles: string[];
}) {
  return jwt.sign(
    {
      sub: userId,
      membershipId,
      schoolId,
      roles,
    },
    authConfig.jwtSecret,
    {
      expiresIn: authConfig.jwtExpiresIn,
    },
  );
}

// -----------------------------------------------------------------------------
// LOGIN
// -----------------------------------------------------------------------------

export async function login(
  input: LoginInput,
): Promise<LoginResult> {
  const email = input.email.toLowerCase().trim();
  const emailVerificationRequired = isEmailVerificationRequired();
  const user = await findUserForLogin(
    email,
    !emailVerificationRequired,
  );

  if (!user) {
    throw new Error("Invalid email or password");
  }

  if (emailVerificationRequired && !user.emailVerifiedAt) {
    throw new Error(
      "Please verify your email address before signing in.",
    );
  }

  const canActivateUnverifiedRegistration =
    !emailVerificationRequired &&
    user.status === "INVITED" &&
    user.emailVerifiedAt === null;

  if (user.status !== "ACTIVE" && !canActivateUnverifiedRegistration) {
    throw new Error("This account is not active.");
  }

  const passwordMatches = await bcrypt.compare(
    input.password,
    user.passwordHash,
  );

  if (!passwordMatches) {
    throw new Error("Invalid email or password");
  }

  if (user.memberships.length === 0) {
    throw new Error("User does not belong to an active school");
  }

  // Prefer an already-active membership. A pending registration membership is
  // activated only after the password has been verified successfully.
  const membership = canActivateUnverifiedRegistration
    ? user.memberships.find((item) => item.status === "INVITED")
    : user.memberships.find((item) => item.status === "ACTIVE");

  if (!membership) {
    throw new Error("Active school membership not found");
  }

  if (membership.status === "INVITED") {
    if (!canActivateUnverifiedRegistration) {
      throw new Error("This school membership is not active.");
    }

    await activateUnverifiedMembershipForLogin(
      user.id,
      membership.id,
      membership.schoolId,
    );
  }

  const { roles, permissions } = resolveMembershipAccess(membership);

  if (roles.length === 0) {
    throw new Error(
      "No active school role is assigned to this membership.",
    );
  }

  console.info("[AUTH] Login access resolved", {
    userId: user.id,
    membershipId: membership.id,
    schoolId: membership.schoolId,
    emailVerified: Boolean(user.emailVerifiedAt),
    roles,
    permissionsCount: permissions.length,
  });

  const accessToken = issueSchoolAccessToken({
    userId: user.id,
    membershipId: membership.id,
    schoolId: membership.schoolId,
    roles,
  });

  return {
    accessToken,
    user: {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
    },
    school: {
      id: membership.school.id,
      name: membership.school.name,
      slug: membership.school.slug,
    },
    roles,
    permissions,
  };
}

// -----------------------------------------------------------------------------
// CURRENT AUTHENTICATED USER (/me)
// -----------------------------------------------------------------------------

export async function getCurrentUser({
  userId,
  membershipId,
  schoolId,
}: {
  userId: string;
  membershipId: string;
  schoolId: string;
}) {
  const user = await findAuthenticatedUser(
    userId,
    membershipId,
    schoolId,
    isEmailVerificationRequired(),
  );

  if (!user) {
    throw new Error(
      "Authenticated school membership is no longer active",
    );
  }

  const membership = user.memberships[0];

  if (
    !membership ||
    membership.id !== membershipId ||
    membership.schoolId !== schoolId
  ) {
    throw new Error("Authenticated school membership not found");
  }

  const { roles, permissions } = resolveMembershipAccess(membership);

  if (roles.length === 0) {
    throw new Error(
      "No active school role is assigned to this membership.",
    );
  }

  console.info("[AUTH] Current user access resolved", {
    userId: user.id,
    membershipId: membership.id,
    schoolId: membership.schoolId,
    roles,
    permissionsCount: permissions.length,
  });

  return {
    user: {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone,
      profilePhotoUrl: user.profilePhotoUrl,
    },
    school: {
      id: membership.school.id,
      name: membership.school.name,
      slug: membership.school.slug,
      logoUrl: membership.school.logoUrl,
      primaryColor: membership.school.primaryColor,
      secondaryColor: membership.school.secondaryColor,
    },
    membership: {
      id: membership.id,
      status: membership.status,
      joinedAt: membership.joinedAt,
    },
    roles,
    permissions,
  };
}
