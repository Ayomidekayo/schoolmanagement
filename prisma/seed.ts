// import "dotenv/config";
// import bcrypt from "bcrypt";
// import { PrismaPg } from "@prisma/adapter-pg";
// import { PrismaClient } from "../apps/api/src/generated/prisma/client.js";

// const connectionString = process.env.DATABASE_URL;

// if (!connectionString) {
//   throw new Error("DATABASE_URL is not defined");
// }

// const adapter = new PrismaPg({
//   connectionString,
// });

// const prisma = new PrismaClient({
//   adapter,
// });

// type PermissionDefinition = {
//   name: string;
//   description: string;
// };

// type RoleDefinition = {
//   name: string;
//   description: string;
//   permissions: string[];
// };

// /**
//  * ============================================================
//  * PERMISSIONS
//  * ============================================================
//  */

// const permissions: PermissionDefinition[] = [
//   // ----------------------------------------------------------
//   // Students
//   // ----------------------------------------------------------
//   {
//     name: "SCHOOL.STUDENTS.VIEW",
//     description: "View students within the school",
//   },
//   {
//     name: "SCHOOL.STUDENTS.CREATE",
//     description: "Create student records",
//   },
//   {
//     name: "SCHOOL.STUDENTS.UPDATE",
//     description: "Update student information",
//   },
//   {
//     name: "SCHOOL.STUDENTS.DELETE",
//     description: "Delete student records where permitted",
//   },

//   // ----------------------------------------------------------
//   // Staff
//   // ----------------------------------------------------------
//   {
//     name: "SCHOOL.STAFF.VIEW",
//     description: "View staff members within the school",
//   },
//   {
//     name: "SCHOOL.STAFF.MANAGE",
//     description: "Create, update, activate, deactivate and manage school staff",
//   },

//   // ----------------------------------------------------------
//   // Parents
//   // ----------------------------------------------------------
//   {
//     name: "SCHOOL.PARENTS.VIEW",
//     description: "View parents and guardians within the school",
//   },
//   {
//     name: "SCHOOL.PARENTS.CREATE",
//     description: "Create parent and guardian records",
//   },
//   {
//     name: "SCHOOL.PARENTS.UPDATE",
//     description: "Update parent and guardian information",
//   },

//   // ----------------------------------------------------------
//   // Academics
//   // ----------------------------------------------------------
//   {
//     name: "SCHOOL.ACADEMICS.VIEW",
//     description: "View academic configuration",
//   },
//   {
//     name: "SCHOOL.ACADEMICS.MANAGE",
//     description: "Manage academic sessions, terms and academic configuration",
//   },  
//   // ----------------------------------------------------------
//   // Class–Subject Assignments
//   // ----------------------------------------------------------
//   {
//     name: "SCHOOL.CLASS_SUBJECTS.VIEW",
//     description: "View class subject assignments",
//   },
//   {
//     name: "SCHOOL.CLASS_SUBJECTS.MANAGE",
//     description:
//       "Create, update, activate, deactivate and manage class subject assignments",
//   },

//   // ----------------------------------------------------------
//   // Subjects
//   // ----------------------------------------------------------
//   {
//     name: "SCHOOL.SUBJECTS.VIEW",
//     description: "View school subjects",
//   },
//   {
//     name: "SCHOOL.SUBJECTS.MANAGE",
//     description: "Create and manage school subjects",
//   },

//   // ----------------------------------------------------------
//   // Classes
//   // ----------------------------------------------------------
//   {
//     name: "SCHOOL.CLASSES.VIEW",
//     description: "View classes and sections",
//   },
//   {
//     name: "SCHOOL.CLASSES.MANAGE",
//     description: "Create and manage classes and sections",
//   },

//   // ----------------------------------------------------------
//   // Teaching Assignments
//   // ----------------------------------------------------------
//   {
//     name: "SCHOOL.TEACHING_ASSIGNMENTS.VIEW",
//     description: "View teacher subject and class assignments",
//   },
//   {
//     name: "SCHOOL.TEACHING_ASSIGNMENTS.MANAGE",
//     description: "Manage teacher subject and class assignments",
//   },

//   // ----------------------------------------------------------
//   // Attendance
//   // ----------------------------------------------------------
//   {
//     name: "SCHOOL.ATTENDANCE.VIEW",
//     description: "View attendance records",
//   },
//   {
//     name: "SCHOOL.ATTENDANCE.MANAGE",
//     description: "Record and manage attendance",
//   },

//   // ----------------------------------------------------------
//   // Examinations
//   // ----------------------------------------------------------
//   {
//     name: "SCHOOL.EXAMINATIONS.VIEW",
//     description: "View examinations",
//   },
//   {
//     name: "SCHOOL.EXAMINATIONS.MANAGE",
//     description: "Create and manage examinations",
//   },

//   // ----------------------------------------------------------
//   // Results
//   // ----------------------------------------------------------
//   {
//     name: "SCHOOL.RESULTS.VIEW",
//     description: "View academic results",
//   },
//   {
//     name: "SCHOOL.RESULTS.MANAGE",
//     description: "Create and manage academic results",
//   },
//   {
//     name: "SCHOOL.RESULTS.PUBLISH",
//     description: "Publish academic results",
//   },

//   // ----------------------------------------------------------
//   // Calendar
//   // ----------------------------------------------------------
//   {
//     name: "SCHOOL.CALENDAR.VIEW",
//     description: "View school calendar and events",
//   },
//   {
//     name: "SCHOOL.CALENDAR.MANAGE",
//     description: "Manage school calendar and events",
//   },

//   // ----------------------------------------------------------
//   // Announcements
//   // ----------------------------------------------------------
//   {
//     name: "SCHOOL.ANNOUNCEMENTS.VIEW",
//     description: "View school announcements",
//   },
//   {
//     name: "SCHOOL.ANNOUNCEMENTS.MANAGE",
//     description: "Create and manage school announcements",
//   },

//   // ----------------------------------------------------------
//   // Finance
//   // ----------------------------------------------------------
//   {
//     name: "SCHOOL.FINANCE.VIEW",
//     description: "View school finance information",
//   },
//   {
//     name: "SCHOOL.FINANCE.MANAGE",
//     description: "Manage school finance information",
//   },

//   // ----------------------------------------------------------
//   // Billing / Subscription
//   // ----------------------------------------------------------
//   {
//     name: "SCHOOL.BILLING.VIEW",
//     description: "View SchoolOS subscription and billing information",
//   },
//   {
//     name: "SCHOOL.BILLING.MANAGE",
//     description: "Manage SchoolOS subscription and billing",
//   },

//   // ----------------------------------------------------------
//   // Roles
//   // ----------------------------------------------------------
//   {
//     name: "SCHOOL.ROLES.VIEW",
//     description: "View school roles and their permissions",
//   },
//   {
//     name: "SCHOOL.ROLES.MANAGE",
//     description: "Create, update and manage school roles and permissions",
//   },

//   // ----------------------------------------------------------
//   // Invitations
//   // ----------------------------------------------------------
//   {
//     name: "SCHOOL.INVITATIONS.VIEW",
//     description: "View school invitations",
//   },
//   {
//     name: "SCHOOL.INVITATIONS.MANAGE",
//     description: "Create, resend, revoke and manage school invitations",
//   },

//   // ----------------------------------------------------------
//   // AI
//   // ----------------------------------------------------------
//   {
//     name: "SCHOOL.AI.VIEW",
//     description: "View school AI intelligence features",
//   },
//   {
//     name: "SCHOOL.AI.USE",
//     description: "Use school AI intelligence features",
//   },

//   // ----------------------------------------------------------
//   // Settings
//   // ----------------------------------------------------------
//   {
//     name: "SCHOOL.SETTINGS.VIEW",
//     description: "View school settings",
//   },
//   {
//     name: "SCHOOL.SETTINGS.MANAGE",
//     description: "Manage school settings",
//   },
//   {
//   name: "SCHOOL.TIMETABLE.VIEW",
//   description: "View school timetable configurations and schedules",
// },
// {
//   name: "SCHOOL.TIMETABLE.MANAGE",
//   description: "Manage school timetable configurations, periods and breaks",
// },
// { name: "SCHOOL.EXAMS.VIEW", description: "View school examinations and subject assignments" },
// { name: "SCHOOL.EXAMS.MANAGE", description: "Create and manage draft school examinations and subject assignments" },
// ];

// /**
//  * ============================================================
//  * ROLES
//  * ============================================================
//  */

// const roles: RoleDefinition[] = [
//   /**
//    * SCHOOL OWNER
//    *
//    * Full authority within the school.
//    */
//   {
//     name: "SCHOOL_OWNER",
//     description: "Owner of a school and its SchoolOS account",

//     // Owner gets every school-level permission.
//     permissions: permissions.map((permission) => permission.name),
//   },
  

//   /**
//    * SCHOOL ADMIN
//    *
//    * Operational management.
//    *
//    * Important:
//    * - Can manage staff.
//    * - Can manage invitations.
//    * - Can view roles.
//    * - Cannot manage/create arbitrary roles.
//    * - Cannot manage SchoolOS billing.
//    */
//   {
//     name: "SCHOOL_ADMIN",
//     description: "Manages the day-to-day administration of a school",

//     permissions: [
//       // Students
//       "SCHOOL.STUDENTS.VIEW",
//       "SCHOOL.STUDENTS.CREATE",
//       "SCHOOL.STUDENTS.UPDATE",
//       "SCHOOL.STUDENTS.DELETE",

//       // Staff
//       "SCHOOL.STAFF.VIEW",
//       "SCHOOL.STAFF.MANAGE",

//       // Parents
//       "SCHOOL.PARENTS.VIEW",
//       "SCHOOL.PARENTS.CREATE",
//       "SCHOOL.PARENTS.UPDATE",

//       // Academics
//       "SCHOOL.ACADEMICS.VIEW",
//       "SCHOOL.ACADEMICS.MANAGE",


//       // Class–Subject assignments
//       "SCHOOL.CLASS_SUBJECTS.VIEW",
//       "SCHOOL.CLASS_SUBJECTS.MANAGE",
      
//       // Subjects
//       "SCHOOL.SUBJECTS.VIEW",
//       "SCHOOL.SUBJECTS.MANAGE",

//       // Classes
//       "SCHOOL.CLASSES.VIEW",
//       "SCHOOL.CLASSES.MANAGE",

//       // Teaching assignments
//       "SCHOOL.TEACHING_ASSIGNMENTS.VIEW",
//       "SCHOOL.TEACHING_ASSIGNMENTS.MANAGE",

//       // Attendance
//       "SCHOOL.ATTENDANCE.VIEW",
//       "SCHOOL.ATTENDANCE.MANAGE",

//       // Examinations
//       "SCHOOL.EXAMINATIONS.VIEW",
//       "SCHOOL.EXAMINATIONS.MANAGE",

//       // Results
//       "SCHOOL.RESULTS.VIEW",
//       "SCHOOL.RESULTS.MANAGE",
//       "SCHOOL.RESULTS.PUBLISH",

//       // Calendar
//       "SCHOOL.CALENDAR.VIEW",
//       "SCHOOL.CALENDAR.MANAGE",

//       // Announcements
//       "SCHOOL.ANNOUNCEMENTS.VIEW",
//       "SCHOOL.ANNOUNCEMENTS.MANAGE",

//       // Finance
//       "SCHOOL.FINANCE.VIEW",

//       // Roles
//       "SCHOOL.ROLES.VIEW",

//       // Invitations
//       "SCHOOL.INVITATIONS.VIEW",
//       "SCHOOL.INVITATIONS.MANAGE",

//       // AI
//       "SCHOOL.AI.VIEW",
//       "SCHOOL.AI.USE",

//       // Settings
//       "SCHOOL.SETTINGS.VIEW",
//       "SCHOOL.SETTINGS.MANAGE",

//       //TIMETABLE
          
//       "SCHOOL.TIMETABLE.VIEW",
//       "SCHOOL.TIMETABLE.MANAGE",
//     ],
//   },

//   /**
//    * TEACHER
//    */
//   {
//     name: "TEACHER",
//     description: "Teacher with academic and classroom responsibilities",

//     permissions: [
//       "SCHOOL.STUDENTS.VIEW",
//       "SCHOOL.PARENTS.VIEW",

//       "SCHOOL.ACADEMICS.VIEW",
//       "SCHOOL.SUBJECTS.VIEW",
//       "SCHOOL.CLASSES.VIEW",

//       "SCHOOL.TEACHING_ASSIGNMENTS.VIEW",

//       "SCHOOL.ATTENDANCE.VIEW",
//       "SCHOOL.ATTENDANCE.MANAGE",

//       "SCHOOL.EXAMINATIONS.VIEW",
//       "SCHOOL.EXAMINATIONS.MANAGE",

//       "SCHOOL.RESULTS.VIEW",
//       "SCHOOL.RESULTS.MANAGE",

//       "SCHOOL.CALENDAR.VIEW",
//       "SCHOOL.ANNOUNCEMENTS.VIEW",
      
//       "SCHOOL.TIMETABLE.VIEW",
//       "SCHOOL.TIMETABLE.MANAGE",

//        "SCHOOL.EXAMS.VIEW",
//       "SCHOOL.EXAMS.MANAGE"
//     ],
//   },

//   /**
//    * STUDENT
//    */
//   {
//     name: "STUDENT",
//     description: "Student account",

//     permissions: [
//       "SCHOOL.STUDENTS.VIEW",
//       "SCHOOL.ACADEMICS.VIEW",
//       "SCHOOL.SUBJECTS.VIEW",
//       "SCHOOL.CLASSES.VIEW",
//       "SCHOOL.ATTENDANCE.VIEW",
//       "SCHOOL.EXAMINATIONS.VIEW",
//       "SCHOOL.RESULTS.VIEW",
//       "SCHOOL.CALENDAR.VIEW",
//       "SCHOOL.ANNOUNCEMENTS.VIEW", 
//       "SCHOOL.TIMETABLE.VIEW",
//       "SCHOOL.EXAMS.VIEW",
//     ],
//   },

//   /**
//    * PARENT
//    */
//   {
//     name: "PARENT",
//     description: "Parent or guardian account",

//     permissions: [
//       "SCHOOL.STUDENTS.VIEW",
//       "SCHOOL.ATTENDANCE.VIEW",
//       "SCHOOL.RESULTS.VIEW",
//       "SCHOOL.FINANCE.VIEW",
//       "SCHOOL.CALENDAR.VIEW",
//       "SCHOOL.ANNOUNCEMENTS.VIEW",
//       "SCHOOL.TIMETABLE.VIEW",
//     ],
//   },

//   /**
//    * GENERAL STAFF
//    */
//   {
//     name: "STAFF",
//     description: "General school staff role",

//     permissions: [
//       "SCHOOL.CALENDAR.VIEW",
//       "SCHOOL.ANNOUNCEMENTS.VIEW", 
//       "SCHOOL.TIMETABLE.VIEW",
//       "SCHOOL.TIMETABLE.MANAGE"
//     ],
//   },

//   /**
//    * BURSAR
//    */
//   {
//     name: "BURSAR",
//     description: "Manages school financial operations",

//     permissions: [
//       "SCHOOL.STUDENTS.VIEW",
//       "SCHOOL.FINANCE.VIEW",
//       "SCHOOL.FINANCE.MANAGE",
//     ],
//   },

//   /**
//    * FINANCE OFFICER
//    */
//   {
//     name: "FINANCE_OFFICER",
//     description: "Handles school finance operations",

//     permissions: [
//       "SCHOOL.STUDENTS.VIEW",
//       "SCHOOL.FINANCE.VIEW",
//       "SCHOOL.FINANCE.MANAGE",
//     ],
//   },

//   /**
//    * INFORMATION OFFICER
//    */
//   {
//     name: "INFORMATION_OFFICER",
//     description: "Manages school information and communications",

//     permissions: [
//       "SCHOOL.CALENDAR.VIEW",
//       "SCHOOL.CALENDAR.MANAGE",
//       "SCHOOL.ANNOUNCEMENTS.VIEW",
//       "SCHOOL.ANNOUNCEMENTS.MANAGE",
//     ],
//   },

//   /**
//    * ADMINISTRATIVE OFFICER
//    */
//   {
//     name: "ADMINISTRATIVE_OFFICER",
//     description: "Handles administrative school operations",

//     permissions: [
//       "SCHOOL.STUDENTS.VIEW",
//       "SCHOOL.STUDENTS.CREATE",
//       "SCHOOL.STUDENTS.UPDATE",

//       "SCHOOL.STAFF.VIEW",

//       "SCHOOL.PARENTS.VIEW",
//       "SCHOOL.PARENTS.CREATE",
//       "SCHOOL.PARENTS.UPDATE",

//       "SCHOOL.ACADEMICS.VIEW",
//       "SCHOOL.SUBJECTS.VIEW",
//       "SCHOOL.CLASSES.VIEW",

//       "SCHOOL.CALENDAR.VIEW",
//       "SCHOOL.CALENDAR.MANAGE",

//       "SCHOOL.ANNOUNCEMENTS.VIEW",
//       "SCHOOL.ANNOUNCEMENTS.MANAGE",

//       "SCHOOL.INVITATIONS.VIEW",
//       "SCHOOL.INVITATIONS.MANAGE",

//       "SCHOOL.TIMETABLE.VIEW",
//       "SCHOOL.TIMETABLE.MANAGE"
//     ],
//   },

//   /**
//    * LIBRARIAN
//    *
//    * Library-specific permissions will be added when
//    * the Library module is implemented.
//    */
//   {
//     name: "LIBRARIAN",
//     description: "School librarian role reserved for library functionality",
//     permissions: [
//       "SCHOOL.STUDENTS.VIEW",
//       "SCHOOL.ANNOUNCEMENTS.VIEW",
//     ],
//   },
// ];

// /**
//  * ============================================================
//  * PERMISSION SEEDING
//  * ============================================================
//  */

// async function seedPermissions() {
//   console.log("Seeding permissions...");

//   const permissionMap = new Map<string, string>();

//   for (const permission of permissions) {
//     const record = await prisma.permission.upsert({
//       where: {
//         name: permission.name,
//       },

//       update: {
//         description: permission.description,
//       },

//       create: {
//         name: permission.name,
//         description: permission.description,
//       },
//     });

//     permissionMap.set(permission.name, record.id);
//   }

//   console.log(`✓ ${permissions.length} permissions ready.`);

//   return permissionMap;
// }

// /**
//  * ============================================================
//  * ROLE SEEDING + PERMISSION SYNCHRONIZATION
//  * ============================================================
//  */

// async function seedRoles(permissionMap: Map<string, string>) {
//   console.log("Seeding roles...");

//   for (const role of roles) {
//     const roleRecord = await prisma.role.upsert({
//       where: {
//         name: role.name,
//       },

//       update: {
//         description: role.description,
//       },

//       create: {
//         name: role.name,
//         description: role.description,
//       },
//     });

//     /**
//      * Remove permissions that are no longer part of the
//      * role definition.
//      *
//      * This is important because upsert alone only adds
//      * permissions; it does not remove obsolete ones.
//      */
//     await prisma.rolePermission.deleteMany({
//       where: {
//         roleId: roleRecord.id,
//         permission: {
//           name: {
//             notIn: role.permissions,
//           },
//         },
//       },
//     });

//     /**
//      * Add the permissions defined for this role.
//      */
//     for (const permissionName of role.permissions) {
//       const permissionId = permissionMap.get(permissionName);

//       if (!permissionId) {
//         throw new Error(
//           `Permission "${permissionName}" was not found while seeding role "${role.name}"`,
//         );
//       }

//       await prisma.rolePermission.upsert({
//         where: {
//           roleId_permissionId: {
//             roleId: roleRecord.id,
//             permissionId,
//           },
//         },

//         update: {},

//         create: {
//           roleId: roleRecord.id,
//           permissionId,
//         },
//       });
//     }

//     console.log(`✓ ${role.name}`);
//   }

//   console.log("✓ Roles synchronized.");
// }

// /**
//  * ============================================================
//  * REMOVE DEPRECATED PERMISSIONS
//  * ============================================================
//  */

// async function removeDeprecatedPermissions() {
//   const deprecatedPermissions = [
//     "SCHOOL.TEACHERS.VIEW",
//     "SCHOOL.TEACHERS.CREATE",
//     "SCHOOL.TEACHERS.UPDATE",
//     "SCHOOL.TEACHERS.DELETE",
//   ];

//   const existingPermissions = await prisma.permission.findMany({
//     where: {
//       name: {
//         in: deprecatedPermissions,
//       },
//     },
//     select: {
//       id: true,
//       name: true,
//     },
//   });

//   if (existingPermissions.length === 0) {
//     return;
//   }

//   const permissionIds = existingPermissions.map(
//     (permission) => permission.id,
//   );

//   await prisma.rolePermission.deleteMany({
//     where: {
//       permissionId: {
//         in: permissionIds,
//       },
//     },
//   });

//   await prisma.permission.deleteMany({
//     where: {
//       id: {
//         in: permissionIds,
//       },
//     },
//   });

//   console.log(
//     `✓ Removed ${existingPermissions.length} deprecated teacher permissions.`,
//   );
// }

// /**
//  * ============================================================
//  * PLATFORM ADMIN
//  * ============================================================
//  *
//  * SECURITY:
//  * Credentials come from environment variables.
//  *
//  * Do NOT hard-code platform administrator passwords
//  * inside the seed file.
//  */

// async function seedPlatformAdmin() {
//   const email = process.env.PLATFORM_ADMIN_EMAIL;
//   const password = process.env.PLATFORM_ADMIN_PASSWORD;

//   if (!email || !password) {
//     console.log(
//       "PLATFORM_ADMIN_EMAIL or PLATFORM_ADMIN_PASSWORD not set.",
//     );
//     console.log("Skipping platform admin provisioning.");
//     return;
//   }

//   const firstName =
//     process.env.PLATFORM_ADMIN_FIRST_NAME ?? "Platform";

//   const lastName =
//     process.env.PLATFORM_ADMIN_LAST_NAME ?? "Administrator";

//   const existingUser = await prisma.user.findUnique({
//     where: {
//       email,
//     },
//   });

//   let user;

//   if (existingUser) {
//     console.log("Platform admin user already exists.");

//     const passwordHash = await bcrypt.hash(password, 12);

//     user = await prisma.user.update({
//       where: {
//         id: existingUser.id,
//       },

//       data: {
//         passwordHash,
//         status: "ACTIVE",
//         emailVerifiedAt:
//           existingUser.emailVerifiedAt ?? new Date(),
//       },
//     });
//   } else {
//     console.log("Creating platform admin user...");

//     const passwordHash = await bcrypt.hash(password, 12);

//     user = await prisma.user.create({
//       data: {
//         email,
//         passwordHash,
//         firstName,
//         lastName,
//         status: "ACTIVE",
//         emailVerifiedAt: new Date(),
//       },
//     });
//   }

//   await prisma.platformUserRole.upsert({
//     where: {
//       userId_role: {
//         userId: user.id,
//         role: "PLATFORM_ADMIN",
//       },
//     },

//     update: {},

//     create: {
//       userId: user.id,
//       role: "PLATFORM_ADMIN",
//     },
//   });

//   console.log(`✓ Platform admin ready: ${email}`);
// }

// /**
//  * ============================================================
//  * MAIN
//  * ============================================================
//  */

// async function main() {
//   console.log("🌱 Starting SchoolOS database seed...\n");

//   const permissionMap = await seedPermissions();

//   await seedRoles(permissionMap);

//   await removeDeprecatedPermissions();

//   await seedPlatformAdmin();

//   // Keep your existing academic template seeding here.
//   await seedAcademicTemplates();

//   console.log("\n====================================");
//   console.log("✅ SCHOOLos database seed completed");
//   console.log("====================================");
// }

// /**
//  * ============================================================
//  * YOUR EXISTING ACADEMIC TEMPLATE FUNCTIONS
//  * ============================================================
//  *
//  * Keep these functions from your current seed:
//  *
//  * - seedAcademicTemplates()
//  * - seedAcademicTemplate()
//  * - academicTemplateDefinitions
//  *
//  * They don't need to be changed for this RBAC correction.
//  * 
//  * 
//  * 
//  * 
//  */



// type AcademicTemplateDefinition = {
//   name: string;
//   code: string;
//   description: string;
//   levels: Array<{
//     name: string;
//     code: string;
//     sequence: number;
//     classes: string[];
//   }>;
//   terms: Array<{
//     name: string;
//     code: string;
//     sequence: number;
//   }>;
// };

// const academicTemplateDefinitions: AcademicTemplateDefinition[] = [
//   {
//     name: "Nigerian Starter",
//     code: "NIGERIAN_STARTER",
//     description:
//       "Starter academic structure for schools operating in the Nigerian education context.",
//     levels: [
//       {
//         name: "Early Years",
//         code: "EARLY_YEARS",
//         sequence: 1,
//         classes: ["Nursery 1", "Nursery 2", "Nursery 3"],
//       },
//       {
//         name: "Primary",
//         code: "PRIMARY",
//         sequence: 2,
//         classes: [
//           "Primary 1",
//           "Primary 2",
//           "Primary 3",
//           "Primary 4",
//           "Primary 5",
//           "Primary 6",
//         ],
//       },
//       {
//         name: "Junior Secondary",
//         code: "JSS",
//         sequence: 3,
//         classes: ["JSS 1", "JSS 2", "JSS 3"],
//       },
//       {
//         name: "Senior Secondary",
//         code: "SSS",
//         sequence: 4,
//         classes: ["SS 1", "SS 2", "SS 3"],
//       },
//     ],
//     terms: [
//       { name: "First Term", code: "FIRST_TERM", sequence: 1 },
//       { name: "Second Term", code: "SECOND_TERM", sequence: 2 },
//       { name: "Third Term", code: "THIRD_TERM", sequence: 3 },
//     ],
//   },
//   {
//     name: "England Starter",
//     code: "ENGLAND_STARTER",
//     description:
//       "Starter academic structure based on the common key-stage structure used in England.",
//     levels: [
//       {
//         name: "Early Years",
//         code: "EARLY_YEARS",
//         sequence: 1,
//         classes: ["Nursery", "Reception"],
//       },
//       {
//         name: "Key Stage 1",
//         code: "KEY_STAGE_1",
//         sequence: 2,
//         classes: ["Year 1", "Year 2"],
//       },
//       {
//         name: "Key Stage 2",
//         code: "KEY_STAGE_2",
//         sequence: 3,
//         classes: ["Year 3", "Year 4", "Year 5", "Year 6"],
//       },
//       {
//         name: "Key Stage 3",
//         code: "KEY_STAGE_3",
//         sequence: 4,
//         classes: ["Year 7", "Year 8", "Year 9"],
//       },
//       {
//         name: "Key Stage 4",
//         code: "KEY_STAGE_4",
//         sequence: 5,
//         classes: ["Year 10", "Year 11"],
//       },
//     ],
//     terms: [
//       { name: "Autumn Term", code: "AUTUMN_TERM", sequence: 1 },
//       { name: "Spring Term", code: "SPRING_TERM", sequence: 2 },
//       { name: "Summer Term", code: "SUMMER_TERM", sequence: 3 },
//     ],
//   },
//   {
//     name: "American Starter",
//     code: "AMERICAN_STARTER",
//     description:
//       "Starter academic structure using a common U.S. grade-band arrangement. Schools can customize it during onboarding.",
//     levels: [
//       {
//         name: "Early Childhood",
//         code: "EARLY_CHILDHOOD",
//         sequence: 1,
//         classes: ["Pre-K", "Kindergarten"],
//       },
//       {
//         name: "Elementary School",
//         code: "ELEMENTARY",
//         sequence: 2,
//         classes: [
//           "Grade 1",
//           "Grade 2",
//           "Grade 3",
//           "Grade 4",
//           "Grade 5",
//           "Grade 6",
//         ],
//       },
//       {
//         name: "Middle School",
//         code: "MIDDLE_SCHOOL",
//         sequence: 3,
//         classes: ["Grade 7", "Grade 8", "Grade 9"],
//       },
//       {
//         name: "High School",
//         code: "HIGH_SCHOOL",
//         sequence: 4,
//         classes: ["Grade 10", "Grade 11", "Grade 12"],
//       },
//     ],
//     terms: [
//       { name: "Fall Term", code: "FALL_TERM", sequence: 1 },
//       { name: "Winter Term", code: "WINTER_TERM", sequence: 2 },
//       { name: "Spring Term", code: "SPRING_TERM", sequence: 3 },
//     ],
//   },
// ];

// async function seedAcademicTemplates() {
//   console.log("Seeding academic templates...");

//   for (const definition of academicTemplateDefinitions) {
//     await seedAcademicTemplate(definition);
//   }

//   console.log("Academic templates seeded.");
// }

// async function seedAcademicTemplate(
//   definition: AcademicTemplateDefinition,
// ) {
//   const template = await prisma.academicTemplate.upsert({
//     where: {
//       code: definition.code,
//     },
//     update: {
//       name: definition.name,
//       description: definition.description,
//       isActive: true,
//     },
//     create: {
//       name: definition.name,
//       code: definition.code,
//       description: definition.description,
//       isActive: true,
//     },
//   });

//   for (const levelData of definition.levels) {
//     const level = await prisma.academicTemplateLevel.upsert({
//       where: {
//         templateId_code: {
//           templateId: template.id,
//           code: levelData.code,
//         },
//       },
//       update: {
//         name: levelData.name,
//         sequence: levelData.sequence,
//       },
//       create: {
//         templateId: template.id,
//         name: levelData.name,
//         code: levelData.code,
//         sequence: levelData.sequence,
//       },
//     });

//     for (const [index, className] of levelData.classes.entries()) {
//       const classCode = className.toUpperCase().replace(/[^A-Z0-9]+/g, "_");

//       const academicClass = await prisma.academicTemplateClass.upsert({
//         where: {
//           templateId_code: {
//             templateId: template.id,
//             code: classCode,
//           },
//         },
//         update: {
//           name: className,
//           levelId: level.id,
//           sequence: index + 1,
//         },
//         create: {
//           templateId: template.id,
//           levelId: level.id,
//           name: className,
//           code: classCode,
//           sequence: index + 1,
//         },
//       });

//       const sections = [
//         { name: "A", code: "A", sequence: 1 },
//         { name: "B", code: "B", sequence: 2 },
//       ];

//       for (const section of sections) {
//         await prisma.academicTemplateSection.upsert({
//           where: {
//             templateClassId_code: {
//               templateClassId: academicClass.id,
//               code: section.code,
//             },
//           },
//           update: {
//             name: section.name,
//             sequence: section.sequence,
//           },
//           create: {
//             templateClassId: academicClass.id,
//             name: section.name,
//             code: section.code,
//             sequence: section.sequence,
//           },
//         });
//       }
//     }
//   }

//   for (const term of definition.terms) {
//     await prisma.academicTemplateTerm.upsert({
//       where: {
//         templateId_code: {
//           templateId: template.id,
//           code: term.code,
//         },
//       },
//       update: {
//         name: term.name,
//         sequence: term.sequence,
//       },
//       create: {
//         templateId: template.id,
//         name: term.name,
//         code: term.code,
//         sequence: term.sequence,
//       },
//     });
//   }

//   console.log(`✓ ${definition.name}`);
// }

// main()
//   .catch((error) => {
//     console.error("❌ Seed failed:");
//     console.error(error);
//     process.exit(1);
//   })
//   .finally(async () => {
//     await prisma.$disconnect();
//   });



// import "dotenv/config";
// import { PrismaPg } from "@prisma/adapter-pg";
// import { PrismaClient } from "../apps/api/src/generated/prisma/client.js";

// const connectionString = process.env.DATABASE_URL;
// if (!connectionString) throw new Error("DATABASE_URL is not defined");

// const adapter = new PrismaPg({ connectionString });
// const prisma = new PrismaClient({ adapter });

// type Scope =
//   | "SCHOOL"
//   | "ASSIGNED_CAMPUS"
//   | "ASSIGNED_CLASSES"
//   | "ASSIGNED_SUBJECTS"
//   | "OWN_RECORDS"
//   | "LINKED_STUDENTS";

// type Sensitivity = "STANDARD" | "SENSITIVE" | "CRITICAL";

// type PermissionDefinition = {
//   name: string;
//   module: string;
//   description: string;
//   sensitivity: Sensitivity;
//   isDelegable: boolean;
//   defaultForSchoolAdmin: boolean;
//   sortOrder: number;
// };

// type PermissionGrant = { name: string; scope: Scope };

// type RoleDefinition = {
//   name: string;
//   description: string;
//   version: number;
//   isProtected: boolean;
//   grants: PermissionGrant[];
// };

// const S = "SCHOOL";
// const C = "ASSIGNED_CLASSES";
// const U = "OWN_RECORDS";
// const L = "LINKED_STUDENTS";
// const CAMPUS = "ASSIGNED_CAMPUS";
// const SUBJECTS = "ASSIGNED_SUBJECTS";

// const permission = (
//   name: string,
//   module: string,
//   description: string,
//   sensitivity: Sensitivity = "STANDARD",
//   isDelegable = true,
//   defaultForSchoolAdmin = true,
//   sortOrder = 100,
// ): PermissionDefinition => ({
//   name,
//   module,
//   description,
//   sensitivity,
//   isDelegable,
//   defaultForSchoolAdmin,
//   sortOrder,
// });

// /**
//  * Canonical permission catalogue.
//  *
//  * Important:
//  * - School Admin receives every permission marked defaultForSchoolAdmin.
//  * - School Admin intentionally does not receive role-management or SchoolOS
//  *   subscription-billing permissions by default.
//  * - School owners can customize their school's SCHOOL_ADMIN role copy.
//  * - Platform-level permissions are not in this catalogue; they remain under
//  *   PlatformUserRole and platform-only services.
//  */
// export const permissions: PermissionDefinition[] = [
//   // Students and guardians
//   permission("SCHOOL.STUDENTS.PROFILE.VIEW", "STUDENTS", "View student profile information", "SENSITIVE"),
//   permission("SCHOOL.STUDENTS.DIRECTORY.VIEW", "STUDENTS", "View the school student directory", "SENSITIVE"),
//   permission("SCHOOL.STUDENTS.CREATE", "STUDENTS", "Create student profiles", "SENSITIVE"),
//   permission("SCHOOL.STUDENTS.UPDATE", "STUDENTS", "Update student profiles", "SENSITIVE"),
//   permission("SCHOOL.STUDENTS.ARCHIVE", "STUDENTS", "Archive student profiles without erasing academic history", "SENSITIVE"),
//   permission("SCHOOL.STUDENTS.EXPORT", "STUDENTS", "Export student data", "SENSITIVE"),
//   permission("SCHOOL.PARENTS.VIEW", "PARENTS", "View parent and guardian profiles", "SENSITIVE"),
//   permission("SCHOOL.PARENTS.CREATE", "PARENTS", "Create parent and guardian profiles", "SENSITIVE"),
//   permission("SCHOOL.PARENTS.UPDATE", "PARENTS", "Update parent and guardian profiles", "SENSITIVE"),

//   // Staff and admissions
//   permission("SCHOOL.STAFF.VIEW", "STAFF", "View school staff profiles", "SENSITIVE"),
//   permission("SCHOOL.STAFF.CREATE", "STAFF", "Create staff profiles", "SENSITIVE"),
//   permission("SCHOOL.STAFF.UPDATE", "STAFF", "Update staff profiles", "SENSITIVE"),
//   permission("SCHOOL.STAFF.ARCHIVE", "STAFF", "Archive staff profiles", "SENSITIVE"),
//   permission("SCHOOL.ADMISSIONS.VIEW", "ADMISSIONS", "View admission applications", "SENSITIVE"),
//   permission("SCHOOL.ADMISSIONS.MANAGE", "ADMISSIONS", "Create and manage admission applications", "SENSITIVE"),
//   permission("SCHOOL.ADMISSIONS.DECIDE", "ADMISSIONS", "Approve or reject admission applications", "SENSITIVE"),

//   // Academic structure and enrollment
//   permission("SCHOOL.ACADEMICS.VIEW", "ACADEMICS", "View academic sessions, periods and configuration"),
//   permission("SCHOOL.ACADEMICS.MANAGE", "ACADEMICS", "Manage academic sessions, periods and configuration", "SENSITIVE"),
//   permission("SCHOOL.CLASSES.VIEW", "ACADEMICS", "View classes and sections"),
//   permission("SCHOOL.CLASSES.MANAGE", "ACADEMICS", "Manage classes and sections", "SENSITIVE"),
//   permission("SCHOOL.SUBJECTS.VIEW", "ACADEMICS", "View school subjects"),
//   permission("SCHOOL.SUBJECTS.MANAGE", "ACADEMICS", "Manage school subjects", "SENSITIVE"),
//   permission("SCHOOL.CLASS_SUBJECTS.VIEW", "ACADEMICS", "View class-subject assignments"),
//   permission("SCHOOL.CLASS_SUBJECTS.MANAGE", "ACADEMICS", "Manage class-subject assignments", "SENSITIVE"),
//   permission("SCHOOL.TEACHING_ASSIGNMENTS.VIEW", "ACADEMICS", "View staff teaching assignments", "SENSITIVE"),
//   permission("SCHOOL.TEACHING_ASSIGNMENTS.MANAGE", "ACADEMICS", "Create and manage staff teaching assignments", "SENSITIVE"),
//   permission("SCHOOL.ENROLLMENTS.VIEW", "ENROLLMENT", "View student academic enrollments", "SENSITIVE"),
//   permission("SCHOOL.ENROLLMENTS.CREATE", "ENROLLMENT", "Enroll students into an academic session", "SENSITIVE"),
//   permission("SCHOOL.ENROLLMENTS.UPDATE", "ENROLLMENT", "Update academic enrollment records", "SENSITIVE"),
//   permission("SCHOOL.ENROLLMENTS.TRANSFER", "ENROLLMENT", "Transfer students between classes, sections or schools", "SENSITIVE"),
//   permission("SCHOOL.ENROLLMENTS.WITHDRAW", "ENROLLMENT", "Withdraw students from an academic enrollment", "SENSITIVE"),
//   permission("SCHOOL.PROMOTION.VIEW", "PROMOTION", "View promotion and progression records", "SENSITIVE"),
//   permission("SCHOOL.PROMOTION.MANAGE", "PROMOTION", "Prepare promotion batches and progression recommendations", "SENSITIVE"),
//   permission("SCHOOL.PROMOTION.APPROVE", "PROMOTION", "Approve student promotion, retention or graduation decisions", "SENSITIVE"),

//   // Attendance
//   permission("SCHOOL.ATTENDANCE.VIEW", "ATTENDANCE", "View attendance records", "SENSITIVE"),
//   permission("SCHOOL.ATTENDANCE.VIEW_PUBLISHED", "ATTENDANCE", "View attendance released to students or parents", "SENSITIVE"),
//   permission("SCHOOL.ATTENDANCE.MARK", "ATTENDANCE", "Mark attendance for authorized classes", "SENSITIVE"),
//   permission("SCHOOL.ATTENDANCE.CORRECT", "ATTENDANCE", "Correct finalized attendance through an audited workflow", "SENSITIVE"),
//   permission("SCHOOL.ATTENDANCE.CLOSE", "ATTENDANCE", "Close attendance sessions", "SENSITIVE"),
//   permission("SCHOOL.ATTENDANCE.EXPORT", "ATTENDANCE", "Export attendance records", "SENSITIVE"),

//   // Assessments and examinations
//   permission("SCHOOL.ASSESSMENTS.VIEW", "ASSESSMENTS", "View assessments and assessment scores", "SENSITIVE"),
//   permission("SCHOOL.ASSESSMENTS.MANAGE", "ASSESSMENTS", "Create and manage assessments", "SENSITIVE"),
//   permission("SCHOOL.ASSESSMENTS.GRADE", "ASSESSMENTS", "Enter and update assessment scores", "SENSITIVE"),
//   permission("SCHOOL.EXAMINATIONS.VIEW", "EXAMINATIONS", "View examinations and examination schedules", "SENSITIVE"),
//   permission("SCHOOL.EXAMINATIONS.MANAGE", "EXAMINATIONS", "Create and manage examinations", "SENSITIVE"),
//   permission("SCHOOL.EXAMINATIONS.SCHEDULE", "EXAMINATIONS", "Schedule and open examinations", "SENSITIVE"),
//   permission("SCHOOL.EXAMINATIONS.GRADE", "EXAMINATIONS", "Mark and grade examination submissions", "SENSITIVE"),
//   permission("SCHOOL.EXAMINATIONS.PUBLISH", "EXAMINATIONS", "Publish examination outcomes", "SENSITIVE"),

//   // Results
//   permission("SCHOOL.RESULTS.VIEW", "RESULTS", "View internal academic results", "SENSITIVE"),
//   permission("SCHOOL.RESULTS.VIEW_PUBLISHED", "RESULTS", "View published results released to students or parents", "SENSITIVE"),
//   permission("SCHOOL.RESULTS.ENTER", "RESULTS", "Enter academic results", "SENSITIVE"),
//   permission("SCHOOL.RESULTS.EDIT_DRAFT", "RESULTS", "Edit results before approval and publication", "SENSITIVE"),
//   permission("SCHOOL.RESULTS.APPROVE", "RESULTS", "Approve results for publication", "SENSITIVE"),
//   permission("SCHOOL.RESULTS.PUBLISH", "RESULTS", "Publish finalized academic results", "SENSITIVE"),
//   permission("SCHOOL.RESULTS.AMEND", "RESULTS", "Request or process audited result amendments", "SENSITIVE"),
//   permission("SCHOOL.RESULTS.EXPORT", "RESULTS", "Export academic results and report cards", "SENSITIVE"),

//   // Timetable and communication
//   permission("SCHOOL.TIMETABLE.VIEW", "TIMETABLE", "View authorized timetables"),
//   permission("SCHOOL.TIMETABLE.MANAGE", "TIMETABLE", "Manage timetable configuration and schedules", "SENSITIVE"),
//   permission("SCHOOL.TIMETABLE.PUBLISH", "TIMETABLE", "Publish timetables", "SENSITIVE"),
//   permission("SCHOOL.CALENDAR.VIEW", "CALENDAR", "View school calendar and events"),
//   permission("SCHOOL.CALENDAR.MANAGE", "CALENDAR", "Manage school calendar and events", "SENSITIVE"),
//   permission("SCHOOL.ANNOUNCEMENTS.VIEW", "COMMUNICATIONS", "View school announcements"),
//   permission("SCHOOL.ANNOUNCEMENTS.MANAGE", "COMMUNICATIONS", "Create and manage school announcements", "SENSITIVE"),

//   // Finance: school operations, distinct from SchoolOS subscription billing
//   permission("SCHOOL.FINANCE.DASHBOARD.VIEW", "FINANCE", "View the school's financial dashboard", "SENSITIVE"),
//   permission("SCHOOL.FINANCE.FEES.VIEW", "FINANCE", "View fee schedules and charges", "SENSITIVE"),
//   permission("SCHOOL.FINANCE.FEES.MANAGE", "FINANCE", "Create and manage school fee schedules", "SENSITIVE"),
//   permission("SCHOOL.FINANCE.INVOICES.VIEW", "FINANCE", "View invoices", "SENSITIVE"),
//   permission("SCHOOL.FINANCE.INVOICES.CREATE", "FINANCE", "Create invoices", "SENSITIVE"),
//   permission("SCHOOL.FINANCE.INVOICES.UPDATE", "FINANCE", "Update draft invoices", "SENSITIVE"),
//   permission("SCHOOL.FINANCE.PAYMENTS.VIEW", "FINANCE", "View payments and receipts", "SENSITIVE"),
//   permission("SCHOOL.FINANCE.PAYMENTS.RECORD", "FINANCE", "Record payments and issue receipts", "SENSITIVE"),
//   permission("SCHOOL.FINANCE.PAYMENTS.REVERSE", "FINANCE", "Reverse or void payments with an audit trail", "SENSITIVE"),
//   permission("SCHOOL.FINANCE.REFUNDS.VIEW", "FINANCE", "View refund requests", "SENSITIVE"),
//   permission("SCHOOL.FINANCE.REFUNDS.CREATE", "FINANCE", "Create refund requests", "SENSITIVE"),
//   permission("SCHOOL.FINANCE.REFUNDS.APPROVE", "FINANCE", "Approve refunds", "SENSITIVE"),
//   permission("SCHOOL.FINANCE.EXPENSES.VIEW", "FINANCE", "View school expenses", "SENSITIVE"),
//   permission("SCHOOL.FINANCE.EXPENSES.CREATE", "FINANCE", "Record school expenses", "SENSITIVE"),
//   permission("SCHOOL.FINANCE.EXPENSES.APPROVE", "FINANCE", "Approve school expenses", "SENSITIVE"),
//   permission("SCHOOL.FINANCE.RECONCILIATION.VIEW", "FINANCE", "View financial reconciliation", "SENSITIVE"),
//   permission("SCHOOL.FINANCE.RECONCILIATION.MANAGE", "FINANCE", "Manage financial reconciliation", "SENSITIVE"),
//   permission("SCHOOL.FINANCE.REPORTS.VIEW", "FINANCE", "View school financial reports", "SENSITIVE"),
//   permission("SCHOOL.FINANCE.REPORTS.EXPORT", "FINANCE", "Export school financial reports", "SENSITIVE"),
//   permission("SCHOOL.FINANCE.STUDENT_ACCOUNT.VIEW", "FINANCE", "View a permitted student fee account", "SENSITIVE", true, true),

//   // Reports, AI and school administration
//   permission("SCHOOL.REPORTS.VIEW", "REPORTS", "View authorized reports and analytics", "SENSITIVE"),
//   permission("SCHOOL.REPORTS.GENERATE", "REPORTS", "Generate reports across authorized school data", "SENSITIVE"),
//   permission("SCHOOL.REPORTS.EXPORT", "REPORTS", "Export authorized reports", "SENSITIVE"),
//   permission("SCHOOL.AI.VIEW", "AI", "View school AI features", "SENSITIVE"),
//   permission("SCHOOL.AI.USE", "AI", "Use school AI features", "SENSITIVE"),
//   permission("SCHOOL.INVITATIONS.VIEW", "ADMINISTRATION", "View school invitations", "SENSITIVE"),
//   permission("SCHOOL.INVITATIONS.MANAGE", "ADMINISTRATION", "Create, resend, revoke and manage invitations", "SENSITIVE"),
//   permission("SCHOOL.SETTINGS.VIEW", "ADMINISTRATION", "View school settings", "SENSITIVE"),
//   permission("SCHOOL.SETTINGS.MANAGE", "ADMINISTRATION", "Manage school operational settings", "SENSITIVE"),
//   permission("SCHOOL.ROLES.VIEW", "ACCESS_CONTROL", "View school roles and permission grants", "SENSITIVE", true, true),
//   permission("SCHOOL.ROLES.MANAGE", "ACCESS_CONTROL", "Create and manage school roles and permissions", "CRITICAL", false, false),

//   // SchoolOS subscription billing and ownership protections are owner-only.
//   permission("SCHOOL.BILLING.VIEW", "SCHOOLOS_BILLING", "View the school's SchoolOS subscription", "CRITICAL", false, false),
//   permission("SCHOOL.BILLING.MANAGE", "SCHOOLOS_BILLING", "Manage the school's SchoolOS subscription and billing", "CRITICAL", false, false),

//   // Reserved for the future library module. School Admin may receive these when enabled.
//   permission("SCHOOL.LIBRARY.CATALOG.VIEW", "LIBRARY", "View the school library catalogue", "SENSITIVE", true, true),
//   permission("SCHOOL.LIBRARY.CATALOG.MANAGE", "LIBRARY", "Manage library catalogue records", "SENSITIVE", true, true),
//   permission("SCHOOL.LIBRARY.LOANS.MANAGE", "LIBRARY", "Manage library loans and returns", "SENSITIVE", true, true),
//   permission("SCHOOL.LIBRARY.REPORTS.VIEW", "LIBRARY", "View library reports", "SENSITIVE", true, true),
// ];

// const byName = new Map(permissions.map((item) => [item.name, item]));
// const grants = (names: string[], scope: Scope): PermissionGrant[] =>
//   names.map((name) => {
//     if (!byName.has(name)) throw new Error(`Unknown permission in role definition: ${name}`);
//     return { name, scope };
//   });

// const scopedGrants = (...groups: Array<{ names: string[]; scope: Scope }>): PermissionGrant[] =>
//   groups.flatMap((group) => grants(group.names, group.scope));

// const adminDefaults = permissions
//   .filter((item) => item.defaultForSchoolAdmin)
//   .map((item) => item.name);

// const financePermissions = permissions
//   .filter((item) => item.module === "FINANCE")
//   .map((item) => item.name);

// const academicPermissions = [
//   "SCHOOL.STUDENTS.PROFILE.VIEW",
//   "SCHOOL.STUDENTS.DIRECTORY.VIEW",
//   "SCHOOL.STUDENTS.CREATE",
//   "SCHOOL.STUDENTS.UPDATE",
//   "SCHOOL.PARENTS.VIEW",
//   "SCHOOL.STAFF.VIEW",
//   "SCHOOL.ADMISSIONS.VIEW",
//   "SCHOOL.ADMISSIONS.MANAGE",
//   "SCHOOL.ADMISSIONS.DECIDE",
//   "SCHOOL.ACADEMICS.VIEW",
//   "SCHOOL.ACADEMICS.MANAGE",
//   "SCHOOL.CLASSES.VIEW",
//   "SCHOOL.CLASSES.MANAGE",
//   "SCHOOL.SUBJECTS.VIEW",
//   "SCHOOL.SUBJECTS.MANAGE",
//   "SCHOOL.CLASS_SUBJECTS.VIEW",
//   "SCHOOL.CLASS_SUBJECTS.MANAGE",
//   "SCHOOL.TEACHING_ASSIGNMENTS.VIEW",
//   "SCHOOL.TEACHING_ASSIGNMENTS.MANAGE",
//   "SCHOOL.ENROLLMENTS.VIEW",
//   "SCHOOL.ENROLLMENTS.CREATE",
//   "SCHOOL.ENROLLMENTS.UPDATE",
//   "SCHOOL.ENROLLMENTS.TRANSFER",
//   "SCHOOL.ENROLLMENTS.WITHDRAW",
//   "SCHOOL.PROMOTION.VIEW",
//   "SCHOOL.PROMOTION.MANAGE",
//   "SCHOOL.PROMOTION.APPROVE",
//   "SCHOOL.RESULTS.VIEW",
//   "SCHOOL.RESULTS.APPROVE",
//   "SCHOOL.REPORTS.VIEW",
//   "SCHOOL.REPORTS.GENERATE",
// ];

// const examinationPermissions = [
//   "SCHOOL.STUDENTS.PROFILE.VIEW",
//   "SCHOOL.CLASSES.VIEW",
//   "SCHOOL.SUBJECTS.VIEW",
//   "SCHOOL.CLASS_SUBJECTS.VIEW",
//   "SCHOOL.TEACHING_ASSIGNMENTS.VIEW",
//   "SCHOOL.EXAMINATIONS.VIEW",
//   "SCHOOL.EXAMINATIONS.MANAGE",
//   "SCHOOL.EXAMINATIONS.SCHEDULE",
//   "SCHOOL.EXAMINATIONS.GRADE",
//   "SCHOOL.EXAMINATIONS.PUBLISH",
//   "SCHOOL.ASSESSMENTS.VIEW",
//   "SCHOOL.ASSESSMENTS.GRADE",
//   "SCHOOL.RESULTS.VIEW",
//   "SCHOOL.REPORTS.VIEW",
// ];

// const resultPermissions = [
//   "SCHOOL.STUDENTS.PROFILE.VIEW",
//   "SCHOOL.CLASSES.VIEW",
//   "SCHOOL.SUBJECTS.VIEW",
//   "SCHOOL.CLASS_SUBJECTS.VIEW",
//   "SCHOOL.ASSESSMENTS.VIEW",
//   "SCHOOL.EXAMINATIONS.VIEW",
//   "SCHOOL.RESULTS.VIEW",
//   "SCHOOL.RESULTS.ENTER",
//   "SCHOOL.RESULTS.EDIT_DRAFT",
//   "SCHOOL.RESULTS.EXPORT",
//   "SCHOOL.REPORTS.VIEW",
//   "SCHOOL.REPORTS.GENERATE",
// ];

// const adminOfficerPermissions = [
//   "SCHOOL.STUDENTS.PROFILE.VIEW",
//   "SCHOOL.STUDENTS.DIRECTORY.VIEW",
//   "SCHOOL.STUDENTS.CREATE",
//   "SCHOOL.STUDENTS.UPDATE",
//   "SCHOOL.PARENTS.VIEW",
//   "SCHOOL.PARENTS.CREATE",
//   "SCHOOL.PARENTS.UPDATE",
//   "SCHOOL.STAFF.VIEW",
//   "SCHOOL.ADMISSIONS.VIEW",
//   "SCHOOL.ADMISSIONS.MANAGE",
//   "SCHOOL.ADMISSIONS.DECIDE",
//   "SCHOOL.ENROLLMENTS.VIEW",
//   "SCHOOL.ENROLLMENTS.CREATE",
//   "SCHOOL.ENROLLMENTS.UPDATE",
//   "SCHOOL.CLASSES.VIEW",
//   "SCHOOL.SUBJECTS.VIEW",
//   "SCHOOL.INVITATIONS.VIEW",
//   "SCHOOL.INVITATIONS.MANAGE",
//   "SCHOOL.CALENDAR.VIEW",
//   "SCHOOL.CALENDAR.MANAGE",
//   "SCHOOL.ANNOUNCEMENTS.VIEW",
//   "SCHOOL.ANNOUNCEMENTS.MANAGE",
//   "SCHOOL.TIMETABLE.VIEW",
// ];

// export const roleDefinitions: RoleDefinition[] = [
//   {
//     name: "SCHOOL_OWNER",
//     description: "Primary owner with full authority over this school's SchoolOS workspace.",
//     version: 1,
//     isProtected: true,
//     grants: grants(permissions.map((item) => item.name), S),
//   },
//   {
//     name: "SCHOOL_ADMIN",
//     description:
//       "Broad day-to-day school administrator. Includes academic, examination, results, finance, administration, communications and future operational modules by default. The school owner can restrict this school-specific role.",
//     version: 1,
//     isProtected: false,
//     grants: grants(adminDefaults, S),
//   },
//   {
//     name: "ACADEMIC_ADMIN",
//     description: "Manages academic structure, enrollment and student progression.",
//     version: 1,
//     isProtected: false,
//     grants: grants(academicPermissions, S),
//   },
//   {
//     name: "EXAM_OFFICER",
//     description: "Manages examination setup, scheduling, grading and examination outcomes.",
//     version: 1,
//     isProtected: false,
//     grants: grants(examinationPermissions, C),
//   },
//   {
//     name: "RESULTS_OFFICER",
//     description: "Prepares and enters results within assigned academic classes.",
//     version: 1,
//     isProtected: false,
//     grants: scopedGrants(
//       {
//         names: resultPermissions.filter((name) => !["SCHOOL.RESULTS.ENTER", "SCHOOL.RESULTS.EDIT_DRAFT"].includes(name)),
//         scope: C,
//       },
//       { names: ["SCHOOL.RESULTS.ENTER", "SCHOOL.RESULTS.EDIT_DRAFT"], scope: SUBJECTS },
//     ),
//   },
//   {
//     name: "BURSAR",
//     description: "Manages school finance, reconciliation and financial reporting.",
//     version: 1,
//     isProtected: false,
//     grants: grants(financePermissions, S),
//   },
//   {
//     name: "FINANCE_OFFICER",
//     description: "Handles invoices, fee accounts, payment recording and authorized finance operations.",
//     version: 1,
//     isProtected: false,
//     grants: grants([
//       "SCHOOL.STUDENTS.PROFILE.VIEW",
//       "SCHOOL.FINANCE.DASHBOARD.VIEW",
//       "SCHOOL.FINANCE.FEES.VIEW",
//       "SCHOOL.FINANCE.INVOICES.VIEW",
//       "SCHOOL.FINANCE.INVOICES.CREATE",
//       "SCHOOL.FINANCE.INVOICES.UPDATE",
//       "SCHOOL.FINANCE.PAYMENTS.VIEW",
//       "SCHOOL.FINANCE.PAYMENTS.RECORD",
//       "SCHOOL.FINANCE.REPORTS.VIEW",
//     ], S),
//   },
//   {
//     name: "ADMINISTRATIVE_OFFICER",
//     description: "Handles admissions, student administration and permitted campus operations.",
//     version: 1,
//     isProtected: false,
//     grants: grants(adminOfficerPermissions, CAMPUS),
//   },
//   {
//     name: "INFORMATION_OFFICER",
//     description: "Manages school calendar, announcements and communications.",
//     version: 1,
//     isProtected: false,
//     grants: grants([
//       "SCHOOL.CALENDAR.VIEW",
//       "SCHOOL.CALENDAR.MANAGE",
//       "SCHOOL.ANNOUNCEMENTS.VIEW",
//       "SCHOOL.ANNOUNCEMENTS.MANAGE",
//     ], S),
//   },
//   {
//     name: "TEACHER",
//     description: "Works with assigned classes and subjects; can mark attendance and prepare academic work.",
//     version: 1,
//     isProtected: false,
//     grants: scopedGrants(
//       {
//         names: [
//           "SCHOOL.STUDENTS.PROFILE.VIEW",
//           "SCHOOL.PARENTS.VIEW",
//           "SCHOOL.ACADEMICS.VIEW",
//           "SCHOOL.CLASSES.VIEW",
//           "SCHOOL.SUBJECTS.VIEW",
//           "SCHOOL.CLASS_SUBJECTS.VIEW",
//           "SCHOOL.TEACHING_ASSIGNMENTS.VIEW",
//           "SCHOOL.ATTENDANCE.VIEW",
//           "SCHOOL.ATTENDANCE.MARK",
//           "SCHOOL.EXAMINATIONS.VIEW",
//           "SCHOOL.TIMETABLE.VIEW",
//         ],
//         scope: C,
//       },
//       {
//         names: [
//           "SCHOOL.ASSESSMENTS.VIEW",
//           "SCHOOL.ASSESSMENTS.MANAGE",
//           "SCHOOL.ASSESSMENTS.GRADE",
//           "SCHOOL.EXAMINATIONS.GRADE",
//           "SCHOOL.RESULTS.VIEW",
//           "SCHOOL.RESULTS.ENTER",
//           "SCHOOL.RESULTS.EDIT_DRAFT",
//         ],
//         scope: SUBJECTS,
//       },
//       {
//         names: ["SCHOOL.CALENDAR.VIEW", "SCHOOL.ANNOUNCEMENTS.VIEW"],
//         scope: S,
//       },
//     ),
//   },
//   {
//     name: "STAFF",
//     description: "General staff access to shared school resources and own permitted information.",
//     version: 1,
//     isProtected: false,
//     grants: scopedGrants(
//       { names: ["SCHOOL.CALENDAR.VIEW", "SCHOOL.ANNOUNCEMENTS.VIEW"], scope: S },
//       { names: ["SCHOOL.TIMETABLE.VIEW"], scope: C },
//     ),
//   },
//   {
//     name: "PARENT",
//     description: "Can view only linked children's permitted and published school information.",
//     version: 1,
//     isProtected: false,
//     grants: scopedGrants(
//       {
//         names: [
//           "SCHOOL.STUDENTS.PROFILE.VIEW",
//           "SCHOOL.ATTENDANCE.VIEW_PUBLISHED",
//           "SCHOOL.RESULTS.VIEW_PUBLISHED",
//           "SCHOOL.FINANCE.STUDENT_ACCOUNT.VIEW",
//           "SCHOOL.TIMETABLE.VIEW",
//         ],
//         scope: L,
//       },
//       { names: ["SCHOOL.CALENDAR.VIEW", "SCHOOL.ANNOUNCEMENTS.VIEW"], scope: S },
//     ),
//   },
//   {
//     name: "STUDENT",
//     description: "Can view own profile, attendance, timetable and published academic information.",
//     version: 1,
//     isProtected: false,
//     grants: scopedGrants(
//       {
//         names: [
//           "SCHOOL.STUDENTS.PROFILE.VIEW",
//           "SCHOOL.ATTENDANCE.VIEW_PUBLISHED",
//           "SCHOOL.RESULTS.VIEW_PUBLISHED",
//           "SCHOOL.TIMETABLE.VIEW",
//         ],
//         scope: U,
//       },
//       { names: ["SCHOOL.CALENDAR.VIEW", "SCHOOL.ANNOUNCEMENTS.VIEW"], scope: S },
//     ),
//   },
//   {
//     name: "LIBRARIAN",
//     description: "Reserved for library operations. No library access is enabled until the module is implemented and assigned.",
//     version: 1,
//     isProtected: false,
//     grants: grants([], S),
//   },
// ];

// const retiredAliases = [
//   "SCHOOL.EXAMS.VIEW",
//   "SCHOOL.EXAMS.MANAGE",
//   "SCHOOL.STUDENTS.VIEW",
//   "SCHOOL.STUDENTS.DELETE",
//   "SCHOOL.ATTENDANCE.MANAGE",
//   "SCHOOL.RESULTS.MANAGE",
//   "SCHOOL.FINANCE.VIEW",
//   "SCHOOL.FINANCE.MANAGE",
// ];

// async function seedGlobalPermissionCatalogue() {
//   await prisma.$transaction(async (tx) => {
//     for (const definition of permissions) {
//       await tx.permission.upsert({
//         where: { name: definition.name },
//         update: {
//           module: definition.module,
//           description: definition.description,
//           sensitivity: definition.sensitivity,
//           isDelegable: definition.isDelegable,
//           isActive: true,
//           sortOrder: definition.sortOrder,
//         },
//         create: {
//           name: definition.name,
//           module: definition.module,
//           description: definition.description,
//           sensitivity: definition.sensitivity,
//           isDelegable: definition.isDelegable,
//           isActive: true,
//           sortOrder: definition.sortOrder,
//         },
//       });
//     }

//     // Retire legacy names only after all API routes have moved to canonical keys.
//     // This guard prevents an early seed run from breaking still-deployed route guards.
//     if (process.env.RETIRE_LEGACY_PERMISSION_ALIASES === "true") {
//       await tx.permission.updateMany({
//         where: { name: { in: retiredAliases } },
//         data: { isActive: false, isDelegable: false },
//       });
//     }

//     for (const definition of roleDefinitions) {
//       const role = await tx.role.upsert({
//         where: { name: definition.name },
//         update: {
//           description: definition.description,
//           version: definition.version,
//           isActive: true,
//         },
//         create: {
//           name: definition.name,
//           description: definition.description,
//           version: definition.version,
//           isActive: true,
//         },
//       });

//       await tx.rolePermission.deleteMany({ where: { roleId: role.id } });

//       for (const grant of definition.grants) {
//         const permissionRecord = await tx.permission.findUnique({
//           where: { name: grant.name },
//           select: { id: true, isActive: true, isDelegable: true },
//         });

//         if (!permissionRecord?.isActive) {
//           throw new Error(`Active permission "${grant.name}" is missing for "${role.name}"`);
//         }

//         await tx.rolePermission.create({
//           data: {
//             roleId: role.id,
//             permissionId: permissionRecord.id,
//             scope: grant.scope,
//           },
//         });
//       }
//     }
//   });
// }

// /**
//  * Copy/update global templates into each school's own role records.
//  *
//  * Crucial safety behavior:
//  * - The SCHOOL_ADMIN role is broad by default but remains editable per school.
//  * - Owner-customized grants are never overwritten by this sync.
//  * - Removed default grants are disabled, not physically deleted.
//  * - Owner-role permissions are protected and locked.
//  * - A school-created custom role with a colliding code is never overwritten.
//  */
// type SchoolRoleSyncClient = Pick<
//   PrismaClient,
//   "role" | "schoolRole" | "schoolRolePermission"
// >;

// async function syncSchoolRoleTemplatesForSchoolWithClient(
//   tx: SchoolRoleSyncClient,
//   schoolId: string,
// ) {
//   for (const definition of roleDefinitions) {
//     const globalRole = await tx.role.findUnique({
//       where: { name: definition.name },
//       include: { permissions: { include: { permission: true } } },
//     });

//     if (!globalRole) throw new Error(`Missing global role template: ${definition.name}`);

//     let schoolRole = await tx.schoolRole.findUnique({
//       where: { schoolId_code: { schoolId, code: definition.name } },
//     });

//     if (schoolRole && schoolRole.templateRoleId !== globalRole.id && !schoolRole.isSystemDefault) {
//       // Preserve a school-owned custom role that happens to use this code.
//       continue;
//     }

//     if (!schoolRole) {
//       schoolRole = await tx.schoolRole.create({
//         data: {
//           schoolId,
//           templateRoleId: globalRole.id,
//           code: definition.name,
//           name: definition.name.replaceAll("_", " "),
//           description: definition.description,
//           isSystemDefault: true,
//           isProtected: definition.isProtected,
//           isLocked: definition.isProtected,
//           lockedAt: definition.isProtected ? new Date() : null,
//           templateVersion: globalRole.version,
//           lastTemplateSyncAt: new Date(),
//         },
//       });
//     } else if (schoolRole.isSystemDefault) {
//       schoolRole = await tx.schoolRole.update({
//         where: { id: schoolRole.id },
//         data: {
//           templateRoleId: globalRole.id,
//           description: definition.description,
//           isProtected: definition.isProtected,
//           isLocked: definition.isProtected ? true : schoolRole.isLocked,
//           lockedAt: definition.isProtected ? (schoolRole.lockedAt ?? new Date()) : schoolRole.lockedAt,
//           templateVersion: globalRole.version,
//           lastTemplateSyncAt: new Date(),
//         },
//       });
//     }

//     const templatePermissionIds = new Set(
//       globalRole.permissions.map((item) => item.permissionId),
//     );

//     const existingGrants = await tx.schoolRolePermission.findMany({
//       where: { roleId: schoolRole.id },
//     });
//     const existingByPermission = new Map(
//       existingGrants.map((item) => [item.permissionId, item]),
//     );

//     for (const templateGrant of globalRole.permissions) {
//       const existing = existingByPermission.get(templateGrant.permissionId);
//       const isOwnerRole = definition.name === "SCHOOL_OWNER";

//       if (!existing) {
//         await tx.schoolRolePermission.create({
//           data: {
//             schoolId,
//             roleId: schoolRole.id,
//             permissionId: templateGrant.permissionId,
//             scope: templateGrant.scope,
//             isEnabled: true,
//             isCustomized: false,
//             isLocked: isOwnerRole,
//             lockedAt: isOwnerRole ? new Date() : null,
//           },
//         });
//         continue;
//       }

//       // Preserve owner customizations, delegated locks and intentional disables.
//       if (existing.isCustomized || existing.isLocked) continue;

//       await tx.schoolRolePermission.update({
//         where: { id: existing.id },
//         data: {
//           scope: templateGrant.scope,
//           isEnabled: true,
//           isCustomized: false,
//           isLocked: isOwnerRole,
//           lockedAt: isOwnerRole ? new Date() : null,
//         },
//       });
//     }

//     for (const existing of existingGrants) {
//       if (templatePermissionIds.has(existing.permissionId)) continue;
//       if (existing.isCustomized || existing.isLocked) continue;

//       // Keep the row for history; disable it instead of physically deleting it.
//       await tx.schoolRolePermission.update({
//         where: { id: existing.id },
//         data: { isEnabled: false, isCustomized: false },
//       });
//     }
//   }
// }

// /**
//  * Use this helper inside the caller's existing Prisma transaction when a school
//  * is onboarded. It deliberately accepts the transaction client so the new
//  * school, owner membership, role copies and initial role assignment can be
//  * committed atomically.
//  */
// export async function syncSchoolRoleTemplatesForSchool(
//   tx: SchoolRoleSyncClient,
//   schoolId: string,
// ) {
//   await syncSchoolRoleTemplatesForSchoolWithClient(tx, schoolId);
// }

// async function syncSchoolRoleTemplates() {
//   const schools = await prisma.school.findMany({
//     where: { isDeleted: false },
//     select: { id: true },
//   });

//   for (const school of schools) {
//     await prisma.$transaction(async (tx) => {
//       await syncSchoolRoleTemplatesForSchoolWithClient(tx, school.id);
//     });
//   }
// }

// async function main() {
//   console.log("Seeding SchoolOS permission catalogue and default role templates...");
//   await seedGlobalPermissionCatalogue();
//   console.log("Synchronizing school-owned role copies while preserving customizations...");
//   await syncSchoolRoleTemplates();
//   console.log("SchoolOS RBAC seed completed.");
// }

// if (process.argv[1]?.endsWith("schoolos-rbac-seed.ts")) {
//   main()
//     .catch((error) => {
//       console.error("SchoolOS RBAC seed failed:", error);
//       process.exitCode = 1;
//     })
//     .finally(async () => {
//       await prisma.$disconnect();
//     });
// }





import "dotenv/config";
import bcrypt from "bcrypt";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../apps/api/src/generated/prisma/client.js";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not defined");
}

const adapter = new PrismaPg({ connectionString });

const prisma = new PrismaClient({ adapter });

async function main() {
  const email = process.env.PLATFORM_ADMIN_EMAIL;
  const password = process.env.PLATFORM_ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error(
      "PLATFORM_ADMIN_EMAIL and PLATFORM_ADMIN_PASSWORD must be configured"
    );
  }

  let user = await prisma.user.findUnique({
    where: { email },
  });

  if (user) {
    console.log("Platform Admin user already exists.");

    user = await prisma.user.update({
      where: { id: user.id },
      data: {
        status: "ACTIVE",
        emailVerifiedAt: user.emailVerifiedAt ?? new Date(),
      },
    });
  } else {
    console.log("Creating Platform Admin user...");

    const passwordHash = await bcrypt.hash(password, 12);

    user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        firstName: "Ayomide",
        lastName: "Kayode",
        status: "ACTIVE",
        emailVerifiedAt: new Date(),
      },
    });
  }

  await prisma.platformUserRole.upsert({
    where: {
      userId_role: {
        userId: user.id,
        role: "PLATFORM_ADMIN",
      },
    },
    update: {},
    create: {
      userId: user.id,
      role: "PLATFORM_ADMIN",
    },
  });

  console.log("====================================");
  console.log("PLATFORM ADMIN READY");
  console.log("====================================");
  console.log(`Email: ${email}`);
  console.log("Role: PLATFORM_ADMIN");
  console.log(`User ID: ${user.id}`);
  console.log("====================================");
}

main()
  .catch((error) => {
    console.error("Platform Admin seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
