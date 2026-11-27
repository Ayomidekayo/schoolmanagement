import { prisma } from "../../database/prisma.js";
import type {
  CreateCampusInput,
  UpdateCampusInput,
} from "./campus.schema.js";

export async function createCampus(
  schoolId: string,
  input: CreateCampusInput
) {
  if (input.isMain) {
    await prisma.campus.updateMany({
      where: {
        schoolId,
        isMain: true,
      },
      data: {
        isMain: false,
      },
    });
  }

  return prisma.campus.create({
    data: {
      schoolId,
      name: input.name,
      code: input.code,
      address: input.address,
      city: input.city,
      state: input.state,
      isMain: input.isMain ?? false,
    },
  });
}

export async function getCampuses(
  schoolId: string
) {
  return prisma.campus.findMany({
    where: {
      schoolId,
      isActive: true,
    },
    orderBy: {
      name: "asc",
    },
  });
}

export async function getCampusById(
  schoolId: string,
  campusId: string
) {
  return prisma.campus.findFirst({
    where: {
      id: campusId,
      schoolId,
    },
  });
}

export async function updateCampus(
  schoolId: string,
  campusId: string,
  input: UpdateCampusInput
) {
  const campus = await prisma.campus.findFirst({
    where: {
      id: campusId,
      schoolId,
    },
  });

  if (!campus) {
    throw new Error("Campus not found");
  }

  if (input.isMain) {
    await prisma.campus.updateMany({
      where: {
        schoolId,
        id: {
          not: campusId,
        },
        isMain: true,
      },
      data: {
        isMain: false,
      },
    });
  }

  return prisma.campus.update({
    where: {
      id: campusId,
    },
    data: input,
  });
}

export async function deactivateCampus(
  schoolId: string,
  campusId: string
) {
  const campus = await prisma.campus.findFirst({
    where: {
      id: campusId,
      schoolId,
    },
  });

  if (!campus) {
    throw new Error("Campus not found");
  }

  return prisma.campus.update({
    where: {
      id: campusId,
    },
    data: {
      isActive: false,
      isMain: false,
    },
  });
}