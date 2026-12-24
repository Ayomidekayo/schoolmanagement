

import { prisma } from "../../../database/prisma.js";
import type {
  CreateFeeItemInput,
  FeeItemListFilters,
  UpdateFeeItemInput,
} from "./fee-items.types.js";

const feeItemInclude = {
  category: {
    select: {
      id: true,
      name: true,
      code: true,
      isActive: true,
    },
  },
  _count: {
    select: {
      structureLines: true,
      studentOverrides: true,
      concessions: true,
      invoiceLines: true,
    },
  },
} as const;

export async function findMany(
  schoolId: string,
  filters: FeeItemListFilters,
) {
  const {
    page,
    pageSize,
    search,
    categoryId,
    billingFrequency,
    billingParty,
    isActive,
  } = filters;

  const where = {
    schoolId,
    isDeleted: false,
    ...(categoryId ? { categoryId } : {}),
    ...(billingFrequency ? { billingFrequency } : {}),
    ...(billingParty ? { billingParty } : {}),
    ...(isActive !== undefined ? { isActive } : {}),
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" as const } },
            { code: { contains: search, mode: "insensitive" as const } },
            { description: { contains: search, mode: "insensitive" as const } },
            {
              category: {
                name: { contains: search, mode: "insensitive" as const },
              },
            },
          ],
        }
      : {}),
  };

  const [items, total] = await prisma.$transaction([
    prisma.feeItem.findMany({
      where,
      include: feeItemInclude,
      orderBy: [{ category: { name: "asc" } }, { name: "asc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.feeItem.count({ where }),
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
  return prisma.feeItem.findFirst({
    where: {
      id,
      schoolId,
      isDeleted: false,
    },
    include: feeItemInclude,
  });
}

export async function findByCode(schoolId: string, code: string) {
  // Include soft-deleted rows because the school-level unique code is permanent.
  return prisma.feeItem.findFirst({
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

export async function findActiveCategory(schoolId: string, categoryId: string) {
  return prisma.feeCategory.findFirst({
    where: {
      id: categoryId,
      schoolId,
      isActive: true,
      isDeleted: false,
    },
    select: {
      id: true,
      name: true,
      code: true,
    },
  });
}

export async function findSchoolCurrency(schoolId: string) {
  const settings = await prisma.schoolSetting.findUnique({
    where: { schoolId },
    select: { currency: true },
  });

  return settings?.currency?.trim().toUpperCase() || "NGN";
}

export async function create(
  schoolId: string,
  currencyCode: string,
  data: CreateFeeItemInput,
) {
  return prisma.feeItem.create({
    data: {
      schoolId,
      categoryId: data.categoryId,
      name: data.name,
      code: data.code,
      description: data.description ?? null,
      defaultAmount: data.defaultAmount,
      currencyCode,
      billingFrequency: data.billingFrequency,
      billingParty: data.billingParty,
      isMandatory: data.isMandatory,
      isRefundable: data.isRefundable,
      allowDiscount: data.allowDiscount,
      isActive: true,
    },
    include: feeItemInclude,
  });
}

export async function update(
  schoolId: string,
  id: string,
  data: UpdateFeeItemInput,
) {
  const result = await prisma.feeItem.updateMany({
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

export async function countLinkedRecords(schoolId: string, feeItemId: string) {
  const [structureLines, studentOverrides, concessions, invoiceLines] =
    await prisma.$transaction([
      prisma.feeStructureLine.count({ where: { schoolId, feeItemId } }),
      prisma.studentFeeOverride.count({ where: { schoolId, feeItemId } }),
      prisma.feeConcession.count({ where: { schoolId, feeItemId } }),
      prisma.invoiceLine.count({ where: { schoolId, feeItemId } }),
    ]);

  return {
    structureLines,
    studentOverrides,
    concessions,
    invoiceLines,
    total: structureLines + studentOverrides + concessions + invoiceLines,
  };
}

export async function softDelete(schoolId: string, id: string) {
  const result = await prisma.feeItem.updateMany({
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
