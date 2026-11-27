import { prisma } from "../apps/api/src/database/prisma.js";


type SeedSection = readonly [name: string, code: string];
type SeedClass = {
  name: string;
  code: string;
  sequence: number;
  sections: readonly SeedSection[];
};
type SeedLevel = {
  name: string;
  code: string;
  sequence: number;
  classes: readonly SeedClass[];
};
type SeedProgram = {
  name: string;
  code: string;
  sequence: number;
  classCodes: readonly string[];
};
type SeedSchoolType =
  | "EARLY_YEARS"
  | "PRIMARY"
  | "SECONDARY"
  | "NURSERY_PRIMARY"
  | "PRIMARY_SECONDARY"
  | "NURSERY_PRIMARY_SECONDARY"
  | "OTHER";

type SeedEducationSystem =
  | "NIGERIAN"
  | "BRITISH"
  | "AMERICAN"
  | "OTHER";

type SeedTemplate = {
  name: string;
  code: string;
  description: string;
  educationSystem: SeedEducationSystem;
  levels: readonly SeedLevel[];
  terms: readonly (readonly [name: string, code: string])[];
  programs: readonly SeedProgram[];
};

const standardSections: readonly SeedSection[] = [
  ["A", "A"],
  ["B", "B"],
  ["C", "C"],
];

function classRows(
  rows: ReadonlyArray<readonly [name: string, code: string]>,
): SeedClass[] {
  return rows.map(([name, code], index) => ({
    name,
    code,
    sequence: index + 1,
    sections: standardSections,
  }));
}

/**
 * Infer the school phases represented by a template's hierarchy.
 *
 * Supports both the current staged hierarchy (EARLY_YEARS, PRIMARY,
 * SECONDARY, etc.) and older flat hierarchies where grade codes were stored
 * directly as level codes (NUR_1, PRI_1, JSS_1, SS_1, YEAR_1, GRADE_1).
 */
function inferSupportedSchoolTypes(
  levels: ReadonlyArray<{
    code: string;
    classes: ReadonlyArray<{ code: string }>;
  }>,
): SeedSchoolType[] {
  const codes = new Set(
    levels.flatMap((level) => [
      level.code.trim().toUpperCase(),
      ...level.classes.map((academicClass) =>
        academicClass.code.trim().toUpperCase(),
      ),
    ]),
  );

  const hasEarlyYears =
    codes.has("EARLY_YEARS") ||
    codes.has("EARLY_LEARNING") ||
    codes.has("NURSERY") ||
    codes.has("RECEPTION") ||
    codes.has("PRE_K") ||
    codes.has("K") ||
    [...codes].some((code) => /^NUR_/.test(code));

  const hasPrimary =
    codes.has("PRIMARY") ||
    codes.has("ELEMENTARY") ||
    [...codes].some(
      (code) =>
        /^PRI_/.test(code) ||
        /^YEAR_[1-6]$/.test(code) ||
        /^GRADE_[1-5]$/.test(code),
    );

  const hasSecondary =
    codes.has("JUNIOR_SECONDARY") ||
    codes.has("SENIOR_SECONDARY") ||
    codes.has("SECONDARY") ||
    codes.has("MIDDLE") ||
    codes.has("HIGH") ||
    [...codes].some(
      (code) =>
        /^JSS_/.test(code) ||
        /^SS_/.test(code) ||
        /^YEAR_(?:[7-9]|1[0-3])$/.test(code) ||
        /^GRADE_(?:[6-9]|1[0-2])$/.test(code),
    );

  if (hasEarlyYears && hasPrimary && hasSecondary) {
    return ["NURSERY_PRIMARY_SECONDARY"];
  }

  if (hasEarlyYears && hasPrimary) {
    return ["NURSERY_PRIMARY"];
  }

  if (hasPrimary && hasSecondary) {
    return ["PRIMARY_SECONDARY"];
  }

  if (hasEarlyYears) {
    return ["EARLY_YEARS"];
  }

  if (hasPrimary) {
    return ["PRIMARY"];
  }

  if (hasSecondary) {
    return ["SECONDARY"];
  }

  return ["OTHER"];
}

const nigerianPrograms: readonly SeedProgram[] = [
  {
    name: "Science",
    code: "SCIENCE",
    sequence: 1,
    classCodes: ["SS_1", "SS_2", "SS_3"],
  },
  {
    name: "Commercial",
    code: "COMMERCIAL",
    sequence: 2,
    classCodes: ["SS_1", "SS_2", "SS_3"],
  },
  {
    name: "Arts",
    code: "ARTS",
    sequence: 3,
    classCodes: ["SS_1", "SS_2", "SS_3"],
  },
];

const britishPrograms: readonly SeedProgram[] = [
  {
    name: "Science",
    code: "SCIENCE",
    sequence: 1,
    classCodes: [
      "YEAR_7",
      "YEAR_8",
      "YEAR_9",
      "YEAR_10",
      "YEAR_11",
      "YEAR_12",
      "YEAR_13",
    ],
  },
  {
    name: "Humanities",
    code: "HUMANITIES",
    sequence: 2,
    classCodes: [
      "YEAR_7",
      "YEAR_8",
      "YEAR_9",
      "YEAR_10",
      "YEAR_11",
      "YEAR_12",
      "YEAR_13",
    ],
  },
  {
    name: "Languages",
    code: "LANGUAGES",
    sequence: 3,
    classCodes: [
      "YEAR_7",
      "YEAR_8",
      "YEAR_9",
      "YEAR_10",
      "YEAR_11",
      "YEAR_12",
      "YEAR_13",
    ],
  },
  {
    name: "Business",
    code: "BUSINESS",
    sequence: 4,
    classCodes: [
      "YEAR_7",
      "YEAR_8",
      "YEAR_9",
      "YEAR_10",
      "YEAR_11",
      "YEAR_12",
      "YEAR_13",
    ],
  },
  {
    name: "Creative Arts",
    code: "CREATIVE_ARTS",
    sequence: 5,
    classCodes: [
      "YEAR_7",
      "YEAR_8",
      "YEAR_9",
      "YEAR_10",
      "YEAR_11",
      "YEAR_12",
      "YEAR_13",
    ],
  },
];

// England Starter currently contains Nursery/Reception and Years 1-11.
// Keep its programme mappings within the classes that actually exist in that
// template; the full British template separately includes Years 1-13.
const englandStarterPrograms: readonly SeedProgram[] = [
  {
    name: "Science",
    code: "SCIENCE",
    sequence: 1,
    classCodes: ["YEAR_7", "YEAR_8", "YEAR_9", "YEAR_10", "YEAR_11"],
  },
  {
    name: "Humanities",
    code: "HUMANITIES",
    sequence: 2,
    classCodes: ["YEAR_7", "YEAR_8", "YEAR_9", "YEAR_10", "YEAR_11"],
  },
  {
    name: "Languages",
    code: "LANGUAGES",
    sequence: 3,
    classCodes: ["YEAR_7", "YEAR_8", "YEAR_9", "YEAR_10", "YEAR_11"],
  },
  {
    name: "Business",
    code: "BUSINESS",
    sequence: 4,
    classCodes: ["YEAR_7", "YEAR_8", "YEAR_9", "YEAR_10", "YEAR_11"],
  },
  {
    name: "Creative Arts",
    code: "CREATIVE_ARTS",
    sequence: 5,
    classCodes: ["YEAR_7", "YEAR_8", "YEAR_9", "YEAR_10", "YEAR_11"],
  },
];

const americanPrograms: readonly SeedProgram[] = [
  {
    name: "STEM",
    code: "STEM",
    sequence: 1,
    classCodes: ["GRADE_9", "GRADE_10", "GRADE_11", "GRADE_12"],
  },
  {
    name: "Humanities",
    code: "HUMANITIES",
    sequence: 2,
    classCodes: ["GRADE_9", "GRADE_10", "GRADE_11", "GRADE_12"],
  },
  {
    name: "Business",
    code: "BUSINESS",
    sequence: 3,
    classCodes: ["GRADE_9", "GRADE_10", "GRADE_11", "GRADE_12"],
  },
  {
    name: "Fine Arts",
    code: "FINE_ARTS",
    sequence: 4,
    classCodes: ["GRADE_9", "GRADE_10", "GRADE_11", "GRADE_12"],
  },
];

const templates: SeedTemplate[] = [
  {
    name: "Nigerian Standard",
    code: "NIGERIAN_STANDARD",
    description:
      "Common Nigerian nursery, primary, junior secondary and senior secondary structure.",
    educationSystem: "NIGERIAN",
    levels: [
      {
        name: "Early Years",
        code: "EARLY_YEARS",
        sequence: 1,
        classes: classRows([
          ["Nursery 1", "NUR_1"],
          ["Nursery 2", "NUR_2"],
          ["Nursery 3", "NUR_3"],
        ]),
      },
      {
        name: "Primary",
        code: "PRIMARY",
        sequence: 2,
        classes: classRows([
          ["Primary 1", "PRI_1"],
          ["Primary 2", "PRI_2"],
          ["Primary 3", "PRI_3"],
          ["Primary 4", "PRI_4"],
          ["Primary 5", "PRI_5"],
          ["Primary 6", "PRI_6"],
        ]),
      },
      {
        name: "Junior Secondary",
        code: "JUNIOR_SECONDARY",
        sequence: 3,
        classes: classRows([
          ["JSS 1", "JSS_1"],
          ["JSS 2", "JSS_2"],
          ["JSS 3", "JSS_3"],
        ]),
      },
      {
        name: "Senior Secondary",
        code: "SENIOR_SECONDARY",
        sequence: 4,
        classes: classRows([
          ["SS 1", "SS_1"],
          ["SS 2", "SS_2"],
          ["SS 3", "SS_3"],
        ]),
      },
    ],
    terms: [
      ["First Term", "FIRST_TERM"],
      ["Second Term", "SECOND_TERM"],
      ["Third Term", "THIRD_TERM"],
    ],
    programs: nigerianPrograms,
  },
  {
    name: "British",
    code: "BRITISH",
    description:
      "Year-based academic structure commonly used by British-style schools.",
    educationSystem: "BRITISH",
    levels: [
      {
        name: "Early Years",
        code: "EARLY_YEARS",
        sequence: 1,
        classes: classRows([
          ["Nursery", "NURSERY"],
          ["Reception", "RECEPTION"],
        ]),
      },
      {
        name: "Primary",
        code: "PRIMARY",
        sequence: 2,
        classes: classRows([
          ["Year 1", "YEAR_1"],
          ["Year 2", "YEAR_2"],
          ["Year 3", "YEAR_3"],
          ["Year 4", "YEAR_4"],
          ["Year 5", "YEAR_5"],
          ["Year 6", "YEAR_6"],
        ]),
      },
      {
        name: "Secondary",
        code: "SECONDARY",
        sequence: 3,
        classes: classRows([
          ["Year 7", "YEAR_7"],
          ["Year 8", "YEAR_8"],
          ["Year 9", "YEAR_9"],
          ["Year 10", "YEAR_10"],
          ["Year 11", "YEAR_11"],
          ["Year 12", "YEAR_12"],
          ["Year 13", "YEAR_13"],
        ]),
      },
    ],
    terms: [
      ["Term 1", "TERM_1"],
      ["Term 2", "TERM_2"],
      ["Term 3", "TERM_3"],
    ],
    programs: britishPrograms,
  },
  {
    name: "American",
    code: "AMERICAN",
    description:
      "Grade-based academic structure commonly used by American-style schools.",
    educationSystem: "AMERICAN",
    levels: [
      {
        name: "Early Learning",
        code: "EARLY_LEARNING",
        sequence: 1,
        classes: classRows([
          ["Pre-Kindergarten", "PRE_K"],
          ["Kindergarten", "K"],
        ]),
      },
      {
        name: "Elementary School",
        code: "ELEMENTARY",
        sequence: 2,
        classes: classRows([
          ["Grade 1", "GRADE_1"],
          ["Grade 2", "GRADE_2"],
          ["Grade 3", "GRADE_3"],
          ["Grade 4", "GRADE_4"],
          ["Grade 5", "GRADE_5"],
        ]),
      },
      {
        name: "Middle School",
        code: "MIDDLE",
        sequence: 3,
        classes: classRows([
          ["Grade 6", "GRADE_6"],
          ["Grade 7", "GRADE_7"],
          ["Grade 8", "GRADE_8"],
        ]),
      },
      {
        name: "High School",
        code: "HIGH",
        sequence: 4,
        classes: classRows([
          ["Grade 9", "GRADE_9"],
          ["Grade 10", "GRADE_10"],
          ["Grade 11", "GRADE_11"],
          ["Grade 12", "GRADE_12"],
        ]),
      },
    ],
    terms: [
      ["Term 1", "TERM_1"],
      ["Term 2", "TERM_2"],
      ["Term 3", "TERM_3"],
    ],
    programs: americanPrograms,
  },
];


/**
 * Build focused templates from each canonical curriculum.
 *
 * A school that offers only primary education should not have to select a
 * nursery-to-secondary template and provision stages it does not operate.
 * These variants reuse the canonical class/term/program definitions so the
 * curricula remain consistent across the full and focused templates.
 */
const phaseDefinitions = [
  {
    codeSuffix: "EARLY_YEARS_ONLY",
    title: "Early Years Only",
    stageCodes: ["EARLY_YEARS", "EARLY_LEARNING"],
  },
  {
    codeSuffix: "PRIMARY_ONLY",
    title: "Primary Only",
    stageCodes: ["PRIMARY", "ELEMENTARY"],
  },
  {
    codeSuffix: "SECONDARY_ONLY",
    title: "Secondary Only",
    stageCodes: [
      "JUNIOR_SECONDARY",
      "SENIOR_SECONDARY",
      "SECONDARY",
      "MIDDLE",
      "HIGH",
    ],
  },
  {
    codeSuffix: "NURSERY_PRIMARY",
    title: "Nursery and Primary",
    stageCodes: [
      "EARLY_YEARS",
      "EARLY_LEARNING",
      "PRIMARY",
      "ELEMENTARY",
    ],
  },
  {
    codeSuffix: "PRIMARY_SECONDARY",
    title: "Primary and Secondary",
    stageCodes: [
      "PRIMARY",
      "ELEMENTARY",
      "JUNIOR_SECONDARY",
      "SENIOR_SECONDARY",
      "SECONDARY",
      "MIDDLE",
      "HIGH",
    ],
  },
] as const;

const phaseSpecificTemplates: SeedTemplate[] = templates.flatMap(
  (baseTemplate) =>
    phaseDefinitions.flatMap((definition) => {
      const acceptedStageCodes = new Set<string>(definition.stageCodes);

      const selectedLevels = baseTemplate.levels
        .filter((level) => acceptedStageCodes.has(level.code))
        .map((level, index) => ({
          ...level,
          sequence: index + 1,
        }));

      // Do not create an empty or incomplete template for a curriculum
      // that does not contain the requested phase.
      if (selectedLevels.length === 0) {
        return [];
      }

      const availableClassCodes = new Set(
        selectedLevels.flatMap((level) =>
          level.classes.map((academicClass) => academicClass.code),
        ),
      );

      // Keep only programme suggestions whose classes exist in this
      // focused template. Primary-only and Early-Years-only templates
      // therefore do not inherit secondary subject pathways.
      const selectedPrograms: SeedProgram[] = baseTemplate.programs
        .map((program) => ({
          ...program,
          classCodes: program.classCodes.filter((classCode) =>
            availableClassCodes.has(classCode),
          ),
        }))
        .filter((program) => program.classCodes.length > 0);

      return [
        {
          name: `${baseTemplate.name} — ${definition.title}`,
          code: `${baseTemplate.code}_${definition.codeSuffix}`,
          description: `${baseTemplate.description} Focused structure for ${definition.title.toLowerCase()} schools.`,
          educationSystem: baseTemplate.educationSystem,
          levels: selectedLevels,
          terms: baseTemplate.terms,
          programs: selectedPrograms,
        },
      ];
    }),
);

/**
 * "OTHER" school types and education systems are intentionally not assigned
 * an invented generic curriculum. Platform administrators can create those
 * school-specific templates through the academic-template administration UI.
 */
const allTemplates: SeedTemplate[] = [
  ...templates,
  ...phaseSpecificTemplates,
];

/**
 * Creates or updates the global template program catalogue and replaces its
 * default class mappings with the exact mappings defined by this seed.
 * This is intentionally limited to global template data; it does not touch
 * any school's own Program or ProgramClass records.
 */
async function syncTemplatePrograms(
  templateId: string,
  classIdsByCode: Map<string, string>,
  programs: readonly SeedProgram[],
) {
  const programCodes = new Set<string>();

  for (const programData of programs) {
    if (programCodes.has(programData.code)) {
      throw new Error(
        `Duplicate program code ${programData.code} in template ${templateId}.`,
      );
    }
    programCodes.add(programData.code);

    const classCodeSet = new Set(programData.classCodes);
    if (classCodeSet.size !== programData.classCodes.length) {
      throw new Error(
        `Duplicate class code in the ${programData.code} mapping.`,
      );
    }

    // Resolve and validate all class codes before changing this program's mappings.
    const classIds = programData.classCodes.map((classCode) => {
      const classId = classIdsByCode.get(classCode);

      if (!classId) {
        throw new Error(
          `Missing template class ${classCode} while seeding ${programData.code}.`,
        );
      }

      return classId;
    });

    const program = await prisma.academicTemplateProgram.upsert({
      where: {
        templateId_code: {
          templateId,
          code: programData.code,
        },
      },
      update: {
        name: programData.name,
        sequence: programData.sequence,
      },
      create: {
        templateId,
        name: programData.name,
        code: programData.code,
        sequence: programData.sequence,
      },
      select: { id: true },
    });

    await prisma.academicTemplateProgramClass.deleteMany({
      where: { programId: program.id },
    });

    if (classIds.length > 0) {
      await prisma.academicTemplateProgramClass.createMany({
        data: classIds.map((classId) => ({
          templateId,
          programId: program.id,
          classId,
        })),
      });
    }
  }
}

/**
 * Adds the same default programmes to a starter template that already exists
 * in the database but is not rebuilt by the canonical templates array above.
 * Existing levels/classes/sections are read-only in this helper.
 */
async function seedExistingTemplatePrograms(
  templateCode: string,
  programs: readonly SeedProgram[],
  educationSystem: SeedEducationSystem,
) {
  const template = await prisma.academicTemplate.findUnique({
    where: { code: templateCode },
    select: {
      id: true,
      levels: {
        select: {
          code: true,
          classes: {
            select: {
              id: true,
              code: true,
            },
          },
        },
      },
    },
  });

  if (!template) {
    console.warn(
      `[SEED] Template ${templateCode} was not found; its programme suggestions were skipped.`,
    );
    return;
  }

  const classIdsByCode = new Map<string, string>();

  for (const level of template.levels) {
    for (const academicClass of level.classes) {
      classIdsByCode.set(academicClass.code, academicClass.id);
    }
  }

  // Classify existing starter templates using their persisted hierarchy.
  // This avoids guessing their school-type coverage from their names.
  await prisma.academicTemplate.update({
    where: { id: template.id },
    data: {
      supportedSchoolTypes: inferSupportedSchoolTypes(template.levels),
      supportedEducationSystems: [educationSystem],
    },
  });

  await syncTemplatePrograms(template.id, classIdsByCode, programs);

  console.info(
    `[SEED] ${templateCode}: ${programs.length} programme suggestions configured.`,
  );
}

export async function seedAcademicTemplates() {
  for (const templateData of allTemplates) {
    const template = await prisma.academicTemplate.upsert({
      where: { code: templateData.code },
      update: {
        name: templateData.name,
        description: templateData.description,
        supportedSchoolTypes: inferSupportedSchoolTypes(templateData.levels),
        supportedEducationSystems: [templateData.educationSystem],
        isActive: true,
      },
      create: {
        name: templateData.name,
        code: templateData.code,
        description: templateData.description,
        supportedSchoolTypes: inferSupportedSchoolTypes(templateData.levels),
        supportedEducationSystems: [templateData.educationSystem],
      },
      select: { id: true },
    });

    // IMPORTANT: Older versions of these templates stored each grade
    // (NUR_1, PRI_1, SS_1, YEAR_1, GRADE_1, etc.) as an AcademicTemplateLevel.
    // Those legacy rows occupy sequence values that now belong to stage levels
    // such as Early Years, Primary, Secondary and High School. Remove only
    // those known legacy level rows BEFORE upserting the new staged levels;
    // otherwise PostgreSQL raises P2002 on
    // AcademicTemplateLevel(templateId, sequence).
    const newTemplateLevelCodes = new Set(
      templateData.levels.map((level) => level.code),
    );
    const migratedClassCodes = templateData.levels.flatMap((level) =>
      level.classes.map((academicClass) => academicClass.code),
    );
    const legacyLevelCodes = migratedClassCodes.filter(
      (code) => !newTemplateLevelCodes.has(code),
    );

    if (legacyLevelCodes.length > 0) {
      const deleted = await prisma.academicTemplateLevel.deleteMany({
        where: {
          templateId: template.id,
          code: { in: legacyLevelCodes },
        },
      });

      if (deleted.count > 0) {
        console.info(
          `[SEED] ${templateData.code}: removed ${deleted.count} legacy flat level rows before rebuilding the staged hierarchy.`,
        );
      }
    }

    const classIdsByCode = new Map<string, string>();

    for (const levelData of templateData.levels) {
      const level = await prisma.academicTemplateLevel.upsert({
        where: {
          templateId_code: {
            templateId: template.id,
            code: levelData.code,
          },
        },
        update: {
          name: levelData.name,
          sequence: levelData.sequence,
        },
        create: {
          templateId: template.id,
          name: levelData.name,
          code: levelData.code,
          sequence: levelData.sequence,
        },
        select: { id: true },
      });

      for (const classData of levelData.classes) {
        const academicClass = await prisma.academicTemplateClass.upsert({
          where: {
            templateId_code: {
              templateId: template.id,
              code: classData.code,
            },
          },
          update: {
            levelId: level.id,
            name: classData.name,
            sequence: classData.sequence,
          },
          create: {
            templateId: template.id,
            levelId: level.id,
            name: classData.name,
            code: classData.code,
            sequence: classData.sequence,
          },
          select: { id: true },
        });

        classIdsByCode.set(classData.code, academicClass.id);

        for (const [sectionIndex, [sectionName, sectionCode]] of
          classData.sections.entries()) {
          await prisma.academicTemplateSection.upsert({
            where: {
              templateClassId_code: {
                templateClassId: academicClass.id,
                code: sectionCode,
              },
            },
            update: {
              name: sectionName,
              sequence: sectionIndex + 1,
            },
            create: {
              templateClassId: academicClass.id,
              name: sectionName,
              code: sectionCode,
              sequence: sectionIndex + 1,
            },
          });
        }
      }
    }

    for (const [index, [termName, termCode]] of templateData.terms.entries()) {
      await prisma.academicTemplateTerm.upsert({
        where: {
          templateId_code: {
            templateId: template.id,
            code: termCode,
          },
        },
        update: {
          name: termName,
          sequence: index + 1,
        },
        create: {
          templateId: template.id,
          name: termName,
          code: termCode,
          sequence: index + 1,
        },
      });
    }

    await syncTemplatePrograms(
      template.id,
      classIdsByCode,
      templateData.programs,
    );

    console.info(
      `[SEED] ${templateData.code}: ${templateData.levels.length} levels, ` +
        `${classIdsByCode.size} classes, ${templateData.programs.length} programme suggestions configured.`,
    );
  }

  // These starter templates already exist in the database and retain their
  // current hierarchy. We only add/update their default programme catalogue.
  await seedExistingTemplatePrograms(
    "NIGERIAN_STARTER",
    nigerianPrograms,
    "NIGERIAN",
  );
  await seedExistingTemplatePrograms(
    "ENGLAND_STARTER",
    englandStarterPrograms,
    "BRITISH",
  );
  await seedExistingTemplatePrograms(
    "AMERICAN_STARTER",
    americanPrograms,
    "AMERICAN",
  );
}


/**
 * Executable entry point for: npm run prisma:seed:academic-templates
 * Keep this file at the same location as the existing seed file so its
 * relative Prisma import remains valid.
 */
async function runAcademicTemplateSeed(): Promise<void> {
  try {
    await seedAcademicTemplates();
    console.info("[SEED] Academic templates and programme mappings completed.");
  } catch (error) {
    console.error("[SEED] Academic template seeding failed:", error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

void runAcademicTemplateSeed();
