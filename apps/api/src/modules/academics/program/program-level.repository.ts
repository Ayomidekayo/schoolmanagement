import { prisma } from "../../../database/prisma.js";

/** Returns only active departments/programmes configured for this school's level. */
export async function findProgramsForLevel(schoolId: string, levelId: string) {
  return prisma.programLevel.findMany({
    where: {
      schoolId,
      levelId,
      isActive: true,
      program: { schoolId, isActive: true, isDeleted: false },
      level: { schoolId, isActive: true, isDeleted: false },
    },
    select: {
      program: {
        select: { id: true, name: true, code: true, description: true },
      },
    },
    orderBy: { program: { name: "asc" } },
  }).then((rows) => rows.map((row) => row.program));
}

/**
 * Replaces a programme's level coverage safely. Call from an authenticated,
 * school-scoped service after validating the programme and all level IDs.
 * A removed level is deactivated rather than deleted, preserving historical
 * mappings and making later re-enablement possible.
 */
export async function replaceProgramLevels(
  schoolId: string,
  programId: string,
  levelIds: string[],
) {
  return prisma.$transaction(async (tx) => {
    const uniqueLevelIds = [...new Set(levelIds)];
    const levels = await tx.level.findMany({
      where: {
        schoolId,
        id: { in: uniqueLevelIds },
        isDeleted: false,
      },
      select: { id: true },
    });
    if (levels.length !== uniqueLevelIds.length) {
      throw new Error("One or more selected levels are invalid for this school");
    }

    const program = await tx.program.findFirst({
      where: { id: programId, schoolId, isDeleted: false },
      select: { id: true },
    });
    if (!program) throw new Error("Department not found");

    await tx.programLevel.updateMany({
      where: uniqueLevelIds.length
        ? { schoolId, programId, levelId: { notIn: uniqueLevelIds } }
        : { schoolId, programId },
      data: { isActive: false },
    });

    for (const levelId of uniqueLevelIds) {
      await tx.programLevel.upsert({
        where: { programId_levelId: { programId, levelId } },
        update: { isActive: true },
        create: { schoolId, programId, levelId, isActive: true },
      });
    }

    return tx.programLevel.findMany({
      where: { schoolId, programId, isActive: true },
      include: { level: { select: { id: true, name: true, code: true } } },
      orderBy: { level: { sequence: "asc" } },
    });
  });
}
