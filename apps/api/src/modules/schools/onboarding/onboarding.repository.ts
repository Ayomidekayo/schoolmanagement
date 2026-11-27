import { prisma } from "../../../database/prisma.js";
import type { CompleteSchoolOnboardingInput } from "./onboarding.types.js";

type ProgramSeed = {
  name: string;
  code: string;
  description?: string | null;
  classCodes: string[];
};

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
    where: { code: input.templateCode.trim().toUpperCase(), isActive: true },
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
    throw new Error(`Term "${input.currentTermCode}" does not exist in the selected template`);
  }

  const templatePrograms: ProgramSeed[] = template.programs.map((program) => ({
    name: program.name,
    code: program.code,
    classCodes: program.programClasses.map((mapping) => mapping.academicClass.code),
  }));
  const programsEnabled = input.programEnabled ?? templatePrograms.length > 0;
  const requestedPrograms: ProgramSeed[] = input.programs ?? templatePrograms;
  const programsToCreate = programsEnabled ? requestedPrograms : [];
  if (programsEnabled && programsToCreate.length === 0) {
    throw new Error("Add at least one department or disable academic departments for this school");
  }

  const templateClassCodes = new Set(
    template.levels.flatMap((level) => level.classes.map((academicClass) => academicClass.code)),
  );
  const seenProgramCodes = new Set<string>();
  const seenProgramNames = new Set<string>();

  for (const program of programsToCreate) {
    const code = program.code.trim().toUpperCase();
    const normalizedName = program.name.trim().toLocaleLowerCase();
    if (!program.name.trim()) throw new Error("Department name is required");
    if (seenProgramCodes.has(code)) throw new Error(`Duplicate department code: ${code}`);
    if (seenProgramNames.has(normalizedName)) {
      throw new Error(`Duplicate department name: ${program.name.trim()}`);
    }
    seenProgramCodes.add(code);
    seenProgramNames.add(normalizedName);

    if (!program.classCodes.length) {
      throw new Error(`Department "${program.name}" must apply to at least one class`);
    }

    const seenClasses = new Set<string>();
    for (const rawCode of program.classCodes) {
      const classCode = rawCode.trim().toUpperCase();
      if (!templateClassCodes.has(classCode)) {
        throw new Error(`Department "${program.name}" references unknown class "${rawCode}"`);
      }
      if (seenClasses.has(classCode)) {
        throw new Error(`Department "${program.name}" contains duplicate class "${classCode}"`);
      }
      seenClasses.add(classCode);
    }
  }

  const programLabel = input.programLabel?.trim() || (programsEnabled ? "Department" : "Program");
  if (programLabel.length > 40) throw new Error("Department label cannot exceed 40 characters");

  return prisma.$transaction(async (tx) => {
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
    });

    const createdTerms: Array<{ id: string; templateTermCode: string }> = [];
    for (const templateTerm of template.terms) {
      const term = await tx.term.create({
        data: {
          academicSessionId: session.id,
          name: templateTerm.name,
          sequence: templateTerm.sequence,
          startDate: null,
          endDate: null,
          isCurrent: templateTerm.id === currentTemplateTerm.id,
          isActive: true,
        },
      });
      createdTerms.push({ id: term.id, templateTermCode: templateTerm.code });
    }

    const createdClassIdsByTemplateCode = new Map<string, string>();
    let levelsCreated = 0;
    let classesCreated = 0;
    let sectionsCreated = 0;

    for (const templateLevel of template.levels) {
      const level = await tx.level.create({
        data: {
          schoolId,
          name: templateLevel.name,
          code: templateLevel.code,
          sequence: templateLevel.sequence,
          isActive: true,
        },
      });
      levelsCreated += 1;

      for (const templateClass of templateLevel.classes) {
        const academicClass = await tx.academicClass.create({
          data: {
            schoolId,
            levelId: level.id,
            name: templateClass.name,
            code: templateClass.code,
            sequence: templateClass.sequence,
            isActive: true,
          },
        });
        classesCreated += 1;
        createdClassIdsByTemplateCode.set(templateClass.code, academicClass.id);

        if (templateClass.sections.length) {
          await tx.section.createMany({
            data: templateClass.sections.map((section) => ({
              classId: academicClass.id,
              name: section.name,
              code: section.code,
              sequence: section.sequence,
              isActive: true,
            })),
          });
          sectionsCreated += templateClass.sections.length;
        }
      }
    }

    let programClassMappingsCreated = 0;
    for (const programInput of programsToCreate) {
      const program = await tx.program.create({
        data: {
          schoolId,
          name: programInput.name.trim(),
          code: programInput.code.trim().toUpperCase(),
          description: programInput.description?.trim() || null,
          isActive: true,
        },
      });

      const mappings = programInput.classCodes.map((rawCode) => {
        const classCode = rawCode.trim().toUpperCase();
        const classId = createdClassIdsByTemplateCode.get(classCode);
        if (!classId) throw new Error(`Unable to resolve school class "${classCode}"`);
        return { schoolId, programId: program.id, classId, isActive: true };
      });

      if (mappings.length) {
        await tx.programClass.createMany({ data: mappings });
        programClassMappingsCreated += mappings.length;
      }
    }

    await tx.schoolConfiguration.upsert({
      where: { schoolId },
      update: {
        academicTemplateId: template.id,
        schoolType: input.schoolType,
        educationSystem: input.educationSystem,
        programEnabled: programsEnabled,
        programLabel,
        onboardingCompleted: true,
      },
      create: {
        schoolId,
        academicTemplateId: template.id,
        schoolType: input.schoolType,
        educationSystem: input.educationSystem,
        programEnabled: programsEnabled,
        programLabel,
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
      levelsCreated,
      classesCreated,
      sectionsCreated,
      termsCreated: createdTerms.length,
      programsCreated: programsToCreate.length,
      programClassMappingsCreated,
      programEnabled: programsEnabled,
      programLabel,
      schoolType: input.schoolType,
      educationSystem: input.educationSystem,
    };
  }, {
    maxWait: 10_000,
    timeout: 30_000,
  });
}
