import { prisma } from "../../database/prisma.js";
import type { RoleLookupQuery } from "./role.schema.js";

export async function findRolesForLookup(
  query: RoleLookupQuery,
) {
  const { search, limit } = query;

  return prisma.role.findMany({
    where: {
      ...(search
        ? {
            name: {
              contains: search,
              mode: "insensitive",
            },
          }
        : {}),
    },

    select: {
      id: true,
      name: true,
      description: true,
    },

    orderBy: {
      name: "asc",
    },

    take: limit,
  });
}