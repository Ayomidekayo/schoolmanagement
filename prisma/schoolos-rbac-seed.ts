




import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../apps/api/src/generated/prisma/client.js";

import dotenv from "dotenv";
import { resolve } from "node:path";
import { prisma } from "../apps/api/src/database/prisma.js";

// Load the API environment file when running from project root.
const envPath = resolve(process.cwd(), "apps/api/.env");

const envResult = dotenv.config({ path: envPath });

if (envResult.error) {
  throw new Error(
    `Unable to load environment file: ${envPath}. ${envResult.error.message}`,
  );
}

type Scope =
  | "SCHOOL"
  | "ASSIGNED_CAMPUS"
  | "ASSIGNED_CLASSES"
  | "ASSIGNED_SUBJECTS"
  | "OWN_RECORDS"
  | "LINKED_STUDENTS";

type Sensitivity = "STANDARD" | "SENSITIVE" | "CRITICAL";

type PermissionDefinition = {
  name: string;
  module: string;
  description: string;
  sensitivity: Sensitivity;
  isDelegable: boolean;
  defaultForSchoolAdmin: boolean;
  sortOrder: number;
};

type PermissionGrant = { name: string; scope: Scope };

type RoleDefinition = {
  name: string;
  description: string;
  version: number;
  isProtected: boolean;
  grants: PermissionGrant[];
};

const S = "SCHOOL";
const C = "ASSIGNED_CLASSES";
const U = "OWN_RECORDS";
const L = "LINKED_STUDENTS";
const CAMPUS = "ASSIGNED_CAMPUS";
const SUBJECTS = "ASSIGNED_SUBJECTS";

const permission = (
  name: string,
  module: string,
  description: string,
  sensitivity: Sensitivity = "STANDARD",
  isDelegable = true,
  defaultForSchoolAdmin = true,
  sortOrder = 100,
): PermissionDefinition => ({
  name,
  module,
  description,
  sensitivity,
  isDelegable,
  defaultForSchoolAdmin,
  sortOrder,
});

/**
 * Canonical permission catalogue.
 *
 * Important:
 * - School Admin receives every permission marked defaultForSchoolAdmin.
 * - School Admin intentionally does not receive role-management or SchoolOS
 *   subscription-billing permissions by default.
 * - School owners can customize their school's SCHOOL_ADMIN role copy.
 * - Platform-level permissions are not in this catalogue; they remain under
 *   PlatformUserRole and platform-only services.
 */
export const permissions: PermissionDefinition[] = [
  // Students and guardians
  permission("SCHOOL.STUDENTS.PROFILE.VIEW", "STUDENTS", "View student profile information", "SENSITIVE"),
  permission("SCHOOL.STUDENTS.DIRECTORY.VIEW", "STUDENTS", "View the school student directory", "SENSITIVE"),
  permission("SCHOOL.STUDENTS.CREATE", "STUDENTS", "Create student profiles", "SENSITIVE"),
  permission("SCHOOL.STUDENTS.UPDATE", "STUDENTS", "Update student profiles", "SENSITIVE"),
  permission("SCHOOL.STUDENTS.ARCHIVE", "STUDENTS", "Archive student profiles without erasing academic history", "SENSITIVE"),
  permission("SCHOOL.STUDENTS.EXPORT", "STUDENTS", "Export student data", "SENSITIVE"),
  permission("SCHOOL.PARENTS.VIEW", "PARENTS", "View parent and guardian profiles", "SENSITIVE"),
  permission("SCHOOL.PARENTS.CREATE", "PARENTS", "Create parent and guardian profiles", "SENSITIVE"),
  permission("SCHOOL.PARENTS.UPDATE", "PARENTS", "Update parent and guardian profiles", "SENSITIVE"),

  // Staff and admissions
  permission("SCHOOL.STAFF.VIEW", "STAFF", "View school staff profiles", "SENSITIVE"),
  permission("SCHOOL.STAFF.CREATE", "STAFF", "Create staff profiles", "SENSITIVE"),
  permission("SCHOOL.STAFF.UPDATE", "STAFF", "Update staff profiles", "SENSITIVE"),
  permission("SCHOOL.STAFF.ARCHIVE", "STAFF", "Archive staff profiles", "SENSITIVE"),
  permission("SCHOOL.ADMISSIONS.VIEW", "ADMISSIONS", "View admission applications", "SENSITIVE"),
  permission("SCHOOL.ADMISSIONS.MANAGE", "ADMISSIONS", "Create and manage admission applications", "SENSITIVE"),
  permission("SCHOOL.ADMISSIONS.DECIDE", "ADMISSIONS", "Approve or reject admission applications", "SENSITIVE"),

  // Academic structure and enrollment
  permission("SCHOOL.ACADEMICS.VIEW", "ACADEMICS", "View academic sessions, periods and configuration"),
  permission("SCHOOL.ACADEMICS.MANAGE", "ACADEMICS", "Manage academic sessions, periods and configuration", "SENSITIVE"),
  permission("SCHOOL.CLASSES.VIEW", "ACADEMICS", "View classes and sections"),
  permission("SCHOOL.CLASSES.MANAGE", "ACADEMICS", "Manage classes and sections", "SENSITIVE"),
  permission("SCHOOL.SUBJECTS.VIEW", "ACADEMICS", "View school subjects"),
  permission("SCHOOL.SUBJECTS.MANAGE", "ACADEMICS", "Manage school subjects", "SENSITIVE"),
  permission("SCHOOL.CLASS_SUBJECTS.VIEW", "ACADEMICS", "View class-subject assignments"),
  permission("SCHOOL.CLASS_SUBJECTS.MANAGE", "ACADEMICS", "Manage class-subject assignments", "SENSITIVE"),
  permission("SCHOOL.TEACHING_ASSIGNMENTS.VIEW", "ACADEMICS", "View staff teaching assignments", "SENSITIVE"),
  permission("SCHOOL.TEACHING_ASSIGNMENTS.MANAGE", "ACADEMICS", "Create and manage staff teaching assignments", "SENSITIVE"),
  permission("SCHOOL.ENROLLMENTS.VIEW", "ENROLLMENT", "View student academic enrollments", "SENSITIVE"),
  permission("SCHOOL.ENROLLMENTS.CREATE", "ENROLLMENT", "Enroll students into an academic session", "SENSITIVE"),
  permission("SCHOOL.ENROLLMENTS.UPDATE", "ENROLLMENT", "Update academic enrollment records", "SENSITIVE"),
  permission("SCHOOL.ENROLLMENTS.TRANSFER", "ENROLLMENT", "Transfer students between classes, sections or schools", "SENSITIVE"),
  permission("SCHOOL.ENROLLMENTS.WITHDRAW", "ENROLLMENT", "Withdraw students from an academic enrollment", "SENSITIVE"),
  permission("SCHOOL.PROMOTION.VIEW", "PROMOTION", "View promotion and progression records", "SENSITIVE"),
  permission("SCHOOL.PROMOTION.MANAGE", "PROMOTION", "Prepare promotion batches and progression recommendations", "SENSITIVE"),
  permission("SCHOOL.PROMOTION.APPROVE", "PROMOTION", "Approve student promotion, retention or graduation decisions", "SENSITIVE"),

  // Attendance
  permission("SCHOOL.ATTENDANCE.VIEW", "ATTENDANCE", "View attendance records", "SENSITIVE"),
  permission("SCHOOL.ATTENDANCE.VIEW_PUBLISHED", "ATTENDANCE", "View attendance released to students or parents", "SENSITIVE"),
  permission("SCHOOL.ATTENDANCE.MARK", "ATTENDANCE", "Mark attendance for authorized classes", "SENSITIVE"),
  permission("SCHOOL.ATTENDANCE.CORRECT", "ATTENDANCE", "Correct finalized attendance through an audited workflow", "SENSITIVE"),
  permission("SCHOOL.ATTENDANCE.CLOSE", "ATTENDANCE", "Close attendance sessions", "SENSITIVE"),
  permission("SCHOOL.ATTENDANCE.EXPORT", "ATTENDANCE", "Export attendance records", "SENSITIVE"),

  // Assessments and examinations
  permission("SCHOOL.ASSESSMENTS.VIEW", "ASSESSMENTS", "View assessments and assessment scores", "SENSITIVE"),
  permission("SCHOOL.ASSESSMENTS.MANAGE", "ASSESSMENTS", "Create and manage assessments", "SENSITIVE"),
  permission("SCHOOL.ASSESSMENTS.GRADE", "ASSESSMENTS", "Enter and update assessment scores", "SENSITIVE"),
  permission("SCHOOL.EXAMINATIONS.VIEW", "EXAMINATIONS", "View examinations and examination schedules", "SENSITIVE"),
  permission("SCHOOL.EXAMINATIONS.MANAGE", "EXAMINATIONS", "Create and manage examinations", "SENSITIVE"),
  permission("SCHOOL.EXAMINATIONS.SCHEDULE", "EXAMINATIONS", "Schedule and open examinations", "SENSITIVE"),
  permission("SCHOOL.EXAMINATIONS.GRADE", "EXAMINATIONS", "Mark and grade examination submissions", "SENSITIVE"),
  permission("SCHOOL.EXAMINATIONS.PUBLISH", "EXAMINATIONS", "Publish examination outcomes", "SENSITIVE"),

  // Results
  permission("SCHOOL.RESULTS.VIEW", "RESULTS", "View internal academic results", "SENSITIVE"),
  permission("SCHOOL.RESULTS.VIEW_PUBLISHED", "RESULTS", "View published results released to students or parents", "SENSITIVE"),
  permission("SCHOOL.RESULTS.ENTER", "RESULTS", "Enter academic results", "SENSITIVE"),
  permission("SCHOOL.RESULTS.EDIT_DRAFT", "RESULTS", "Edit results before approval and publication", "SENSITIVE"),
  permission("SCHOOL.RESULTS.APPROVE", "RESULTS", "Approve results for publication", "SENSITIVE"),
  permission("SCHOOL.RESULTS.PUBLISH", "RESULTS", "Publish finalized academic results", "SENSITIVE"),
  permission("SCHOOL.RESULTS.AMEND", "RESULTS", "Request or process audited result amendments", "SENSITIVE"),
  permission("SCHOOL.RESULTS.EXPORT", "RESULTS", "Export academic results and report cards", "SENSITIVE"),

  // Timetable and communication
  permission("SCHOOL.TIMETABLE.VIEW", "TIMETABLE", "View authorized timetables"),
  permission("SCHOOL.TIMETABLE.MANAGE", "TIMETABLE", "Manage timetable configuration and schedules", "SENSITIVE"),
  permission("SCHOOL.TIMETABLE.PUBLISH", "TIMETABLE", "Publish timetables", "SENSITIVE"),
  permission("SCHOOL.CALENDAR.VIEW", "CALENDAR", "View school calendar and events"),
  permission("SCHOOL.CALENDAR.MANAGE", "CALENDAR", "Manage school calendar and events", "SENSITIVE"),
  permission("SCHOOL.ANNOUNCEMENTS.VIEW", "COMMUNICATIONS", "View school announcements"),
  permission("SCHOOL.ANNOUNCEMENTS.MANAGE", "COMMUNICATIONS", "Create and manage school announcements", "SENSITIVE"),

  // Finance: school operations, distinct from SchoolOS subscription billing
  permission("SCHOOL.FINANCE.DASHBOARD.VIEW", "FINANCE", "View the school's financial dashboard", "SENSITIVE"),
  permission("SCHOOL.FINANCE.FEES.VIEW", "FINANCE", "View fee schedules and charges", "SENSITIVE"),
  permission("SCHOOL.FINANCE.FEES.MANAGE", "FINANCE", "Create and manage school fee schedules", "SENSITIVE"),
  permission("SCHOOL.FINANCE.INVOICES.VIEW", "FINANCE", "View invoices", "SENSITIVE"),
  permission("SCHOOL.FINANCE.INVOICES.CREATE", "FINANCE", "Create invoices", "SENSITIVE"),
  permission("SCHOOL.FINANCE.INVOICES.UPDATE", "FINANCE", "Update draft invoices", "SENSITIVE"),
  permission("SCHOOL.FINANCE.PAYMENTS.VIEW", "FINANCE", "View payments and receipts", "SENSITIVE"),
  permission("SCHOOL.FINANCE.PAYMENTS.RECORD", "FINANCE", "Record payments and issue receipts", "SENSITIVE"),
  permission("SCHOOL.FINANCE.PAYMENTS.REVERSE", "FINANCE", "Reverse or void payments with an audit trail", "SENSITIVE"),
  permission("SCHOOL.FINANCE.REFUNDS.VIEW", "FINANCE", "View refund requests", "SENSITIVE"),
  permission("SCHOOL.FINANCE.REFUNDS.CREATE", "FINANCE", "Create refund requests", "SENSITIVE"),
  permission("SCHOOL.FINANCE.REFUNDS.APPROVE", "FINANCE", "Approve refunds", "SENSITIVE"),
  permission("SCHOOL.FINANCE.EXPENSES.VIEW", "FINANCE", "View school expenses", "SENSITIVE"),
  permission("SCHOOL.FINANCE.EXPENSES.CREATE", "FINANCE", "Record school expenses", "SENSITIVE"),
  permission("SCHOOL.FINANCE.EXPENSES.APPROVE", "FINANCE", "Approve school expenses", "SENSITIVE"),
  permission("SCHOOL.FINANCE.RECONCILIATION.VIEW", "FINANCE", "View financial reconciliation", "SENSITIVE"),
  permission("SCHOOL.FINANCE.RECONCILIATION.MANAGE", "FINANCE", "Manage financial reconciliation", "SENSITIVE"),
  permission("SCHOOL.FINANCE.REPORTS.VIEW", "FINANCE", "View school financial reports", "SENSITIVE"),
  permission("SCHOOL.FINANCE.REPORTS.EXPORT", "FINANCE", "Export school financial reports", "SENSITIVE"),
  permission("SCHOOL.FINANCE.STUDENT_ACCOUNT.VIEW", "FINANCE", "View a permitted student fee account", "SENSITIVE", true, true),

  // Reports, AI and school administration
  permission("SCHOOL.REPORTS.VIEW", "REPORTS", "View authorized reports and analytics", "SENSITIVE"),
  permission("SCHOOL.REPORTS.GENERATE", "REPORTS", "Generate reports across authorized school data", "SENSITIVE"),
  permission("SCHOOL.REPORTS.EXPORT", "REPORTS", "Export authorized reports", "SENSITIVE"),
  permission("SCHOOL.AI.VIEW", "AI", "View school AI features", "SENSITIVE"),
  permission("SCHOOL.AI.USE", "AI", "Use school AI features", "SENSITIVE"),
  permission("SCHOOL.INVITATIONS.VIEW", "ADMINISTRATION", "View school invitations", "SENSITIVE"),
  permission("SCHOOL.INVITATIONS.MANAGE", "ADMINISTRATION", "Create, resend, revoke and manage invitations", "SENSITIVE"),
  permission("SCHOOL.SETTINGS.VIEW", "ADMINISTRATION", "View school settings", "SENSITIVE"),
  permission("SCHOOL.SETTINGS.MANAGE", "ADMINISTRATION", "Manage school operational settings", "SENSITIVE"),
  permission("SCHOOL.ROLES.VIEW", "ACCESS_CONTROL", "View school roles and permission grants", "SENSITIVE", true, true),
  permission("SCHOOL.ROLES.MANAGE", "ACCESS_CONTROL", "Create and manage school roles and permissions", "CRITICAL", false, false),

  // SchoolOS subscription billing and ownership protections are owner-only.
  permission("SCHOOL.BILLING.VIEW", "SCHOOLOS_BILLING", "View the school's SchoolOS subscription", "CRITICAL", false, false),
  permission("SCHOOL.BILLING.MANAGE", "SCHOOLOS_BILLING", "Manage the school's SchoolOS subscription and billing", "CRITICAL", false, false),

  // Reserved for the future library module. School Admin may receive these when enabled.
  permission("SCHOOL.LIBRARY.CATALOG.VIEW", "LIBRARY", "View the school library catalogue", "SENSITIVE", true, true),
  permission("SCHOOL.LIBRARY.CATALOG.MANAGE", "LIBRARY", "Manage library catalogue records", "SENSITIVE", true, true),
  permission("SCHOOL.LIBRARY.LOANS.MANAGE", "LIBRARY", "Manage library loans and returns", "SENSITIVE", true, true),
  permission("SCHOOL.LIBRARY.REPORTS.VIEW", "LIBRARY", "View library reports", "SENSITIVE", true, true),
];

const byName = new Map(permissions.map((item) => [item.name, item]));
const grants = (names: string[], scope: Scope): PermissionGrant[] =>
  names.map((name) => {
    if (!byName.has(name)) throw new Error(`Unknown permission in role definition: ${name}`);
    return { name, scope };
  });

const scopedGrants = (...groups: Array<{ names: string[]; scope: Scope }>): PermissionGrant[] =>
  groups.flatMap((group) => grants(group.names, group.scope));

const adminDefaults = permissions
  .filter((item) => item.defaultForSchoolAdmin)
  .map((item) => item.name);

const financePermissions = permissions
  .filter((item) => item.module === "FINANCE")
  .map((item) => item.name);

const academicPermissions = [
  "SCHOOL.STUDENTS.PROFILE.VIEW",
  "SCHOOL.STUDENTS.DIRECTORY.VIEW",
  "SCHOOL.STUDENTS.CREATE",
  "SCHOOL.STUDENTS.UPDATE",
  "SCHOOL.PARENTS.VIEW",
  "SCHOOL.STAFF.VIEW",
  "SCHOOL.ADMISSIONS.VIEW",
  "SCHOOL.ADMISSIONS.MANAGE",
  "SCHOOL.ADMISSIONS.DECIDE",
  "SCHOOL.ACADEMICS.VIEW",
  "SCHOOL.ACADEMICS.MANAGE",
  "SCHOOL.CLASSES.VIEW",
  "SCHOOL.CLASSES.MANAGE",
  "SCHOOL.SUBJECTS.VIEW",
  "SCHOOL.SUBJECTS.MANAGE",
  "SCHOOL.CLASS_SUBJECTS.VIEW",
  "SCHOOL.CLASS_SUBJECTS.MANAGE",
  "SCHOOL.TEACHING_ASSIGNMENTS.VIEW",
  "SCHOOL.TEACHING_ASSIGNMENTS.MANAGE",
  "SCHOOL.ENROLLMENTS.VIEW",
  "SCHOOL.ENROLLMENTS.CREATE",
  "SCHOOL.ENROLLMENTS.UPDATE",
  "SCHOOL.ENROLLMENTS.TRANSFER",
  "SCHOOL.ENROLLMENTS.WITHDRAW",
  "SCHOOL.PROMOTION.VIEW",
  "SCHOOL.PROMOTION.MANAGE",
  "SCHOOL.PROMOTION.APPROVE",
  "SCHOOL.RESULTS.VIEW",
  "SCHOOL.RESULTS.APPROVE",
  "SCHOOL.REPORTS.VIEW",
  "SCHOOL.REPORTS.GENERATE",
];

const examinationPermissions = [
  "SCHOOL.STUDENTS.PROFILE.VIEW",
  "SCHOOL.CLASSES.VIEW",
  "SCHOOL.SUBJECTS.VIEW",
  "SCHOOL.CLASS_SUBJECTS.VIEW",
  "SCHOOL.TEACHING_ASSIGNMENTS.VIEW",
  "SCHOOL.EXAMINATIONS.VIEW",
  "SCHOOL.EXAMINATIONS.MANAGE",
  "SCHOOL.EXAMINATIONS.SCHEDULE",
  "SCHOOL.EXAMINATIONS.GRADE",
  "SCHOOL.EXAMINATIONS.PUBLISH",
  "SCHOOL.ASSESSMENTS.VIEW",
  "SCHOOL.ASSESSMENTS.GRADE",
  "SCHOOL.RESULTS.VIEW",
  "SCHOOL.REPORTS.VIEW",
];

const resultPermissions = [
  "SCHOOL.STUDENTS.PROFILE.VIEW",
  "SCHOOL.CLASSES.VIEW",
  "SCHOOL.SUBJECTS.VIEW",
  "SCHOOL.CLASS_SUBJECTS.VIEW",
  "SCHOOL.ASSESSMENTS.VIEW",
  "SCHOOL.EXAMINATIONS.VIEW",
  "SCHOOL.RESULTS.VIEW",
  "SCHOOL.RESULTS.ENTER",
  "SCHOOL.RESULTS.EDIT_DRAFT",
  "SCHOOL.RESULTS.EXPORT",
  "SCHOOL.REPORTS.VIEW",
  "SCHOOL.REPORTS.GENERATE",
];

const adminOfficerPermissions = [
  "SCHOOL.STUDENTS.PROFILE.VIEW",
  "SCHOOL.STUDENTS.DIRECTORY.VIEW",
  "SCHOOL.STUDENTS.CREATE",
  "SCHOOL.STUDENTS.UPDATE",
  "SCHOOL.PARENTS.VIEW",
  "SCHOOL.PARENTS.CREATE",
  "SCHOOL.PARENTS.UPDATE",
  "SCHOOL.STAFF.VIEW",
  "SCHOOL.ADMISSIONS.VIEW",
  "SCHOOL.ADMISSIONS.MANAGE",
  "SCHOOL.ADMISSIONS.DECIDE",
  "SCHOOL.ENROLLMENTS.VIEW",
  "SCHOOL.ENROLLMENTS.CREATE",
  "SCHOOL.ENROLLMENTS.UPDATE",
  "SCHOOL.CLASSES.VIEW",
  "SCHOOL.SUBJECTS.VIEW",
  "SCHOOL.INVITATIONS.VIEW",
  "SCHOOL.INVITATIONS.MANAGE",
  "SCHOOL.CALENDAR.VIEW",
  "SCHOOL.CALENDAR.MANAGE",
  "SCHOOL.ANNOUNCEMENTS.VIEW",
  "SCHOOL.ANNOUNCEMENTS.MANAGE",
  "SCHOOL.TIMETABLE.VIEW",
];

export const roleDefinitions: RoleDefinition[] = [
  {
    name: "SCHOOL_OWNER",
    description: "Primary owner with full authority over this school's SchoolOS workspace.",
    version: 1,
    isProtected: true,
    grants: grants(permissions.map((item) => item.name), S),
  },
  {
    name: "SCHOOL_ADMIN",
    description:
      "Broad day-to-day school administrator. Includes academic, examination, results, finance, administration, communications and future operational modules by default. The school owner can restrict this school-specific role.",
    version: 1,
    isProtected: false,
    grants: grants(adminDefaults, S),
  },
  {
    name: "ACADEMIC_ADMIN",
    description: "Manages academic structure, enrollment and student progression.",
    version: 1,
    isProtected: false,
    grants: grants(academicPermissions, S),
  },
  {
    name: "EXAM_OFFICER",
    description: "Manages examination setup, scheduling, grading and examination outcomes.",
    version: 1,
    isProtected: false,
    grants: grants(examinationPermissions, C),
  },
  {
    name: "RESULTS_OFFICER",
    description: "Prepares and enters results within assigned academic classes.",
    version: 1,
    isProtected: false,
    grants: scopedGrants(
      {
        names: resultPermissions.filter((name) => !["SCHOOL.RESULTS.ENTER", "SCHOOL.RESULTS.EDIT_DRAFT"].includes(name)),
        scope: C,
      },
      { names: ["SCHOOL.RESULTS.ENTER", "SCHOOL.RESULTS.EDIT_DRAFT"], scope: SUBJECTS },
    ),
  },
  {
    name: "BURSAR",
    description: "Manages school finance, reconciliation and financial reporting.",
    version: 1,
    isProtected: false,
    grants: grants(financePermissions, S),
  },
  {
    name: "FINANCE_OFFICER",
    description: "Handles invoices, fee accounts, payment recording and authorized finance operations.",
    version: 1,
    isProtected: false,
    grants: grants([
      "SCHOOL.STUDENTS.PROFILE.VIEW",
      "SCHOOL.FINANCE.DASHBOARD.VIEW",
      "SCHOOL.FINANCE.FEES.VIEW",
      "SCHOOL.FINANCE.INVOICES.VIEW",
      "SCHOOL.FINANCE.INVOICES.CREATE",
      "SCHOOL.FINANCE.INVOICES.UPDATE",
      "SCHOOL.FINANCE.PAYMENTS.VIEW",
      "SCHOOL.FINANCE.PAYMENTS.RECORD",
      "SCHOOL.FINANCE.REPORTS.VIEW",
    ], S),
  },
  {
    name: "ADMINISTRATIVE_OFFICER",
    description: "Handles admissions, student administration and permitted campus operations.",
    version: 1,
    isProtected: false,
    grants: grants(adminOfficerPermissions, CAMPUS),
  },
  {
    name: "INFORMATION_OFFICER",
    description: "Manages school calendar, announcements and communications.",
    version: 1,
    isProtected: false,
    grants: grants([
      "SCHOOL.CALENDAR.VIEW",
      "SCHOOL.CALENDAR.MANAGE",
      "SCHOOL.ANNOUNCEMENTS.VIEW",
      "SCHOOL.ANNOUNCEMENTS.MANAGE",
    ], S),
  },
  {
    name: "TEACHER",
    description: "Works with assigned classes and subjects; can mark attendance and prepare academic work.",
    version: 1,
    isProtected: false,
    grants: scopedGrants(
      {
        names: [
          "SCHOOL.STUDENTS.PROFILE.VIEW",
          "SCHOOL.PARENTS.VIEW",
          "SCHOOL.ACADEMICS.VIEW",
          "SCHOOL.CLASSES.VIEW",
          "SCHOOL.SUBJECTS.VIEW",
          "SCHOOL.CLASS_SUBJECTS.VIEW",
          "SCHOOL.TEACHING_ASSIGNMENTS.VIEW",
          "SCHOOL.ATTENDANCE.VIEW",
          "SCHOOL.ATTENDANCE.MARK",
          "SCHOOL.EXAMINATIONS.VIEW",
          "SCHOOL.TIMETABLE.VIEW",
        ],
        scope: C,
      },
      {
        names: [
          "SCHOOL.ASSESSMENTS.VIEW",
          "SCHOOL.ASSESSMENTS.MANAGE",
          "SCHOOL.ASSESSMENTS.GRADE",
          "SCHOOL.EXAMINATIONS.GRADE",
          "SCHOOL.RESULTS.VIEW",
          "SCHOOL.RESULTS.ENTER",
          "SCHOOL.RESULTS.EDIT_DRAFT",
        ],
        scope: SUBJECTS,
      },
      {
        names: ["SCHOOL.CALENDAR.VIEW", "SCHOOL.ANNOUNCEMENTS.VIEW"],
        scope: S,
      },
    ),
  },
  {
    name: "STAFF",
    description: "General staff access to shared school resources and own permitted information.",
    version: 1,
    isProtected: false,
    grants: scopedGrants(
      { names: ["SCHOOL.CALENDAR.VIEW", "SCHOOL.ANNOUNCEMENTS.VIEW"], scope: S },
      { names: ["SCHOOL.TIMETABLE.VIEW"], scope: C },
    ),
  },
  {
    name: "PARENT",
    description: "Can view only linked children's permitted and published school information.",
    version: 1,
    isProtected: false,
    grants: scopedGrants(
      {
        names: [
          "SCHOOL.STUDENTS.PROFILE.VIEW",
          "SCHOOL.ATTENDANCE.VIEW_PUBLISHED",
          "SCHOOL.RESULTS.VIEW_PUBLISHED",
          "SCHOOL.FINANCE.STUDENT_ACCOUNT.VIEW",
          "SCHOOL.TIMETABLE.VIEW",
        ],
        scope: L,
      },
      { names: ["SCHOOL.CALENDAR.VIEW", "SCHOOL.ANNOUNCEMENTS.VIEW"], scope: S },
    ),
  },
  {
    name: "STUDENT",
    description: "Can view own profile, attendance, timetable and published academic information.",
    version: 1,
    isProtected: false,
    grants: scopedGrants(
      {
        names: [
          "SCHOOL.STUDENTS.PROFILE.VIEW",
          "SCHOOL.ATTENDANCE.VIEW_PUBLISHED",
          "SCHOOL.RESULTS.VIEW_PUBLISHED",
          "SCHOOL.TIMETABLE.VIEW",
        ],
        scope: U,
      },
      { names: ["SCHOOL.CALENDAR.VIEW", "SCHOOL.ANNOUNCEMENTS.VIEW"], scope: S },
    ),
  },
  {
    name: "LIBRARIAN",
    description: "Reserved for library operations. No library access is enabled until the module is implemented and assigned.",
    version: 1,
    isProtected: false,
    grants: grants([], S),
  },
];

const retiredAliases = [
  "SCHOOL.EXAMS.VIEW",
  "SCHOOL.EXAMS.MANAGE",
  "SCHOOL.STUDENTS.VIEW",
  "SCHOOL.STUDENTS.DELETE",
  "SCHOOL.ATTENDANCE.MANAGE",
  "SCHOOL.RESULTS.MANAGE",
  "SCHOOL.FINANCE.VIEW",
  "SCHOOL.FINANCE.MANAGE",
];

async function seedGlobalPermissionCatalogue() {
  console.log(`[RBAC] Upserting ${permissions.length} permissions...`);

  // Do not wrap the entire catalogue and every role template in one
  // interactive transaction. Neon/serverless connections can expire while
  // hundreds of sequential statements are being executed.
  for (const [index, definition] of permissions.entries()) {
    await prisma.permission.upsert({
      where: { name: definition.name },
      update: {
        module: definition.module,
        description: definition.description,
        sensitivity: definition.sensitivity,
        isDelegable: definition.isDelegable,
        isActive: true,
        sortOrder: definition.sortOrder,
      },
      create: {
        name: definition.name,
        module: definition.module,
        description: definition.description,
        sensitivity: definition.sensitivity,
        isDelegable: definition.isDelegable,
        isActive: true,
        sortOrder: definition.sortOrder,
      },
    });

    if ((index + 1) % 25 === 0 || index + 1 === permissions.length) {
      console.log(`[RBAC] Permissions processed: ${index + 1}/${permissions.length}`);
    }
  }

  // Retire legacy names only after all API routes have moved to canonical keys.
  if (process.env.RETIRE_LEGACY_PERMISSION_ALIASES === "true") {
    const retired = await prisma.permission.updateMany({
      where: { name: { in: retiredAliases } },
      data: { isActive: false, isDelegable: false },
    });
    console.log(`[RBAC] Retired ${retired.count} legacy permission aliases.`);
  }

  // Seed one global role at a time. Permission IDs are fetched in one query,
  // and each role's template grants are replaced with one bulk insert.
  for (const definition of roleDefinitions) {
    console.log(`[RBAC] Seeding global role template: ${definition.name}`);

    const role = await prisma.role.upsert({
      where: { name: definition.name },
      update: {
        description: definition.description,
        version: definition.version,
        isActive: true,
      },
      create: {
        name: definition.name,
        description: definition.description,
        version: definition.version,
        isActive: true,
      },
    });

    const requestedNames = [...new Set(definition.grants.map((grant) => grant.name))];
    const permissionRecords = requestedNames.length
      ? await prisma.permission.findMany({
          where: { name: { in: requestedNames } },
          select: { id: true, name: true, isActive: true },
        })
      : [];

    const permissionByName = new Map(
      permissionRecords.map((permissionRecord) => [permissionRecord.name, permissionRecord]),
    );

    const missingOrInactive = requestedNames.filter((name) => {
      const record = permissionByName.get(name);
      return !record || !record.isActive;
    });

    if (missingOrInactive.length > 0) {
      throw new Error(
        `Missing or inactive permissions for role ${definition.name}: ${missingOrInactive.join(", ")}`,
      );
    }

    const rolePermissionRows = definition.grants.map((grant) => ({
      roleId: role.id,
      permissionId: permissionByName.get(grant.name)!.id,
      scope: grant.scope,
    }));

    // Two bulk statements per role, rather than one find + create per grant.
    await prisma.$transaction(
      async (tx) => {
        await tx.rolePermission.deleteMany({ where: { roleId: role.id } });

        if (rolePermissionRows.length > 0) {
          await tx.rolePermission.createMany({ data: rolePermissionRows });
        }
      },
      { maxWait: 30_000, timeout: 30_000 },
    );

    console.log(
      `[RBAC] ${definition.name}: ${rolePermissionRows.length} template grants saved.`,
    );
  }
}

/**
 * Copy/update global templates into each school's own role records.
 *
 * Crucial safety behavior:
 * - The SCHOOL_ADMIN role is broad by default but remains editable per school.
 * - Owner-customized grants are never overwritten by this sync.
 * - Removed default grants are disabled, not physically deleted.
 * - Owner-role permissions are protected and locked.
 * - A school-created custom role with a colliding code is never overwritten.
 */
type SchoolRoleSyncClient = Pick<
  PrismaClient,
  "role" | "schoolRole" | "schoolRolePermission"
>;

async function syncSchoolRoleTemplatesForSchoolWithClient(
  tx: SchoolRoleSyncClient,
  schoolId: string,
) {
  for (const definition of roleDefinitions) {
    const globalRole = await tx.role.findUnique({
      where: { name: definition.name },
      include: { permissions: { include: { permission: true } } },
    });

    if (!globalRole) {
      throw new Error(`Missing global role template: ${definition.name}`);
    }

    let schoolRole = await tx.schoolRole.findUnique({
      where: { schoolId_code: { schoolId, code: definition.name } },
    });

    if (
      schoolRole &&
      schoolRole.templateRoleId !== globalRole.id &&
      !schoolRole.isSystemDefault
    ) {
      // Preserve a school-owned custom role that happens to use this code.
      continue;
    }

    if (!schoolRole) {
      schoolRole = await tx.schoolRole.create({
        data: {
          schoolId,
          templateRoleId: globalRole.id,
          code: definition.name,
          name: definition.name.replaceAll("_", " "),
          description: definition.description,
          isSystemDefault: true,
          isProtected: definition.isProtected,
          isLocked: definition.isProtected,
          lockedAt: definition.isProtected ? new Date() : null,
          templateVersion: globalRole.version,
          lastTemplateSyncAt: new Date(),
        },
      });
    } else if (schoolRole.isSystemDefault) {
      schoolRole = await tx.schoolRole.update({
        where: { id: schoolRole.id },
        data: {
          templateRoleId: globalRole.id,
          description: definition.description,
          isProtected: definition.isProtected,
          isLocked: definition.isProtected ? true : schoolRole.isLocked,
          lockedAt: definition.isProtected
            ? (schoolRole.lockedAt ?? new Date())
            : schoolRole.lockedAt,
          templateVersion: globalRole.version,
          lastTemplateSyncAt: new Date(),
        },
      });
    }

    const templatePermissionIds = globalRole.permissions.map(
      (item) => item.permissionId,
    );

    const existingGrants = await tx.schoolRolePermission.findMany({
      where: { roleId: schoolRole.id },
    });

    const existingByPermission = new Map(
      existingGrants.map((item) => [item.permissionId, item]),
    );

    const rowsToCreate: Array<{
      schoolId: string;
      roleId: string;
      permissionId: string;
      scope: Scope;
      isEnabled: boolean;
      isCustomized: boolean;
      isLocked: boolean;
      lockedAt: Date | null;
    }> = [];

    const updateGroups = new Map<Scope, string[]>();
    const isOwnerRole = definition.name === "SCHOOL_OWNER";
    const lockTime = isOwnerRole ? new Date() : null;

    for (const templateGrant of globalRole.permissions) {
      const existing = existingByPermission.get(templateGrant.permissionId);

      if (!existing) {
        rowsToCreate.push({
          schoolId,
          roleId: schoolRole.id,
          permissionId: templateGrant.permissionId,
          scope: templateGrant.scope,
          isEnabled: true,
          isCustomized: false,
          isLocked: isOwnerRole,
          lockedAt: lockTime,
        });
        continue;
      }

      // Preserve owner customizations, delegated locks and intentional disables.
      if (existing.isCustomized || existing.isLocked) continue;

      const group = updateGroups.get(templateGrant.scope) ?? [];
      group.push(templateGrant.permissionId);
      updateGroups.set(templateGrant.scope, group);
    }

    // Bulk-create all missing grants for this school role.
    if (rowsToCreate.length > 0) {
      await tx.schoolRolePermission.createMany({
        data: rowsToCreate,
        skipDuplicates: true,
      });
    }

    // Existing template grants are updated in batches grouped by scope.
    for (const [scope, permissionIds] of updateGroups) {
      await tx.schoolRolePermission.updateMany({
        where: {
          roleId: schoolRole.id,
          permissionId: { in: permissionIds },
          isCustomized: false,
          isLocked: false,
        },
        data: {
          scope,
          isEnabled: true,
          isCustomized: false,
          isLocked: isOwnerRole,
          lockedAt: lockTime,
        },
      });
    }

    // Disable obsolete template grants without deleting their history.
    const obsoleteWhere = {
      roleId: schoolRole.id,
      isCustomized: false,
      isLocked: false,
      ...(templatePermissionIds.length > 0
        ? { permissionId: { notIn: templatePermissionIds } }
        : {}),
    };

    await tx.schoolRolePermission.updateMany({
      where: obsoleteWhere,
      data: { isEnabled: false, isCustomized: false },
    });

    console.log(
      `[RBAC] ${schoolId} / ${definition.name}: created ${rowsToCreate.length} grants, updated ${[...updateGroups.values()].reduce((sum, ids) => sum + ids.length, 0)} grouped grants.`,
    );
  }
}

/**
 * Use this helper inside the caller's existing Prisma transaction when a school
 * is onboarded. It deliberately accepts the transaction client so the new
 * school, owner membership, role copies and initial role assignment can be
 * committed atomically.
 */
export async function syncSchoolRoleTemplatesForSchool(
  tx: SchoolRoleSyncClient,
  schoolId: string,
) {
  await syncSchoolRoleTemplatesForSchoolWithClient(tx, schoolId);
}

async function syncSchoolRoleTemplates() {
  const schools = await prisma.school.findMany({
    where: { isDeleted: false },
    select: { id: true },
  });

  for (const school of schools) {
    console.log(`[RBAC] Synchronizing school ${school.id}...`);

    await prisma.$transaction(
      async (tx) => {
        await syncSchoolRoleTemplatesForSchoolWithClient(tx, school.id);
      },
      {
        maxWait: 30_000,
        timeout: 60_000,
      },
    );
  }
}

async function main() {
  console.log("Seeding SchoolOS permission catalogue and default role templates...");
  await seedGlobalPermissionCatalogue();
  console.log("Synchronizing school-owned role copies while preserving customizations...");
  await syncSchoolRoleTemplates();
  console.log("SchoolOS RBAC seed completed.");
}

// This file is a dedicated executable seed script. Invoke main directly so
// Windows path separators or tsx entrypoint formatting cannot silently skip it.
console.log("[RBAC] Seed script started.");

main()
  .then(() => {
    console.log("====================================");
    console.log("SCHOOLOS RBAC SEED COMPLETED");
    console.log("====================================");
  })
  .catch((error) => {
    console.error("====================================");
    console.error("SCHOOLOS RBAC SEED FAILED");
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
