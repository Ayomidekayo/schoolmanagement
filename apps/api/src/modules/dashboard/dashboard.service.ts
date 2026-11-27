import { prisma } from "../../database/prisma.js";

export async function getDashboardOverview(
  schoolId: string,
) {
  const [
    students,
    teachers,
    parents,
    classes,
    subjects,
    attendanceSessions,
    attendanceRecords,
  ] = await Promise.all([
    prisma.student.count({
      where: {
        schoolId,
        status: "ACTIVE",
      },
    }),

    prisma.staff.count({
      where: {
        schoolId,
        staffType: "TEACHER",
        status: "ACTIVE",
      },
    }),

    prisma.parent.count({
      where: {
        schoolId,
        isActive: true,
      },
    }),

    prisma.academicClass.count({
      where: {
        schoolId,
        isActive: true,
      },
    }),

    prisma.subject.count({
      where: {
        schoolId,
        isActive: true,
      },
    }),

    prisma.attendanceSession.count({
      where: {
        schoolId,
      },
    }),

    prisma.attendanceRecord.findMany({
      where: {
        session: {
          schoolId,
        },
      },
      select: {
        status: true,
      },
    }),
  ]);

  const present = attendanceRecords.filter(
    (record) => record.status === "PRESENT",
  ).length;

  const late = attendanceRecords.filter(
    (record) => record.status === "LATE",
  ).length;

  const absent = attendanceRecords.filter(
    (record) => record.status === "ABSENT",
  ).length;

  const excused = attendanceRecords.filter(
    (record) => record.status === "EXCUSED",
  ).length;

  const totalAttendanceRecords =
    attendanceRecords.length;

  const attendanceRate =
    totalAttendanceRecords === 0
      ? 0
      : Number(
          (
            ((present + late) /
              totalAttendanceRecords) *
            100
          ).toFixed(2),
        );

  return {
    students,
    teachers,
    parents,
    classes,
    subjects,

    attendance: {
      rate: attendanceRate,
      totalRecords: totalAttendanceRecords,
      sessions: attendanceSessions,
      present,
      late,
      absent,
      excused,
    },
  };
}