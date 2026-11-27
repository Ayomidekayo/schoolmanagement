import { prisma } from "../../database/prisma.js";

/**
 * Determines whether the authenticated user
 * can access a particular student's records.
 */
export async function canAccessStudentResults(
  schoolId: string,
  userId: string,
  roles: string[],
  studentId: string,
): Promise<boolean> {
  // --------------------------------------------------
  // SCHOOL ADMIN
  // --------------------------------------------------

  if (roles.includes("SCHOOL_ADMIN")) {
    const student =
      await prisma.student.findFirst({
        where: {
          id: studentId,
          schoolId,
        },
        select: {
          id: true,
        },
      });

    return Boolean(student);
  }

  // --------------------------------------------------
  // STUDENT
  // --------------------------------------------------

  if (roles.includes("STUDENT")) {
    const student =
      await prisma.student.findFirst({
        where: {
          id: studentId,
          schoolId,
          userId,
        },
        select: {
          id: true,
        },
      });

    return Boolean(student);
  }

  // --------------------------------------------------
  // PARENT
  // --------------------------------------------------

  if (roles.includes("PARENT")) {
    const parent =
      await prisma.parent.findFirst({
        where: {
          schoolId,
          userId,
          status: "ACTIVE",
        },
        select: {
          id: true,
        },
      });

    if (!parent) {
      return false;
    }

    const child =
      await prisma.studentParent.findFirst({
        where: {
          parentId: parent.id,
          studentId,
        },
        select: {
          id: true,
        },
      });

    return Boolean(child);
  }

  // --------------------------------------------------
  // TEACHER
  // --------------------------------------------------

  if (roles.includes("TEACHER")) {
    const teacher =
      await prisma.staff.findFirst({
        where: {
          schoolId,
          userId,
          status: "ACTIVE",
        },
        select: {
          id: true,
        },
      });

    if (!teacher) {
      return false;
    }

    // Student must be enrolled in a class
    // where this teacher teaches at least one subject.
    const authorizedEnrollment =
      await prisma.enrollment.findFirst({
        where: {
          schoolId,
          studentId,
          class: {
            classSubjects: {
              some: {
                teacherId: teacher.id,
              },
            },
          },
        },
        select: {
          id: true,
        },
      });

    return Boolean(
      authorizedEnrollment,
    );
  }

  return false;
}