import { prisma } from "../../../database/prisma.js";

/** Active school-owned programmes which are available for the selected class. */
export async function findProgramsForClass(schoolId: string, classId: string) {
  const mappings = await prisma.programClass.findMany({
    where: {
      schoolId,
      classId,
      isActive: true,
      program: { schoolId, isActive: true, isDeleted: false },
      academicClass: { schoolId, isActive: true, isDeleted: false },
    },
    select: {
      program: {
        select: { id: true, name: true, code: true, description: true },
      },
    },
    orderBy: { program: { name: "asc" } },
  });
  return mappings.map((mapping) => mapping.program);
}

/**
 * Replace a programme's class coverage. Removed mappings are deactivated,
 * not deleted, so historical placements remain understandable.
 */
// export async function replaceProgramClasses(
//   schoolId: string,
//   programId: string,
//   classIds: string[],
// ) {
//   return prisma.$transaction(async (tx) => {
//     const uniqueClassIds = [...new Set(classIds)];
//     const classes = await tx.academicClass.findMany({
//       where: {
//         schoolId,
//         id: { in: uniqueClassIds },
//         isDeleted: false,
//       },
//       select: { id: true },
//     });
//     if (classes.length !== uniqueClassIds.length) {
//       throw new Error("One or more selected classes are invalid for this school");
//     }

//     const program = await tx.program.findFirst({
//       where: { id: programId, schoolId, isDeleted: false },
//       select: { id: true },
//     });
//     if (!program) throw new Error("Department not found");

//     await tx.programClass.updateMany({
//       where: uniqueClassIds.length
//         ? { schoolId, programId, classId: { notIn: uniqueClassIds } }
//         : { schoolId, programId },
//       data: { isActive: false },
//     });

//     for (const classId of uniqueClassIds) {
//       await tx.programClass.upsert({
//         where: { programId_classId: { programId, classId } },
//         update: { isActive: true },
//         create: { schoolId, programId, classId, isActive: true },
//       });
//     }

//     return tx.programClass.findMany({
//       where: { schoolId, programId, isActive: true },
//       include: {
//         academicClass: {
//           select: { id: true, name: true, code: true, level: { select: { name: true } } },
//         },
//       },
//     });
//   });
// }


/*
 * Add these functions to the existing program.service.ts and
 * program.controller.ts. Do not replace the existing CRUD handlers.
 */


// ---- program.routes.ts additions ----
// Import getProgramsForClassController from program.controller.ts,
// then add this route to the existing authenticated router.
// Put it before the generic "/:id" route.





export async function replaceProgramClasses(
  schoolId: string,
  programId: string,
  classIds: string[],
) {
  return prisma.$transaction(async (tx) => {
    const uniqueClassIds = [...new Set(classIds)];

    const [classes, program] = await Promise.all([
      tx.academicClass.findMany({
        where: {
          schoolId,
          id: { in: uniqueClassIds },
          isActive: true,
          isDeleted: false,
        },
        select: { id: true },
      }),
      tx.program.findFirst({
        where: {
          id: programId,
          schoolId,
          isActive: true,
          isDeleted: false,
        },
        select: { id: true },
      }),
    ]);

    if (classes.length !== uniqueClassIds.length) {
      throw new Error("One or more selected classes are invalid, inactive, or do not belong to this school");
    }
    if (!program) throw new Error("Department not found or inactive");

    // Retain mapping history. Removed class mappings are deactivated, not deleted.
    await tx.programClass.updateMany({
      where: uniqueClassIds.length
        ? { schoolId, programId, classId: { notIn: uniqueClassIds } }
        : { schoolId, programId },
      data: { isActive: false },
    });

    for (const classId of uniqueClassIds) {
      await tx.programClass.upsert({
        where: { programId_classId: { programId, classId } },
        update: { isActive: true },
        create: { schoolId, programId, classId, isActive: true },
      });
    }

    return tx.programClass.findMany({
      where: {
        schoolId,
        programId,
        isActive: true,
        academicClass: { isActive: true, isDeleted: false },
      },
      include: {
        academicClass: {
          select: {
            id: true,
            name: true,
            code: true,
            level: { select: { id: true, name: true, code: true } },
          },
        },
      },
      orderBy: [
        { academicClass: { level: { sequence: "asc" } } },
        { academicClass: { sequence: "asc" } },
        { academicClass: { name: "asc" } },
      ],
    });
  });
}