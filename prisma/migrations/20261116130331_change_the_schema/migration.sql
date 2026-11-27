/*
  Corrected SchoolOS RBAC v2 migration.

  Existing ClassSubject, StudentParent, and UserRole rows are backfilled from
  their existing school-owned parent records before schoolId is made NOT NULL.

  Legacy UserRole.roleId and Invitation.roleId values are remapped from global
  Role IDs to newly created school-specific SchoolRole IDs.

  The [id, schoolId] unique constraints reported by Prisma are safe because id
  is already a primary key. The new [schoolId, userId] Parent/Student unique
  constraints are checked by the preflight block before migration continues.

  Cross-school profile relationships are deliberately rejected rather than
  silently assigned to another school. Fix any reported rows before retrying.
*/
-- CreateEnum
CREATE TYPE "PermissionSensitivity" AS ENUM ('STANDARD', 'SENSITIVE', 'CRITICAL');

-- CreateEnum
CREATE TYPE "PermissionEffect" AS ENUM ('GRANT', 'DENY');

-- CreateEnum
CREATE TYPE "AccessScope" AS ENUM ('SCHOOL', 'ASSIGNED_CAMPUS', 'ASSIGNED_CLASSES', 'ASSIGNED_SUBJECTS', 'OWN_RECORDS', 'LINKED_STUDENTS');

-- DropForeignKey
ALTER TABLE "ClassSubject" DROP CONSTRAINT "ClassSubject_classId_fkey";

-- DropForeignKey
ALTER TABLE "ClassSubject" DROP CONSTRAINT "ClassSubject_subjectId_fkey";

-- DropForeignKey
ALTER TABLE "ClassSubject" DROP CONSTRAINT "ClassSubject_teacherId_fkey";

-- DropForeignKey
ALTER TABLE "Invitation" DROP CONSTRAINT "Invitation_parentId_fkey";

-- DropForeignKey
ALTER TABLE "Invitation" DROP CONSTRAINT "Invitation_roleId_fkey";

-- DropForeignKey
ALTER TABLE "Invitation" DROP CONSTRAINT "Invitation_staffId_fkey";

-- DropForeignKey
ALTER TABLE "Invitation" DROP CONSTRAINT "Invitation_studentId_fkey";

-- DropForeignKey
ALTER TABLE "RolePermission" DROP CONSTRAINT "RolePermission_permissionId_fkey";

-- DropForeignKey
ALTER TABLE "StudentParent" DROP CONSTRAINT "StudentParent_parentId_fkey";

-- DropForeignKey
ALTER TABLE "StudentParent" DROP CONSTRAINT "StudentParent_studentId_fkey";

-- DropForeignKey
ALTER TABLE "UserRole" DROP CONSTRAINT "UserRole_membershipId_fkey";

-- DropForeignKey
ALTER TABLE "UserRole" DROP CONSTRAINT "UserRole_roleId_fkey";

-- DropIndex
DROP INDEX "ClassSubject_classId_idx";

-- DropIndex
DROP INDEX "ClassSubject_subjectId_idx";

-- DropIndex
DROP INDEX "ClassSubject_teacherId_idx";

-- DropIndex
DROP INDEX "Invitation_parentId_idx";

-- DropIndex
DROP INDEX "Invitation_schoolId_idx";

-- DropIndex
DROP INDEX "Invitation_staffId_idx";

-- DropIndex
DROP INDEX "Invitation_studentId_idx";

-- DropIndex
DROP INDEX "Parent_schoolId_idx";

-- DropIndex
DROP INDEX "Parent_userId_key";

-- DropIndex
DROP INDEX "Staff_schoolId_idx";

-- DropIndex
DROP INDEX "Staff_schoolId_status_idx";

-- DropIndex
DROP INDEX "Student_schoolId_idx";

-- DropIndex
DROP INDEX "Student_userId_key";

-- DropIndex
DROP INDEX "StudentParent_parentId_idx";

-- DropIndex
DROP INDEX "StudentParent_studentId_idx";

-- DropIndex
DROP INDEX "Subject_schoolId_idx";

-- AlterTable
ALTER TABLE "ClassSubject" ADD COLUMN     "schoolId" TEXT,
ADD COLUMN     "teacherSchoolId" TEXT;

-- AlterTable
ALTER TABLE "Invitation" ADD COLUMN     "parentSchoolId" TEXT,
ADD COLUMN     "staffSchoolId" TEXT,
ADD COLUMN     "studentSchoolId" TEXT;

-- AlterTable
ALTER TABLE "Permission" ADD COLUMN     "isActive" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "isDelegable" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "module" TEXT NOT NULL DEFAULT 'GENERAL',
ADD COLUMN     "sensitivity" "PermissionSensitivity" NOT NULL DEFAULT 'SENSITIVE',
ADD COLUMN     "sortOrder" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "Role" ADD COLUMN     "isActive" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 1;

-- AlterTable
ALTER TABLE "RolePermission" ADD COLUMN     "scope" "AccessScope" NOT NULL DEFAULT 'SCHOOL';

-- AlterTable
ALTER TABLE "StudentParent" ADD COLUMN     "schoolId" TEXT;

-- AlterTable
ALTER TABLE "UserRole" ADD COLUMN     "schoolId" TEXT;

-- CreateTable
CREATE TABLE "SchoolRole" (
    "id" TEXT NOT NULL,
    "schoolId" TEXT NOT NULL,
    "templateRoleId" TEXT,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "isSystemDefault" BOOLEAN NOT NULL DEFAULT false,
    "isProtected" BOOLEAN NOT NULL DEFAULT false,
    "isLocked" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isDeleted" BOOLEAN NOT NULL DEFAULT false,
    "lockedAt" TIMESTAMP(3),
    "lockedByMembershipId" TEXT,
    "lockedBySchoolId" TEXT,
    "templateVersion" INTEGER,
    "lastTemplateSyncAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SchoolRole_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SchoolRolePermission" (
    "id" TEXT NOT NULL,
    "schoolId" TEXT NOT NULL,
    "roleId" TEXT NOT NULL,
    "permissionId" TEXT NOT NULL,
    "scope" "AccessScope" NOT NULL DEFAULT 'SCHOOL',
    "isEnabled" BOOLEAN NOT NULL DEFAULT true,
    "isCustomized" BOOLEAN NOT NULL DEFAULT false,
    "isLocked" BOOLEAN NOT NULL DEFAULT false,
    "lockedAt" TIMESTAMP(3),
    "lockedByMembershipId" TEXT,
    "lockedBySchoolId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SchoolRolePermission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MembershipPermissionOverride" (
    "id" TEXT NOT NULL,
    "schoolId" TEXT NOT NULL,
    "membershipId" TEXT NOT NULL,
    "permissionId" TEXT NOT NULL,
    "effect" "PermissionEffect" NOT NULL,
    "scope" "AccessScope" NOT NULL DEFAULT 'SCHOOL',
    "reason" TEXT,
    "createdByMembershipId" TEXT,
    "createdBySchoolId" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "expiresAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MembershipPermissionOverride_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SchoolAccessDelegation" (
    "id" TEXT NOT NULL,
    "schoolId" TEXT NOT NULL,
    "membershipId" TEXT NOT NULL,
    "grantedByMembershipId" TEXT NOT NULL,
    "canViewRoles" BOOLEAN NOT NULL DEFAULT false,
    "canCreateRoles" BOOLEAN NOT NULL DEFAULT false,
    "canUpdateRoles" BOOLEAN NOT NULL DEFAULT false,
    "canArchiveRoles" BOOLEAN NOT NULL DEFAULT false,
    "canManageRolePermissions" BOOLEAN NOT NULL DEFAULT false,
    "canAssignRoles" BOOLEAN NOT NULL DEFAULT false,
    "canGrantIndividualPermissions" BOOLEAN NOT NULL DEFAULT false,
    "canRevokeIndividualPermissions" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "expiresAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SchoolAccessDelegation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SchoolDelegablePermission" (
    "id" TEXT NOT NULL,
    "schoolId" TEXT NOT NULL,
    "delegationId" TEXT NOT NULL,
    "permissionId" TEXT NOT NULL,
    "scope" "AccessScope" NOT NULL DEFAULT 'SCHOOL',
    "canGrant" BOOLEAN NOT NULL DEFAULT false,
    "canRevoke" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SchoolDelegablePermission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SchoolDelegableRole" (
    "id" TEXT NOT NULL,
    "schoolId" TEXT NOT NULL,
    "delegationId" TEXT NOT NULL,
    "roleId" TEXT NOT NULL,
    "canAssign" BOOLEAN NOT NULL DEFAULT false,
    "canManage" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SchoolDelegableRole_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuthorizationAuditLog" (
    "id" TEXT NOT NULL,
    "schoolId" TEXT NOT NULL,
    "actorMembershipId" TEXT NOT NULL,
    "targetMembershipId" TEXT,
    "targetMembershipSchoolId" TEXT,
    "roleId" TEXT,
    "roleSchoolId" TEXT,
    "permissionId" TEXT,
    "action" TEXT NOT NULL,
    "previousValue" JSONB,
    "newValue" JSONB,
    "reason" TEXT,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "requestId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuthorizationAuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MembershipCampusAssignment" (
    "id" TEXT NOT NULL,
    "schoolId" TEXT NOT NULL,
    "membershipId" TEXT NOT NULL,
    "campusId" TEXT NOT NULL,
    "assignedByMembershipId" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "validFrom" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "validUntil" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MembershipCampusAssignment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StaffClassAssignment" (
    "id" TEXT NOT NULL,
    "schoolId" TEXT NOT NULL,
    "staffId" TEXT NOT NULL,
    "academicSessionId" TEXT NOT NULL,
    "classId" TEXT NOT NULL,
    "assignedByMembershipId" TEXT NOT NULL,
    "isClassTeacher" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "validFrom" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "validUntil" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StaffClassAssignment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StaffSubjectAssignment" (
    "id" TEXT NOT NULL,
    "schoolId" TEXT NOT NULL,
    "staffId" TEXT NOT NULL,
    "classSubjectId" TEXT NOT NULL,
    "academicSessionId" TEXT NOT NULL,
    "assignedByMembershipId" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "validFrom" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "validUntil" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StaffSubjectAssignment_pkey" PRIMARY KEY ("id")
);

-- ---------------------------------------------------------------------------
-- DATA BACKFILL AND TENANT-SAFETY VALIDATION
-- Existing rows must be assigned their real school before composite foreign
-- keys are added. Never use a hard-coded/default schoolId for this migration.
-- ---------------------------------------------------------------------------

DO $schoolos_preflight$
DECLARE
    v_colliding_codes TEXT;
BEGIN
    -- Role.name is converted into the school-role code used by the RBAC seed.
    -- Stop rather than silently merging two different legacy roles.
    SELECT string_agg(code, ', ')
      INTO v_colliding_codes
    FROM (
        SELECT btrim(regexp_replace(upper(btrim(r."name")), '[^A-Z0-9]+', '_', 'g'), '_') AS code
        FROM "Role" r
        GROUP BY btrim(regexp_replace(upper(btrim(r."name")), '[^A-Z0-9]+', '_', 'g'), '_')
        HAVING COUNT(*) > 1
            OR btrim(regexp_replace(upper(btrim(r."name")), '[^A-Z0-9]+', '_', 'g'), '_') = ''
    ) collisions;

    IF v_colliding_codes IS NOT NULL THEN
        RAISE EXCEPTION
            'Cannot migrate legacy roles: role names produce empty or colliding school-role codes: %',
            v_colliding_codes;
    END IF;

    -- Platform privileges must not be copied into school-owned roles. The new
    -- architecture stores these separately in PlatformUserRole. Stop here if
    -- the old school-role tables still contain platform-level assignments.
    IF EXISTS (
        SELECT 1
        FROM "UserRole" ur
        JOIN "Role" r ON r."id" = ur."roleId"
        WHERE btrim(regexp_replace(upper(btrim(r."name")), '[^A-Z0-9]+', '_', 'g'), '_')
              IN ('SUPER_ADMIN', 'PLATFORM_ADMIN', 'PLATFORM_SUPPORT')
    ) OR EXISTS (
        SELECT 1
        FROM "Invitation" i
        JOIN "Role" r ON r."id" = i."roleId"
        WHERE btrim(regexp_replace(upper(btrim(r."name")), '[^A-Z0-9]+', '_', 'g'), '_')
              IN ('SUPER_ADMIN', 'PLATFORM_ADMIN', 'PLATFORM_SUPPORT')
    ) THEN
        RAISE EXCEPTION
            'Cannot migrate platform-level roles from UserRole/Invitation into SchoolRole. Move those assignments to PlatformUserRole and handle platform invitations separately, then retry.';
    END IF;

    -- ClassSubject.classId and subjectId must belong to the same school.
    IF EXISTS (
        SELECT 1
        FROM "ClassSubject" cs
        JOIN "AcademicClass" ac ON ac."id" = cs."classId"
        JOIN "Subject" s ON s."id" = cs."subjectId"
        WHERE ac."schoolId" <> s."schoolId"
    ) THEN
        RAISE EXCEPTION
            'Cannot migrate ClassSubject: at least one class and subject belong to different schools. Correct those records first.';
    END IF;

    -- A class-subject teacher must belong to the class's school.
    IF EXISTS (
        SELECT 1
        FROM "ClassSubject" cs
        JOIN "AcademicClass" ac ON ac."id" = cs."classId"
        JOIN "Staff" st ON st."id" = cs."teacherId"
        WHERE cs."teacherId" IS NOT NULL
          AND st."schoolId" <> ac."schoolId"
    ) THEN
        RAISE EXCEPTION
            'Cannot migrate ClassSubject: at least one assigned teacher belongs to a different school than the class. Correct those records first.';
    END IF;

    -- A StudentParent row must connect profiles from the same school.
    IF EXISTS (
        SELECT 1
        FROM "StudentParent" sp
        JOIN "Student" st ON st."id" = sp."studentId"
        JOIN "Parent" p ON p."id" = sp."parentId"
        WHERE st."schoolId" <> p."schoolId"
    ) THEN
        RAISE EXCEPTION
            'Cannot migrate StudentParent: at least one parent and student belong to different schools. Correct those records first.';
    END IF;

    -- Optional Invitation profile references must belong to the invitation's school.
    IF EXISTS (
        SELECT 1
        FROM "Invitation" i
        JOIN "Staff" st ON st."id" = i."staffId"
        WHERE i."staffId" IS NOT NULL
          AND st."schoolId" <> i."schoolId"
    ) OR EXISTS (
        SELECT 1
        FROM "Invitation" i
        JOIN "Student" st ON st."id" = i."studentId"
        WHERE i."studentId" IS NOT NULL
          AND st."schoolId" <> i."schoolId"
    ) OR EXISTS (
        SELECT 1
        FROM "Invitation" i
        JOIN "Parent" p ON p."id" = i."parentId"
        WHERE i."parentId" IS NOT NULL
          AND p."schoolId" <> i."schoolId"
    ) THEN
        RAISE EXCEPTION
            'Cannot migrate Invitation: at least one linked staff, student, or parent profile belongs to a different school than the invitation. Correct those records first.';
    END IF;

    -- Explicitly check the only new non-trivial unique constraints from the
    -- Prisma warning list. The [id, schoolId] constraints are inherently safe
    -- because id is already the primary key on each affected table.
    IF EXISTS (
        SELECT 1 FROM "Parent"
        WHERE "userId" IS NOT NULL
        GROUP BY "schoolId", "userId"
        HAVING COUNT(*) > 1
    ) THEN
        RAISE EXCEPTION
            'Cannot migrate Parent: duplicate (schoolId, userId) pairs exist. Resolve duplicate parent profiles first.';
    END IF;

    IF EXISTS (
        SELECT 1 FROM "Student"
        WHERE "userId" IS NOT NULL
        GROUP BY "schoolId", "userId"
        HAVING COUNT(*) > 1
    ) THEN
        RAISE EXCEPTION
            'Cannot migrate Student: duplicate (schoolId, userId) pairs exist. Resolve duplicate student profiles first.';
    END IF;
END;
$schoolos_preflight$;

-- ClassSubject school ownership comes from its existing AcademicClass.
UPDATE "ClassSubject" cs
SET "schoolId" = ac."schoolId"
FROM "AcademicClass" ac
WHERE ac."id" = cs."classId";

-- Preserve the school of an assigned teacher for the composite relation.
UPDATE "ClassSubject" cs
SET "teacherSchoolId" = st."schoolId"
FROM "Staff" st
WHERE st."id" = cs."teacherId";

-- StudentParent school ownership comes from its existing Student profile.
UPDATE "StudentParent" sp
SET "schoolId" = st."schoolId"
FROM "Student" st
WHERE st."id" = sp."studentId";

-- UserRole school ownership comes from its existing SchoolMembership.
UPDATE "UserRole" ur
SET "schoolId" = sm."schoolId"
FROM "SchoolMembership" sm
WHERE sm."id" = ur."membershipId";

-- Backfill optional composite-key school columns on existing invitations.
UPDATE "Invitation" i
SET "staffSchoolId" = st."schoolId"
FROM "Staff" st
WHERE st."id" = i."staffId";

UPDATE "Invitation" i
SET "studentSchoolId" = st."schoolId"
FROM "Student" st
WHERE st."id" = i."studentId";

UPDATE "Invitation" i
SET "parentSchoolId" = p."schoolId"
FROM "Parent" p
WHERE p."id" = i."parentId";

-- UserRole.roleId and Invitation.roleId previously referenced global Role
-- records. The new model requires school-owned SchoolRole IDs. Create a
-- school-specific copy of each legacy role for every school, retaining the
-- global Role as its template, then remap both existing relation tables.
INSERT INTO "SchoolRole" (
    "id",
    "schoolId",
    "templateRoleId",
    "code",
    "name",
    "description",
    "isSystemDefault",
    "isProtected",
    "isLocked",
    "isActive",
    "isDeleted",
    "lockedAt",
    "templateVersion",
    "lastTemplateSyncAt",
    "createdAt",
    "updatedAt"
)
SELECT
    gen_random_uuid()::text,
    sch."id",
    r."id",
    btrim(regexp_replace(upper(btrim(r."name")), '[^A-Z0-9]+', '_', 'g'), '_'),
    initcap(lower(replace(r."name", '_', ' '))),
    r."description",
    TRUE,
    btrim(regexp_replace(upper(btrim(r."name")), '[^A-Z0-9]+', '_', 'g'), '_') = 'SCHOOL_OWNER',
    btrim(regexp_replace(upper(btrim(r."name")), '[^A-Z0-9]+', '_', 'g'), '_') = 'SCHOOL_OWNER',
    r."isActive",
    FALSE,
    CASE
        WHEN btrim(regexp_replace(upper(btrim(r."name")), '[^A-Z0-9]+', '_', 'g'), '_') = 'SCHOOL_OWNER'
        THEN CURRENT_TIMESTAMP
        ELSE NULL
    END,
    r."version",
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
FROM "School" sch
CROSS JOIN "Role" r
WHERE btrim(regexp_replace(upper(btrim(r."name")), '[^A-Z0-9]+', '_', 'g'), '_')
      NOT IN ('SUPER_ADMIN', 'PLATFORM_ADMIN', 'PLATFORM_SUPPORT');

DO $schoolos_role_remap_check$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM "UserRole" ur
        LEFT JOIN "SchoolRole" sr
          ON sr."schoolId" = ur."schoolId"
         AND sr."templateRoleId" = ur."roleId"
        WHERE sr."id" IS NULL
    ) THEN
        RAISE EXCEPTION
            'Cannot migrate UserRole: one or more legacy role assignments could not be mapped to a school-specific role.';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM "Invitation" i
        LEFT JOIN "SchoolRole" sr
          ON sr."schoolId" = i."schoolId"
         AND sr."templateRoleId" = i."roleId"
        WHERE sr."id" IS NULL
    ) THEN
        RAISE EXCEPTION
            'Cannot migrate Invitation: one or more invitation roles could not be mapped to a school-specific role.';
    END IF;
END;
$schoolos_role_remap_check$;

UPDATE "UserRole" ur
SET "roleId" = sr."id"
FROM "SchoolRole" sr
WHERE sr."schoolId" = ur."schoolId"
  AND sr."templateRoleId" = ur."roleId";

UPDATE "Invitation" i
SET "roleId" = sr."id"
FROM "SchoolRole" sr
WHERE sr."schoolId" = i."schoolId"
  AND sr."templateRoleId" = i."roleId";

-- Enforce NOT NULL only after every existing row has been backfilled.
ALTER TABLE "ClassSubject" ALTER COLUMN "schoolId" SET NOT NULL;
ALTER TABLE "StudentParent" ALTER COLUMN "schoolId" SET NOT NULL;
ALTER TABLE "UserRole" ALTER COLUMN "schoolId" SET NOT NULL;

-- ---------------------------------------------------------------------------
-- END DATA BACKFILL
-- ---------------------------------------------------------------------------

-- CreateIndex
CREATE INDEX "SchoolRole_schoolId_isActive_isDeleted_idx" ON "SchoolRole"("schoolId", "isActive", "isDeleted");

-- CreateIndex
CREATE INDEX "SchoolRole_templateRoleId_idx" ON "SchoolRole"("templateRoleId");

-- CreateIndex
CREATE INDEX "SchoolRole_lockedByMembershipId_lockedBySchoolId_idx" ON "SchoolRole"("lockedByMembershipId", "lockedBySchoolId");

-- CreateIndex
CREATE UNIQUE INDEX "SchoolRole_schoolId_code_key" ON "SchoolRole"("schoolId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "SchoolRole_id_schoolId_key" ON "SchoolRole"("id", "schoolId");

-- CreateIndex
CREATE INDEX "SchoolRolePermission_schoolId_roleId_isEnabled_idx" ON "SchoolRolePermission"("schoolId", "roleId", "isEnabled");

-- CreateIndex
CREATE INDEX "SchoolRolePermission_schoolId_permissionId_idx" ON "SchoolRolePermission"("schoolId", "permissionId");

-- CreateIndex
CREATE INDEX "SchoolRolePermission_lockedByMembershipId_lockedBySchoolId_idx" ON "SchoolRolePermission"("lockedByMembershipId", "lockedBySchoolId");

-- CreateIndex
CREATE UNIQUE INDEX "SchoolRolePermission_roleId_permissionId_key" ON "SchoolRolePermission"("roleId", "permissionId");

-- CreateIndex
CREATE INDEX "MembershipPermissionOverride_schoolId_membershipId_isActive_idx" ON "MembershipPermissionOverride"("schoolId", "membershipId", "isActive");

-- CreateIndex
CREATE INDEX "MembershipPermissionOverride_schoolId_permissionId_idx" ON "MembershipPermissionOverride"("schoolId", "permissionId");

-- CreateIndex
CREATE INDEX "MembershipPermissionOverride_createdByMembershipId_createdB_idx" ON "MembershipPermissionOverride"("createdByMembershipId", "createdBySchoolId");

-- CreateIndex
CREATE INDEX "MembershipPermissionOverride_expiresAt_idx" ON "MembershipPermissionOverride"("expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "MembershipPermissionOverride_membershipId_permissionId_key" ON "MembershipPermissionOverride"("membershipId", "permissionId");

-- CreateIndex
CREATE INDEX "SchoolAccessDelegation_schoolId_isActive_idx" ON "SchoolAccessDelegation"("schoolId", "isActive");

-- CreateIndex
CREATE INDEX "SchoolAccessDelegation_grantedByMembershipId_idx" ON "SchoolAccessDelegation"("grantedByMembershipId");

-- CreateIndex
CREATE INDEX "SchoolAccessDelegation_expiresAt_idx" ON "SchoolAccessDelegation"("expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "SchoolAccessDelegation_schoolId_membershipId_key" ON "SchoolAccessDelegation"("schoolId", "membershipId");

-- CreateIndex
CREATE UNIQUE INDEX "SchoolAccessDelegation_id_schoolId_key" ON "SchoolAccessDelegation"("id", "schoolId");

-- CreateIndex
CREATE INDEX "SchoolDelegablePermission_schoolId_permissionId_scope_idx" ON "SchoolDelegablePermission"("schoolId", "permissionId", "scope");

-- CreateIndex
CREATE UNIQUE INDEX "SchoolDelegablePermission_delegationId_permissionId_scope_key" ON "SchoolDelegablePermission"("delegationId", "permissionId", "scope");

-- CreateIndex
CREATE INDEX "SchoolDelegableRole_schoolId_roleId_idx" ON "SchoolDelegableRole"("schoolId", "roleId");

-- CreateIndex
CREATE UNIQUE INDEX "SchoolDelegableRole_delegationId_roleId_key" ON "SchoolDelegableRole"("delegationId", "roleId");

-- CreateIndex
CREATE INDEX "AuthorizationAuditLog_schoolId_createdAt_idx" ON "AuthorizationAuditLog"("schoolId", "createdAt");

-- CreateIndex
CREATE INDEX "AuthorizationAuditLog_schoolId_actorMembershipId_createdAt_idx" ON "AuthorizationAuditLog"("schoolId", "actorMembershipId", "createdAt");

-- CreateIndex
CREATE INDEX "AuthorizationAuditLog_schoolId_targetMembershipId_targetMem_idx" ON "AuthorizationAuditLog"("schoolId", "targetMembershipId", "targetMembershipSchoolId");

-- CreateIndex
CREATE INDEX "AuthorizationAuditLog_schoolId_roleId_roleSchoolId_idx" ON "AuthorizationAuditLog"("schoolId", "roleId", "roleSchoolId");

-- CreateIndex
CREATE INDEX "AuthorizationAuditLog_permissionId_idx" ON "AuthorizationAuditLog"("permissionId");

-- CreateIndex
CREATE INDEX "MembershipCampusAssignment_schoolId_membershipId_isActive_v_idx" ON "MembershipCampusAssignment"("schoolId", "membershipId", "isActive", "validFrom");

-- CreateIndex
CREATE INDEX "MembershipCampusAssignment_schoolId_campusId_isActive_idx" ON "MembershipCampusAssignment"("schoolId", "campusId", "isActive");

-- CreateIndex
CREATE UNIQUE INDEX "MembershipCampusAssignment_membershipId_campusId_key" ON "MembershipCampusAssignment"("membershipId", "campusId");

-- CreateIndex
CREATE INDEX "StaffClassAssignment_schoolId_staffId_academicSessionId_isA_idx" ON "StaffClassAssignment"("schoolId", "staffId", "academicSessionId", "isActive");

-- CreateIndex
CREATE INDEX "StaffClassAssignment_schoolId_classId_academicSessionId_isA_idx" ON "StaffClassAssignment"("schoolId", "classId", "academicSessionId", "isActive");

-- CreateIndex
CREATE INDEX "StaffClassAssignment_assignedByMembershipId_schoolId_idx" ON "StaffClassAssignment"("assignedByMembershipId", "schoolId");

-- CreateIndex
CREATE INDEX "StaffSubjectAssignment_schoolId_staffId_academicSessionId_i_idx" ON "StaffSubjectAssignment"("schoolId", "staffId", "academicSessionId", "isActive");

-- CreateIndex
CREATE INDEX "StaffSubjectAssignment_schoolId_classSubjectId_academicSess_idx" ON "StaffSubjectAssignment"("schoolId", "classSubjectId", "academicSessionId", "isActive");

-- CreateIndex
CREATE INDEX "StaffSubjectAssignment_assignedByMembershipId_schoolId_idx" ON "StaffSubjectAssignment"("assignedByMembershipId", "schoolId");

-- CreateIndex
CREATE UNIQUE INDEX "AcademicClass_id_schoolId_key" ON "AcademicClass"("id", "schoolId");

-- CreateIndex
CREATE UNIQUE INDEX "AcademicSession_id_schoolId_key" ON "AcademicSession"("id", "schoolId");

-- CreateIndex
CREATE UNIQUE INDEX "Campus_id_schoolId_key" ON "Campus"("id", "schoolId");

-- CreateIndex
CREATE INDEX "ClassSubject_schoolId_classId_idx" ON "ClassSubject"("schoolId", "classId");

-- CreateIndex
CREATE INDEX "ClassSubject_schoolId_subjectId_idx" ON "ClassSubject"("schoolId", "subjectId");

-- CreateIndex
CREATE INDEX "ClassSubject_schoolId_teacherId_teacherSchoolId_idx" ON "ClassSubject"("schoolId", "teacherId", "teacherSchoolId");

-- CreateIndex
CREATE UNIQUE INDEX "ClassSubject_id_schoolId_key" ON "ClassSubject"("id", "schoolId");

-- CreateIndex
CREATE INDEX "Invitation_staffId_staffSchoolId_idx" ON "Invitation"("staffId", "staffSchoolId");

-- CreateIndex
CREATE INDEX "Invitation_studentId_studentSchoolId_idx" ON "Invitation"("studentId", "studentSchoolId");

-- CreateIndex
CREATE INDEX "Invitation_parentId_parentSchoolId_idx" ON "Invitation"("parentId", "parentSchoolId");

-- CreateIndex
CREATE INDEX "Parent_schoolId_isActive_isDeleted_idx" ON "Parent"("schoolId", "isActive", "isDeleted");

-- CreateIndex
CREATE UNIQUE INDEX "Parent_schoolId_userId_key" ON "Parent"("schoolId", "userId");

-- CreateIndex
CREATE UNIQUE INDEX "Parent_id_schoolId_key" ON "Parent"("id", "schoolId");

-- CreateIndex
CREATE INDEX "Permission_module_sortOrder_isActive_idx" ON "Permission"("module", "sortOrder", "isActive");

-- CreateIndex
CREATE INDEX "Permission_sensitivity_isDelegable_isActive_idx" ON "Permission"("sensitivity", "isDelegable", "isActive");

-- CreateIndex
CREATE INDEX "RolePermission_permissionId_idx" ON "RolePermission"("permissionId");

-- CreateIndex
CREATE INDEX "SchoolMembership_schoolId_status_isDeleted_idx" ON "SchoolMembership"("schoolId", "status", "isDeleted");

-- CreateIndex
CREATE UNIQUE INDEX "SchoolMembership_id_schoolId_key" ON "SchoolMembership"("id", "schoolId");

-- CreateIndex
CREATE INDEX "Staff_schoolId_status_isDeleted_idx" ON "Staff"("schoolId", "status", "isDeleted");

-- CreateIndex
CREATE UNIQUE INDEX "Staff_id_schoolId_key" ON "Staff"("id", "schoolId");

-- CreateIndex
CREATE UNIQUE INDEX "Student_schoolId_userId_key" ON "Student"("schoolId", "userId");

-- CreateIndex
CREATE UNIQUE INDEX "Student_id_schoolId_key" ON "Student"("id", "schoolId");

-- CreateIndex
CREATE INDEX "StudentParent_schoolId_studentId_idx" ON "StudentParent"("schoolId", "studentId");

-- CreateIndex
CREATE INDEX "StudentParent_schoolId_parentId_idx" ON "StudentParent"("schoolId", "parentId");

-- CreateIndex
CREATE UNIQUE INDEX "StudentParent_id_schoolId_key" ON "StudentParent"("id", "schoolId");

-- CreateIndex
CREATE UNIQUE INDEX "Subject_id_schoolId_key" ON "Subject"("id", "schoolId");

-- CreateIndex
CREATE INDEX "UserRole_schoolId_membershipId_idx" ON "UserRole"("schoolId", "membershipId");

-- CreateIndex
CREATE INDEX "UserRole_roleId_schoolId_idx" ON "UserRole"("roleId", "schoolId");

-- AddForeignKey
ALTER TABLE "SchoolRole" ADD CONSTRAINT "SchoolRole_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SchoolRole" ADD CONSTRAINT "SchoolRole_templateRoleId_fkey" FOREIGN KEY ("templateRoleId") REFERENCES "Role"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SchoolRole" ADD CONSTRAINT "SchoolRole_lockedByMembershipId_lockedBySchoolId_fkey" FOREIGN KEY ("lockedByMembershipId", "lockedBySchoolId") REFERENCES "SchoolMembership"("id", "schoolId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserRole" ADD CONSTRAINT "UserRole_membershipId_schoolId_fkey" FOREIGN KEY ("membershipId", "schoolId") REFERENCES "SchoolMembership"("id", "schoolId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserRole" ADD CONSTRAINT "UserRole_roleId_schoolId_fkey" FOREIGN KEY ("roleId", "schoolId") REFERENCES "SchoolRole"("id", "schoolId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RolePermission" ADD CONSTRAINT "RolePermission_permissionId_fkey" FOREIGN KEY ("permissionId") REFERENCES "Permission"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SchoolRolePermission" ADD CONSTRAINT "SchoolRolePermission_roleId_schoolId_fkey" FOREIGN KEY ("roleId", "schoolId") REFERENCES "SchoolRole"("id", "schoolId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SchoolRolePermission" ADD CONSTRAINT "SchoolRolePermission_permissionId_fkey" FOREIGN KEY ("permissionId") REFERENCES "Permission"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SchoolRolePermission" ADD CONSTRAINT "SchoolRolePermission_lockedByMembershipId_lockedBySchoolId_fkey" FOREIGN KEY ("lockedByMembershipId", "lockedBySchoolId") REFERENCES "SchoolMembership"("id", "schoolId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MembershipPermissionOverride" ADD CONSTRAINT "MembershipPermissionOverride_membershipId_schoolId_fkey" FOREIGN KEY ("membershipId", "schoolId") REFERENCES "SchoolMembership"("id", "schoolId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MembershipPermissionOverride" ADD CONSTRAINT "MembershipPermissionOverride_createdByMembershipId_created_fkey" FOREIGN KEY ("createdByMembershipId", "createdBySchoolId") REFERENCES "SchoolMembership"("id", "schoolId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MembershipPermissionOverride" ADD CONSTRAINT "MembershipPermissionOverride_permissionId_fkey" FOREIGN KEY ("permissionId") REFERENCES "Permission"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SchoolAccessDelegation" ADD CONSTRAINT "SchoolAccessDelegation_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SchoolAccessDelegation" ADD CONSTRAINT "SchoolAccessDelegation_membershipId_schoolId_fkey" FOREIGN KEY ("membershipId", "schoolId") REFERENCES "SchoolMembership"("id", "schoolId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SchoolAccessDelegation" ADD CONSTRAINT "SchoolAccessDelegation_grantedByMembershipId_schoolId_fkey" FOREIGN KEY ("grantedByMembershipId", "schoolId") REFERENCES "SchoolMembership"("id", "schoolId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SchoolDelegablePermission" ADD CONSTRAINT "SchoolDelegablePermission_delegationId_schoolId_fkey" FOREIGN KEY ("delegationId", "schoolId") REFERENCES "SchoolAccessDelegation"("id", "schoolId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SchoolDelegablePermission" ADD CONSTRAINT "SchoolDelegablePermission_permissionId_fkey" FOREIGN KEY ("permissionId") REFERENCES "Permission"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SchoolDelegableRole" ADD CONSTRAINT "SchoolDelegableRole_delegationId_schoolId_fkey" FOREIGN KEY ("delegationId", "schoolId") REFERENCES "SchoolAccessDelegation"("id", "schoolId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SchoolDelegableRole" ADD CONSTRAINT "SchoolDelegableRole_roleId_schoolId_fkey" FOREIGN KEY ("roleId", "schoolId") REFERENCES "SchoolRole"("id", "schoolId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuthorizationAuditLog" ADD CONSTRAINT "AuthorizationAuditLog_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuthorizationAuditLog" ADD CONSTRAINT "AuthorizationAuditLog_actorMembershipId_schoolId_fkey" FOREIGN KEY ("actorMembershipId", "schoolId") REFERENCES "SchoolMembership"("id", "schoolId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuthorizationAuditLog" ADD CONSTRAINT "AuthorizationAuditLog_targetMembershipId_targetMembershipS_fkey" FOREIGN KEY ("targetMembershipId", "targetMembershipSchoolId") REFERENCES "SchoolMembership"("id", "schoolId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuthorizationAuditLog" ADD CONSTRAINT "AuthorizationAuditLog_roleId_roleSchoolId_fkey" FOREIGN KEY ("roleId", "roleSchoolId") REFERENCES "SchoolRole"("id", "schoolId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuthorizationAuditLog" ADD CONSTRAINT "AuthorizationAuditLog_permissionId_fkey" FOREIGN KEY ("permissionId") REFERENCES "Permission"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Invitation" ADD CONSTRAINT "Invitation_roleId_schoolId_fkey" FOREIGN KEY ("roleId", "schoolId") REFERENCES "SchoolRole"("id", "schoolId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Invitation" ADD CONSTRAINT "Invitation_staffId_staffSchoolId_fkey" FOREIGN KEY ("staffId", "staffSchoolId") REFERENCES "Staff"("id", "schoolId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Invitation" ADD CONSTRAINT "Invitation_studentId_studentSchoolId_fkey" FOREIGN KEY ("studentId", "studentSchoolId") REFERENCES "Student"("id", "schoolId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Invitation" ADD CONSTRAINT "Invitation_parentId_parentSchoolId_fkey" FOREIGN KEY ("parentId", "parentSchoolId") REFERENCES "Parent"("id", "schoolId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MembershipCampusAssignment" ADD CONSTRAINT "MembershipCampusAssignment_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MembershipCampusAssignment" ADD CONSTRAINT "MembershipCampusAssignment_membershipId_schoolId_fkey" FOREIGN KEY ("membershipId", "schoolId") REFERENCES "SchoolMembership"("id", "schoolId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MembershipCampusAssignment" ADD CONSTRAINT "MembershipCampusAssignment_campusId_schoolId_fkey" FOREIGN KEY ("campusId", "schoolId") REFERENCES "Campus"("id", "schoolId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MembershipCampusAssignment" ADD CONSTRAINT "MembershipCampusAssignment_assignedByMembershipId_schoolId_fkey" FOREIGN KEY ("assignedByMembershipId", "schoolId") REFERENCES "SchoolMembership"("id", "schoolId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StaffClassAssignment" ADD CONSTRAINT "StaffClassAssignment_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StaffClassAssignment" ADD CONSTRAINT "StaffClassAssignment_staffId_schoolId_fkey" FOREIGN KEY ("staffId", "schoolId") REFERENCES "Staff"("id", "schoolId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StaffClassAssignment" ADD CONSTRAINT "StaffClassAssignment_academicSessionId_schoolId_fkey" FOREIGN KEY ("academicSessionId", "schoolId") REFERENCES "AcademicSession"("id", "schoolId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StaffClassAssignment" ADD CONSTRAINT "StaffClassAssignment_classId_schoolId_fkey" FOREIGN KEY ("classId", "schoolId") REFERENCES "AcademicClass"("id", "schoolId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StaffClassAssignment" ADD CONSTRAINT "StaffClassAssignment_assignedByMembershipId_schoolId_fkey" FOREIGN KEY ("assignedByMembershipId", "schoolId") REFERENCES "SchoolMembership"("id", "schoolId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StaffSubjectAssignment" ADD CONSTRAINT "StaffSubjectAssignment_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StaffSubjectAssignment" ADD CONSTRAINT "StaffSubjectAssignment_staffId_schoolId_fkey" FOREIGN KEY ("staffId", "schoolId") REFERENCES "Staff"("id", "schoolId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StaffSubjectAssignment" ADD CONSTRAINT "StaffSubjectAssignment_classSubjectId_schoolId_fkey" FOREIGN KEY ("classSubjectId", "schoolId") REFERENCES "ClassSubject"("id", "schoolId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StaffSubjectAssignment" ADD CONSTRAINT "StaffSubjectAssignment_academicSessionId_schoolId_fkey" FOREIGN KEY ("academicSessionId", "schoolId") REFERENCES "AcademicSession"("id", "schoolId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StaffSubjectAssignment" ADD CONSTRAINT "StaffSubjectAssignment_assignedByMembershipId_schoolId_fkey" FOREIGN KEY ("assignedByMembershipId", "schoolId") REFERENCES "SchoolMembership"("id", "schoolId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudentParent" ADD CONSTRAINT "StudentParent_parentId_schoolId_fkey" FOREIGN KEY ("parentId", "schoolId") REFERENCES "Parent"("id", "schoolId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudentParent" ADD CONSTRAINT "StudentParent_studentId_schoolId_fkey" FOREIGN KEY ("studentId", "schoolId") REFERENCES "Student"("id", "schoolId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClassSubject" ADD CONSTRAINT "ClassSubject_classId_schoolId_fkey" FOREIGN KEY ("classId", "schoolId") REFERENCES "AcademicClass"("id", "schoolId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClassSubject" ADD CONSTRAINT "ClassSubject_subjectId_schoolId_fkey" FOREIGN KEY ("subjectId", "schoolId") REFERENCES "Subject"("id", "schoolId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClassSubject" ADD CONSTRAINT "ClassSubject_teacherId_teacherSchoolId_fkey" FOREIGN KEY ("teacherId", "teacherSchoolId") REFERENCES "Staff"("id", "schoolId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClassSubject" ADD CONSTRAINT "ClassSubject_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE CASCADE ON UPDATE CASCADE;
