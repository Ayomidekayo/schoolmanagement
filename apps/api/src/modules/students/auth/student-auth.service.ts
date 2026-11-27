import { prisma } from "../../../database/prisma.js";



export async function resolveAuthenticatedStudent(
  userId: string,
  schoolId: string,
) {
  const student = await prisma.student.findFirst({
    where: {
      userId,
      schoolId,
      status: "ACTIVE",
    },
  });

  if (!student) {
    throw new Error(
      "Authenticated user is not an active student in this school",
    );
  }

  return student;
}