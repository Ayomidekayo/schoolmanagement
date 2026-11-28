
import { prisma } from "../../../database/prisma.js";

import type {
  UpdateSchoolConfigurationInput,
} from "./school-configuration.schema.js";

export async function findBySchoolId(schoolId: string) {
  return prisma.schoolConfiguration.findUnique({
    where: { schoolId },
    include: {
      academicTemplate: true,
    },
  });
}

export async function create(schoolId: string) {
  return prisma.schoolConfiguration.create({
    data: { schoolId },
    include: {
      academicTemplate: true,
    },
  });
}

export async function update(
  schoolId: string,
  input: UpdateSchoolConfigurationInput,
) {
  const { academicTemplateId, ...configurationFields } = input;

  return prisma.schoolConfiguration.update({
    where: { schoolId },
    data: {
      ...configurationFields,

      ...(academicTemplateId !== undefined && {
        academicTemplate:
          academicTemplateId === null
            ? { disconnect: true }
            : { connect: { id: academicTemplateId } },
      }),
    },
    include: {
      academicTemplate: true,
    },
  });
}


export async function markOnboardingSkipped(
  schoolId: string,
) {
  await prisma.schoolConfiguration.updateMany({
    where: {
      schoolId,
      onboardingCompleted: false,
    },
    data: {
      onboardingSkippedAt: new Date(),
    },
  });

  return findBySchoolId(schoolId);
}
