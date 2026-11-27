/**
 * Merge this function into the existing program-class.repository.ts.
 * Retain the existing replaceProgramClasses() implementation in that file.
 */
import { prisma } from "../../../database/prisma.js";

export async function findProgramsForClass(
  schoolId: string,
  classId: string,
) {
  const configuration = await prisma.schoolConfiguration.findFirst({
    where: { schoolId, isDeleted: false },
    select: { programEnabled: true },
  });

  if (!configuration?.programEnabled) return [];

  const mappings = await prisma.programClass.findMany({
    where: {
      schoolId,
      classId,
      isActive: true,
      program: {
        schoolId,
        isActive: true,
        isDeleted: false,
      },
      academicClass: {
        schoolId,
        isActive: true,
        isDeleted: false,
      },
    },
    select: {
      program: {
        select: {
          id: true,
          name: true,
          code: true,
          description: true,
          isActive: true,
        },
      },
    },
    orderBy: { program: { name: "asc" } },
  });

  return mappings.map((mapping) => mapping.program);
}
