import * as repository from "./school.repository.js";
import type { UpdateSchoolInput } from "./school.schema.js";

export async function getMySchool(
  schoolId: string,
) {
  const school =
    await repository.findById(schoolId);

  if (!school) {
    throw new Error("School not found");
  }

  return school;
}

export async function updateMySchool(
  schoolId: string,
  input: UpdateSchoolInput,
) {
  const school =
    await repository.findById(schoolId);

  if (!school) {
    throw new Error("School not found");
  }

  return repository.update(
    schoolId,
    input,
  );
}