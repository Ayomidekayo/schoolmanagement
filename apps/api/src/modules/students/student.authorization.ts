import { prisma } from "../../database/prisma.js";

export async function canViewStudent(
  schoolId: string,
  userId: string,
  studentId: string,
  roles: string[]
) {
  // School administrators can view students
  if (
    roles.includes("ADMIN") ||
    roles.includes("SCHOOL_ADMIN")
  ) {
    return true;
  }

  // Student can view their own record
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

  // Parent can view their child
  if (roles.includes("PARENT")) {
    const parent =
      await prisma.parent.findFirst({
        where: {
          schoolId,
          userId,
          isActive: true,
        },
        select: {
          id: true,
        },
      });

    if (!parent) {
      return false;
    }

    const relationship =
      await prisma.studentParent.findFirst({
        where: {
          studentId,
          parentId: parent.id,
        },
        select: {
          id: true,
        },
      });

    return Boolean(relationship);
  }

  return false;
}