import { prisma } from "../../database/prisma.js";
import type { Prisma } from "../../generated/prisma/client.js";

type Db = Prisma.TransactionClient;

export const EXAM_TEACHER_ACCESS_POLICIES = [
  "ALL_ACTIVE_TEACHERS",
  "CLASS_AND_SUBJECT_TEACHERS",
  "SUBJECT_TEACHERS_ONLY",
] as const;

export type ExamTeacherAccessPolicy =
  (typeof EXAM_TEACHER_ACCESS_POLICIES)[number];

export const DEFAULT_EXAM_TEACHER_ACCESS_POLICY: ExamTeacherAccessPolicy =
  "ALL_ACTIVE_TEACHERS";

export interface ExamAccessActor {
  isSchoolAdministrator: boolean;
  teacherId: string | null;
}

const ACTIVE_ASSIGNMENT_DATE_FILTER = (now: Date) => ({
  isActive: true,
  validFrom: { lte: now },
  OR: [{ validUntil: null }, { validUntil: { gte: now } }],
});

/**
 * Resolve school-level authority and the user's active teacher profile.
 * School Owner/Admin remains unrestricted even if the same user also has a
 * TEACHER staff record.
 */
export async function resolveExamAccessActor(
  db: Db,
  schoolId: string,
  userId: string,
): Promise<ExamAccessActor> {
  const [membership, staff] = await Promise.all([
    db.schoolMembership.findFirst({
      where: {
        schoolId,
        userId,
        status: "ACTIVE",
        isDeleted: false,
        roles: {
          some: {
            role: {
              code: { in: ["SCHOOL_OWNER", "SCHOOL_ADMIN"] },
              isActive: true,
              isDeleted: false,
            },
          },
        },
      },
      select: { id: true },
    }),
    db.staff.findFirst({
      where: {
        schoolId,
        userId,
        isDeleted: false,
        status: "ACTIVE",
      },
      select: { id: true, staffType: true },
    }),
  ]);

  return {
    isSchoolAdministrator: Boolean(membership),
    teacherId: staff?.staffType === "TEACHER" ? staff.id : null,
  };
}

export async function getExamTeacherAccessPolicy(
  db: Db,
  schoolId: string,
): Promise<ExamTeacherAccessPolicy> {
  const setting = await db.schoolSetting.findFirst({
    where: { schoolId, isDeleted: false },
    select: { examTeacherAccessPolicy: true },
  });

  // Existing schools without a SchoolSetting row receive the safe migration
  // default: all active teachers may prepare examinations.
  return setting?.examTeacherAccessPolicy ?? DEFAULT_EXAM_TEACHER_ACCESS_POLICY;
}

/** Used by the owner/admin settings endpoint. */
export async function readSchoolExamTeacherAccessPolicy(schoolId: string) {
  const policy = await getExamTeacherAccessPolicy(prisma, schoolId);
  return { policy };
}

export async function updateExamTeacherAccessPolicy(
  schoolId: string,
  policy: ExamTeacherAccessPolicy,
) {
  return prisma.schoolSetting.upsert({
    where: { schoolId },
    create: {
      schoolId,
      examTeacherAccessPolicy: policy,
    },
    update: {
      examTeacherAccessPolicy: policy,
      isDeleted: false,
    },
    select: {
      examTeacherAccessPolicy: true,
      updatedAt: true,
    },
  });
}

async function isClassTeacher(
  db: Db,
  schoolId: string,
  teacherId: string,
  classId: string,
  academicSessionId: string,
): Promise<boolean> {
  const now = new Date();
  const assignment = await db.staffClassAssignment.findFirst({
    where: {
      schoolId,
      staffId: teacherId,
      classId,
      academicSessionId,
      isClassTeacher: true,
      ...ACTIVE_ASSIGNMENT_DATE_FILTER(now),
    },
    select: { id: true },
  });
  return Boolean(assignment);
}

async function isAssignedToAnySubjectInClass(
  db: Db,
  schoolId: string,
  teacherId: string,
  classId: string,
  academicSessionId: string,
): Promise<boolean> {
  const now = new Date();
  const [historicalAssignment, legacyAssignment] = await Promise.all([
    db.staffSubjectAssignment.findFirst({
      where: {
        schoolId,
        staffId: teacherId,
        academicSessionId,
        ...ACTIVE_ASSIGNMENT_DATE_FILTER(now),
        classSubject: {
          is: {
            classId,
            schoolId,
            isActive: true,
            isDeleted: false,
          },
        },
      },
      select: { id: true },
    }),
    db.classSubject.findFirst({
      where: {
        schoolId,
        classId,
        teacherId,
        isActive: true,
        isDeleted: false,
      },
      select: { id: true },
    }),
  ]);
  return Boolean(historicalAssignment || legacyAssignment);
}

async function isAssignedToSubject(
  db: Db,
  schoolId: string,
  teacherId: string,
  classId: string,
  academicSessionId: string,
  classSubjectId: string,
): Promise<boolean> {
  const now = new Date();
  const [historicalAssignment, legacyAssignment] = await Promise.all([
    db.staffSubjectAssignment.findFirst({
      where: {
        schoolId,
        staffId: teacherId,
        classSubjectId,
        academicSessionId,
        ...ACTIVE_ASSIGNMENT_DATE_FILTER(now),
        classSubject: {
          is: {
            classId,
            schoolId,
            isActive: true,
            isDeleted: false,
          },
        },
      },
      select: { id: true },
    }),
    db.classSubject.findFirst({
      where: {
        id: classSubjectId,
        schoolId,
        classId,
        teacherId,
        isActive: true,
        isDeleted: false,
      },
      select: { id: true },
    }),
  ]);
  return Boolean(historicalAssignment || legacyAssignment);
}

/**
 * Class-level authorization for creating, editing and deleting an exam.
 * CLASS_AND_SUBJECT_TEACHERS lets a class teacher or any subject teacher in
 * the class manage the exam shell. SUBJECT_TEACHERS_ONLY requires a subject
 * assignment in the selected class.
 */
export async function assertTeacherCanAccessClass(
  db: Db,
  schoolId: string,
  userId: string,
  classId: string,
  academicSessionId: string,
): Promise<void> {
  const actor = await resolveExamAccessActor(db, schoolId, userId);
  if (actor.isSchoolAdministrator) return;
  if (!actor.teacherId) {
    throw new Error("An active teacher profile or school administrator account is required.");
  }

  const policy = await getExamTeacherAccessPolicy(db, schoolId);
  if (policy === "ALL_ACTIVE_TEACHERS") return;

  const canAccess = await isAssignedToAnySubjectInClass(
    db,
    schoolId,
    actor.teacherId,
    classId,
    academicSessionId,
  );
  if (canAccess) return;

  if (policy === "CLASS_AND_SUBJECT_TEACHERS") {
    const classTeacher = await isClassTeacher(
      db,
      schoolId,
      actor.teacherId,
      classId,
      academicSessionId,
    );
    if (classTeacher) return;
  }

  throw new Error(
    policy === "SUBJECT_TEACHERS_ONLY"
      ? "You must be assigned to teach a subject in this class to manage its examinations."
      : "You must be the class teacher or a subject teacher assigned to this class to manage its examinations.",
  );
}

/**
 * Subject-level authorization. In CLASS_AND_SUBJECT_TEACHERS mode, the class
 * teacher may manage every paper for their class, while a subject teacher can
 * manage only their own assigned subject. In SUBJECT_TEACHERS_ONLY mode, only
 * the teacher assigned to that particular subject can manage it.
 */
export async function assertTeacherCanManageClassSubject(
  db: Db,
  schoolId: string,
  userId: string,
  classId: string,
  academicSessionId: string,
  classSubjectId: string,
): Promise<void> {
  const actor = await resolveExamAccessActor(db, schoolId, userId);
  if (actor.isSchoolAdministrator) return;
  if (!actor.teacherId) {
    throw new Error("An active teacher profile or school administrator account is required.");
  }

  const policy = await getExamTeacherAccessPolicy(db, schoolId);
  if (policy === "ALL_ACTIVE_TEACHERS") return;

  if (policy === "CLASS_AND_SUBJECT_TEACHERS") {
    const classTeacher = await isClassTeacher(
      db,
      schoolId,
      actor.teacherId,
      classId,
      academicSessionId,
    );
    if (classTeacher) return;
  }

  const subjectTeacher = await isAssignedToSubject(
    db,
    schoolId,
    actor.teacherId,
    classId,
    academicSessionId,
    classSubjectId,
  );
  if (subjectTeacher) return;

  throw new Error(
    "You are not authorized to manage this subject in the examination. Check your school's examination access policy or teaching assignment.",
  );
}

/**
 * Return the classes a teacher may choose in the examination form. Uses the
 * historical assignment tables and retains classSubject.teacherId as a
 * compatibility fallback for older records.
 */
export async function getTeacherExamOptionScope(
  db: Db,
  schoolId: string,
  teacherId: string,
  academicSessionIds: string[],
) {
  if (academicSessionIds.length === 0) {
    return { classIds: [] as string[], classSubjectIds: [] as string[], classTeacherClassIds: [] as string[] };
  }

  const now = new Date();
  const [classAssignments, subjectAssignments, legacyAssignments] = await Promise.all([
    db.staffClassAssignment.findMany({
      where: {
        schoolId,
        staffId: teacherId,
        academicSessionId: { in: academicSessionIds },
        isClassTeacher: true,
        ...ACTIVE_ASSIGNMENT_DATE_FILTER(now),
      },
      select: { classId: true },
    }),
    db.staffSubjectAssignment.findMany({
      where: {
        schoolId,
        staffId: teacherId,
        academicSessionId: { in: academicSessionIds },
        ...ACTIVE_ASSIGNMENT_DATE_FILTER(now),
        classSubject: { is: { schoolId, isActive: true, isDeleted: false } },
      },
      select: {
        classSubjectId: true,
        classSubject: { select: { classId: true } },
      },
    }),
    db.classSubject.findMany({
      where: {
        schoolId,
        teacherId,
        isActive: true,
        isDeleted: false,
      },
      select: { id: true, classId: true },
    }),
  ]);

  const classTeacherClassIds = [...new Set(classAssignments.map((item) => item.classId))];
  const subjectClassIds = subjectAssignments.map((item) => item.classSubject.classId);
  const classIds = [...new Set([
    ...classTeacherClassIds,
    ...subjectClassIds,
    ...legacyAssignments.map((item) => item.classId),
  ])];
  const classSubjectIds = [...new Set([
    ...subjectAssignments.map((item) => item.classSubjectId),
    ...legacyAssignments.map((item) => item.id),
  ])];

  return { classIds, classSubjectIds, classTeacherClassIds };
}
