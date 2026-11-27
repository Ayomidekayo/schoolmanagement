import { prisma } from "../../database/prisma.js";

export async function getPlatformDashboardSummary() {
  const [
    totalSchools,
    activeSchools,
    totalUsers,
    totalStudents,
  ] = await prisma.$transaction([
    prisma.school.count({
      where: { isDeleted: false },
    }),
    prisma.school.count({
      where: {
        isDeleted: false,
        status: "ACTIVE",
      },
    }),
    prisma.user.count({
      where: { status: "ACTIVE" },
    }),
    prisma.student.count({
      where: { isDeleted: false },
    }),
  ]);

  return {
    schools: {
      total: totalSchools,
      active: activeSchools,
    },
    users: totalUsers,
    students: totalStudents,
  };
}
