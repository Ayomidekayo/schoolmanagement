import * as repository from "./academic-template.repository.js";

import type {
  AcademicTemplateFilters,
  CreateAcademicTemplateInput,
} from "./academic-template.types.js";

export async function getActiveAcademicTemplates(
  filters: AcademicTemplateFilters = {},
) {
  return repository.findActiveTemplates(filters);
}

export async function getAcademicTemplateByCode(code: string) {
  const normalizedCode = code.trim().toUpperCase();

  const template = await repository.findByCode(normalizedCode);

  if (!template || !template.isActive) {
    throw new Error("Academic template not found");
  }

  return template;
}

export async function createAcademicTemplate(
  data: CreateAcademicTemplateInput,
) {
  const normalizedCode = data.code.trim().toUpperCase();

  const existing = await repository.findByCode(normalizedCode);

  if (existing) {
    throw new Error("Academic template code already exists");
  }

  const levelCodes = new Set<string>();
  const levelSequences = new Set<number>();
  const termCodes = new Set<string>();
  const termSequences = new Set<number>();
  const classCodes = new Set<string>();

  for (const level of data.levels) {
    const levelCode = level.code.trim().toUpperCase();

    if (levelCodes.has(levelCode)) {
      throw new Error(`Duplicate level code: ${levelCode}`);
    }

    if (levelSequences.has(level.sequence)) {
      throw new Error(
        `Duplicate level sequence: ${level.sequence}`,
      );
    }

    levelCodes.add(levelCode);
    levelSequences.add(level.sequence);

    const classSequences = new Set<number>();

    for (const academicClass of level.classes) {
      const code = academicClass.code.trim().toUpperCase();

      if (classCodes.has(code)) {
        throw new Error(`Duplicate template class code: ${code}`);
      }

      if (classSequences.has(academicClass.sequence)) {
        throw new Error(
          `Duplicate class sequence ${academicClass.sequence} in level "${level.name}"`,
        );
      }

      classCodes.add(code);
      classSequences.add(academicClass.sequence);

      const sectionCodes = new Set<string>();
      const sectionSequences = new Set<number>();

      for (const section of academicClass.sections) {
        const sectionCode = section.code.trim().toUpperCase();

        if (sectionCodes.has(sectionCode)) {
          throw new Error(
            `Duplicate section code "${sectionCode}" in class "${academicClass.name}"`,
          );
        }

        if (sectionSequences.has(section.sequence)) {
          throw new Error(
            `Duplicate section sequence ${section.sequence} in class "${academicClass.name}"`,
          );
        }

        sectionCodes.add(sectionCode);
        sectionSequences.add(section.sequence);
      }
    }
  }

  for (const term of data.terms) {
    const code = term.code.trim().toUpperCase();

    if (termCodes.has(code)) {
      throw new Error(`Duplicate term code: ${code}`);
    }

    if (termSequences.has(term.sequence)) {
      throw new Error(
        `Duplicate term sequence: ${term.sequence}`,
      );
    }

    termCodes.add(code);
    termSequences.add(term.sequence);
  }

  const programs = data.programs ?? [];

  const programCodes = new Set<string>();
  const programSequences = new Set<number>();
  const programNames = new Set<string>();

  for (const program of programs) {
    const code = program.code.trim().toUpperCase();
    const name = program.name.trim().toLowerCase();

    if (programCodes.has(code)) {
      throw new Error(`Duplicate department code: ${code}`);
    }

    if (programSequences.has(program.sequence)) {
      throw new Error(
        `Duplicate department sequence: ${program.sequence}`,
      );
    }

    if (programNames.has(name)) {
      throw new Error(
        `Duplicate department name: ${program.name}`,
      );
    }

    programCodes.add(code);
    programSequences.add(program.sequence);
    programNames.add(name);

    const assignedClasses = new Set<string>();

    for (const rawCode of program.classCodes) {
      const classCode = rawCode.trim().toUpperCase();

      if (!classCodes.has(classCode)) {
        throw new Error(
          `Department "${program.name}" references unknown class "${rawCode}"`,
        );
      }

      if (assignedClasses.has(classCode)) {
        throw new Error(
          `Department "${program.name}" contains duplicate class "${classCode}"`,
        );
      }

      assignedClasses.add(classCode);
    }
  }

  const normalizedData: CreateAcademicTemplateInput = {
    ...data,

    name: data.name.trim(),
    code: normalizedCode,

    supportedSchoolTypes: [...new Set(data.supportedSchoolTypes)],

    supportedEducationSystems: [
      ...new Set(data.supportedEducationSystems),
    ],

    supportedCurriculumTypes: [
      ...new Set(
        (data.supportedCurriculumTypes ?? []).map((value) =>
          value.trim(),
        ),
      ),
    ],

    levels: data.levels.map((level) => ({
      ...level,
      name: level.name.trim(),
      code: level.code.trim().toUpperCase(),

      classes: level.classes.map((academicClass) => ({
        ...academicClass,
        name: academicClass.name.trim(),
        code: academicClass.code.trim().toUpperCase(),

        sections: academicClass.sections.map((section) => ({
          ...section,
          name: section.name.trim(),
          code: section.code.trim().toUpperCase(),
        })),
      })),
    })),

    terms: data.terms.map((term) => ({
      ...term,
      name: term.name.trim(),
      code: term.code.trim().toUpperCase(),
    })),

    programs: programs.map((program) => ({
      ...program,
      name: program.name.trim(),
      code: program.code.trim().toUpperCase(),

      classCodes: program.classCodes.map((code) =>
        code.trim().toUpperCase(),
      ),
    })),
  };

  return repository.create(normalizedData);
}