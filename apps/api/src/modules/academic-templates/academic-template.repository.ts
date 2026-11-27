import { prisma } from "../../database/prisma.js";

import type {
  AcademicTemplateFilters,
  CreateAcademicTemplateInput,
} from "./academic-template.types.js";

const academicTemplateInclude = {
  levels: {
    orderBy: { sequence: "asc" as const },
    include: {
      classes: {
        orderBy: { sequence: "asc" as const },
        include: {
          sections: {
            orderBy: { sequence: "asc" as const },
          },
          programs: {
            include: {
              program: {
                select: {
                  id: true,
                  name: true,
                  code: true,
                  sequence: true,
                },
              },
            },
          },
        },
      },
    },
  },

  terms: {
    orderBy: { sequence: "asc" as const },
  },

  programs: {
    orderBy: { sequence: "asc" as const },
    include: {
      programClasses: {
        include: {
          academicClass: {
            select: {
              id: true,
              name: true,
              code: true,
              sequence: true,
              levelId: true,
            },
          },
        },
      },
    },
  },
} as const;

/**
 * Normalize template Program mappings for frontend consumption.
 *
 * The frontend expects:
 * programs: [{ name, code, classCodes: [] }]
 *
 * The database stores:
 * programClasses -> academicClass -> code
 */
function serializeTemplate<T extends {
  programs: Array<{
    id: string;
    name: string;
    code: string;
    sequence: number;
    programClasses: Array<{
      academicClass: {
        code: string;
      };
    }>;
  }>;
}>(template: T) {
  return {
    ...template,

    programs: template.programs.map((program) => ({
      id: program.id,
      name: program.name,
      code: program.code,
      sequence: program.sequence,

      classCodes: program.programClasses.map(
        (mapping) => mapping.academicClass.code,
      ),
    })),
  };
}

/**
 * GET ACTIVE TEMPLATES
 *
 * Only returns templates compatible with the supplied
 * school type and education system.
 */
export async function findActiveTemplates(
  filters: AcademicTemplateFilters = {},
) {
  const templates = await prisma.academicTemplate.findMany({
    where: {
      isActive: true,

      ...(filters.schoolType
        ? {
            supportedSchoolTypes: {
              has: filters.schoolType,
            },
          }
        : {}),

      ...(filters.educationSystem
        ? {
            supportedEducationSystems: {
              has: filters.educationSystem,
            },
          }
        : {}),
    },

    include: academicTemplateInclude,

    orderBy: {
      name: "asc",
    },
  });

  return templates.map(serializeTemplate);
}

/**
 * GET TEMPLATE BY CODE
 */
export async function findByCode(code: string) {
  const template = await prisma.academicTemplate.findUnique({
    where: { code },
    include: academicTemplateInclude,
  });

  return template ? serializeTemplate(template) : null;
}

/**
 * CREATE ACADEMIC TEMPLATE
 */
export async function create(data: CreateAcademicTemplateInput) {
  return prisma.$transaction(async (tx) => {
    const template = await tx.academicTemplate.create({
      data: {
        name: data.name.trim(),
        code: data.code,
        description: data.description?.trim() || null,

        supportedSchoolTypes: data.supportedSchoolTypes,

        supportedEducationSystems: data.supportedEducationSystems,

        supportedCurriculumTypes:
          data.supportedCurriculumTypes ?? [],
      },
    });

    const templateClassIdsByCode = new Map<string, string>();

    for (const levelData of data.levels) {
      const level = await tx.academicTemplateLevel.create({
        data: {
          templateId: template.id,
          name: levelData.name.trim(),
          code: levelData.code,
          sequence: levelData.sequence,
        },
      });

      for (const classData of levelData.classes) {
        const academicClass = await tx.academicTemplateClass.create({
          data: {
            templateId: template.id,
            levelId: level.id,
            name: classData.name.trim(),
            code: classData.code,
            sequence: classData.sequence,
          },
        });

        templateClassIdsByCode.set(
          academicClass.code,
          academicClass.id,
        );

        if (classData.sections.length > 0) {
          await tx.academicTemplateSection.createMany({
            data: classData.sections.map((section) => ({
              templateClassId: academicClass.id,
              name: section.name.trim(),
              code: section.code,
              sequence: section.sequence,
            })),
          });
        }
      }
    }

    if (data.terms.length > 0) {
      await tx.academicTemplateTerm.createMany({
        data: data.terms.map((term) => ({
          templateId: template.id,
          name: term.name.trim(),
          code: term.code,
          sequence: term.sequence,
        })),
      });
    }

    for (const programData of data.programs ?? []) {
      const classIds = programData.classCodes.map((classCode) => {
        const classId = templateClassIdsByCode.get(
          classCode.trim().toUpperCase(),
        );

        if (!classId) {
          throw new Error(
            `Unknown template class code: ${classCode}`,
          );
        }

        return classId;
      });

      const program = await tx.academicTemplateProgram.create({
        data: {
          templateId: template.id,
          name: programData.name.trim(),
          code: programData.code.trim().toUpperCase(),
          sequence: programData.sequence,
        },
      });

      await tx.academicTemplateProgramClass.createMany({
        data: classIds.map((classId) => ({
          templateId: template.id,
          programId: program.id,
          classId,
        })),
      });
    }

    const createdTemplate = await tx.academicTemplate.findUniqueOrThrow({
      where: {
        id: template.id,
      },
      include: academicTemplateInclude,
    });

    return serializeTemplate(createdTemplate);
  });
}