import * as repository from "./attendance.today.repository.js";
import type {
  ClassTodayAttendanceOverview,
  OpenTodayAttendanceResult,
  TodayAttendanceCounts,
  TodayAttendanceOverview,
  TodayAttendanceSection,
} from "./attendance.today.types.js";

function emptyCounts(): TodayAttendanceCounts {
  return {
    total: 0,
    unmarked: 0,
    present: 0,
    absent: 0,
    late: 0,
    excused: 0,
    marked: 0,
    completionPercentage: 0,
  };
}

export class AttendanceTodayAccessError extends Error {
  constructor(
    message: string,
    public readonly statusCode: 403 | 404,
  ) {
    super(message);
    this.name = "AttendanceTodayAccessError";
  }
}

const ADMIN_ROLES = new Set([
  "SCHOOL_OWNER",
  "SCHOOL_ADMIN",
]);

function emptyEnrollmentCounts(
  total: number,
): TodayAttendanceCounts {
  return {
    total,
    unmarked: total,
    present: 0,
    absent: 0,
    late: 0,
    excused: 0,
    marked: 0,
    completionPercentage: 0,
  };
}

function isSchoolAdministrator(roles: string[]) {
  return roles.some((role) => ADMIN_ROLES.has(role));
}

async function assertClassAttendanceAccess(
  schoolId: string,
  userId: string,
  roles: string[],
  classId: string,
) {
  const classRecord =
    await repository.findClassForTodayAttendance(
      schoolId,
      classId,
    );

  if (!classRecord) {
    throw new AttendanceTodayAccessError(
      "Class not found or inactive.",
      404,
    );
  }

  const isRestrictedTeacher =
    roles.includes("TEACHER") &&
    !isSchoolAdministrator(roles);

  let subjects: string[] = [];

  if (isRestrictedTeacher) {
    subjects =
      await repository.findTeacherAssignedSubjectsForClass(
        schoolId,
        userId,
        classId,
      );

    if (subjects.length === 0) {
      throw new AttendanceTodayAccessError(
        "You are not assigned to teach this class.",
        403,
      );
    }
  }

  return {
    classRecord,
    subjects,
  };
}

/**
 * Get today's attendance overview for one class.
 */
export async function getClassTodayAttendance(
  schoolId: string,
  userId: string,
  roles: string[],
  classId: string,
): Promise<ClassTodayAttendanceOverview> {
  const context =
    await repository.getTodayAttendanceContext(schoolId);

  const { classRecord, subjects } =
    await assertClassAttendanceAccess(
      schoolId,
      userId,
      roles,
      classId,
    );

  const sectionIds = classRecord.sections.map(
    (section) => section.id,
  );

  const [
    sessions,
    enrollmentRows,
  ] = await Promise.all([
    repository.findTodaySessionsForSections(
      schoolId,
      context.attendanceDate,
      sectionIds,
    ),

    repository.findEligibleEnrollmentRowsForSections(
      schoolId,
      context.academicSession.id,
      context.term?.id ?? null,
      classId,
      sectionIds,
    ),
  ]);

  const sessionIds = sessions.map(
    (session) => session.id,
  );

  const groupedCounts =
    await repository.findTodayRecordCounts(sessionIds);

  const sessionsBySection = new Map(
    sessions.map((session) => [
      session.sectionId,
      session,
    ]),
  );

  const enrolledStudentsBySection =
    new Map<string, Set<string>>();

  for (const row of enrollmentRows) {
    if (!row.sectionId) continue;

    const students =
      enrolledStudentsBySection.get(row.sectionId) ??
      new Set<string>();

    students.add(row.studentId);

    enrolledStudentsBySection.set(
      row.sectionId,
      students,
    );
  }

  const countsBySession =
    new Map<string, TodayAttendanceCounts>();

  for (const group of groupedCounts) {
    const counts =
      countsBySession.get(group.sessionId) ??
      emptyCounts();

    const amount = group._count._all;

    counts.total += amount;

    switch (group.status) {
      case "UNMARKED":
        counts.unmarked += amount;
        break;

      case "PRESENT":
        counts.present += amount;
        break;

      case "ABSENT":
        counts.absent += amount;
        break;

      case "LATE":
        counts.late += amount;
        break;

      case "EXCUSED":
        counts.excused += amount;
        break;
    }

    counts.marked =
      counts.total - counts.unmarked;

    counts.completionPercentage =
      counts.total === 0
        ? 0
        : Math.round(
            (counts.marked / counts.total) * 10000,
          ) / 100;

    countsBySession.set(
      group.sessionId,
      counts,
    );
  }

  const classInfo = {
    id: classRecord.id,
    name: classRecord.name,
    code: classRecord.code,
  };

  const sections: TodayAttendanceSection[] =
    classRecord.sections.map((section) => {
      const session =
        sessionsBySection.get(section.id);

      const eligibleCount =
        enrolledStudentsBySection.get(section.id)?.size ?? 0;

      const notStartedCounts =
        emptyEnrollmentCounts(eligibleCount);

      let counts = notStartedCounts;

      if (session) {
        const recordedCounts =
          countsBySession.get(session.id);

        if (recordedCounts) {
          counts = recordedCounts;
        } else if (
          session.status !== "OPEN" ||
          session._count.records > 0
        ) {
          counts = emptyCounts();
        }
      }

      return {
        class: classInfo,
        section: {
          id: section.id,
          name: section.name,
          code: section.code,
        },
        subjects,
        attendance: {
          status: session?.status ?? "NOT_TAKEN",
          sessionId: session?.id ?? null,
          counts,
        },
      };
    });

  return {
    ...context,
    class: classInfo,
    sections,
  };
}

/**
 * Open today's register from a specific class.
 *
 * The existing teacher assignment restrictions remain
 * in place. School administrators can access all active
 * sections when the route permission permits it.
 */
export async function openClassTodayAttendanceRegister(
  schoolId: string,
  userId: string,
  roles: string[],
  classId: string,
  sectionId: string,
): Promise<OpenTodayAttendanceResult> {
  const context =
    await repository.getTodayAttendanceContext(schoolId);

  const { classRecord } =
    await assertClassAttendanceAccess(
      schoolId,
      userId,
      roles,
      classId,
    );

  const section = classRecord.sections.find(
    (item) => item.id === sectionId,
  );

  if (!section) {
    throw new AttendanceTodayAccessError(
      "This section does not belong to the selected class or is inactive.",
      404,
    );
  }

  const result =
    await repository.ensureTodayAttendanceSession(
      schoolId,
      userId,
      {
        attendanceDate: context.attendanceDate,
        academicSessionId: context.academicSession.id,
        termId: context.term?.id ?? null,
        classId,
        sectionId,
      },
    );

  return {
    ...result,
    timezone: context.timezone,
  };
}

export async function getTodayAttendanceSections(
  schoolId: string,
  userId: string,
): Promise<TodayAttendanceOverview> {
  const context = await repository.getTodayAttendanceContext(schoolId);
  const assignments = await repository.findTeacherAssignedSections(schoolId, userId);

  const bySection = new Map<string, TodayAttendanceSection>();

  for (const assignment of assignments) {
    for (const section of assignment.class.sections) {
      const existing = bySection.get(section.id);
      if (existing) {
        if (!existing.subjects.includes(assignment.subject.name)) {
          existing.subjects.push(assignment.subject.name);
        }
        continue;
      }

      bySection.set(section.id, {
        class: {
          id: assignment.class.id,
          name: assignment.class.name,
          code: assignment.class.code,
        },
        section: {
          id: section.id,
          name: section.name,
          code: section.code,
        },
        subjects: [assignment.subject.name],
        attendance: {
          status: "NOT_TAKEN",
          sessionId: null,
          counts: emptyCounts(),
        },
      });
    }
  }

  const sections = [...bySection.values()].sort((a, b) =>
    `${a.class.name} ${a.section.name}`.localeCompare(`${b.class.name} ${b.section.name}`),
  );

  const sectionIds = sections.map((item) => item.section.id);
  const sessions = await repository.findTodaySessionsForSections(
    schoolId,
    context.attendanceDate,
    sectionIds,
  );

  const sessionsBySection = new Map(sessions.map((session) => [session.sectionId, session]));
  const sessionIds = sessions.map((session) => session.id);
  const groupedCounts = await repository.findTodayRecordCounts(sessionIds);
  const countsBySession = new Map<string, TodayAttendanceCounts>();

  for (const group of groupedCounts) {
    const counts = countsBySession.get(group.sessionId) ?? emptyCounts();
    const amount = group._count._all;
    counts.total += amount;

    switch (group.status) {
      case "UNMARKED": counts.unmarked += amount; break;
      case "PRESENT": counts.present += amount; break;
      case "ABSENT": counts.absent += amount; break;
      case "LATE": counts.late += amount; break;
      case "EXCUSED": counts.excused += amount; break;
    }

    counts.marked = counts.total - counts.unmarked;
    counts.completionPercentage = counts.total === 0
      ? 0
      : Math.round((counts.marked / counts.total) * 10000) / 100;
    countsBySession.set(group.sessionId, counts);
  }

  for (const section of sections) {
    const session = sessionsBySection.get(section.section.id);
    if (!session) continue;

    section.attendance = {
      status: session.status,
      sessionId: session.id,
      counts: countsBySession.get(session.id) ?? emptyCounts(),
    };
  }

  return { ...context, sections };
}

export async function openOrGetTodayAttendanceRegister(
  schoolId: string,
  userId: string,
  sectionId: string,
): Promise<OpenTodayAttendanceResult> {
  const context = await repository.getTodayAttendanceContext(schoolId);
  const assignments = await repository.findTeacherAssignedSections(schoolId, userId);

  const assignedSection = assignments.find((assignment) =>
    assignment.class.sections.some((section) => section.id === sectionId),
  );

  if (!assignedSection) {
    throw new Error("You are not assigned to teach this class or section");
  }

  const section = assignedSection.class.sections.find((item) => item.id === sectionId);
  if (!section) throw new Error("Assigned section not found");

  const result = await repository.ensureTodayAttendanceSession(
    schoolId,
    userId,
    {
      attendanceDate: context.attendanceDate,
      academicSessionId: context.academicSession.id,
      termId: context.term?.id ?? null,
      classId: assignedSection.class.id,
      sectionId,
    },
  );

  return {
    ...result,
    timezone: context.timezone,
  };
}
