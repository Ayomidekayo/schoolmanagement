import { prisma } from "../../../database/prisma.js";

export async function listSubscriptionPlans() {
  return prisma.subscriptionPlan.findMany({
    where: {
      isActive: true,
    },
    orderBy: {
      createdAt: "asc",
    },
    include: {
      features: {
        include: {
          feature: true,
        },
      },
    },
  });
}
