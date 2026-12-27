
import { prisma } from "../../database/prisma.js";
import type {
  AttendanceCorrectionListQuery,
  AttendanceRecordListQuery,
  AttendanceSessionListQuery,
  BulkMarkAttendanceInput,
  MarkAttendanceInput,
  OpenAttendanceSessionInput,
  RequestAttendanceCorrectionInput,
  ReviewAttendanceCorrectionInput,
} from "./attendance.types.js";

const attendanceSessionSelect = {
  id: true,
  schoolId: true,
  academicSessionId: true,
  termId: true,
  classId: true,
  sectionId: true,
  attendanceDate: true,
  status: true,
  markedById: true,
  openedAt: true,
  closedAt: true,
  createdAt: true,
  updatedAt: true,
  academicSession: {
    select: { id: true, name: true, isCurrent: true },
  },
  term: {
    select: { id: true, name: true, sequence: true },
  },
  class: {
    select: { id: true, name: true, code: true },
  },
  section: {
    select: { id: true, name: true, code: true },
  },
  _count: {
    select: {
      records: { where: { isDeleted: false } },
    },
  },
} as const;

const attendanceRecordSelect = {
  id: true,
  sessionId: true,
  studentId: true,
  status: true,
  method: true,
  checkInTime: true,
  note: true,
  markedById: true,
  createdAt: true,
  updatedAt: true,
  student: {
    select: {
      id: true,
      admissionNumber: true,
      firstName: true,
      middleName: true,
      lastName: true,
    },
  },
  markedBy: {
    select: { id: true, firstName: true, lastName: true },
  },
} as const;

const attendanceCorrectionSelect = {
  id: true,
  schoolId: true,
  attendanceRecordId: true,
  oldStatus: true,
  newStatus: true,
  oldMethod: true,
  newMethod: true,
  oldNote: true,
  newNote: true,
  reason: true,
  changedById: true,
  status: true,
  reviewedById: true,
  reviewedAt: true,
  reviewNote: true,
  createdAt: true,
  changedBy: {
    select: { id: true, firstName: true, lastName: true },
  },
  reviewedBy: {
    select: { id: true, firstName: true, lastName: true },
  },
  attendanceRecord: {
    select: {
      id: true,
      status: true,
      note: true,
      student: {
        select: {
          id: true,
          admissionNumber: true,
          firstName: true,
          middleName: true,
          lastName: true,
        },
      },
      session: {
        select: {
          id: true,
          attendanceDate: true,
          status: true,
          class: { select: { id: true, name: true, code: true } },
          section: { select: { id: true, name: true, code: true } },
        },
      },
    },
  },
} as const;

function toDateOnly(date: string): Date {
  return new Date(`${date}T00:00:00.000Z`);
}

function getSkip(page: number, limit: number): number {
  return (page - 1) * limit;
}

/** ============================================================
 * SESSION LIST / DETAIL
 * ============================================================ */
export async function findManySessions(
  schoolId: string,
  query: AttendanceSessionListQuery,
) {
  const where = {
    schoolId,
    isDeleted: false,
    ...(query.classId ? { classId: query.classId } : {}),
    ...(query.sectionId ? { sectionId: query.sectionId } : {}),
    ...(query.academicSessionId ? { academicSessionId: query.academicSessionId } : {}),
    ...(query.termId ? { termId: query.termId } : {}),
    ...(query.status ? { status: query.status } : {}),
    ...(query.fromDate || query.toDate
      ? {
          attendanceDate: {
            ...(query.fromDate ? { gte: toDateOnly(query.fromDate) } : {}),
            ...(query.toDate ? { lte: toDateOnly(query.toDate) } : {}),
          },
        }
      : {}),
  };

  const [items, total] = await prisma.$transaction([
    prisma.attendanceSession.findMany({
      where,
      select: attendanceSessionSelect,
      orderBy: [{ attendanceDate: "desc" }, { openedAt: "desc" }],
      skip: getSkip(query.page, query.limit),
      take: query.limit,
    }),
    prisma.attendanceSession.count({ where }),
  ]);

  return {
    items,
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    },
  };
}

export async function findSessionById(schoolId: string, id: string) {
  return prisma.attendanceSession.findFirst({
    where: { id, schoolId, isDeleted: false },
    select: attendanceSessionSelect,
  });
}

export async function findSessionByClassSectionAndDate(
  schoolId: string,
  classId: string,
  sectionId: string | null,
  attendanceDate: string,
) {
  return prisma.attendanceSession.findFirst({
    where: {
      schoolId,
      classId,
      sectionId,
      attendanceDate: toDateOnly(attendanceDate),
    },
    select: { id: true, status: true, isDeleted: true },
  });
}

/** ============================================================
 * SESSION OPENING AND ROSTER INITIALIZATION
 * ============================================================ */
export async function createSessionWithRoster(
  schoolId: string,
  markedById: string,
  input: OpenAttendanceSessionInput,
) {
  const attendanceDate = toDateOnly(input.attendanceDate);
  const sectionId = input.sectionId ?? null;

  return prisma.$transaction(async (tx) => {
    const existing = await tx.attendanceSession.findFirst({
      where: {
        schoolId,
        classId: input.classId,
        sectionId,
        attendanceDate,
      },
      select: { id: true },
    });

    if (existing) {
      throw new Error("An attendance session already exists for this class/section and date");
    }

    const enrollments = await tx.enrollment.findMany({
      where: {
        isDeleted: false,
        status: "ACTIVE",
        academicSessionId: input.academicSessionId,
        classId: input.classId,
        sectionId,
        ...(input.termId
          ? { OR: [{ termId: input.termId }, { termId: null }] }
          : { termId: null }),
        student: {
          schoolId,
          isDeleted: false,
          status: "ACTIVE",
        },
      },
      select: { studentId: true },
      orderBy: { studentId: "asc" },
    });

    const uniqueStudentIds = [...new Set(enrollments.map((row) => row.studentId))];

    const session = await tx.attendanceSession.create({
      data: {
        schoolId,
        academicSessionId: input.academicSessionId,
        termId: input.termId ?? null,
        classId: input.classId,
        sectionId,
        attendanceDate,
        status: "OPEN",
        markedById,
      },
      select: { id: true },
    });

    if (uniqueStudentIds.length > 0) {
      await tx.attendanceRecord.createMany({
        data: uniqueStudentIds.map((studentId) => ({
          sessionId: session.id,
          studentId,
          status: "UNMARKED",
          method: "MANUAL",
        })),
        skipDuplicates: true,
      });
    }

    return tx.attendanceSession.findFirstOrThrow({
      where: { id: session.id, schoolId, isDeleted: false },
      select: attendanceSessionSelect,
    });
  }, { isolationLevel: "Serializable" });
}

/** ============================================================
 * ROSTER / SUMMARY
 * ============================================================ */
export async function findManyRecords(
  schoolId: string,
  sessionId: string,
  query: AttendanceRecordListQuery,
) {
  const where = {
    sessionId,
    isDeleted: false,
    session: { schoolId, isDeleted: false },
    ...(query.status ? { status: query.status } : {}),
    ...(query.search
      ? {
          student: {
            schoolId,
            isDeleted: false,
            OR: [
              { admissionNumber: { contains: query.search, mode: "insensitive" as const } },
              { firstName: { contains: query.search, mode: "insensitive" as const } },
              { middleName: { contains: query.search, mode: "insensitive" as const } },
              { lastName: { contains: query.search, mode: "insensitive" as const } },
            ],
          },
        }
      : { student: { schoolId, isDeleted: false } }),
  };

  const [items, total] = await prisma.$transaction([
    prisma.attendanceRecord.findMany({
      where,
      select: attendanceRecordSelect,
      orderBy: [
        { student: { lastName: "asc" } },
        { student: { firstName: "asc" } },
        { student: { admissionNumber: "asc" } },
      ],
      skip: getSkip(query.page, query.limit),
      take: query.limit,
    }),
    prisma.attendanceRecord.count({ where }),
  ]);

  return {
    items,
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    },
  };
}

export async function getSummary(schoolId: string, sessionId: string) {
  const grouped = await prisma.attendanceRecord.groupBy({
    by: ["status"],
    where: {
      sessionId,
      isDeleted: false,
      session: { schoolId, isDeleted: false },
    },
    _count: { _all: true },
  });

  const values = new Map<string, number>(
    grouped.map((item) => [String(item.status), item._count._all] as const),
  );
  const unmarked = values.get("UNMARKED") ?? 0;
  const present = values.get("PRESENT") ?? 0;
  const absent = values.get("ABSENT") ?? 0;
  const late = values.get("LATE") ?? 0;
  const excused = values.get("EXCUSED") ?? 0;
  const total = unmarked + present + absent + late + excused;
  const marked = total - unmarked;

  return {
    total,
    unmarked,
    present,
    absent,
    late,
    excused,
    marked,
    completionPercentage: total === 0 ? 100 : Math.round((marked / total) * 10000) / 100,
  };
}

/** ============================================================
 * MARK ONE / BULK MARK
 * ============================================================ */
export async function markRecord(
  schoolId: string,
  sessionId: string,
  recordId: string,
  markedById: string,
  input: MarkAttendanceInput,
) {
  return prisma.$transaction(async (tx) => {
    const session = await tx.attendanceSession.findFirst({
      where: { id: sessionId, schoolId, isDeleted: false },
      select: { id: true, status: true },
    });
    if (!session) throw new Error("Attendance session not found");
    if (session.status !== "OPEN") throw new Error("Attendance session is closed");

    const existing = await tx.attendanceRecord.findFirst({
      where: {
        id: recordId,
        sessionId,
        isDeleted: false,
        session: { schoolId, isDeleted: false },
        student: { schoolId, isDeleted: false },
      },
      select: attendanceRecordSelect,
    });
    if (!existing) throw new Error("Attendance record not found");

    const note = input.note ?? null;
    if (existing.status !== "UNMARKED") {
      if (existing.status === input.status && (existing.note ?? null) === note) {
        return existing;
      }
      throw new Error("Attendance is already marked. Submit a correction request to change it");
    }

    const updated = await tx.attendanceRecord.updateMany({
      where: { id: recordId, sessionId, isDeleted: false, status: "UNMARKED" },
      data: {
        status: input.status,
        note,
        markedById,
        method: "MANUAL",
      },
    });
    if (updated.count !== 1) throw new Error("Attendance changed concurrently. Refresh and try again");

    return tx.attendanceRecord.findFirstOrThrow({
      where: { id: recordId, sessionId, isDeleted: false },
      select: attendanceRecordSelect,
    });
  }, { isolationLevel: "Serializable" });
}

export async function bulkMarkRecords(
  schoolId: string,
  sessionId: string,
  markedById: string,
  input: BulkMarkAttendanceInput,
) {
  return prisma.$transaction(async (tx) => {
    const session = await tx.attendanceSession.findFirst({
      where: { id: sessionId, schoolId, isDeleted: false },
      select: { id: true, status: true },
    });
    if (!session) throw new Error("Attendance session not found");
    if (session.status !== "OPEN") throw new Error("Attendance session is closed");

    const studentIds = input.records.map((item) => item.studentId);
    const existingRecords = await tx.attendanceRecord.findMany({
      where: {
        sessionId,
        studentId: { in: studentIds },
        isDeleted: false,
        session: { schoolId, isDeleted: false },
        student: { schoolId, isDeleted: false },
      },
      select: {
        id: true,
        studentId: true,
        status: true,
        note: true,
      },
    });

    const byStudentId = new Map(existingRecords.map((record) => [record.studentId, record]));
    const missing = studentIds.filter((studentId) => !byStudentId.has(studentId));
    if (missing.length > 0) {
      throw new Error("One or more students are not on this attendance roster");
    }

    const work = input.records.map((item) => {
      const record = byStudentId.get(item.studentId)!;
      const note = item.note ?? null;
      if (record.status !== "UNMARKED") {
        if (record.status === item.status && (record.note ?? null) === note) {
          return { recordId: record.id, noOp: true, status: item.status, note };
        }
        throw new Error(`Attendance for student ${item.studentId} is already marked; use a correction request`);
      }
      return { recordId: record.id, noOp: false, status: item.status, note };
    });

    for (const item of work) {
      if (item.noOp) continue;
      const updated = await tx.attendanceRecord.updateMany({
        where: { id: item.recordId, sessionId, isDeleted: false, status: "UNMARKED" },
        data: {
          status: item.status,
          note: item.note,
          markedById,
          method: "MANUAL",
        },
      });
      if (updated.count !== 1) {
        throw new Error("Attendance changed concurrently. No bulk changes were committed; refresh and try again");
      }
    }

    return tx.attendanceRecord.findMany({
      where: { sessionId, studentId: { in: studentIds }, isDeleted: false },
      select: attendanceRecordSelect,
      orderBy: [{ student: { lastName: "asc" } }, { student: { firstName: "asc" } }],
    });
  }, { isolationLevel: "Serializable" });
}

/** ============================================================
 * CLOSE SESSION
 * ============================================================ */
export async function closeSession(schoolId: string, sessionId: string) {
  return prisma.$transaction(async (tx) => {
    const session = await tx.attendanceSession.findFirst({
      where: { id: sessionId, schoolId, isDeleted: false },
      select: { id: true, status: true },
    });
    if (!session) throw new Error("Attendance session not found");
    if (session.status === "CLOSED") throw new Error("Attendance session is already closed");

    const unmarkedCount = await tx.attendanceRecord.count({
      where: { sessionId, isDeleted: false, status: "UNMARKED" },
    });
    if (unmarkedCount > 0) {
      throw new Error(`Cannot close attendance while ${unmarkedCount} student(s) remain unmarked`);
    }

    const result = await tx.attendanceSession.updateMany({
      where: { id: sessionId, schoolId, isDeleted: false, status: "OPEN" },
      data: { status: "CLOSED", closedAt: new Date() },
    });
    if (result.count !== 1) throw new Error("Attendance session changed concurrently; refresh and try again");

    return tx.attendanceSession.findFirstOrThrow({
      where: { id: sessionId, schoolId, isDeleted: false },
      select: attendanceSessionSelect,
    });
  }, { isolationLevel: "Serializable" });
}

/** ============================================================
 * CORRECTION REQUESTS
 * ============================================================ */
export async function createCorrectionRequest(
  schoolId: string,
  recordId: string,
  changedById: string,
  input: RequestAttendanceCorrectionInput,
) {
  return prisma.$transaction(async (tx) => {
    const record = await tx.attendanceRecord.findFirst({
      where: {
        id: recordId,
        isDeleted: false,
        session: { schoolId, isDeleted: false },
        student: { schoolId, isDeleted: false },
      },
      select: {
        id: true,
        status: true,
        method: true,
        note: true,
        session: { select: { id: true, status: true } },
      },
    });
    if (!record) throw new Error("Attendance record not found");
    if (record.status === "UNMARKED") throw new Error("Mark attendance before requesting a correction");
    const requestedNote = input.newNote !== undefined ? input.newNote : record.note;
    const requestedMethod = input.newMethod ?? record.method;
    if (
      record.status === input.newStatus &&
      (record.note ?? null) === (requestedNote ?? null) &&
      record.method === requestedMethod
    ) {
      throw new Error("The requested correction does not change the existing attendance");
    }

    const pending = await tx.attendanceCorrection.findFirst({
      where: { schoolId, attendanceRecordId: recordId, isDeleted: false, status: "PENDING" },
      select: { id: true },
    });
    if (pending) throw new Error("A correction request is already pending for this attendance record");

    return tx.attendanceCorrection.create({
      data: {
        schoolId,
        attendanceRecordId: record.id,
        oldStatus: record.status,
        newStatus: input.newStatus,
        oldMethod: record.method,
        newMethod: requestedMethod,
        oldNote: record.note,
        newNote: requestedNote,
        reason: input.reason.trim(),
        changedById,
        status: "PENDING",
      },
      select: attendanceCorrectionSelect,
    });
  }, { isolationLevel: "Serializable" });
}

export async function findManyCorrections(
  schoolId: string,
  query: AttendanceCorrectionListQuery,
) {
  const where = {
    schoolId,
    isDeleted: false,
    ...(query.status ? { status: query.status } : {}),
    ...(query.recordId ? { attendanceRecordId: query.recordId } : {}),
  };

  const [items, total] = await prisma.$transaction([
    prisma.attendanceCorrection.findMany({
      where,
      select: attendanceCorrectionSelect,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: getSkip(query.page, query.limit),
      take: query.limit,
    }),
    prisma.attendanceCorrection.count({ where }),
  ]);

  return {
    items,
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    },
  };
}

export async function approveCorrection(
  schoolId: string,
  correctionId: string,
  reviewerId: string,
  input: ReviewAttendanceCorrectionInput,
) {
  return prisma.$transaction(async (tx) => {
    const correction = await tx.attendanceCorrection.findFirst({
      where: { id: correctionId, schoolId, isDeleted: false },
      select: {
        id: true,
        status: true,
        changedById: true,
        attendanceRecordId: true,
        oldStatus: true,
        newStatus: true,
        oldMethod: true,
        newMethod: true,
        oldNote: true,
        newNote: true,
      },
    });
    if (!correction) throw new Error("Attendance correction not found");
    if (correction.status !== "PENDING") throw new Error("This correction has already been reviewed");
    if (correction.changedById === reviewerId) throw new Error("You cannot approve your own attendance correction");

    const record = await tx.attendanceRecord.findFirst({
      where: {
        id: correction.attendanceRecordId,
        isDeleted: false,
        session: { schoolId, isDeleted: false },
      },
      select: { id: true, status: true, method: true, note: true },
    });
    if (!record) throw new Error("Attendance record for this correction was not found");
    if (
      record.status !== correction.oldStatus ||
      record.method !== correction.oldMethod ||
      (record.note ?? null) !== (correction.oldNote ?? null)
    ) {
      throw new Error("Attendance changed since this correction was requested; reject it and submit a new request");
    }

    const update = await tx.attendanceRecord.updateMany({
      where: {
        id: record.id,
        isDeleted: false,
        status: correction.oldStatus,
        method: correction.oldMethod,
        note: correction.oldNote,
      },
      data: {
        status: correction.newStatus,
        method: correction.newMethod,
        note: correction.newNote,
      },
    });
    if (update.count !== 1) throw new Error("Attendance changed concurrently; refresh and try again");

    const reviewed = await tx.attendanceCorrection.updateMany({
      where: { id: correctionId, schoolId, isDeleted: false, status: "PENDING" },
      data: {
        status: "APPROVED",
        reviewedById: reviewerId,
        reviewedAt: new Date(),
        reviewNote: input.reviewNote ?? null,
      },
    });
    if (reviewed.count !== 1) {
      throw new Error("Correction was reviewed concurrently; refresh and try again");
    }

    return tx.attendanceCorrection.findFirstOrThrow({
      where: { id: correctionId, schoolId, isDeleted: false },
      select: attendanceCorrectionSelect,
    });
  }, { isolationLevel: "Serializable" });
}

export async function rejectCorrection(
  schoolId: string,
  correctionId: string,
  reviewerId: string,
  input: ReviewAttendanceCorrectionInput,
) {
  const current = await prisma.attendanceCorrection.findFirst({
    where: { id: correctionId, schoolId, isDeleted: false },
    select: { id: true, status: true, changedById: true },
  });
  if (!current) throw new Error("Attendance correction not found");
  if (current.status !== "PENDING") throw new Error("This correction has already been reviewed");
  if (current.changedById === reviewerId) throw new Error("You cannot review your own attendance correction");

  const updated = await prisma.attendanceCorrection.updateMany({
    where: { id: correctionId, schoolId, isDeleted: false, status: "PENDING" },
    data: {
      status: "REJECTED",
      reviewedById: reviewerId,
      reviewedAt: new Date(),
      reviewNote: input.reviewNote ?? null,
    },
  });
  if (updated.count !== 1) throw new Error("Correction was reviewed by another user; refresh and try again");

  return prisma.attendanceCorrection.findFirstOrThrow({
    where: { id: correctionId, schoolId, isDeleted: false },
    select: attendanceCorrectionSelect,
  });
}

/** ============================================================
 * REFERENCE DATA VALIDATION HELPERS
 * ============================================================ */
export async function findAcademicSession(schoolId: string, academicSessionId: string) {
  return prisma.academicSession.findFirst({
    where: { id: academicSessionId, schoolId, isDeleted: false },
    select: { id: true, name: true, isActive: true, startDate: true, endDate: true },
  });
}

export async function findTermInSession(academicSessionId: string, termId: string) {
  return prisma.term.findFirst({
    where: { id: termId, academicSessionId, isDeleted: false },
    select: { id: true, name: true, isActive: true, startDate: true, endDate: true },
  });
}

export async function findClass(schoolId: string, classId: string) {
  return prisma.academicClass.findFirst({
    where: { id: classId, schoolId, isDeleted: false },
    select: { id: true, name: true, isActive: true },
  });
}

export async function findSection(classId: string, sectionId: string) {
  return prisma.section.findFirst({
    where: { id: sectionId, classId, isDeleted: false },
    select: { id: true, name: true, classId: true, isActive: true },
  });
}

export async function findAttendanceRecord(schoolId: string, recordId: string) {
  return prisma.attendanceRecord.findFirst({
    where: {
      id: recordId,
      isDeleted: false,
      session: { schoolId, isDeleted: false },
      student: { schoolId, isDeleted: false },
    },
    select: attendanceRecordSelect,
  });
}


/** Read the school's class-section setting. Missing configuration defaults
 * to enabled so existing schools retain their current section-based flow. */
export async function findSectionConfiguration(schoolId: string) {
  return prisma.schoolConfiguration.findFirst({
    where: { schoolId, isDeleted: false },
    select: { sectionEnabled: true },
  });
}
