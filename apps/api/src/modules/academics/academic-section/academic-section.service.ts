import * as repository from "./academic-section.repository.js";

import {
  resolveAcademicContext,
} from "../academic-context/academic-context.service.js";

import type {
  CreateSectionInput,
  SectionListQuery,
  UpdateSectionInput,
} from "./academic-section.schema.js";

/* =========================================
   LIST SECTIONS
========================================= */

export async function listSections(
  schoolId: string,
  query: SectionListQuery,
  campusId?: string,
) {
  const academicContext =
    await resolveAcademicContext({
      schoolId,
      campusId,
      academicSessionId: query.academicSessionId,
      termId: query.termId,
      requireTerm: true,
    });

  const result = await repository.findMany(
    schoolId,
    {
      ...query,
      academicSessionId:
        academicContext.academicSessionId,
      termId: academicContext.termId!,
    },
  );

  return {
    ...result,
    academicContext,
  };
}

/* =========================================
   GET SECTION BY ID
========================================= */

export async function getSectionById(
  schoolId: string,
  id: string,
) {
  const section = await repository.findById(
    schoolId,
    id,
  );

  if (!section) {
    throw new Error("Section not found.");
  }

  return section;
}

/* =========================================
   CREATE SECTION
========================================= */

export async function createSection(
  schoolId: string,
  input: CreateSectionInput,
) {
  const academicClass =
    await repository.findClass(
      schoolId,
      input.classId,
    );

  if (!academicClass) {
    throw new Error(
      "Class not found or inactive.",
    );
  }

  const name = input.name.trim();

  const code = input.code.trim().toUpperCase();

  const existingCode =
    await repository.findByCode(
      schoolId,
      input.classId,
      code,
    );

  if (existingCode) {
    throw new Error(
      `Section code "${code}" is already reserved in this class.`,
    );
  }

  const existingName =
    await repository.findByName(
      schoolId,
      input.classId,
      name,
    );

  if (existingName) {
    throw new Error(
      `Section "${name}" already exists in this class.`,
    );
  }

  const sequence =
    input.sequence ??
    (await repository.getNextSequence(
      schoolId,
      input.classId,
    ));

  const existingSequence =
    await repository.findBySequence(
      schoolId,
      input.classId,
      sequence,
    );

  if (existingSequence) {
    throw new Error(
      `Section sequence ${sequence} is already used in this class.`,
    );
  }

  return repository.create(
    schoolId,
    {
      ...input,
      name,
      code,
      sequence,
    },
  );
}

/* =========================================
   UPDATE SECTION
========================================= */

export async function updateSection(
  schoolId: string,
  id: string,
  input: UpdateSectionInput,
) {
  const existing =
    await repository.findById(
      schoolId,
      id,
    );

  if (!existing) {
    throw new Error("Section not found.");
  }

  const classId =
    input.classId ?? existing.classId;

  const academicClass =
    await repository.findClass(
      schoolId,
      classId,
    );

  if (!academicClass) {
    throw new Error(
      "Target class not found or inactive.",
    );
  }

  const name =
    input.name !== undefined
      ? input.name.trim()
      : existing.name;

  const code =
    input.code !== undefined
      ? input.code.trim().toUpperCase()
      : existing.code;

  const sequence =
    input.sequence !== undefined
      ? input.sequence
      : existing.sequence;

  const classChanged =
    classId !== existing.classId;

  if (
    classChanged ||
    code !== existing.code
  ) {
    const duplicateCode =
      await repository.findByCode(
        schoolId,
        classId,
        code,
        id,
      );

    if (duplicateCode) {
      throw new Error(
        `Section code "${code}" is already used or reserved in this class.`,
      );
    }
  }

  if (
    classChanged ||
    name.toLowerCase() !== existing.name.toLowerCase()
  ) {
    const duplicateName =
      await repository.findByName(
        schoolId,
        classId,
        name,
        id,
      );

    if (duplicateName) {
      throw new Error(
        `Section "${name}" already exists in this class.`,
      );
    }
  }

  if (sequence !== null) {
    const duplicateSequence =
      await repository.findBySequence(
        schoolId,
        classId,
        sequence,
        id,
      );

    if (duplicateSequence) {
      throw new Error(
        `Section sequence ${sequence} is already used in this class.`,
      );
    }
  }

 const updateData: UpdateSectionInput = {
  ...input,
  classId,
  name,
  code,

  ...(sequence !== null
    ? { sequence }
    : {}),
};

const updated = await repository.update(
  schoolId,
  id,
  updateData,
);

if (!updated) {
  throw new Error(
    "Section could not be updated.",
  );
}

return updated;

  if (!updated) {
    throw new Error(
      "Section could not be updated.",
    );
  }

  return updated;
}

/* =========================================
   DEACTIVATE SECTION
========================================= */

export async function deactivateSection(
  schoolId: string,
  id: string,
) {
  const existing =
    await repository.findById(
      schoolId,
      id,
    );

  if (!existing) {
    throw new Error("Section not found.");
  }

  if (!existing.isActive) {
    throw new Error(
      "Section is already inactive.",
    );
  }

  const result =
    await repository.deactivate(
      schoolId,
      id,
    );

  if (result.count === 0) {
    throw new Error(
      "Section could not be deactivated.",
    );
  }

  return repository.findById(
    schoolId,
    id,
  );
}

/* =========================================
   REACTIVATE SECTION
========================================= */

export async function reactivateSection(
  schoolId: string,
  id: string,
) {
  const existing =
    await repository.findById(
      schoolId,
      id,
    );

  if (!existing) {
    throw new Error("Section not found.");
  }

  if (existing.isActive) {
    throw new Error(
      "Section is already active.",
    );
  }

  const academicClass =
    await repository.findClass(
      schoolId,
      existing.classId,
    );

  if (!academicClass) {
    throw new Error(
      "The parent class is inactive or unavailable.",
    );
  }

  const result =
    await repository.reactivate(
      schoolId,
      id,
    );

  if (result.count === 0) {
    throw new Error(
      "Section could not be reactivated.",
    );
  }

  return repository.findById(
    schoolId,
    id,
  );
}