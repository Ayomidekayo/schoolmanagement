import { prisma } from "../../../database/prisma.js";

import type {
  FeeCategoryListFilters,
  CreateFeeCategoryInput,
  UpdateFeeCategoryInput,
} from "./fee-categories.types.js";

const feeCategoryInclude = {
  _count: {
    select: {
      feeItems: true,
    },
  },
} as const;

export async function findMany(
  schoolId: string,
  filters: FeeCategoryListFilters,
) {
  const { page, pageSize, search, isActive } = filters;

  const where = {
    schoolId,
    isDeleted: false,
    ...(isActive !== undefined ? { isActive } : {}),
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" as const } },
            { code: { contains: search, mode: "insensitive" as const } },
            { description: { contains: search, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [items, total] = await prisma.$transaction([
    prisma.feeCategory.findMany({
      where,
      include: feeCategoryInclude,
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.feeCategory.count({ where }),
  ]);

  return {
    items,
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
    },
  };
}

export async function findById(schoolId: string, id: string) {
  return prisma.feeCategory.findFirst({
    where: {
      id,
      schoolId,
      isDeleted: false,
    },
    include: feeCategoryInclude,
  });
}

export async function findByCode(schoolId: string, code: string) {
  // Include soft-deleted rows: the school-level unique code must not be reused.
  return prisma.feeCategory.findFirst({
    where: {
      schoolId,
      code,
    },
    select: {
      id: true,
      isDeleted: true,
    },
  });
}

export async function create(
  schoolId: string,
  data: CreateFeeCategoryInput,
) {
  return prisma.feeCategory.create({
    data: {
      schoolId,
      name: data.name,
      code: data.code,
      description: data.description ?? null,
      sortOrder: data.sortOrder,
      isActive: true,
    },
    include: feeCategoryInclude,
  });
}

export async function update(
  schoolId: string,
  id: string,
  data: UpdateFeeCategoryInput,
) {
  const result = await prisma.feeCategory.updateMany({
    where: {
      id,
      schoolId,
      isDeleted: false,
    },
    data,
  });

  if (result.count === 0) return null;
  return findById(schoolId, id);
}

export async function countLinkedFeeItems(
  schoolId: string,
  categoryId: string,
) {
  return prisma.feeItem.count({
    where: {
      schoolId,
      categoryId,
    },
  });
}

export async function softDelete(schoolId: string, id: string) {
  const result = await prisma.feeCategory.updateMany({
    where: {
      id,
      schoolId,
      isDeleted: false,
    },
    data: {
      isActive: false,
      isDeleted: true,
    },
  });

  return result.count > 0;
}
