import { prisma } from "../../database/prisma.js";
import type { UpdateSchoolInput } from "./school.schema.js";



export async function findById(schoolId: string) {
  return prisma.school.findUnique({
    where: {
      id: schoolId,
    },

    include: {
      settings: true,
      configuration: true,
    },
  });
}

export async function update(
  schoolId: string,
  data: UpdateSchoolInput,
) {
  return prisma.school.update({
    where: {
      id: schoolId,
    },

    data,

    include: {
      settings: true,
      configuration: true,
    },
  });
}