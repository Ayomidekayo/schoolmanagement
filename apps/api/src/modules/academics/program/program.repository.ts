import { prisma } from "../../../database/prisma.js";
import { CreateProgramInput, ProgramListQuery, UpdateProgramInput } from "./program.schema.js";


const programCountSelect = {
  enrollments: true,
  programClasses: {
    where: { isActive: true },
  },
};

export async function findById(schoolId: string, programId: string) {
  return prisma.program.findFirst({
    where: {
      id: programId,
      schoolId,
      isDeleted: false,
    },
    include: {
      programClasses: {
        where: {
          isActive: true,
          academicClass: {
            schoolId,
            isActive: true,
            isDeleted: false,
          },
        },
        select: {
          id: true,
          classId: true,
          isActive: true,
          academicClass: {
            select: {
              id: true,
              name: true,
              code: true,
              level: {
                select: { id: true, name: true, code: true },
              },
            },
          },
        },
        orderBy: [
          { academicClass: { level: { sequence: "asc" } } },
          { academicClass: { sequence: "asc" } },
          { academicClass: { name: "asc" } },
        ],
      },
      _count: {
        select: programCountSelect,
      },
    },
  });
}

export async function findByCode(schoolId: string, code: string) {
  // Include soft-deleted records too: the database school/code unique key
  // still reserves their code, so creating another row would fail.
  return prisma.program.findFirst({
    where: { schoolId, code: code.trim().toUpperCase() },
  });
}

export async function findMany(schoolId: string, query: ProgramListQuery) {
  const { search, isActive, page, limit } = query;
  const where = {
    schoolId,
    isDeleted: false,
    ...(isActive !== undefined ? { isActive } : {}),
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" as const } },
            { code: { contains: search, mode: "insensitive" as const } },
            { description: { contains: search, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const skip = (page - 1) * limit;
  const [programs, total] = await prisma.$transaction([
    prisma.program.findMany({
      where,
      skip,
      take: limit,
      orderBy: { name: "asc" },
      include: {
        programClasses: {
          where: {
            isActive: true,
            academicClass: {
              schoolId,
              isActive: true,
              isDeleted: false,
            },
          },
          select: {
            id: true,
            classId: true,
            isActive: true,
            academicClass: {
              select: {
                id: true,
                name: true,
                code: true,
                level: {
                  select: {
                    id: true,
                    name: true,
                    code: true,
                  },
                },
              },
            },
          },
          orderBy: [
            { academicClass: { level: { sequence: "asc" } } },
            { academicClass: { sequence: "asc" } },
            { academicClass: { name: "asc" } },
          ],
        },
        _count: {
          select: programCountSelect,
        },
      },
    }),
    prisma.program.count({ where }),
  ]);

  return {
    programs,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function create(schoolId: string, input: CreateProgramInput) {
  return prisma.program.create({
    data: {
      schoolId,
      name: input.name.trim(),
      code: input.code.trim().toUpperCase(),
      description: input.description?.trim() || null,
    },
    include: { _count: { select: programCountSelect } },
  });
}

export async function update(
  schoolId: string,
  programId: string,
  input: UpdateProgramInput,
) {
  const result = await prisma.program.updateMany({
    where: { id: programId, schoolId, isDeleted: false },
    data: {
      ...input,
      ...(input.name !== undefined ? { name: input.name.trim() } : {}),
      ...(input.code !== undefined ? { code: input.code.trim().toUpperCase() } : {}),
    },
  });

  if (result.count === 0) return null;
  return findById(schoolId, programId);
}

export async function deactivate(schoolId: string, programId: string) {
  const result = await prisma.program.updateMany({
    where: { id: programId, schoolId, isDeleted: false },
    data: { isActive: false },
  });
  return result.count > 0;
}

/**
 * Returns active school-owned programmes mapped to a class.
 *
 * Program availability is controlled by SchoolConfiguration. Fail closed:
 * if the configuration is missing or Programs are disabled, no programme
 * options are returned to class-subject, enrollment, or other pickers.
 */
export async function findProgramsForClass(
  schoolId: string,
  classId: string,
) {
  const configuration = await prisma.schoolConfiguration.findUnique({
    where: { schoolId },
    select: { programEnabled: true },
  });

  if (configuration?.programEnabled !== true) {
    return [];
  }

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
        },
      },
    },
    orderBy: {
      program: {
        name: "asc",
      },
    },
  });

  return mappings.map((mapping) => mapping.program);
}

/**
 * Replace a programme's class coverage.
 * Removed mappings are deactivated, not deleted, so historical placements
 * remain understandable.
 */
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
      throw new Error(
        "One or more selected classes are invalid, inactive, or do not belong to this school",
      );
    }

    if (!program) {
      throw new Error("Department not found or inactive");
    }

    // Retain mapping history. Removed class mappings are deactivated, not deleted.
    await tx.programClass.updateMany({
      where: uniqueClassIds.length
        ? {
            schoolId,
            programId,
            classId: { notIn: uniqueClassIds },
          }
        : {
            schoolId,
            programId,
          },
      data: { isActive: false },
    });

    for (const classId of uniqueClassIds) {
      await tx.programClass.upsert({
        where: {
          programId_classId: {
            programId,
            classId,
          },
        },
        update: { isActive: true },
        create: {
          schoolId,
          programId,
          classId,
          isActive: true,
        },
      });
    }

    return tx.programClass.findMany({
      where: {
        schoolId,
        programId,
        isActive: true,
        academicClass: {
          isActive: true,
          isDeleted: false,
        },
      },
      include: {
        academicClass: {
          select: {
            id: true,
            name: true,
            code: true,
            level: {
              select: {
                id: true,
                name: true,
                code: true,
              },
            },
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
