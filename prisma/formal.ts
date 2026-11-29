generator client {
  provider = "prisma-client"
  output   = "../apps/api/src/generated/prisma"
}

datasource db {
  provider = "postgresql"
}

model School {
  isDeleted                   Boolean                      @default(false)
  id                          String                       @id @default(uuid())
  name                        String
  slug                        String                       @unique
  status                      SchoolStatus                 @default(ACTIVE)
  email                       String?
  phone                       String?
  address                     String?
  city                        String?
  state                       String?
  country                     String                       @default("Nigeria")
  logoUrl                     String?
  primaryColor                String?
  secondaryColor              String?
  createdAt                   DateTime                     @default(now())
  updatedAt                   DateTime                     @updatedAt
  deletedAt                   DateTime?
  aiRequestLogs               AIRequestLog[]
  academicClasses             AcademicClass[]
  academicSessions            AcademicSession[]
  assessments                 Assessment[]
  attendanceCorrections       AttendanceCorrection[]
  attendanceSessions          AttendanceSession[]
  campuses                    Campus[]
  exams                       Exam[]
  examPublicationEvents       ExamPublicationEvent[]
  gradingConfigurations       GradingConfiguration[]
  invitations                 Invitation[]                 @relation("InvitationSchool")
  levels                      Level[]
  parents                     Parent[]
  programs                    Program[]
  resultAmendments            ResultAmendment[]
  configuration               SchoolConfiguration?
  memberships                 SchoolMembership[]
  roles                       SchoolRole[]
  accessDelegations           SchoolAccessDelegation[]
  authorizationAuditLogs      AuthorizationAuditLog[]
  settings                    SchoolSetting?
  staff                       Staff[]
  students                    Student[]
  subjects                    Subject[]
  classSubjects               ClassSubject[]
  membershipCampusAssignments MembershipCampusAssignment[]
  staffClassAssignments       StaffClassAssignment[]
  staffSubjectAssignments     StaffSubjectAssignment[]
  subjectResults              SubjectResult[]
  termResults                 TermResult[]
  timetableConfigurations     TimetableConfiguration[]
  timetableEntries            TimetableEntry[]
  timetableRooms              TimetableRoom[]
  programClasses              ProgramClass[]
  programLevels               ProgramLevel[]
}

model User {
  id                        String                   @id @default(uuid())
  email                     String                   @unique
  passwordHash              String
  firstName                 String
  lastName                  String
  phone                     String?
  status                    UserStatus               @default(INVITED)
  emailVerifiedAt           DateTime?
  createdAt                 DateTime                 @default(now())
  updatedAt                 DateTime                 @updatedAt
  profilePhotoKey           String?
  profilePhotoUrl           String?
  emailVerificationSentAt   DateTime?
  aiRequestLogs             AIRequestLog[]
  attendanceCorrections     AttendanceCorrection[]
  attendanceRecordsMarked   AttendanceRecord[]
  attendanceSessionsMarked  AttendanceSession[]
  examsCreated              Exam[]
  emailVerificationTokens   EmailVerificationToken[]
  invitationsSent           Invitation[]             @relation("InvitationSender")
  parents                   Parent[]
  passwordResetTokens       PasswordResetToken[]
  platformRoles             PlatformUserRole[]
  resultAmendmentsApproved  ResultAmendment[]        @relation("ResultAmendmentApprover")
  resultAmendmentsRequested ResultAmendment[]        @relation("ResultAmendmentRequester")
  memberships               SchoolMembership[]
  staff                     Staff[]
  students                  Student[]
}

model EmailVerificationToken {
  id        String   @id @default(uuid())
  userId    String
  tokenHash String   @unique
  expiresAt DateTime
  createdAt DateTime @default(now())

  user    User                     @relation(fields: [userId], references: [id], onDelete: Cascade)
  purpose EmailVerificationPurpose @default(SCHOOL_REGISTRATION)

  @@index([userId])
  @@index([expiresAt])
}

model PasswordResetToken {
  id        String   @id @default(uuid())
  userId    String
  tokenHash String   @unique
  expiresAt DateTime
  createdAt DateTime @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([expiresAt])
}

model PlatformUserRole {
  id        String       @id @default(uuid())
  userId    String
  role      PlatformRole
  createdAt DateTime     @default(now())
  user      User         @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([userId, role])
  @@index([userId])
}

model SchoolMembership {
  isDeleted Boolean          @default(false)
  id        String           @id @default(uuid())
  schoolId  String
  status    MembershipStatus @default(ACTIVE)
  joinedAt  DateTime         @default(now())
  leftAt    DateTime?
  userId    String?
  createdAt DateTime         @default(now())
  updatedAt DateTime         @updatedAt

  school School @relation(fields: [schoolId], references: [id], onDelete: Cascade)
  user   User?  @relation(fields: [userId], references: [id], onDelete: SetNull)

  roles                          UserRole[]
  permissionOverrides            MembershipPermissionOverride[] @relation("PermissionOverrideSubject")
  permissionOverridesCreated     MembershipPermissionOverride[] @relation("PermissionOverrideCreator")
  rolePermissionGrantsLocked     SchoolRolePermission[]         @relation("RolePermissionLocker")
  rolesLocked                    SchoolRole[]                   @relation("SchoolRoleLocker")
  campusAssignments              MembershipCampusAssignment[]   @relation("CampusAssignmentMember")
  campusAssignmentsCreated       MembershipCampusAssignment[]   @relation("CampusAssignmentCreator")
  delegationsReceived            SchoolAccessDelegation[]       @relation("DelegationRecipient")
  delegationsGranted             SchoolAccessDelegation[]       @relation("DelegationGrantor")
  authorizationActions           AuthorizationAuditLog[]        @relation("AuthorizationActor")
  authorizationTargets           AuthorizationAuditLog[]        @relation("AuthorizationTargetMembership")
  staffClassAssignmentsCreated   StaffClassAssignment[]         @relation("StaffClassAssignmentCreator")
  staffSubjectAssignmentsCreated StaffSubjectAssignment[]       @relation("StaffSubjectAssignmentCreator")
  examPublicationEvents          ExamPublicationEvent[]

  @@unique([schoolId, userId])
  @@unique([id, schoolId])
  @@index([schoolId, status, isDeleted])
}

// Global role templates are maintained by the SchoolOS platform.
// Schools receive independent SchoolRole copies of these templates.
model Role {
  id          String   @id @default(uuid())
  name        String   @unique
  description String?
  version     Int      @default(1)
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  permissions RolePermission[]
  schoolRoles SchoolRole[]     @relation("RoleTemplate")
}

enum PermissionSensitivity {
  STANDARD
  SENSITIVE
  CRITICAL
}

enum PermissionEffect {
  GRANT
  DENY
}

// Scope is evaluated by the backend against the requested record.
// It supplements tenant isolation; it never replaces schoolId checks.
enum AccessScope {
  SCHOOL
  ASSIGNED_CAMPUS
  ASSIGNED_CLASSES
  ASSIGNED_SUBJECTS
  OWN_RECORDS
  LINKED_STUDENTS
}

model Permission {
  id          String                @id @default(uuid())
  name        String                @unique
  module      String                @default("GENERAL")
  description String?
  sensitivity PermissionSensitivity @default(SENSITIVE)
  // Fail closed. Every permission's delegability must be explicitly seeded.
  isDelegable Boolean               @default(false)
  isActive    Boolean               @default(true)
  sortOrder   Int                   @default(0)
  createdAt   DateTime              @default(now())
  updatedAt   DateTime              @updatedAt

  roleTemplates       RolePermission[]
  schoolRoles         SchoolRolePermission[]
  membershipOverrides MembershipPermissionOverride[]
  delegations         SchoolDelegablePermission[]
  authorizationLogs   AuthorizationAuditLog[]

  @@index([module, sortOrder, isActive])
  @@index([sensitivity, isDelegable, isActive])
}

// A role is owned by exactly one school. Template-derived roles remain editable
// by the school owner; isSystemDefault records their origin, not immutability.
model SchoolRole {
  id                   String    @id @default(uuid())
  schoolId             String
  templateRoleId       String?
  code                 String
  name                 String
  description          String?
  isSystemDefault      Boolean   @default(false)
  // Protected templates (especially SCHOOL_OWNER) cannot be changed by delegates.
  isProtected          Boolean   @default(false)
  isLocked             Boolean   @default(false)
  isActive             Boolean   @default(true)
  isDeleted            Boolean   @default(false)
  lockedAt             DateTime?
  lockedByMembershipId String?
  lockedBySchoolId     String?
  templateVersion      Int?
  lastTemplateSyncAt   DateTime?
  createdAt            DateTime  @default(now())
  updatedAt            DateTime  @updatedAt

  school             School            @relation(fields: [schoolId], references: [id], onDelete: Cascade)
  templateRole       Role?             @relation("RoleTemplate", fields: [templateRoleId], references: [id], onDelete: SetNull)
  lockedByMembership SchoolMembership? @relation("SchoolRoleLocker", fields: [lockedByMembershipId, lockedBySchoolId], references: [id, schoolId], onDelete: SetNull)

  permissions       SchoolRolePermission[]
  users             UserRole[]
  invitations       Invitation[]            @relation("InvitationSchoolRole")
  delegableRoles    SchoolDelegableRole[]
  authorizationLogs AuthorizationAuditLog[]

  @@unique([schoolId, code])
  @@unique([id, schoolId])
  @@index([schoolId, isActive, isDeleted])
  @@index([templateRoleId])
  @@index([lockedByMembershipId, lockedBySchoolId])
}

model UserRole {
  id           String   @id @default(uuid())
  schoolId     String
  membershipId String
  roleId       String
  createdAt    DateTime @default(now())

  // Composite foreign keys ensure the membership and role belong to the same school.
  membership SchoolMembership @relation(fields: [membershipId, schoolId], references: [id, schoolId], onDelete: Cascade)
  role       SchoolRole       @relation(fields: [roleId, schoolId], references: [id, schoolId], onDelete: Cascade)

  @@unique([membershipId, roleId])
  @@index([schoolId, membershipId])
  @@index([roleId, schoolId])
}

// Global template defaults only. Do not use these rows for live school access.
// Global default grants for SchoolOS role templates.
model RolePermission {
  id           String      @id @default(uuid())
  roleId       String
  permissionId String
  scope        AccessScope @default(SCHOOL)
  createdAt    DateTime    @default(now())

  permission Permission @relation(fields: [permissionId], references: [id], onDelete: Restrict)
  role       Role       @relation(fields: [roleId], references: [id], onDelete: Cascade)

  @@unique([roleId, permissionId])
  @@index([permissionId])
}

model SchoolRolePermission {
  id           String      @id @default(uuid())
  schoolId     String
  roleId       String
  permissionId String
  scope        AccessScope @default(SCHOOL)

  // Template rows remain synchronized until explicitly customized by the school.
  isEnabled    Boolean @default(true)
  isCustomized Boolean @default(false)

  // A lock prevents delegated role managers from changing this grant.
  // It does not disable the permission itself.
  isLocked             Boolean   @default(false)
  lockedAt             DateTime?
  lockedByMembershipId String?
  lockedBySchoolId     String?

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  role               SchoolRole        @relation(fields: [roleId, schoolId], references: [id, schoolId], onDelete: Cascade)
  permission         Permission        @relation(fields: [permissionId], references: [id], onDelete: Restrict)
  lockedByMembership SchoolMembership? @relation("RolePermissionLocker", fields: [lockedByMembershipId, lockedBySchoolId], references: [id, schoolId], onDelete: SetNull)

  @@unique([roleId, permissionId])
  @@index([schoolId, roleId, isEnabled])
  @@index([schoolId, permissionId])
  @@index([lockedByMembershipId, lockedBySchoolId])
}

// User-specific grant/deny. A DENY wins over ordinary role grants for the
// matching record scope. Grants remain subject to delegability and hard rules.
// User-specific grant/deny. A DENY wins over ordinary role grants for the
// matching record scope. GRANT remains subject to delegability and hard rules.
model MembershipPermissionOverride {
  id                    String           @id @default(uuid())
  schoolId              String
  membershipId          String
  permissionId          String
  effect                PermissionEffect
  scope                 AccessScope      @default(SCHOOL)
  reason                String?
  createdByMembershipId String?
  createdBySchoolId     String?
  isActive              Boolean          @default(true)
  expiresAt             DateTime?
  createdAt             DateTime         @default(now())
  updatedAt             DateTime         @updatedAt

  membership SchoolMembership  @relation("PermissionOverrideSubject", fields: [membershipId, schoolId], references: [id, schoolId], onDelete: Cascade)
  createdBy  SchoolMembership? @relation("PermissionOverrideCreator", fields: [createdByMembershipId, createdBySchoolId], references: [id, schoolId], onDelete: SetNull)
  permission Permission        @relation(fields: [permissionId], references: [id], onDelete: Restrict)

  @@unique([membershipId, permissionId])
  @@index([schoolId, membershipId, isActive])
  @@index([schoolId, permissionId])
  @@index([createdByMembershipId, createdBySchoolId])
  @@index([expiresAt])
}

// Owner-defined delegation policy for one school membership.
model SchoolAccessDelegation {
  id                    String @id @default(uuid())
  schoolId              String
  membershipId          String
  grantedByMembershipId String

  canViewRoles                   Boolean @default(false)
  canCreateRoles                 Boolean @default(false)
  canUpdateRoles                 Boolean @default(false)
  canArchiveRoles                Boolean @default(false)
  canManageRolePermissions       Boolean @default(false)
  canAssignRoles                 Boolean @default(false)
  canGrantIndividualPermissions  Boolean @default(false)
  canRevokeIndividualPermissions Boolean @default(false)

  isActive  Boolean   @default(true)
  expiresAt DateTime?
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt

  school              School           @relation(fields: [schoolId], references: [id], onDelete: Cascade)
  membership          SchoolMembership @relation("DelegationRecipient", fields: [membershipId, schoolId], references: [id, schoolId], onDelete: Cascade)
  grantedByMembership SchoolMembership @relation("DelegationGrantor", fields: [grantedByMembershipId, schoolId], references: [id, schoolId], onDelete: Restrict)

  permissions SchoolDelegablePermission[]
  roles       SchoolDelegableRole[]

  @@unique([schoolId, membershipId])
  @@unique([id, schoolId])
  @@index([schoolId, isActive])
  @@index([grantedByMembershipId])
  @@index([expiresAt])
}

// Defines which permissions a delegate may add to or remove from school roles
// and, where enabled, grant/revoke as individual membership overrides.
// Delegates may grant/revoke only the exact permission scopes listed here.
model SchoolDelegablePermission {
  id           String      @id @default(uuid())
  schoolId     String
  delegationId String
  permissionId String
  scope        AccessScope @default(SCHOOL)
  canGrant     Boolean     @default(false)
  canRevoke    Boolean     @default(false)
  createdAt    DateTime    @default(now())

  delegation SchoolAccessDelegation @relation(fields: [delegationId, schoolId], references: [id, schoolId], onDelete: Cascade)
  permission Permission             @relation(fields: [permissionId], references: [id], onDelete: Restrict)

  @@unique([delegationId, permissionId, scope])
  @@index([schoolId, permissionId, scope])
}

// Limits which school roles a delegate may assign or administer.
model SchoolDelegableRole {
  id           String   @id @default(uuid())
  schoolId     String
  delegationId String
  roleId       String
  canAssign    Boolean  @default(false)
  canManage    Boolean  @default(false)
  createdAt    DateTime @default(now())

  // Prevent a delegation from referring to a role in another school.
  delegation SchoolAccessDelegation @relation(fields: [delegationId, schoolId], references: [id, schoolId], onDelete: Cascade)
  role       SchoolRole             @relation(fields: [roleId, schoolId], references: [id, schoolId], onDelete: Cascade)

  @@unique([delegationId, roleId])
  @@index([schoolId, roleId])
}

// Append-only in application policy: permission and role changes are auditable.
// Append-only by application policy. The actor must always be a member of
// this school. Optional target/role references use nullable paired tenant keys
// so SetNull never attempts to null the required schoolId.
model AuthorizationAuditLog {
  id                String @id @default(uuid())
  schoolId          String
  actorMembershipId String

  targetMembershipId       String?
  targetMembershipSchoolId String?
  roleId                   String?
  roleSchoolId             String?
  permissionId             String?

  action        String
  previousValue Json?
  newValue      Json?
  reason        String?
  ipAddress     String?
  userAgent     String?
  requestId     String?
  createdAt     DateTime @default(now())

  school           School            @relation(fields: [schoolId], references: [id], onDelete: Cascade)
  actorMembership  SchoolMembership  @relation("AuthorizationActor", fields: [actorMembershipId, schoolId], references: [id, schoolId], onDelete: Restrict)
  targetMembership SchoolMembership? @relation("AuthorizationTargetMembership", fields: [targetMembershipId, targetMembershipSchoolId], references: [id, schoolId], onDelete: SetNull)
  role             SchoolRole?       @relation(fields: [roleId, roleSchoolId], references: [id, schoolId], onDelete: SetNull)
  permission       Permission?       @relation(fields: [permissionId], references: [id], onDelete: SetNull)

  @@index([schoolId, createdAt])
  @@index([schoolId, actorMembershipId, createdAt])
  @@index([schoolId, targetMembershipId, targetMembershipSchoolId])
  @@index([schoolId, roleId, roleSchoolId])
  @@index([permissionId])
}

enum InvitationType {
  TEACHER
  STUDENT
  PARENT
  STAFF
}

model Invitation {
  isDeleted Boolean @default(false)
  id        String  @id @default(uuid())

  email     String
  tokenHash String @unique

  schoolId    String
  invitedById String
  roleId      String

  type InvitationType

  staffId         String?
  staffSchoolId   String?
  studentId       String?
  studentSchoolId String?
  parentId        String?
  parentSchoolId  String?

  status     InvitationStatus @default(PENDING)
  expiresAt  DateTime
  acceptedAt DateTime?
  createdAt  DateTime         @default(now())
  updatedAt  DateTime         @updatedAt
  metadata   Json?

  invitedBy User       @relation("InvitationSender", fields: [invitedById], references: [id], onDelete: Restrict)
  role      SchoolRole @relation("InvitationSchoolRole", fields: [roleId, schoolId], references: [id, schoolId], onDelete: Restrict)
  school    School     @relation("InvitationSchool", fields: [schoolId], references: [id], onDelete: Cascade)

  staff   Staff?   @relation("InvitationStaff", fields: [staffId, staffSchoolId], references: [id, schoolId], onDelete: SetNull)
  student Student? @relation("InvitationStudent", fields: [studentId, studentSchoolId], references: [id, schoolId], onDelete: SetNull)
  parent  Parent?  @relation("InvitationParent", fields: [parentId, parentSchoolId], references: [id, schoolId], onDelete: SetNull)

  @@index([schoolId, status])
  @@index([email])
  @@index([staffId, staffSchoolId])
  @@index([studentId, studentSchoolId])
  @@index([parentId, parentSchoolId])
}

model Program {
  isDeleted Boolean @default(false)
  id        String  @id @default(uuid())
  schoolId  String
  school    School  @relation(fields: [schoolId], references: [id], onDelete: Cascade)

  name        String
  code        String
  description String?

  isActive Boolean @default(true)

  createdAt      DateTime       @default(now())
  updatedAt      DateTime       @updatedAt
  programClasses ProgramClass[]
  programLevels  ProgramLevel[]
   classSubjects ClassSubject[]
  enrollments Enrollment[]

  @@unique([id, schoolId])
  @@unique([schoolId, code])
  @@index([schoolId])
  @@index([schoolId, isActive])
}

model SchoolSetting {
  isDeleted               Boolean                 @default(false)
  id                      String                  @id @default(uuid())
  schoolId                String                  @unique
  timezone                String                  @default("Africa/Lagos")
  currency                String                  @default("NGN")
  themePreference         String                  @default("system")
  createdAt               DateTime                @default(now())
  updatedAt               DateTime                @updatedAt
  examTeacherAccessPolicy ExamTeacherAccessPolicy @default(ALL_ACTIVE_TEACHERS)
  examPublicationPolicy   ExamPublicationPolicy   @default(ADMIN_ONLY)
  school                  School                  @relation(fields: [schoolId], references: [id], onDelete: Cascade)
}

enum AcademicPeriodType {
  TERM
  SEMESTER
  TRIMESTER
  QUARTER
  CUSTOM
}

model AcademicTemplate {
  id          String   @id @default(uuid())
  name        String   @unique
  code        String   @unique
  description String?
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  levels               AcademicTemplateLevel[]
  terms                AcademicTemplateTerm[]
  classes              AcademicTemplateClass[]
  programs             AcademicTemplateProgram[]
  schoolConfigurations SchoolConfiguration[]
  supportedSchoolTypes      String[]         @default([])
supportedEducationSystems EducationSystem[] @default([])
supportedCurriculumTypes  String[]         @default([])

}

model AcademicTemplateLevel {
  id         String   @id @default(uuid())
  templateId String
  name       String
  code       String
  sequence   Int
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt

  template AcademicTemplate @relation(fields: [templateId], references: [id], onDelete: Cascade)

  classes       AcademicTemplateClass[]
  programLevels AcademicTemplateProgramLevel[]

  @@unique([id, templateId])
  @@unique([templateId, code])
  @@unique([templateId, sequence])
  @@index([templateId])
}

model AcademicTemplateProgram {
  id         String   @id @default(uuid())
  templateId String
  name       String
  code       String
  sequence   Int
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt

  template       AcademicTemplate               @relation(fields: [templateId], references: [id], onDelete: Cascade)
  programClasses AcademicTemplateProgramClass[]
  programLevels  AcademicTemplateProgramLevel[]

  @@unique([id, templateId])
  @@unique([templateId, code])
  @@unique([templateId, sequence])
  @@index([templateId])
}

model AcademicTemplateTerm {
  id         String           @id @default(uuid())
  templateId String
  name       String
  code       String
  sequence   Int
  createdAt  DateTime         @default(now())
  updatedAt  DateTime         @updatedAt
  template   AcademicTemplate @relation(fields: [templateId], references: [id], onDelete: Cascade)

  @@unique([templateId, code])
  @@unique([templateId, sequence])
  @@index([templateId])
}

model AcademicTemplateClass {
  id         String   @id @default(uuid())
  templateId String
  levelId    String
  name       String
  code       String
  sequence   Int
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt

  template AcademicTemplate               @relation(fields: [templateId], references: [id], onDelete: Cascade)
  level    AcademicTemplateLevel          @relation(fields: [levelId], references: [id], onDelete: Cascade)
  programs AcademicTemplateProgramClass[]
  sections AcademicTemplateSection[]

  @@unique([id, templateId])
  @@unique([templateId, code])
  @@unique([levelId, sequence])
  @@index([templateId])
  @@index([levelId])
}

model AcademicTemplateSection {
  id              String   @id @default(uuid())
  templateClassId String
  name            String
  code            String
  sequence        Int
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  templateClass AcademicTemplateClass @relation(fields: [templateClassId], references: [id], onDelete: Cascade)

  @@unique([templateClassId, code])
  @@unique([templateClassId, sequence])
  @@index([templateClassId])
}

model SchoolConfiguration {
  isDeleted Boolean @default(false)
  id        String  @id @default(uuid())
  schoolId  String  @unique

  academicTemplateId String?
  academicTemplate   AcademicTemplate? @relation(fields: [academicTemplateId], references: [id], onDelete: SetNull)

  schoolType     String?
  curriculumType String?

  educationSystem EducationSystem @default(NIGERIAN)

  academicPeriodType  AcademicPeriodType @default(TERM)
  academicPeriodLabel String             @default("Term")

  levelLabel String @default("Level")

  programEnabled Boolean @default(false)
  programLabel   String  @default("Program")

  sectionEnabled Boolean @default(true)

  onboardingCompleted Boolean @default(false)

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  school School @relation(fields: [schoolId], references: [id], onDelete: Cascade)
}

model Campus {
  isDeleted             Boolean                      @default(false)
  id                    String                       @id @default(uuid())
  schoolId              String
  name                  String
  code                  String
  address               String?
  city                  String?
  state                 String?
  isMain                Boolean                      @default(false)
  isActive              Boolean                      @default(true)
  createdAt             DateTime                     @default(now())
  updatedAt             DateTime                     @updatedAt
  academicSessions      AcademicSession[]
  membershipAssignments MembershipCampusAssignment[]
  school                School                       @relation(fields: [schoolId], references: [id], onDelete: Cascade)

  @@unique([schoolId, code])
  @@unique([id, schoolId])
  @@index([schoolId])
}

// Explicit campus assignments power the ASSIGNED_CAMPUS scope.
// The effective dates allow historical access to be evaluated against a record's period.
model MembershipCampusAssignment {
  id                     String    @id @default(uuid())
  schoolId               String
  membershipId           String
  campusId               String
  assignedByMembershipId String
  isActive               Boolean   @default(true)
  validFrom              DateTime  @default(now())
  validUntil             DateTime?
  createdAt              DateTime  @default(now())
  updatedAt              DateTime  @updatedAt

  school     School           @relation(fields: [schoolId], references: [id], onDelete: Cascade)
  membership SchoolMembership @relation("CampusAssignmentMember", fields: [membershipId, schoolId], references: [id, schoolId], onDelete: Cascade)
  campus     Campus           @relation(fields: [campusId, schoolId], references: [id, schoolId], onDelete: Cascade)
  assignedBy SchoolMembership @relation("CampusAssignmentCreator", fields: [assignedByMembershipId, schoolId], references: [id, schoolId], onDelete: Restrict)

  @@unique([membershipId, campusId])
  @@index([schoolId, membershipId, isActive, validFrom])
  @@index([schoolId, campusId, isActive])
}

// Historical class assignments are the source for ASSIGNED_CLASSES checks.
model StaffClassAssignment {
  id                     String    @id @default(uuid())
  schoolId               String
  staffId                String
  academicSessionId      String
  classId                String
  assignedByMembershipId String
  isClassTeacher         Boolean   @default(false)
  isActive               Boolean   @default(true)
  validFrom              DateTime  @default(now())
  validUntil             DateTime?
  createdAt              DateTime  @default(now())
  updatedAt              DateTime  @updatedAt

  school          School           @relation(fields: [schoolId], references: [id], onDelete: Cascade)
  staff           Staff            @relation(fields: [staffId, schoolId], references: [id, schoolId], onDelete: Cascade)
  academicSession AcademicSession  @relation(fields: [academicSessionId, schoolId], references: [id, schoolId], onDelete: Cascade)
  academicClass   AcademicClass    @relation(fields: [classId, schoolId], references: [id, schoolId], onDelete: Cascade)
  assignedBy      SchoolMembership @relation("StaffClassAssignmentCreator", fields: [assignedByMembershipId, schoolId], references: [id, schoolId], onDelete: Restrict)

  @@index([schoolId, staffId, academicSessionId, isActive])
  @@index([schoolId, classId, academicSessionId, isActive])
  @@index([assignedByMembershipId, schoolId])
}

// Historical staff-to-subject assignments power ASSIGNED_SUBJECTS access.
model StaffSubjectAssignment {
  id                     String    @id @default(uuid())
  schoolId               String
  staffId                String
  classSubjectId         String
  academicSessionId      String
  assignedByMembershipId String
  isActive               Boolean   @default(true)
  validFrom              DateTime  @default(now())
  validUntil             DateTime?
  createdAt              DateTime  @default(now())
  updatedAt              DateTime  @updatedAt

  school          School           @relation(fields: [schoolId], references: [id], onDelete: Cascade)
  staff           Staff            @relation(fields: [staffId, schoolId], references: [id, schoolId], onDelete: Cascade)
  classSubject    ClassSubject     @relation(fields: [classSubjectId, schoolId], references: [id, schoolId], onDelete: Cascade)
  academicSession AcademicSession  @relation(fields: [academicSessionId, schoolId], references: [id, schoolId], onDelete: Cascade)
  assignedBy      SchoolMembership @relation("StaffSubjectAssignmentCreator", fields: [assignedByMembershipId, schoolId], references: [id, schoolId], onDelete: Restrict)

  @@index([schoolId, staffId, academicSessionId, isActive])
  @@index([schoolId, classSubjectId, academicSessionId, isActive])
  @@index([assignedByMembershipId, schoolId])
}

model AcademicSession {
  isDeleted               Boolean                  @default(false)
  id                      String                   @id @default(uuid())
  schoolId                String
  campusId                String?
  name                    String
  startDate               DateTime?
  endDate                 DateTime?
  isCurrent               Boolean                  @default(false)
  isActive                Boolean                  @default(true)
  createdAt               DateTime                 @default(now())
  updatedAt               DateTime                 @updatedAt
  campus                  Campus?                  @relation(fields: [campusId], references: [id], onDelete: SetNull)
  school                  School                   @relation(fields: [schoolId], references: [id], onDelete: Cascade)
  assessments             Assessment[]
  attendanceSessions      AttendanceSession[]
  enrollments             Enrollment[]
  exams                   Exam[]
  gradingConfigurations   GradingConfiguration[]
  subjectResults          SubjectResult[]
  terms                   Term[]
  termResults             TermResult[]
  timetableEntries        TimetableEntry[]
  staffClassAssignments   StaffClassAssignment[]
  staffSubjectAssignments StaffSubjectAssignment[]

  @@unique([schoolId, name])
  @@unique([id, schoolId])
  @@index([schoolId])
  @@index([campusId])
}

model Term {
  isDeleted             Boolean                @default(false)
  id                    String                 @id @default(uuid())
  academicSessionId     String
  name                  String
  startDate             DateTime?
  endDate               DateTime?
  sequence              Int
  isCurrent             Boolean                @default(false)
  isActive              Boolean                @default(true)
  createdAt             DateTime               @default(now())
  updatedAt             DateTime               @updatedAt
  assessments           Assessment[]
  attendanceSessions    AttendanceSession[]
  enrollments           Enrollment[]
  exams                 Exam[]
  gradingConfigurations GradingConfiguration[]
  subjectResults        SubjectResult[]
  academicSession       AcademicSession        @relation(fields: [academicSessionId], references: [id], onDelete: Cascade)
  termResults           TermResult[]
  timetableEntries      TimetableEntry[]

  @@unique([academicSessionId, name])
  @@unique([academicSessionId, sequence])
  @@index([academicSessionId])
}

model Level {
  isDeleted     Boolean         @default(false)
  id            String          @id @default(uuid())
  schoolId      String
  name          String
  code          String
  sequence      Int
  isActive      Boolean         @default(true)
  createdAt     DateTime        @default(now())
  updatedAt     DateTime        @updatedAt
  classes       AcademicClass[]
  programLevels ProgramLevel[]
  school        School          @relation(fields: [schoolId], references: [id], onDelete: Cascade)

  @@unique([id, schoolId])
  @@unique([schoolId, code])
  @@unique([schoolId, sequence])
  @@index([schoolId])
}

enum TimetableScheduleScope {
  SCHOOL
  CLASS
  SECTION
}

model AcademicClass {
  isDeleted          Boolean                @default(false)
  id                 String                 @id @default(uuid())
  schoolId           String
  levelId            String
  name               String
  code               String
  sequence           Int?
  isActive           Boolean                @default(true)
  createdAt          DateTime               @default(now())
  updatedAt          DateTime               @updatedAt
  level              Level                  @relation(fields: [levelId], references: [id], onDelete: Cascade)
  school             School                 @relation(fields: [schoolId], references: [id], onDelete: Cascade)
  attendanceSessions AttendanceSession[]
  timetableSchedules TimetableSchedule[]
  classSubjects      ClassSubject[]
  enrollments        Enrollment[]
  sections           Section[]
  termResults        TermResult[]
  exams              Exam[]
  staffAssignments   StaffClassAssignment[]
  programs           ProgramClass[]

  @@unique([schoolId, code])
  @@unique([id, schoolId])
  @@index([schoolId])
  @@index([levelId])
}

model Section {
  isDeleted          Boolean             @default(false)
  id                 String              @id @default(uuid())
  sequence           Int?
  classId            String
  name               String
  code               String
  capacity           Int?
  isActive           Boolean             @default(true)
  createdAt          DateTime            @default(now())
  updatedAt          DateTime            @updatedAt
  attendanceSessions AttendanceSession[]
  enrollments        Enrollment[]
  timetableSchedules TimetableSchedule[]
  class              AcademicClass       @relation(fields: [classId], references: [id], onDelete: Cascade)
  termResults        TermResult[]
  exams              Exam[]

  @@unique([classId, code])
  @@index([classId])
}

model Student {
  isDeleted          Boolean             @default(false)
  id                 String              @id @default(uuid())
  schoolId           String
  userId             String?
  admissionNumber    String
  firstName          String
  middleName         String?
  lastName           String
  dateOfBirth        DateTime?
  gender             Gender?
  email              String?
  phone              String?
  address            String?
  status             StudentStatus       @default(ACTIVE)
  createdAt          DateTime            @default(now())
  updatedAt          DateTime            @updatedAt
  profilePhotoKey    String?
  profilePhotoUrl    String?
  invitations        Invitation[]        @relation("InvitationStudent")
  assessmentScores   AssessmentScore[]
  attendanceRecords  AttendanceRecord[]
  enrollments        Enrollment[]
  examAttempts       ExamAttempt[]
  resultAmendments   ResultAmendment[]
  resultItems        ResultItem[]
  timetableSchedules TimetableSchedule[]
  school             School              @relation(fields: [schoolId], references: [id], onDelete: Cascade)
  user               User?               @relation(fields: [userId], references: [id], onDelete: SetNull)
  parents            StudentParent[]
  subjectResults     SubjectResult[]
  termResults        TermResult[]

  // One global User may have a school-specific student profile in multiple schools.
  @@unique([schoolId, userId])
  @@unique([schoolId, admissionNumber])
  @@unique([id, schoolId])
  @@index([schoolId, status])
}

model Enrollment {
  isDeleted         Boolean          @default(false)
  id                String           @id @default(uuid())
  studentId         String
  programId         String?
  academicSessionId String
  termId            String?
  classId           String
  sectionId         String
  status            EnrollmentStatus @default(ACTIVE)
  enrolledAt        DateTime         @default(now())
  completedAt       DateTime?
  createdAt         DateTime         @default(now())
  updatedAt         DateTime         @updatedAt

  academicSession AcademicSession @relation(fields: [academicSessionId], references: [id], onDelete: Cascade)
  class           AcademicClass   @relation(fields: [classId], references: [id], onDelete: Cascade)
  program         Program?        @relation(fields: [programId], references: [id], onDelete: SetNull)
  section         Section         @relation(fields: [sectionId], references: [id], onDelete: Cascade)
  student         Student         @relation(fields: [studentId], references: [id], onDelete: Cascade)
  term            Term?           @relation(fields: [termId], references: [id], onDelete: Cascade)

  @@unique([studentId, academicSessionId, termId])
  @@index([classId, academicSessionId, termId, status, isDeleted])
  @@index([studentId])
  @@index([academicSessionId])
  @@index([programId])
  @@index([classId])
  @@index([sectionId])
}

model Parent {
  isDeleted   Boolean         @default(false)
  id          String          @id @default(uuid())
  schoolId    String
  userId      String?
  firstName   String
  lastName    String
  email       String?
  phone       String
  address     String?
  occupation  String?
  isActive    Boolean         @default(true)
  createdAt   DateTime        @default(now())
  updatedAt   DateTime        @updatedAt
  school      School          @relation(fields: [schoolId], references: [id], onDelete: Cascade)
  user        User?           @relation(fields: [userId], references: [id], onDelete: SetNull)
  students    StudentParent[]
  invitations Invitation[]    @relation("InvitationParent")

  // One global User may be a parent in more than one school.
  @@unique([schoolId, userId])
  @@unique([id, schoolId])
  @@index([schoolId, phone])
  @@index([schoolId, isActive, isDeleted])
}

model StudentParent {
  isDeleted      Boolean              @default(false)
  id             String               @id @default(uuid())
  schoolId       String
  studentId      String
  parentId       String
  relationship   GuardianRelationship
  isPrimary      Boolean              @default(false)
  isEmergency    Boolean              @default(false)
  canPickup      Boolean              @default(true)
  receivesAlerts Boolean              @default(true)
  createdAt      DateTime             @default(now())
  updatedAt      DateTime             @updatedAt

  parent  Parent  @relation(fields: [parentId, schoolId], references: [id, schoolId], onDelete: Cascade)
  student Student @relation(fields: [studentId, schoolId], references: [id, schoolId], onDelete: Cascade)

  @@unique([studentId, parentId])
  @@unique([id, schoolId])
  @@index([schoolId, studentId])
  @@index([schoolId, parentId])
}

model Staff {
  isDeleted          Boolean                  @default(false)
  id                 String                   @id @default(uuid())
  schoolId           String
  userId             String?
  staffNumber        String
  firstName          String
  middleName         String?
  lastName           String
  email              String?
  phone              String?
  staffType          StaffType                @default(TEACHER)
  status             StaffStatus              @default(ACTIVE)
  employmentDate     DateTime?
  createdAt          DateTime                 @default(now())
  updatedAt          DateTime                 @updatedAt
  classSubjects      ClassSubject[]
  timetableEntries   TimetableEntry[]
  invitations        Invitation[]             @relation("InvitationStaff")
  school             School                   @relation(fields: [schoolId], references: [id], onDelete: Cascade)
  user               User?                    @relation(fields: [userId], references: [id], onDelete: SetNull)
  classAssignments   StaffClassAssignment[]
  subjectAssignments StaffSubjectAssignment[]

  @@unique([schoolId, staffNumber])
  @@unique([schoolId, userId])
  @@unique([id, schoolId])
  @@index([schoolId, status, isDeleted])
}

model Subject {
  isDeleted     Boolean        @default(false)
  id            String         @id @default(uuid())
  schoolId      String
  name          String
  code          String
  description   String?
  isCompulsory  Boolean        @default(true)
  isActive      Boolean        @default(true)
  createdAt     DateTime       @default(now())
  updatedAt     DateTime       @updatedAt
  classSubjects ClassSubject[]
  school        School         @relation(fields: [schoolId], references: [id], onDelete: Cascade)

  @@unique([schoolId, code])
  @@unique([id, schoolId])
  @@index([schoolId, isActive])
}

model ClassSubject {
  isDeleted        Boolean                  @default(false)
  id               String                   @id @default(uuid())
  schoolId         String
  classId          String
  subjectId        String
  teacherId        String?
  teacherSchoolId  String?
  isCompulsory     Boolean                  @default(true)
  isActive         Boolean                  @default(true)
  createdAt        DateTime                 @default(now())
  updatedAt        DateTime                 @updatedAt
  assessments      Assessment[]
  class            AcademicClass            @relation(fields: [classId, schoolId], references: [id, schoolId], onDelete: Cascade)
  subject          Subject                  @relation(fields: [subjectId, schoolId], references: [id, schoolId], onDelete: Cascade)
  teacher          Staff?                   @relation(fields: [teacherId, teacherSchoolId], references: [id, schoolId], onDelete: SetNull)
  school           School                   @relation(fields: [schoolId], references: [id], onDelete: Cascade)
  examSubjects     ExamSubject[]
  subjectResults   SubjectResult[]
  timetableEntries TimetableEntry[]
  staffAssignments StaffSubjectAssignment[]
  programId        String?
  program          Program?                 @relation(fields: [programId, schoolId], references: [id, schoolId], onDelete: Restrict)
  @@unique([classId, subjectId])
 @@unique([classId, subjectId, programId])
  @@index([schoolId, classId, programId, isActive])
  @@unique([id, schoolId])
  @@index([schoolId, classId])
  @@index([schoolId, subjectId])
  @@index([schoolId, teacherId, teacherSchoolId])
}

model TimetableConfiguration {
  isDeleted             Boolean       @default(false)
  id                    String        @id @default(uuid())
  schoolId              String
  name                  String        @default("Default Timetable")
  mode                  TimetableMode @default(AUTOMATIC)
  startTime             String
  periodDurationMinutes Int?
  numberOfPeriods       Int?

  workingDays DayOfWeek[] @default([MONDAY, TUESDAY, WEDNESDAY, THURSDAY, FRIDAY])

  isActive  Boolean  @default(true)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  breaks    TimetableBreak[]
  periods   TimetablePeriod[]
  schedules TimetableSchedule[]

  school School @relation(fields: [schoolId], references: [id], onDelete: Cascade)

  @@index([schoolId])
  @@index([schoolId, isActive])
}

model TimetableBreak {
  isDeleted       Boolean                @default(false)
  id              String                 @id @default(uuid())
  configurationId String
  name            String
  afterPeriod     Int
  durationMinutes Int
  type            TimetableBreakType     @default(BREAK)
  createdAt       DateTime               @default(now())
  updatedAt       DateTime               @updatedAt
  configuration   TimetableConfiguration @relation(fields: [configurationId], references: [id], onDelete: Cascade)

  @@index([configurationId])
}

model TimetablePeriod {
  isDeleted       Boolean                @default(false)
  id              String                 @id @default(uuid())
  name            String
  startTime       String
  endTime         String
  sequence        Int
  isActive        Boolean                @default(true)
  createdAt       DateTime               @default(now())
  updatedAt       DateTime               @updatedAt
  configurationId String
  entries         TimetableEntry[]
  configuration   TimetableConfiguration @relation(fields: [configurationId], references: [id], onDelete: Cascade)

  @@unique([configurationId, sequence])
  @@unique([configurationId, name])
  @@index([configurationId])
}

model TimetableRoom {
  isDeleted          Boolean                     @default(false)
  id                 String                      @id @default(uuid())
  schoolId           String
  name               String
  capacity           Int?
  isActive           Boolean                     @default(true)
  createdAt          DateTime                    @default(now())
  updatedAt          DateTime                    @updatedAt
  entries            TimetableEntry[]
  school             School                      @relation(fields: [schoolId], references: [id], onDelete: Cascade)
  availabilityBlocks TimetableRoomAvailability[]

  @@unique([schoolId, name])
  @@index([schoolId])
}

model TimetableEntry {
  isDeleted         Boolean @default(false)
  id                String  @id @default(uuid())
  scheduleId        String
  schoolId          String
  academicSessionId String
  termId            String?

  classSubjectId    String?
  customSubjectName String?
  teacherId         String?
  periodId          String
  roomId            String?
  dayOfWeek         DayOfWeek
  isActive          Boolean   @default(true)
  createdAt         DateTime  @default(now())
  updatedAt         DateTime  @updatedAt

  academicSession AcademicSession   @relation(fields: [academicSessionId], references: [id], onDelete: Cascade)
  classSubject    ClassSubject?     @relation(fields: [classSubjectId], references: [id], onDelete: Cascade)
  period          TimetablePeriod   @relation(fields: [periodId], references: [id], onDelete: Cascade)
  room            TimetableRoom?    @relation(fields: [roomId], references: [id], onDelete: SetNull)
  schedule        TimetableSchedule @relation(fields: [scheduleId], references: [id], onDelete: Cascade)
  school          School            @relation(fields: [schoolId], references: [id], onDelete: Cascade)
  term            Term?             @relation(fields: [termId], references: [id], onDelete: Cascade)
  teacher         Staff?            @relation(fields: [teacherId], references: [id], onDelete: SetNull)

  @@index([scheduleId])
  @@index([schoolId])
  @@index([academicSessionId])
  @@index([termId])
  @@index([classSubjectId])
  @@index([teacherId])
  @@index([periodId])
  @@index([roomId])
  @@index([schoolId, dayOfWeek, periodId])
}

model AttendanceSession {
  isDeleted         Boolean                 @default(false)
  id                String                  @id @default(uuid())
  schoolId          String
  academicSessionId String
  termId            String?
  classId           String
  sectionId         String
  attendanceDate    DateTime
  status            AttendanceSessionStatus @default(OPEN)
  markedById        String?
  openedAt          DateTime                @default(now())
  closedAt          DateTime?
  createdAt         DateTime                @default(now())
  updatedAt         DateTime                @updatedAt
  records           AttendanceRecord[]
  academicSession   AcademicSession         @relation(fields: [academicSessionId], references: [id], onDelete: Cascade)
  class             AcademicClass           @relation(fields: [classId], references: [id], onDelete: Cascade)
  markedBy          User?                   @relation(fields: [markedById], references: [id], onDelete: SetNull)
  school            School                  @relation(fields: [schoolId], references: [id], onDelete: Cascade)
  section           Section                 @relation(fields: [sectionId], references: [id], onDelete: Cascade)
  term              Term?                   @relation(fields: [termId], references: [id], onDelete: Cascade)

  @@unique([sectionId, attendanceDate])
  @@index([schoolId])
  @@index([academicSessionId])
  @@index([termId])
  @@index([classId])
  @@index([sectionId])
  @@index([attendanceDate])
}

model AttendanceRecord {
  isDeleted             Boolean                @default(false)
  id                    String                 @id @default(uuid())
  sessionId             String
  studentId             String
  status                AttendanceStatus
  method                AttendanceMethod       @default(MANUAL)
  checkInTime           DateTime?
  note                  String?
  markedById            String?
  createdAt             DateTime               @default(now())
  updatedAt             DateTime               @updatedAt
  attendanceCorrections AttendanceCorrection[]
  markedBy              User?                  @relation(fields: [markedById], references: [id])
  session               AttendanceSession      @relation(fields: [sessionId], references: [id], onDelete: Cascade)
  student               Student                @relation(fields: [studentId], references: [id], onDelete: Cascade)

  @@unique([sessionId, studentId])
  @@index([sessionId])
  @@index([studentId])
  @@index([studentId, status])
}

model Exam {
  isDeleted         Boolean               @default(false)
  id                String                @id @default(uuid())
  schoolId          String
  academicSessionId String
  termId            String?
  name              String
  type              ExamType
  // Lifecycle state. The legacy PUBLISHED enum value is retained temporarily
  // for backwards compatibility; new publication logic uses publicationStatus.
  status            ExamStatus            @default(DRAFT)
  publicationStatus ExamPublicationStatus @default(UNPUBLISHED)
  description       String?
  startDate         DateTime?
  endDate           DateTime?
  durationMinutes   Int?
  createdById       String?

  // Current publication snapshot. Full history is kept in ExamPublicationEvent.
  publishedAt      DateTime?
  withdrawnAt      DateTime?
  withdrawalReason String?

  // Immutable revision lineage. revisionGroupId is generated by PostgreSQL,
  // including for rows created outside Prisma Client.
  revisionGroupId String  @default(dbgenerated("gen_random_uuid()::text"))
  revisionNumber  Int     @default(1)
  revisionOfId    String?

  createdAt         DateTime               @default(now())
  updatedAt         DateTime               @updatedAt
  academicSession   AcademicSession        @relation(fields: [academicSessionId], references: [id], onDelete: Cascade)
  createdBy         User?                  @relation(fields: [createdById], references: [id], onDelete: SetNull)
  school            School                 @relation(fields: [schoolId], references: [id], onDelete: Cascade)
  term              Term?                  @relation(fields: [termId], references: [id], onDelete: Cascade)
  attempts          ExamAttempt[]
  examSubjects      ExamSubject[]
  publicationEvents ExamPublicationEvent[]
  revisionOf        Exam?                  @relation("ExamRevisionChain", fields: [revisionOfId, schoolId], references: [id, schoolId], onDelete: Restrict)
  revisions         Exam[]                 @relation("ExamRevisionChain")
  classId           String?
  sectionId         String?
  academicClass     AcademicClass?         @relation(fields: [classId], references: [id], onDelete: Restrict)
  section           Section?               @relation(fields: [sectionId], references: [id], onDelete: Restrict)

  // Composite uniqueness supports tenant-safe self-relations and audit FKs.
  @@unique([id, schoolId])
  @@unique([schoolId, revisionGroupId, revisionNumber])
  @@index([schoolId, status, createdAt])
  @@index([schoolId, publicationStatus, academicSessionId, classId, sectionId])
  @@index([schoolId])
  @@index([academicSessionId])
  @@index([termId])
}

// Append-only audit history for publish/withdraw/return-to-draft/revision actions.
// The actor membership and exam are both constrained to the same school.
model ExamPublicationEvent {
  id                String                @id @default(uuid())
  schoolId          String
  examId            String
  actorMembershipId String
  action            ExamPublicationAction
  reason            String?
  details           Json?
  createdAt         DateTime              @default(now())

  school          School           @relation(fields: [schoolId], references: [id], onDelete: Cascade)
  exam            Exam             @relation(fields: [examId, schoolId], references: [id, schoolId], onDelete: Cascade)
  actorMembership SchoolMembership @relation(fields: [actorMembershipId, schoolId], references: [id, schoolId], onDelete: Restrict)

  @@index([schoolId, examId, createdAt])
  @@index([schoolId, actorMembershipId, createdAt])
}

model ExamSubject {
  isDeleted        Boolean        @default(false)
  id               String         @id @default(uuid())
  examId           String
  classSubjectId   String
  totalMarks       Decimal        @db.Decimal(6, 2)
  passMark         Decimal        @db.Decimal(6, 2)
  // Optional per-paper question permutation for each student attempt.
  shuffleQuestions Boolean        @default(false)
  createdAt        DateTime       @default(now())
  updatedAt        DateTime       @updatedAt
  attempts         ExamAttempt[]
  questions        ExamQuestion[]
  classSubject     ClassSubject   @relation(fields: [classSubjectId], references: [id], onDelete: Cascade)
  exam             Exam           @relation(fields: [examId], references: [id], onDelete: Cascade)
  resultItems      ResultItem[]

  @@unique([examId, classSubjectId])
  @@index([classSubjectId])
}

model ExamQuestion {
  isDeleted     Boolean         @default(false)
  id            String          @id @default(uuid())
  examSubjectId String
  questionType  QuestionType
  questionText  String
  marks         Decimal         @db.Decimal(6, 2)
  order         Int
  correctOption QuestionOption?
  explanation   String?
  createdAt     DateTime        @default(now())
  updatedAt     DateTime        @updatedAt
  answers       ExamAnswer[]
  imageKey      String?
  imageAltText  String?

  imageFormat String?
  examSubject ExamSubject          @relation(fields: [examSubjectId], references: [id], onDelete: Cascade)
  options     ExamQuestionOption[]

  @@unique([examSubjectId, order])
}

model ExamQuestionOption {
  isDeleted  Boolean        @default(false)
  id         String         @id @default(uuid())
  questionId String
  option     QuestionOption
  text       String
  createdAt  DateTime       @default(now())
  updatedAt  DateTime       @updatedAt
  question   ExamQuestion   @relation(fields: [questionId], references: [id], onDelete: Cascade)

  @@unique([questionId, option])
}

model ExamAttempt {
  isDeleted        Boolean       @default(false)
  id               String        @id @default(uuid())
  examId           String?
  examSubjectId    String
  studentId        String
  status           AttemptStatus @default(IN_PROGRESS)
  startedAt        DateTime      @default(now())
  expiresAt        DateTime?
  // Exact per-attempt question IDs in display order when randomisation is on.
  // One compact array write avoids a join-row insert for every question.
  // An empty array means use the teacher's original ExamQuestion.order.
  questionOrderIds String[]      @default([])
  submittedAt      DateTime?
  score            Decimal?      @db.Decimal(8, 2)
  percentage       Decimal?      @db.Decimal(5, 2)
  createdAt        DateTime      @default(now())
  updatedAt        DateTime      @updatedAt
  answers          ExamAnswer[]
  exam             Exam?         @relation(fields: [examId], references: [id], onDelete: SetNull)
  examSubject      ExamSubject   @relation(fields: [examSubjectId], references: [id], onDelete: Cascade)
  student          Student       @relation(fields: [studentId], references: [id], onDelete: Cascade)
  resultItems      ResultItem[]

  @@unique([examSubjectId, studentId])
  @@index([studentId, status])
  @@index([status, expiresAt])
}

model ExamAnswer {
  isDeleted      Boolean         @default(false)
  id             String          @id @default(uuid())
  attemptId      String
  questionId     String
  selectedOption QuestionOption?
  answerText     String?
  marksAwarded   Decimal?        @db.Decimal(6, 2)
  isCorrect      Boolean?
  // Optimistic concurrency: stale autosave requests cannot overwrite newer answers.
  version        Int             @default(1)
  createdAt      DateTime        @default(now())
  updatedAt      DateTime        @updatedAt
  attempt        ExamAttempt     @relation(fields: [attemptId], references: [id], onDelete: Cascade)
  question       ExamQuestion    @relation(fields: [questionId], references: [id], onDelete: Cascade)

  @@unique([attemptId, questionId])
  @@index([questionId])
}

model ResultItem {
  isDeleted     Boolean      @default(false)
  id            String       @id @default(uuid())
  studentId     String
  examSubjectId String
  attemptId     String?
  score         Decimal      @db.Decimal(8, 2)
  totalMarks    Decimal      @db.Decimal(8, 2)
  percentage    Decimal      @db.Decimal(5, 2)
  grade         String?
  remark        String?
  createdAt     DateTime     @default(now())
  updatedAt     DateTime     @updatedAt
  attempt       ExamAttempt? @relation(fields: [attemptId], references: [id], onDelete: SetNull)
  examSubject   ExamSubject  @relation(fields: [examSubjectId], references: [id], onDelete: Cascade)
  student       Student      @relation(fields: [studentId], references: [id], onDelete: Cascade)

  @@unique([studentId, examSubjectId])
  @@index([studentId])
  @@index([examSubjectId])
}

model Assessment {
  isDeleted         Boolean           @default(false)
  id                String            @id @default(uuid())
  schoolId          String
  academicSessionId String
  termId            String?
  classSubjectId    String
  name              String
  type              AssessmentType
  totalMarks        Decimal           @db.Decimal(6, 2)
  status            AssessmentStatus  @default(DRAFT)
  createdAt         DateTime          @default(now())
  updatedAt         DateTime          @updatedAt
  academicSession   AcademicSession   @relation(fields: [academicSessionId], references: [id], onDelete: Cascade)
  classSubject      ClassSubject      @relation(fields: [classSubjectId], references: [id], onDelete: Cascade)
  school            School            @relation(fields: [schoolId], references: [id], onDelete: Cascade)
  term              Term?             @relation(fields: [termId], references: [id], onDelete: Cascade)
  scores            AssessmentScore[]

  @@index([schoolId])
  @@index([academicSessionId])
  @@index([termId])
  @@index([classSubjectId])
  @@index([status])
}

model AssessmentScore {
  isDeleted    Boolean    @default(false)
  id           String     @id @default(uuid())
  assessmentId String
  studentId    String
  score        Decimal    @db.Decimal(6, 2)
  feedback     String?
  createdAt    DateTime   @default(now())
  updatedAt    DateTime   @updatedAt
  assessment   Assessment @relation(fields: [assessmentId], references: [id], onDelete: Cascade)
  student      Student    @relation(fields: [studentId], references: [id], onDelete: Cascade)

  @@unique([assessmentId, studentId])
  @@index([assessmentId])
  @@index([studentId])
}

model GradingConfiguration {
  isDeleted         Boolean             @default(false)
  id                String              @id @default(uuid())
  schoolId          String
  academicSessionId String
  termId            String?
  name              String
  status            GradingConfigStatus @default(DRAFT)
  createdAt         DateTime            @default(now())
  updatedAt         DateTime            @updatedAt
  components        GradingComponent[]
  academicSession   AcademicSession     @relation(fields: [academicSessionId], references: [id], onDelete: Cascade)
  school            School              @relation(fields: [schoolId], references: [id], onDelete: Cascade)
  term              Term?               @relation(fields: [termId], references: [id], onDelete: Cascade)

  @@index([schoolId])
  @@index([academicSessionId])
  @@index([termId])
  @@index([status])
}

model GradingComponent {
  isDeleted       Boolean              @default(false)
  id              String               @id @default(uuid())
  configurationId String
  name            String
  type            GradingComponentType
  weight          Decimal              @db.Decimal(5, 2)
  createdAt       DateTime             @default(now())
  updatedAt       DateTime             @updatedAt
  configuration   GradingConfiguration @relation(fields: [configurationId], references: [id], onDelete: Cascade)

  @@index([configurationId])
}

enum EmailVerificationPurpose {
  SCHOOL_REGISTRATION
  INVITATION_ACCEPTANCE
}

model SubjectResult {
  isDeleted              Boolean             @default(false)
  id                     String              @id @default(uuid())
  schoolId               String
  studentId              String
  academicSessionId      String
  termId                 String
  classSubjectId         String
  assessmentPercentage   Decimal             @db.Decimal(6, 2)
  assessmentContribution Decimal             @db.Decimal(6, 2)
  examPercentage         Decimal             @db.Decimal(6, 2)
  examContribution       Decimal             @db.Decimal(6, 2)
  finalPercentage        Decimal             @db.Decimal(6, 2)
  grade                  String
  remark                 String
  status                 SubjectResultStatus @default(DRAFT)
  publishedAt            DateTime?
  createdAt              DateTime            @default(now())
  updatedAt              DateTime            @updatedAt
  amendments             ResultAmendment[]
  academicSession        AcademicSession     @relation(fields: [academicSessionId], references: [id], onDelete: Cascade)
  classSubject           ClassSubject        @relation(fields: [classSubjectId], references: [id], onDelete: Cascade)
  school                 School              @relation(fields: [schoolId], references: [id], onDelete: Cascade)
  student                Student             @relation(fields: [studentId], references: [id], onDelete: Cascade)
  term                   Term                @relation(fields: [termId], references: [id], onDelete: Cascade)

  @@unique([studentId, academicSessionId, termId, classSubjectId])
  @@index([schoolId])
  @@index([studentId])
  @@index([academicSessionId])
  @@index([termId])
  @@index([classSubjectId])
  @@index([status])
}

model TermResult {
  isDeleted         Boolean           @default(false)
  id                String            @id @default(uuid())
  schoolId          String
  studentId         String
  academicSessionId String
  termId            String
  totalScore        Decimal           @db.Decimal(10, 2)
  averageScore      Decimal           @db.Decimal(6, 2)
  totalSubjects     Int
  passedSubjects    Int
  failedSubjects    Int
  grade             String
  remark            String
  status            TermResultStatus  @default(DRAFT)
  publishedAt       DateTime?
  createdAt         DateTime          @default(now())
  updatedAt         DateTime          @updatedAt
  position          Int?
  classId           String
  sectionId         String?
  amendments        ResultAmendment[]
  academicSession   AcademicSession   @relation(fields: [academicSessionId], references: [id], onDelete: Cascade)
  academicClass     AcademicClass     @relation(fields: [classId], references: [id], onDelete: Cascade)
  school            School            @relation(fields: [schoolId], references: [id], onDelete: Cascade)
  section           Section?          @relation(fields: [sectionId], references: [id], onDelete: Cascade)
  student           Student           @relation(fields: [studentId], references: [id])
  term              Term              @relation(fields: [termId], references: [id], onDelete: Cascade)

  @@unique([studentId, academicSessionId, termId])
  @@index([schoolId])
  @@index([studentId])
  @@index([academicSessionId])
  @@index([termId])
  @@index([classId])
  @@index([sectionId])
  @@index([status])
}

model ResultAmendment {
  isDeleted       Boolean               @default(false)
  id              String                @id @default(uuid())
  schoolId        String
  studentId       String
  subjectResultId String?
  termResultId    String?
  requestedById   String
  approvedById    String?
  reason          String
  oldValue        Json
  newValue        Json
  status          ResultAmendmentStatus @default(PENDING)
  approvedAt      DateTime?
  createdAt       DateTime              @default(now())
  updatedAt       DateTime              @updatedAt
  approvedBy      User?                 @relation("ResultAmendmentApprover", fields: [approvedById], references: [id])
  requestedBy     User                  @relation("ResultAmendmentRequester", fields: [requestedById], references: [id])
  school          School                @relation(fields: [schoolId], references: [id], onDelete: Cascade)
  student         Student               @relation(fields: [studentId], references: [id], onDelete: Cascade)
  subjectResult   SubjectResult?        @relation(fields: [subjectResultId], references: [id], onDelete: Cascade)
  termResult      TermResult?           @relation(fields: [termResultId], references: [id], onDelete: Cascade)

  @@index([schoolId])
  @@index([studentId])
  @@index([subjectResultId])
  @@index([termResultId])
  @@index([status])
}

model AttendanceCorrection {
  isDeleted          Boolean          @default(false)
  id                 String           @id @default(cuid())
  schoolId           String
  attendanceRecordId String
  oldStatus          AttendanceStatus
  newStatus          AttendanceStatus
  oldMethod          AttendanceMethod
  newMethod          AttendanceMethod
  oldNote            String?
  newNote            String?
  reason             String
  changedById        String
  createdAt          DateTime         @default(now())
  attendanceRecord   AttendanceRecord @relation(fields: [attendanceRecordId], references: [id], onDelete: Cascade)
  changedBy          User             @relation(fields: [changedById], references: [id])
  school             School           @relation(fields: [schoolId], references: [id], onDelete: Cascade)

  @@index([schoolId])
  @@index([attendanceRecordId])
  @@index([changedById])
}

model AIRequestLog {
  isDeleted     Boolean  @default(false)
  id            String   @id @default(cuid())
  schoolId      String
  userId        String?
  feature       String
  provider      String
  model         String
  promptVersion String
  status        String
  latencyMs     Int?
  inputTokens   Int?
  outputTokens  Int?
  totalTokens   Int?
  errorCode     String?
  errorMessage  String?
  createdAt     DateTime @default(now())
  school        School   @relation(fields: [schoolId], references: [id], onDelete: Cascade)
  user          User?    @relation(fields: [userId], references: [id])

  @@index([schoolId])
  @@index([userId])
  @@index([feature])
  @@index([provider])
  @@index([createdAt])
}

enum PlatformRole {
  PLATFORM_ADMIN
  PLATFORM_SUPPORT
}

enum Gender {
  MALE
  FEMALE
  OTHER
}

enum StudentStatus {
  ACTIVE
  INACTIVE
  GRADUATED
  TRANSFERRED
  WITHDRAWN
}

enum EnrollmentStatus {
  ACTIVE
  COMPLETED
  TRANSFERRED
  WITHDRAWN
}

enum UserStatus {
  ACTIVE
  INVITED
  SUSPENDED
  DEACTIVATED
}

enum MembershipStatus {
  ACTIVE
  INVITED
  SUSPENDED
  LEFT
}

enum SchoolStatus {
  ACTIVE
  SUSPENDED
  ARCHIVED
}

enum EducationSystem {
  NIGERIAN
  BRITISH
  AMERICAN
  OTHER
}

enum InvitationStatus {
  PENDING
  ACCEPTED
  EXPIRED
  CANCELLED
}

enum GuardianRelationship {
  FATHER
  MOTHER
  GUARDIAN
  GRANDFATHER
  GRANDMOTHER
  UNCLE
  AUNT
  SIBLING
  OTHER
}

enum StaffType {
  TEACHER
  ADMINISTRATIVE
  ACCOUNTING
  SUPPORT
  OTHER
}

enum StaffStatus {
  ACTIVE
  INACTIVE
  SUSPENDED
  LEFT
}

enum TimetableMode {
  AUTOMATIC
  MANUAL
}

enum TimetableBreakType {
  BREAK
  LUNCH
  ASSEMBLY
  OTHER
}

enum DayOfWeek {
  MONDAY
  TUESDAY
  WEDNESDAY
  THURSDAY
  FRIDAY
  SATURDAY
}

enum AttendanceStatus {
  UNMARKED
  PRESENT
  ABSENT
  LATE
  EXCUSED
}

enum AttendanceMethod {
  MANUAL
  QR_CODE
  PIN
  BIOMETRIC
  IMPORT
}

enum AttendanceSessionStatus {
  OPEN
  CLOSED
}

enum ExamType {
  CONTINUOUS_ASSESSMENT
  MIDTERM
  FINAL
  MOCK
  ENTRANCE
  CBT
  OTHER
}

enum ExamStatus {
  DRAFT
  SCHEDULED
  OPEN
  CLOSED
  // Legacy value retained while application code and existing rows are migrated.
  // New publication logic must use ExamPublicationStatus instead.
  PUBLISHED
  CANCELLED
}

// Publication is independent of the examination's scheduled/open/closed lifecycle.
enum ExamPublicationStatus {
  UNPUBLISHED
  PUBLISHED
  WITHDRAWN
}

enum ExamPublicationAction {
  PUBLISHED
  REPUBLISHED
  WITHDRAWN
  RETURNED_TO_DRAFT
  REVISION_CREATED
}

enum ExamPublicationPolicy {
  ADMIN_ONLY
  CLASS_TEACHER_OR_ADMIN
  USERS_WITH_PUBLISH_PERMISSION
}

enum QuestionType {
  MULTIPLE_CHOICE
  TRUE_FALSE
  SHORT_ANSWER
  ESSAY
}

enum AttemptStatus {
  IN_PROGRESS
  SUBMITTED
  AUTO_SUBMITTED
  GRADED
  PUBLISHED
  VOIDED
}

enum QuestionOption {
  A
  B
  C
  D
  E
}

enum AssessmentType {
  TEST
  ASSIGNMENT
  QUIZ
  PROJECT
  CLASSWORK
  CONTINUOUS_ASSESSMENT
  OTHER
}

enum AssessmentStatus {
  DRAFT
  OPEN
  CLOSED
  PUBLISHED
}

enum GradingComponentType {
  ASSESSMENT
  EXAM
}

enum GradingConfigStatus {
  DRAFT
  ACTIVE
  ARCHIVED
}

enum SubjectResultStatus {
  DRAFT
  PUBLISHED
}

enum TermResultStatus {
  DRAFT
  PUBLISHED
}

enum ResultAmendmentStatus {
  PENDING
  APPROVED
  REJECTED
}

enum TimetableScheduleStatus {
  DRAFT
  PUBLISHED
  ARCHIVED
}

model TimetableSchedule {
  isDeleted         Boolean @default(false)
  id                String  @id @default(uuid())
  schoolId          String
  academicSessionId String
  termId            String?

  // SCHOOL = school-wide activities; CLASS = all sections in a class;
  // SECTION = one selected section.
  scope           TimetableScheduleScope @default(CLASS)
  students        Student[]
  classId         String?
  sectionId       String?
  configurationId String

  name          String
  version       Int                     @default(1)
  status        TimetableScheduleStatus @default(DRAFT)
  publishedAt   DateTime?
  publishedById String?
  createdAt     DateTime                @default(now())
  updatedAt     DateTime                @updatedAt

  configuration TimetableConfiguration @relation(fields: [configurationId], references: [id], onDelete: Restrict)
  academicClass AcademicClass?         @relation(fields: [classId], references: [id], onDelete: Cascade)
  section       Section?               @relation(fields: [sectionId], references: [id], onDelete: Cascade)
  entries       TimetableEntry[]

  @@index([schoolId, academicSessionId, termId])
  @@index([classId, sectionId])
  @@index([configurationId])
  @@index([schoolId, scope, status])
}

model TimetableRoomAvailability {
  isDeleted Boolean @default(false)
  id        String  @id @default(uuid())
  roomId    String

  dayOfWeek DayOfWeek
  startTime String
  endTime   String
  reason    String?
  isActive  Boolean   @default(true)

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  room TimetableRoom @relation(fields: [roomId], references: [id], onDelete: Cascade)

  @@index([roomId, dayOfWeek, isActive])
  @@index([roomId, isDeleted])
}

enum ExamTeacherAccessPolicy {
  ALL_ACTIVE_TEACHERS
  CLASS_AND_SUBJECT_TEACHERS
  SUBJECT_TEACHERS_ONLY
}

/////

// Merge these fields into the existing models. Do not replace the full schema.

// School: add this relation field.

// AcademicTemplateProgram: add this relation field and composite unique.

// AcademicTemplateClass: add this relation field and composite unique.

// Program: add this relation field and composite unique.

// AcademicClass: add this relation field. It already has @@unique([id, schoolId]).

model AcademicTemplateProgramClass {
  templateId String
  programId  String
  classId    String
  createdAt  DateTime @default(now())

  // Both references are constrained to the same academic template.
  program       AcademicTemplateProgram @relation(fields: [programId, templateId], references: [id, templateId], onDelete: Cascade)
  academicClass AcademicTemplateClass   @relation(fields: [classId, templateId], references: [id, templateId], onDelete: Cascade)

  @@id([programId, classId])
  @@index([templateId, classId])
}

model ProgramClass {
  id        String   @id @default(uuid())
  schoolId  String
  programId String
  classId   String
  isActive  Boolean  @default(true)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  // Composite FKs prevent mapping a school's programme to another school's class.
  school        School        @relation(fields: [schoolId], references: [id], onDelete: Cascade)
  program       Program       @relation(fields: [programId, schoolId], references: [id, schoolId], onDelete: Cascade)
  academicClass AcademicClass @relation(fields: [classId, schoolId], references: [id, schoolId], onDelete: Cascade)

  @@unique([programId, classId])
  @@index([schoolId, classId, isActive])
  @@index([schoolId, programId, isActive])
}

// Merge these fields into the existing models. Do not replace the full schema.

// School

// AcademicTemplate
// Existing relation already present:
// programs AcademicTemplateProgram[]

// AcademicTemplateLevel
// add alongside existing unique/index declarations

// AcademicTemplateProgram
// add alongside existing unique/index declarations

// Level
// add alongside existing unique/index declarations

// Program
// add alongside existing unique/index declarations

model AcademicTemplateProgramLevel {
  templateId String
  programId  String
  levelId    String
  createdAt  DateTime @default(now())

  // Composite foreign keys guarantee both parents belong to this template.
  program AcademicTemplateProgram @relation(fields: [programId, templateId], references: [id, templateId], onDelete: Cascade)
  level   AcademicTemplateLevel   @relation(fields: [levelId, templateId], references: [id, templateId], onDelete: Cascade)

  @@id([programId, levelId])
  @@index([templateId, levelId])
}

model ProgramLevel {
  id        String   @id @default(uuid())
  schoolId  String
  programId String
  levelId   String
  isActive  Boolean  @default(true)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  // Composite foreign keys prevent cross-school program/level assignments.
  school  School  @relation(fields: [schoolId], references: [id], onDelete: Cascade)
  program Program @relation(fields: [programId, schoolId], references: [id, schoolId], onDelete: Cascade)
  level   Level   @relation(fields: [levelId, schoolId], references: [id, schoolId], onDelete: Cascade)

  @@unique([programId, levelId])                                                                                          
  @@index([schoolId, levelId, isActive])
  @@index([schoolId, programId, isActive])
}
