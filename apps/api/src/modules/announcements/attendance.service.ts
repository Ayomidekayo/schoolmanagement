import { prisma } from "../../database/prisma";



export async function getStudentAttendanceSummary(
  schoolId: string,
  studentId: string,
  filters?: {
    academicSessionId?: string;
    termId?: string;
  },
) {
  const student = await prisma.student.findFirst({
    where: {
      id: studentId,
      schoolId,
    },
  });

  if (!student) {
    throw new Error("Student not found");
  }

  const records =
    await prisma.attendanceRecord.findMany({
      where: {
        studentId,
        session: {
          schoolId,

          ...(filters?.academicSessionId
            ? {
                academicSessionId:
                  filters.academicSessionId,
              }
            : {}),

          ...(filters?.termId
            ? {
                termId: filters.termId,
              }
            : {}),
        },
      },
      select: {
        status: true,
      },
    });

  const total = records.length;

  const present = records.filter(
    (record) => record.status === "PRESENT",
  ).length;

  const absent = records.filter(
    (record) => record.status === "ABSENT",
  ).length;

  const late = records.filter(
    (record) => record.status === "LATE",
  ).length;

  const excused = records.filter(
    (record) => record.status === "EXCUSED",
  ).length;

  const attendanceRate =
    total === 0
      ? 0
      : Number(
          (((present + late) / total) * 100).toFixed(
            2,
          ),
        );

  return {
    student,
    summary: {
      total,
      present,
      absent,
      late,
      excused,
      attendanceRate,
    },
  };
}

export async function getClassAttendanceSummary(
  schoolId: string,
  sectionId: string,
  filters?: {
    academicSessionId?: string;
    termId?: string;
  },
) {
  const section = await prisma.section.findFirst({
    where: {
      id: sectionId,
      class: {
        schoolId,
      },
    },
    include: {
      class: true,
    },
  });

  if (!section) {
    throw new Error("Section not found");
  }

  const records =
    await prisma.attendanceRecord.findMany({
      where: {
        session: {
          schoolId,
          sectionId,

          ...(filters?.academicSessionId
            ? {
                academicSessionId:
                  filters.academicSessionId,
              }
            : {}),

          ...(filters?.termId
            ? {
                termId: filters.termId,
              }
            : {}),
        },
      },
      select: {
        status: true,
      },
    });

  const total = records.length;

  const present = records.filter(
    (record) => record.status === "PRESENT",
  ).length;

  const absent = records.filter(
    (record) => record.status === "ABSENT",
  ).length;

  const late = records.filter(
    (record) => record.status === "LATE",
  ).length;

  const excused = records.filter(
    (record) => record.status === "EXCUSED",
  ).length;

  const attendanceRate =
    total === 0
      ? 0
      : Number(
          (((present + late) / total) * 100).toFixed(
            2,
          ),
        );

  return {
    class: section.class,
    section,
    summary: {
      total,
      present,
      absent,
      late,
      excused,
      attendanceRate,
    },
  };
}