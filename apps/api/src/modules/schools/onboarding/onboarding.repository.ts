import { prisma } from "../../../database/prisma.js";
import type { CompleteSchoolOnboardingInput } from "./onboarding.types.js";

type ProgramSeed = {
  name: string;
  code: string;
  description?: string | null;
  classCodes: string[];
};

type SubjectClassMappingSeed = {
  classCode: string;
  programCode?: string | null;
  isCompulsory: boolean;
};

type SubjectSeed = {
  name: string;
  code: string;
  description?: string | null;
  isCompulsory: boolean;
  classMappings: SubjectClassMappingSeed[];
};

const normalizeCode = (value: string) => value.trim().toUpperCase();
const normalizeName = (value: string) =>
  value.trim().replace(/\s+/g, " ").toLocaleLowerCase();

/**
 * Merge duplicate template suggestions into one school-catalogue subject.
 * The first (lowest-sequence) record supplies the canonical code/name while
 * allocations from later same-name records are combined.
 */
function mergeTemplateSubjectSuggestions<T extends {
  name: string;
  code: string;
  description?: string | null;
  isCompulsory: boolean;
  classMappings: Array<{
    classCode: string;
    programCode?: string | null;
    isCompulsory: boolean;
  }>;
}>(subjects: T[]): T[] {
  const merged = new Map<string, T>();

  for (const subject of subjects) {
    const key = normalizeName(subject.name);
    const existing = merged.get(key);

    if (!existing) {
      merged.set(key, {
        ...subject,
        classMappings: [...subject.classMappings],
      });
      continue;
    }

    const mappingKeys = new Set(
      existing.classMappings.map((mapping) =>
        `${normalizeCode(mapping.classCode)}::${mapping.programCode ? normalizeCode(mapping.programCode) : "__ALL__"}`,
      ),
    );

    for (const mapping of subject.classMappings) {
      const mappingKey =
        `${normalizeCode(mapping.classCode)}::${mapping.programCode ? normalizeCode(mapping.programCode) : "__ALL__"}`;

      if (!mappingKeys.has(mappingKey)) {
        existing.classMappings.push(mapping);
        mappingKeys.add(mappingKey);
      }
    }
  }

  return [...merged.values()];
}

export async function findSchool(schoolId: string) {
  return prisma.school.findUnique({ where: { id: schoolId } });
}

export async function findSchoolConfiguration(schoolId: string) {
  return prisma.schoolConfiguration.findUnique({ where: { schoolId } });
}

export async function completeOnboarding(
  schoolId: string,
  input: CompleteSchoolOnboardingInput,
) {
  const template = await prisma.academicTemplate.findFirst({
    where: { code: normalizeCode(input.templateCode), isActive: true },
    include: {
      terms: { orderBy: { sequence: "asc" } },
      levels: {
        orderBy: { sequence: "asc" },
        include: {
          classes: {
            orderBy: { sequence: "asc" },
            include: { sections: { orderBy: { sequence: "asc" } } },
          },
        },
      },
      programs: {
        orderBy: { sequence: "asc" },
        include: {
          programClasses: {
            include: { academicClass: { select: { code: true } } },
          },
        },
      },
      // Subject suggestions are global template data. The school receives
      // independent Subject and ClassSubject rows during this transaction.
      subjects: {
        orderBy: { sequence: "asc" },
        include: {
          classMappings: {
            include: {
              academicClass: { select: { code: true } },
              program: { select: { code: true } },
            },
          },
        },
      },
    },
  });

  if (!template) throw new Error("Academic template not found");

  // Enforce compatibility on the server. Do not rely only on the frontend filter.
  if (!template.supportedSchoolTypes.includes(input.schoolType)) {
    throw new Error(
      `The selected academic template does not support school type "${input.schoolType}".`,
    );
  }

  if (!template.supportedEducationSystems.includes(input.educationSystem)) {
    throw new Error(
      `The selected academic template does not support the "${input.educationSystem}" education system.`,
    );
  }

  const currentTemplateTerm = template.terms.find(
    (term) => term.code === input.currentTermCode,
  );
  if (!currentTemplateTerm) {
    throw new Error(
      `Term "${input.currentTermCode}" does not exist in the selected template`,
    );
  }

  const templatePrograms: ProgramSeed[] = template.programs.map((program) => ({
    name: program.name,
    code: program.code,
    classCodes: program.programClasses.map((mapping) =>
      normalizeCode(mapping.academicClass.code),
    ),
  }));
  const programsEnabled = input.programEnabled ?? templatePrograms.length > 0;
  const requestedPrograms: ProgramSeed[] = input.programs ?? templatePrograms;
  const programsToCreate = programsEnabled ? requestedPrograms : [];

  if (programsEnabled && programsToCreate.length === 0) {
    throw new Error(
      "Add at least one department or disable academic departments for this school",
    );
  }

  const templateClassCodes = new Set(
    template.levels.flatMap((level) =>
      level.classes.map((academicClass) => normalizeCode(academicClass.code)),
    ),
  );

  // Validate programme inputs before opening the transaction.
  const seenProgramCodes = new Set<string>();
  const seenProgramNames = new Set<string>();
  const programsByCode = new Map<string, ProgramSeed>();

  for (const program of programsToCreate) {
    const code = normalizeCode(program.code);
    const normalizedName = normalizeName(program.name);

    if (!program.name.trim()) throw new Error("Department name is required");
    if (!code) throw new Error("Department code is required");
    if (seenProgramCodes.has(code)) {
      throw new Error(`Duplicate department code: ${code}`);
    }
    if (seenProgramNames.has(normalizedName)) {
      throw new Error(`Duplicate department name: ${program.name.trim()}`);
    }

    seenProgramCodes.add(code);
    seenProgramNames.add(normalizedName);
    programsByCode.set(code, program);

    if (!program.classCodes.length) {
      throw new Error(`Department "${program.name}" must apply to at least one class`);
    }

    const seenClasses = new Set<string>();
    for (const rawCode of program.classCodes) {
      const classCode = normalizeCode(rawCode);
      if (!templateClassCodes.has(classCode)) {
        throw new Error(
          `Department "${program.name}" references unknown class "${rawCode}"`,
        );
      }
      if (seenClasses.has(classCode)) {
        throw new Error(
          `Department "${program.name}" contains duplicate class "${classCode}"`,
        );
      }
      seenClasses.add(classCode);
    }
  }

  const programLabel =
    input.programLabel?.trim() || (programsEnabled ? "Department" : "Program");
  if (programLabel.length > 40) {
    throw new Error("Department label cannot exceed 40 characters");
  }

  // If subjects are omitted by an older client, use the selected template's
  // defaults. An explicit [] means the owner intentionally chose no subjects.
  const templateSubjects: SubjectSeed[] = mergeTemplateSubjectSuggestions(
    template.subjects.map((subject) => ({
      name: subject.name,
      code: subject.code,
      description: subject.description,
      isCompulsory: subject.isCompulsory,
      classMappings: subject.classMappings.map((mapping) => ({
        classCode: normalizeCode(mapping.academicClass.code),
        programCode: mapping.program?.code ?? null,
        isCompulsory: mapping.isCompulsory,
      })),
    })),
  );
  const subjectsToCreate: SubjectSeed[] = input.subjects ?? templateSubjects;

  // Validate subjects and all class/programme mappings before creating any rows.
  const seenSubjectCodes = new Set<string>();
  const seenSubjectNames = new Set<string>();

  for (const subject of subjectsToCreate) {
    const subjectCode = normalizeCode(subject.code);
    const subjectName = normalizeName(subject.name);

    if (!subject.name.trim()) throw new Error("Subject name is required");
    if (!subjectCode) throw new Error("Subject code is required");
    if (seenSubjectCodes.has(subjectCode)) {
      throw new Error(`Duplicate subject code: ${subjectCode}`);
    }
    if (seenSubjectNames.has(subjectName)) {
      throw new Error(`Duplicate subject name: ${subject.name.trim()}`);
    }
    seenSubjectCodes.add(subjectCode);
    seenSubjectNames.add(subjectName);

    if (!subject.classMappings.length) {
      throw new Error(
        `Subject "${subject.name}" must be allocated to at least one class.`,
      );
    }

    const seenMappings = new Set<string>();
    const classWideMappings = new Set<string>();
    const departmentMappings = new Set<string>();

    for (const mapping of subject.classMappings) {
      const classCode = normalizeCode(mapping.classCode);
      const programCode = mapping.programCode
        ? normalizeCode(mapping.programCode)
        : null;

      if (!templateClassCodes.has(classCode)) {
        throw new Error(
          `Subject "${subject.name}" references unknown class "${mapping.classCode}".`,
        );
      }

      const mappingKey = `${classCode}::${programCode ?? "*"}`;
      if (seenMappings.has(mappingKey)) {
        throw new Error(
          `Subject "${subject.name}" has a duplicate allocation for class "${classCode}"${programCode ? ` and department "${programCode}"` : ""}.`,
        );
      }
      seenMappings.add(mappingKey);

      if (!programCode) {
        classWideMappings.add(classCode);
        continue;
      }

      if (!programsEnabled) {
        throw new Error(
          `Subject "${subject.name}" uses department "${programCode}" while departments are disabled.`,
        );
      }

      const program = programsByCode.get(programCode);
      if (!program) {
        throw new Error(
          `Subject "${subject.name}" references unknown department "${programCode}".`,
        );
      }

      const programClassCodes = new Set(
        program.classCodes.map((code) => normalizeCode(code)),
      );
      if (!programClassCodes.has(classCode)) {
        throw new Error(
          `Department "${program.name}" is not configured for class "${classCode}".`,
        );
      }

      departmentMappings.add(classCode);
    }

    for (const classCode of classWideMappings) {
      if (departmentMappings.has(classCode)) {
        throw new Error(
          `Subject "${subject.name}" cannot be allocated to all departments and specific departments in class "${classCode}" at the same time.`,
        );
      }
    }
  }

  return prisma.$transaction(
    async (tx) => {
      // Prevent a second successful onboarding run from duplicating the hierarchy.
      const existingConfiguration = await tx.schoolConfiguration.findUnique({
        where: { schoolId },
        select: { onboardingCompleted: true },
      });

      if (existingConfiguration?.onboardingCompleted) {
        throw new Error("School onboarding has already been completed.");
      }

      const existingSession = await tx.academicSession.findFirst({
        where: { schoolId, name: input.sessionName, isDeleted: false },
        select: { id: true },
      });
      if (existingSession) {
        throw new Error(`Academic session "${input.sessionName}" already exists`);
      }

      await tx.academicSession.updateMany({
        where: { schoolId, isCurrent: true, isDeleted: false },
        data: { isCurrent: false },
      });

      const session = await tx.academicSession.create({
        data: {
          school: { connect: { id: schoolId } },
          name: input.sessionName.trim(),
          startDate: input.sessionStartDate ?? null,
          endDate: input.sessionEndDate ?? null,
          isCurrent: true,
          isActive: true,
        },
        select: { id: true },
      });

      // Bulk-create terms. createManyAndReturn is supported by PostgreSQL;
      // map them back by sequence because returned row order is not guaranteed.
      const createdTermRows = await tx.term.createManyAndReturn({
        data: template.terms.map((templateTerm) => ({
          academicSessionId: session.id,
          name: templateTerm.name,
          sequence: templateTerm.sequence,
          startDate: null,
          endDate: null,
          isCurrent: templateTerm.code === currentTemplateTerm.code,
          isActive: true,
        })),
        select: { id: true, sequence: true },
      });

      const templateTermBySequence = new Map(
        template.terms.map((term) => [term.sequence, term]),
      );
      const createdTerms = createdTermRows.map((term) => {
        const templateTerm = templateTermBySequence.get(term.sequence);
        if (!templateTerm) {
          throw new Error(`Unable to resolve created term sequence "${term.sequence}"`);
        }
        return { id: term.id, templateTermCode: templateTerm.code };
      });

      // Create all levels in one statement, then classes in one statement.
      const createdLevelRows = template.levels.length
        ? await tx.level.createManyAndReturn({
            data: template.levels.map((templateLevel) => ({
              schoolId,
              name: templateLevel.name,
              code: templateLevel.code,
              sequence: templateLevel.sequence,
              isActive: true,
            })),
            select: { id: true, code: true },
          })
        : [];

      const createdLevelIdsByCode = new Map(
        createdLevelRows.map((level) => [normalizeCode(level.code), level.id]),
      );

      const classCreateData = template.levels.flatMap((templateLevel) => {
        const levelId = createdLevelIdsByCode.get(normalizeCode(templateLevel.code));
        if (!levelId) {
          throw new Error(`Unable to resolve created level "${templateLevel.code}"`);
        }

        return templateLevel.classes.map((templateClass) => ({
          schoolId,
          levelId,
          name: templateClass.name,
          code: templateClass.code,
          sequence: templateClass.sequence,
          isActive: true,
        }));
      });

      const createdClassRows = classCreateData.length
        ? await tx.academicClass.createManyAndReturn({
            data: classCreateData,
            select: { id: true, code: true },
          })
        : [];

      const createdClassIdsByTemplateCode = new Map(
        createdClassRows.map((academicClass) => [
          normalizeCode(academicClass.code),
          academicClass.id,
        ]),
      );

      // Flatten every class's sections into one bulk insert.
    const sectionEnabled = input.sectionEnabled ?? true;

const sectionCreateData = sectionEnabled
  ? template.levels.flatMap((templateLevel) =>
      templateLevel.classes.flatMap((templateClass) => {
        const classId = createdClassIdsByTemplateCode.get(
          normalizeCode(templateClass.code),
        );

        if (!classId) {
          throw new Error(
            `Unable to resolve school class "${templateClass.code}"`,
          );
        }

        return templateClass.sections.map((section) => ({
          classId,
          name: section.name,
          code: section.code,
          sequence: section.sequence,
          isActive: true,
        }));
      }),
    )
  : [];

if (sectionCreateData.length > 0) {
  await tx.section.createMany({
    data: sectionCreateData,
  });
}


      // Create programmes in bulk and then create all programme/class links in bulk.
      const programCreateData = programsToCreate.map((programInput) => ({
        schoolId,
        name: programInput.name.trim(),
        code: normalizeCode(programInput.code),
        description: programInput.description?.trim() || null,
        isActive: true,
      }));

      const createdProgramRows = programCreateData.length
        ? await tx.program.createManyAndReturn({
            data: programCreateData,
            select: { id: true, code: true },
          })
        : [];

      const createdProgramIdsByCode = new Map(
        createdProgramRows.map((program) => [normalizeCode(program.code), program.id]),
      );

      const programClassCreateData = programsToCreate.flatMap((programInput) => {
        const programCode = normalizeCode(programInput.code);
        const programId = createdProgramIdsByCode.get(programCode);
        if (!programId) {
          throw new Error(`Unable to resolve created department "${programCode}"`);
        }

        return programInput.classCodes.map((rawCode) => {
          const classCode = normalizeCode(rawCode);
          const classId = createdClassIdsByTemplateCode.get(classCode);
          if (!classId) {
            throw new Error(`Unable to resolve school class "${classCode}"`);
          }
          return { schoolId, programId, classId, isActive: true };
        });
      });

      if (programClassCreateData.length) {
        await tx.programClass.createMany({ data: programClassCreateData });
      }

      // Create the school's own subject catalogue in one statement.
      const subjectCreateData = subjectsToCreate.map((subjectInput) => ({
        schoolId,
        name: subjectInput.name.trim(),
        code: normalizeCode(subjectInput.code),
        description: subjectInput.description?.trim() || null,
        isCompulsory: subjectInput.isCompulsory,
        isActive: true,
      }));

      const createdSubjectRows = subjectCreateData.length
        ? await tx.subject.createManyAndReturn({
            data: subjectCreateData,
            select: { id: true, code: true },
          })
        : [];

      const createdSubjectIdsByCode = new Map(
        createdSubjectRows.map((subject) => [normalizeCode(subject.code), subject.id]),
      );

      // Resolve and bulk-create every class/subject/programme allocation.
      const classSubjectCreateData = subjectsToCreate.flatMap((subjectInput) => {
        const subjectCode = normalizeCode(subjectInput.code);
        const subjectId = createdSubjectIdsByCode.get(subjectCode);
        if (!subjectId) {
          throw new Error(`Unable to resolve created subject "${subjectCode}"`);
        }

        return subjectInput.classMappings.map((mapping) => {
          const classCode = normalizeCode(mapping.classCode);
          const classId = createdClassIdsByTemplateCode.get(classCode);
          if (!classId) {
            throw new Error(
              `Unable to resolve school class "${classCode}" for subject "${subjectInput.name}".`,
            );
          }

          const programCode = mapping.programCode
            ? normalizeCode(mapping.programCode)
            : null;
          const programId = programCode
            ? createdProgramIdsByCode.get(programCode)
            : null;

          if (programCode && !programId) {
            throw new Error(
              `Unable to resolve department "${programCode}" for subject "${subjectInput.name}".`,
            );
          }

          return {
            schoolId,
            classId,
            subjectId,
            programId,
            isCompulsory: mapping.isCompulsory,
            isActive: true,
          };
        });
      });

      if (classSubjectCreateData.length) {
        await tx.classSubject.createMany({ data: classSubjectCreateData });
      }

  await tx.schoolConfiguration.upsert({
  where: { schoolId },

  update: {
    academicTemplateId: template.id,
    schoolType: input.schoolType,
    educationSystem: input.educationSystem,
    programEnabled: programsEnabled,
    programLabel,
    sectionEnabled,
    onboardingCompleted: true,
  },

  create: {
    schoolId,
    academicTemplateId: template.id,
    schoolType: input.schoolType,
    educationSystem: input.educationSystem,
    programEnabled: programsEnabled,
    programLabel,
    sectionEnabled,
    onboardingCompleted: true,
  },
});

      const currentTerm = createdTerms.find(
        (term) => term.templateTermCode === currentTemplateTerm.code,
      );

      return {
        templateId: template.id,
        sessionId: session.id,
        currentTermId: currentTerm?.id ?? null,
        levelsCreated: createdLevelRows.length,
        classesCreated: createdClassRows.length,
        sectionsCreated: sectionCreateData.length,
        termsCreated: createdTerms.length,
        programsCreated: createdProgramRows.length,
        programClassMappingsCreated: programClassCreateData.length,
        subjectsCreated: createdSubjectRows.length,
        classSubjectMappingsCreated: classSubjectCreateData.length,
        programEnabled: programsEnabled,
        programLabel,
        schoolType: input.schoolType,
        educationSystem: input.educationSystem,
      };
    },
    {
      maxWait: 10_000,
      timeout: 60_000,
    },
  );
}


export async function getSchoolOnboardingSummary(schoolId: string) {
  const configuration = await prisma.schoolConfiguration.findFirst({
    where: {
      schoolId,
      isDeleted: false,
    },
    select: {
      onboardingCompleted: true,
      schoolType: true,
      educationSystem: true,
      sectionEnabled: true,
      programEnabled: true,
      programLabel: true,
      academicPeriodLabel: true,
      levelLabel: true,
      academicTemplate: {
        select: {
          id: true,
          name: true,
          code: true,
          description: true,
        },
      },
    },
  });

  if (!configuration) {
    return {
      onboardingCompleted: false,
      configuration: null,
      levels: [],
      programs: [],
      subjects: [],
      academicSession: null,
    };
  }

  if (!configuration.onboardingCompleted) {
    return {
      onboardingCompleted: false,
      configuration,
      levels: [],
      programs: [],
      subjects: [],
      academicSession: null,
    };
  }

  const [levels, programs, subjects, academicSession] = await Promise.all([
    prisma.level.findMany({
      where: {
        schoolId,
        isDeleted: false,
        isActive: true,
      },
      orderBy: { sequence: "asc" },
      select: {
        id: true,
        name: true,
        code: true,
        sequence: true,
        classes: {
          where: {
            schoolId,
            isDeleted: false,
            isActive: true,
          },
          orderBy: [{ sequence: "asc" }, { name: "asc" }],
          select: {
            id: true,
            name: true,
            code: true,
            sequence: true,
            sections: {
              where: {
                isDeleted: false,
                isActive: true,
              },
              orderBy: [{ sequence: "asc" }, { name: "asc" }],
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
    }),

    prisma.program.findMany({
      where: {
        schoolId,
        isDeleted: false,
        isActive: true,
      },
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        code: true,
        description: true,
        programClasses: {
          where: {
            schoolId,
            isActive: true,
            academicClass: {
              schoolId,
              isDeleted: false,
              isActive: true,
            },
          },
          select: {
            academicClass: {
              select: {
                id: true,
                name: true,
                code: true,
              },
            },
          },
        },
      },
    }),

    prisma.subject.findMany({
      where: {
        schoolId,
        isDeleted: false,
        isActive: true,
      },
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        code: true,
        description: true,
        isCompulsory: true,
        classSubjects: {
          where: {
            schoolId,
            isDeleted: false,
            isActive: true,
          },
          select: {
            isCompulsory: true,
            class: {
              select: {
                id: true,
                name: true,
                code: true,
              },
            },
            program: {
              select: {
                id: true,
                name: true,
                code: true,
              },
            },
          },
        },
      },
    }),

    prisma.academicSession.findFirst({
      where: {
        schoolId,
        isCurrent: true,
        isDeleted: false,
      },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        startDate: true,
        endDate: true,
        terms: {
          where: { isDeleted: false },
          orderBy: { sequence: "asc" },
          select: {
            id: true,
            name: true,
            sequence: true,
            isCurrent: true,
            startDate: true,
            endDate: true,
          },
        },
      },
    }),
  ]);

  return {
    onboardingCompleted: true,
    configuration,
    levels,
    programs: programs.map((program) => ({
      id: program.id,
      name: program.name,
      code: program.code,
      description: program.description,
      classes: program.programClasses.map((mapping) => mapping.academicClass),
    })),
    subjects: subjects.map((subject) => ({
      id: subject.id,
      name: subject.name,
      code: subject.code,
      description: subject.description,
      isCompulsory: subject.isCompulsory,
      classMappings: subject.classSubjects.map((mapping) => ({
        classId: mapping.class.id,
        className: mapping.class.name,
        classCode: mapping.class.code,
        programId: mapping.program?.id ?? null,
        programName: mapping.program?.name ?? null,
        programCode: mapping.program?.code ?? null,
        isCompulsory: mapping.isCompulsory,
      })),
    })),
    academicSession,
  };
}