import { prisma } from "../../../database/prisma.js";

export async function listPlatformSchools(input: {
  search?: string;
  status?: string;
  page: number;
  limit: number;
}) {
  const skip = (input.page - 1) * input.limit;

  const where = {
    isDeleted: false,
    ...(input.status ? { status: input.status as never } : {}),
    ...(input.search
      ? {
          OR: [
            { name: { contains: input.search, mode: "insensitive" as const } },
            { email: { contains: input.search, mode: "insensitive" as const } },
            { slug: { contains: input.search, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [items, total] = await prisma.$transaction([
    prisma.school.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: input.limit,
      select: {
        id: true,
        name: true,
        slug: true,
        status: true,
        email: true,
        city: true,
        state: true,
        country: true,
        createdAt: true,
        _count: {
          select: {
            memberships: true,
            students: true,
            academicSessions: true,
          },
        },
      },
    }),
    prisma.school.count({ where }),
  ]);

  return {
    items,
    pagination: {
      page: input.page,
      limit: input.limit,
      total,
      totalPages: Math.ceil(total / input.limit),
    },
  };
}

export async function getPlatformSchoolById(id: string) {
  return prisma.school.findFirst({
    where: {
      id,
      isDeleted: false,
    },
    select: {
      id: true,
      name: true,
      slug: true,
      status: true,
      email: true,
      phone: true,
      address: true,
      city: true,
      state: true,
      country: true,
      logoUrl: true,
      primaryColor: true,
      secondaryColor: true,
      createdAt: true,
      updatedAt: true,
      _count: {
        select: {
          memberships: true,
          students: true,
          academicSessions: true,
          terms: true,
          academicClasses: true,
        },
      },
    },
  });
}
