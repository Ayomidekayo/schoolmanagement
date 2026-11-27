import { prisma } from "../../../database/prisma.js";

export async function listPlatformUsers() {
  return prisma.user.findMany({
    where: {
      platformRoles: {
        some: {},
      },
    },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      status: true,
      createdAt: true,
      platformRoles: {
        select: {
          role: true,
        },
      },
    },
  });
}
