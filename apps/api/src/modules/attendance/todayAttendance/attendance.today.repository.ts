
import { prisma } from "../../../database/prisma.js";
import type {
  OpenTodayAttendanceResult,
  TodayAttendanceContext,
} from "./attendance.today.types.js";

function toDateOnly(value: string): Date {
  return new Date(`${value}T00:00:00.000Z`);
}

function dateKey(value: Date | null): string | null {
  return value ? value.toISOString().slice(0, 10) : null;
}

function isDateWithinPeriod(
  date: string,
  period: { startDate: Date | null; endDate: Date | null },
): boolean {
  const start = dateKey(period.startDate);
  const end = dateKey(period.endDate);
  return (!start || date >= start) && (!end || date <= end);
}

function getDateInTimezone(now: Date, timezone: string): string {
  let parts: Intl.DateTimeFormatPart[];

  try {
    parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(now);
  } catch {
    throw new Error(`The school's configured timezone "${timezone}" is invalid`);
  }

  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function isPrismaConflict(error: unknown): boolean {
  if (!error || typeof error !== "object" || !("code" in error)) return false;
  return error.code === "P2002" || error.code === "P2034";
}

const dailySessionSelect = {
  id: true,
  schoolId: true,
  academicSessionId: true,
  termId: true,
  classId: true,
  sectionId: true,
  attendanceDate: true,
  status: true,
  openedAt: true,
  closedAt: true,
  academicSession: { select: { id: true, name: true } },
  term: { select: { id: true, name: true } },
  class: { select: { id: true, name: true, code: true } },
  section: { select: { id: true, name: true, code: true } },
  _count: {
    select: { records: { where: { isDeleted: false } } },
  },
} as const;

/**
 * Resolve the school's current date from SchoolSetting.timezone, never from
 * the teacher's browser clock. SchoolSetting already defaults to Africa/Lagos.
 */

/**
 * Find one active class and its active sections.
 * The class must belong to the authenticated school.
 */
export async function findClassForTodayAttendance(
  schoolId: string,
  classId: string,
) {
  return prisma.academicClass.findFirst({
    where: {
      id: classId,
      schoolId,
      isActive: true,
      isDeleted: false,
    },
    select: {
      id: true,
      name: true,
      code: true,
      sections: {
        where: {
          isActive: true,
          isDeleted: false,
        },
        select: {
          id: true,
          name: true,
          code: true,
        },
        orderBy: [
          { sequence: "asc" },
          { name: "asc" },
        ],
      },
    },
  });
}

/**
 * Preserve the existing teacher attendance policy:
 * an active subject assignment in the class grants access
 * to that class's active sections.
 */
export async function findTeacherAssignedSubjectsForClass(
  schoolId: string,
  userId: string,
  classId: string,
): Promise<string[]> {
  const staff = await prisma.staff.findFirst({
    where: {
      schoolId,
      userId,
      staffType: "TEACHER",
      status: "ACTIVE",
      isDeleted: false,
    },
    select: {
      id: true,
    },
  });

  if (!staff) return [];

  const assignments = await prisma.classSubject.findMany({
    where: {
      classId,
      teacherId: staff.id,
      isActive: true,
      isDeleted: false,
      class: {
        schoolId,
        isActive: true,
        isDeleted: false,
      },
      subject: {
        isActive: true,
        isDeleted: false,
      },
    },
    select: {
      subject: {
        select: {
          name: true,
        },
      },
    },
  });

  return [
    ...new Set(assignments.map((item) => item.subject.name)),
  ];
}

/**
 * Retrieve eligible enrollment rows for the selected sections.
 *
 * Return student IDs rather than relying on a simple COUNT,
 * because a student could have both a term-specific enrollment
 * and a session-wide enrollment.
 */
export async function findEligibleEnrollmentRowsForSections(
  schoolId: string,
  academicSessionId: string,
  termId: string | null,
  classId: string,
  sectionIds: string[],
) {
  if (sectionIds.length === 0) return [];

  return prisma.enrollment.findMany({
    where: {
      isDeleted: false,
      status: "ACTIVE",
      academicSessionId,
      classId,
      sectionId: {
        in: sectionIds,
      },
      ...(termId
        ? {
            OR: [
              { termId },
              { termId: null },
            ],
          }
        : {
            termId: null,
          }),
      student: {
        schoolId,
        isDeleted: false,
        status: "ACTIVE",
      },
    },
    select: {
      studentId: true,
      sectionId: true,
    },
    orderBy: {
      studentId: "asc",
    },
  });
}
export async function getTodayAttendanceContext(
  schoolId: string,
): Promise<TodayAttendanceContext> {
  const [setting, configuration, sessions] = await prisma.$transaction([
    prisma.schoolSetting.findFirst({
      where: { schoolId, isDeleted: false },
      select: { timezone: true },
    }),
    prisma.schoolConfiguration.findFirst({
      where: { schoolId, isDeleted: false },
      select: { academicPeriodType: true, academicPeriodLabel: true },
    }),
    prisma.academicSession.findMany({
      where: {
        schoolId,
        isCurrent: true,
        isActive: true,
        isDeleted: false,
      },
      select: { id: true, name: true, startDate: true, endDate: true },
      take: 2,
    }),
  ]);

  const timezone = setting?.timezone?.trim() || "Africa/Lagos";
  const attendanceDate = getDateInTimezone(new Date(), timezone);

  if (sessions.length === 0) {
    throw new Error("No current active academic session is configured for this school");
  }

  if (sessions.length > 1) {
    throw new Error("More than one academic session is marked as current. Ask an administrator to correct the academic setup");
  }

  const academicSession = sessions[0];

  if (!isDateWithinPeriod(attendanceDate, academicSession)) {
    throw new Error("Today's date is outside the current academic session dates");
  }

  const terms = await prisma.term.findMany({
    where: {
      academicSessionId: academicSession.id,
      isActive: true,
      isDeleted: false,
    },
    select: {
      id: true,
      name: true,
      startDate: true,
      endDate: true,
      isCurrent: true,
    },
    orderBy: [{ sequence: "asc" }],
  });

  const flaggedCurrentTerms = terms.filter((term) => term.isCurrent);
  let currentTerm = null as (typeof terms)[number] | null;

  if (flaggedCurrentTerms.length > 1) {
    throw new Error("More than one academic period is marked as current. Ask an administrator to correct the academic setup");
  }

  if (flaggedCurrentTerms.length === 1) {
    currentTerm = flaggedCurrentTerms[0];
    if (!isDateWithinPeriod(attendanceDate, currentTerm)) {
      throw new Error("Today's date is outside the current academic period dates");
    }
  } else {
    const matchingTerms = terms.filter((term) =>
      isDateWithinPeriod(attendanceDate, term),
    );

    if (matchingTerms.length > 1) {
      throw new Error("Today's date matches multiple academic periods. Ask an administrator to review the academic calendar");
    }

    currentTerm = matchingTerms[0] ?? null;
  }

  // A TERM/SEMESTER/etc school must have a period covering today. CUSTOM may
  // legitimately run session-wide, which is represented by termId = null.
  if (!currentTerm && configuration?.academicPeriodType !== "CUSTOM") {
    const label = configuration?.academicPeriodLabel || "academic period";
    throw new Error(`No current ${label.toLowerCase()} is configured for today`);
  }

  return {
    attendanceDate,
    timezone,
    academicSession: {
      id: academicSession.id,
      name: academicSession.name,
      startDate: academicSession.startDate,
      endDate: academicSession.endDate,
    },
    term: currentTerm
      ? {
          id: currentTerm.id,
          name: currentTerm.name,
          startDate: currentTerm.startDate,
          endDate: currentTerm.endDate,
        }
      : null,
  };
}

/**
 * Current schema has no separate homeroom/class-teacher assignment. For now,
 * an active ClassSubject.teacherId assignment grants attendance access to the
 * active sections of that class. A dedicated SectionTeacher model is better
 * if the school needs a different homeroom teacher per section.
 */
export async function findTeacherAssignedSections(
  schoolId: string,
  userId: string,
) {
  const staff = await prisma.staff.findFirst({
    where: {
      schoolId,
      userId,
      staffType: "TEACHER",
      status: "ACTIVE",
      isDeleted: false,
    },
    select: { id: true },
  });

  if (!staff) return [];

  return prisma.classSubject.findMany({
    where: {
      teacherId: staff.id,
      isActive: true,
      isDeleted: false,
      class: {
        schoolId,
        isActive: true,
        isDeleted: false,
      },
      subject: {
        isActive: true,
        isDeleted: false,
      },
    },
    select: {
      subject: {
        select: { id: true, name: true, code: true },
      },
      class: {
        select: {
          id: true,
          name: true,
          code: true,
          sections: {
            where: { isActive: true, isDeleted: false },
            select: { id: true, name: true, code: true },
            orderBy: [{ sequence: "asc" }, { name: "asc" }],
          },
        },
      },
    },
  });
}

export async function findTodaySessionsForSections(
  schoolId: string,
  attendanceDate: string,
  sectionIds: string[],
) {
  if (sectionIds.length === 0) return [];

  return prisma.attendanceSession.findMany({
    where: {
      schoolId,
      attendanceDate: toDateOnly(attendanceDate),
      sectionId: { in: sectionIds },
      isDeleted: false,
    },
    select: {
      id: true,
      sectionId: true,
      status: true,
      _count: {
        select: { records: { where: { isDeleted: false } } },
      },
    },
  });
}

export async function findTodayRecordCounts(sessionIds: string[]) {
  if (sessionIds.length === 0) return [];

  return prisma.attendanceRecord.groupBy({
    by: ["sessionId", "status"],
    where: {
      sessionId: { in: sessionIds },
      isDeleted: false,
    },
    _count: { _all: true },
  });
}

/**
 * Idempotently opens today's register. The existing database unique constraint
 * @@unique([sectionId, attendanceDate]) is the final concurrency guard.
 */
export async function ensureTodayAttendanceSession(
  schoolId: string,
  userId: string,
  input: {
    attendanceDate: string;
    academicSessionId: string;
    termId: string | null;
    classId: string;
    sectionId: string;
  },
): Promise<OpenTodayAttendanceResult> {
  const attendanceDate = toDateOnly(input.attendanceDate);

  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      return await prisma.$transaction(async (tx) => {
        const getEligibleStudentIds = async () => {
          const enrollments = await tx.enrollment.findMany({
            where: {
              isDeleted: false,
              status: "ACTIVE",
              academicSessionId: input.academicSessionId,
              classId: input.classId,
              sectionId: input.sectionId,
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

          return [...new Set(enrollments.map((enrollment) => enrollment.studentId))];
        };

        const existing = await tx.attendanceSession.findUnique({
          where: {
            sectionId_attendanceDate: {
              sectionId: input.sectionId,
              attendanceDate,
            },
          },
          select: {
            id: true,
            schoolId: true,
            academicSessionId: true,
            termId: true,
            classId: true,
            sectionId: true,
            attendanceDate: true,
            status: true,
            isDeleted: true,
            _count: {
              select: { records: { where: { isDeleted: false } } },
            },
          },
        });

        let sessionId: string;
        let created = false;

        if (existing) {
          if (existing.schoolId !== schoolId || existing.classId !== input.classId) {
            throw new Error("Today's attendance register does not match this school's selected class");
          }
          if (existing.isDeleted) {
            throw new Error("A register for today has been archived. Ask an administrator to restore it");
          }
          if (
            existing.academicSessionId !== input.academicSessionId ||
            existing.termId !== input.termId
          ) {
            throw new Error("A register already exists for this class and date under a different academic period. Ask an administrator to review it");
          }

          sessionId = existing.id;

          // Recover an open legacy register that was created before the roster
          // existed. Do not change a closed register or append students after
          // a non-empty register has already started.
          if (existing.status === "OPEN" && existing._count.records === 0) {
            const anyRecords = await tx.attendanceRecord.count({
              where: { sessionId, isDeleted: true },
            });
            if (anyRecords > 0) {
              throw new Error("This register contains archived attendance records and needs administrator review");
            }

            const studentIds = await getEligibleStudentIds();
            if (studentIds.length === 0) {
              throw new Error("No active students are enrolled in this class and section for the current academic period");
            }

            await tx.attendanceRecord.createMany({
              data: studentIds.map((studentId) => ({
                sessionId,
                studentId,
                status: "UNMARKED" as const,
                method: "MANUAL" as const,
              })),
              skipDuplicates: true,
            });
          }
        } else {
          const section = await tx.section.findFirst({
            where: {
              id: input.sectionId,
              classId: input.classId,
              isActive: true,
              isDeleted: false,
              class: { schoolId, isActive: true, isDeleted: false },
            },
            select: { id: true },
          });
          if (!section) throw new Error("The selected section is not active or does not belong to this school and class");

          const studentIds = await getEligibleStudentIds();
          if (studentIds.length === 0) {
            throw new Error("No active students are enrolled in this class and section for the current academic period. No register was created");
          }

          const createdSession = await tx.attendanceSession.create({
            data: {
              schoolId,
              academicSessionId: input.academicSessionId,
              termId: input.termId,
              classId: input.classId,
              sectionId: input.sectionId,
              attendanceDate,
              status: "OPEN",
              markedById: userId,
            },
            select: { id: true },
          });

          sessionId = createdSession.id;
          created = true;

          await tx.attendanceRecord.createMany({
            data: studentIds.map((studentId) => ({
              sessionId,
              studentId,
              status: "UNMARKED" as const,
              method: "MANUAL" as const,
            })),
            skipDuplicates: true,
          });
        }

        const session = await tx.attendanceSession.findFirstOrThrow({
          where: { id: sessionId, schoolId, isDeleted: false },
          select: dailySessionSelect,
        });

        return {
          created,
          attendanceDate: input.attendanceDate,
          timezone: "", // Filled by the service from the resolved school context.
          session,
        };
      }, { isolationLevel: "Serializable" });
    } catch (error) {
      if (!isPrismaConflict(error)) throw error;

      const existing = await prisma.attendanceSession.findUnique({
        where: {
          sectionId_attendanceDate: {
            sectionId: input.sectionId,
            attendanceDate,
          },
        },
        select: {
          id: true,
          schoolId: true,
          academicSessionId: true,
          termId: true,
          classId: true,
          isDeleted: true,
        },
      });

      if (existing) {
        if (existing.schoolId !== schoolId || existing.classId !== input.classId) {
          throw new Error("Today's register exists but does not match this school and class");
        }
        if (existing.isDeleted) {
          throw new Error("A register for today has been archived. Ask an administrator to restore it");
        }
        if (
          existing.academicSessionId !== input.academicSessionId ||
          existing.termId !== input.termId
        ) {
          throw new Error("A register already exists for today under a different academic period");
        }
        // Retry once through the normal transaction so the existing session
        // is returned with the complete select shape and can be repaired if empty.
        if (attempt < 3) continue;
      }

      if (attempt === 3) throw error;
    }
  }

  throw new Error("Unable to open today's attendance register. Please retry");
}
