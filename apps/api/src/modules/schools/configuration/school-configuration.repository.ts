import { prisma } from "../../../database/prisma.js";

import type {
  UpdateSchoolConfigurationInput,
} from "./school-configuration.schema.js";

export async function findBySchoolId(
  schoolId: string,
) {
  return prisma.schoolConfiguration.findUnique({
    where: {
      schoolId,
    },
    include: {
      academicTemplate: true,
    },
  });
}

export async function create(
  schoolId: string,
) {
  return prisma.schoolConfiguration.create({
    data: {
      schoolId,
    },
    include: {
      academicTemplate: true,
    },
  });
}

export async function update(
  schoolId: string,
  input: UpdateSchoolConfigurationInput,
) {
  return prisma.schoolConfiguration.update({
    where: {
      schoolId,
    },
    data: input,
    include: {
      academicTemplate: true,
    },
  });
}