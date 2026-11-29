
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

  // NEW: Retrieve subject suggestions and their class/programme mappings.
  subjects: {
    orderBy: { sequence: "asc" as const },
    include: {
      classMappings: {
        include: {
          academicClass: {
            select: {
              code: true,
            },
          },
          program: {
            select: {
              code: true,
            },
          },
        },
      },
    },
  },
} as const;

/**
 * Normalize template programmes and subjects for frontend consumption.
 *
 * Programme mappings:
 * programs: [{ name, code, classCodes: [] }]
 *
 * Subject mappings:
 * subjects: [{
 *   name,
 *   code,
 *   classMappings: [{
 *     classCode,
 *     programCode,
 *     isCompulsory
 *   }]
 * }]
 */
function serializeTemplate<
  T extends {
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

    subjects: Array<{
      id: string;
      name: string;
      code: string;
      description: string | null;
      isCompulsory: boolean;
      sequence: number;
      classMappings: Array<{
        isCompulsory: boolean;
        academicClass: {
          code: string;
        };
        program: {
          code: string;
        } | null;
      }>;
    }>;
  }
>(template: T) {
  return {
    ...template,

    // Preserve existing programme serialization.
    programs: template.programs.map((program) => ({
      id: program.id,
      name: program.name,
      code: program.code,
      sequence: program.sequence,

      classCodes: program.programClasses.map(
        (mapping) => mapping.academicClass.code,
      ),
    })),

    // NEW: Serialize subject allocations.
    subjects: template.subjects.map((subject) => ({
      id: subject.id,
      name: subject.name,
      code: subject.code,
      description: subject.description,
      isCompulsory: subject.isCompulsory,
      sequence: subject.sequence,

      classMappings: subject.classMappings.map((mapping) => ({
        ...mapping,

        classCode: mapping.academicClass.code,
        programCode: mapping.program?.code ?? null,
      })),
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

    // Preserve existing programme creation.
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
