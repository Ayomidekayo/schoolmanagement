// import { findProgramsForClass } from "./program-class.repository.js";
// import * as programRepository from "./program.repository.js";

import { CreateProgramInput } from "./program.schema";

// import type {
//   CreateProgramInput,
//   ProgramListQuery,
//   UpdateProgramInput,
// } from "./program.schema.js";

// export async function createProgram(
//   schoolId: string,
//   input: CreateProgramInput,
// ) {
//   const existing =
//     await programRepository.findByCode(
//       schoolId,
//       input.code,
//     );

//   if (existing) {
//     throw new Error(
//       "A program with this code already exists",
//     );
//   }

//   return programRepository.create(
//     schoolId,
//     input,
//   );
// }

// export async function getPrograms(
//   schoolId: string,
//   query: ProgramListQuery,
// ) {
//   return programRepository.findMany(
//     schoolId,
//     query,
//   );
// }

// export async function getProgramById(
//   schoolId: string,
//   programId: string,
// ) {
//   return programRepository.findById(
//     schoolId,
//     programId,
//   );
// }

// export async function updateProgram(
//   schoolId: string,
//   programId: string,
//   input: UpdateProgramInput,
// ) {
//   const existing =
//     await programRepository.findById(
//       schoolId,
//       programId,
//     );

//   if (!existing) {
//     throw new Error("Program not found");
//   }

//   if (
//     input.code &&
//     input.code !== existing.code
//   ) {
//     const duplicate =
//       await programRepository.findByCode(
//         schoolId,
//         input.code,
//       );

//     if (
//       duplicate &&
//       duplicate.id !== programId
//     ) {
//       throw new Error(
//         "A program with this code already exists",
//       );
//     }
//   }

//   return programRepository.update(
//     schoolId,
//     programId,
//     input,
//   );
// }

// export async function deactivateProgram(
//   schoolId: string,
//   programId: string,
// ) {
//   const existing =
//     await programRepository.findById(
//       schoolId,
//       programId,
//     );

//   if (!existing) {
//     throw new Error("Program not found");
//   }

//   const success =
//     await programRepository.deactivate(
//       schoolId,
//       programId,
//     );

//   if (!success) {
//     throw new Error(
//       "Program could not be deactivated",
//     );
//   }

//   return programRepository.findById(
//     schoolId,
//     programId,
//   );
// }

// export async function getProgramsForClass(
//   schoolId: string,
//   classId: string,
// ) {
//   return findProgramsForClass(schoolId, classId);
// }

import {
  findProgramsForClass,
  replaceProgramClasses,
} from "./program-class.repository.js";
import * as programRepository from "./program.repository.js";

import type {

  ProgramListQuery,
  ReplaceProgramClassesInput,
  UpdateProgramInput,
} from "./program.schema.js";

export async function createProgram(schoolId: string, input: CreateProgramInput) {
  const normalizedInput = {
    ...input,
    name: input.name.trim(),
    code: input.code.trim().toUpperCase(),
  };
  const existing = await programRepository.findByCode(schoolId, normalizedInput.code);
  if (existing) throw new Error("A program with this code already exists");
  return programRepository.create(schoolId, normalizedInput);
}

export async function getPrograms(schoolId: string, query: ProgramListQuery) {
  return programRepository.findMany(schoolId, query);
}

export async function getProgramById(schoolId: string, programId: string) {
  return programRepository.findById(schoolId, programId);
}

export async function updateProgram(
  schoolId: string,
  programId: string,
  input: UpdateProgramInput,
) {
  const existing = await programRepository.findById(schoolId, programId);
  if (!existing) throw new Error("Program not found");

  const normalizedInput: UpdateProgramInput = {
    ...input,
    ...(input.name !== undefined ? { name: input.name.trim() } : {}),
    ...(input.code !== undefined ? { code: input.code.trim().toUpperCase() } : {}),
  };

  if (normalizedInput.code && normalizedInput.code !== existing.code) {
    const duplicate = await programRepository.findByCode(schoolId, normalizedInput.code);
    if (duplicate && duplicate.id !== programId) {
      throw new Error("A program with this code already exists");
    }
  }

  const updated = await programRepository.update(schoolId, programId, normalizedInput);
  if (!updated) throw new Error("Program not found");
  return updated;
}

export async function deactivateProgram(schoolId: string, programId: string) {
  const existing = await programRepository.findById(schoolId, programId);
  if (!existing) throw new Error("Program not found");

  const success = await programRepository.deactivate(schoolId, programId);
  if (!success) throw new Error("Program could not be deactivated");
  return programRepository.findById(schoolId, programId);
}

export async function updateProgramClasses(
  schoolId: string,
  programId: string,
  input: ReplaceProgramClassesInput,
) {
  const existing = await programRepository.findById(schoolId, programId);
  if (!existing) throw new Error("Program not found");
  if (!existing.isActive) {
    throw new Error("Activate this department before changing its class mappings.");
  }

  return replaceProgramClasses(schoolId, programId, input.classIds);
}

export async function getProgramsForClass(schoolId: string, classId: string) {
  return findProgramsForClass(schoolId, classId);
}
