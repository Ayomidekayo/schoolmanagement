import { prisma } from "../../../database/prisma.js";
import { AcademicContextError, resolveAcademicContext } from "../../academics/academic-context/academic-context.service.js";
import * as repository from "./student-portal.repository.js";
import * as studentRepository from "./student-portal.repository.js";
import type {
  StudentPortalEnrollmentDto,
  StudentPortalGuardianDto,
  StudentPortalStudentDto,
  StudentPortalAttendanceOverviewDto,
  StudentPortalAttendanceResponseDto,
  StudentPortalAttendanceWeekDto,
} from "./student-portal.types.js";
import * as timetableRepository from "../student/timetable/student-portal.timetable.repository.js";
type StudentEnrollmentRecord = Awaited<
  ReturnType<typeof repository.findStudentEnrollments>
>[number];

export class StudentPortalError extends Error {
  constructor(message: string, public readonly statusCode = 400) {
    super(message);
    this.name = "StudentPortalError";
  }
}

function toIso(value: Date | null): string | null {
  return value ? value.toISOString() : null;
}

function fullName(parts: Array<string | null | undefined>): string {
  return parts.map((part) => part?.trim()).filter(Boolean).join(" ");
}

async function requireStudent(schoolId: string, userId: string) {
  if (!schoolId?.trim() || !userId?.trim()) {
    throw new StudentPortalError("A valid school and authenticated account are required.", 401);
  }

  const student = await repository.findStudentByUser(schoolId, userId);
  if (!student) {
    throw new StudentPortalError(
      "Your active student profile is not linked to this account. Please contact your school administrator.",
      403,
    );
  }

  return student;
}

function presentStudent(student: Awaited<ReturnType<typeof repository.findStudentByUser>>): StudentPortalStudentDto {
  if (!student) {
    throw new StudentPortalError("Student profile not found.", 404);
  }

  const guardians: StudentPortalGuardianDto[] = student.parents.map((link) => ({
    id: link.parent.id,
    firstName: link.parent.firstName,
    lastName: link.parent.lastName,
    email: link.parent.email,
    phone: link.parent.phone,
    relationship: String(link.relationship),
    isPrimary: link.isPrimary,
    isEmergency: link.isEmergency,
    receivesAlerts: link.receivesAlerts,
  }));

  return {
    id: student.id,
    admissionNumber: student.admissionNumber,
    firstName: student.firstName,
    middleName: student.middleName,
    lastName: student.lastName,
    fullName: fullName([student.firstName, student.middleName, student.lastName]),
    dateOfBirth: toIso(student.dateOfBirth),
    gender: student.gender ? String(student.gender) : null,
    email: student.email,
    accountEmail: student.user?.email ?? null,
    phone: student.phone,
    address: student.address,
    status: String(student.status),
    profilePhotoUrl: student.profilePhotoUrl ?? student.user?.profilePhotoUrl ?? null,
    guardians,
  };
}

function isCurrentEnrollment(enrollment: StudentEnrollmentRecord): boolean {
  return enrollment.status === "ACTIVE" &&
    enrollment.academicSession.isCurrent &&
    enrollment.academicSession.isActive &&
    (!enrollment.term || (enrollment.term.isCurrent && enrollment.term.isActive));
}

function getCurrentEnrollmentCandidates(
  enrollments: StudentEnrollmentRecord[],
): StudentEnrollmentRecord[] {
  const current = enrollments.filter(isCurrentEnrollment);
  const bySession = new Map<string, StudentEnrollmentRecord[]>();

  for (const enrollment of current) {
    const group = bySession.get(enrollment.academicSessionId) ?? [];
    group.push(enrollment);
    bySession.set(enrollment.academicSessionId, group);
  }

  // When a school has both a session-level enrolment (termId = null) and a
  // current-term enrolment for the same session, prefer the term-specific row.
  // Multiple current term-specific rows remain ambiguous and are not guessed.
  return [...bySession.values()].flatMap((group) => {
    const termSpecific = group.filter((item) => item.termId !== null);
    return termSpecific.length ? termSpecific : group.slice(0, 1);
  });
}

function presentEnrollment(enrollment: StudentEnrollmentRecord): StudentPortalEnrollmentDto {
  return {
    id: enrollment.id,
    status: String(enrollment.status),
    enrolledAt: enrollment.enrolledAt.toISOString(),
    completedAt: toIso(enrollment.completedAt),
    isCurrent: isCurrentEnrollment(enrollment),
    academicSession: {
      id: enrollment.academicSession.id,
      name: enrollment.academicSession.name,
      startDate: toIso(enrollment.academicSession.startDate),
      endDate: toIso(enrollment.academicSession.endDate),
      isCurrent: enrollment.academicSession.isCurrent,
      isActive: enrollment.academicSession.isActive,
      campus: enrollment.academicSession.campus,
    },
    term: enrollment.term
      ? {
          id: enrollment.term.id,
          name: enrollment.term.name,
          sequence: enrollment.term.sequence,
          startDate: toIso(enrollment.term.startDate),
          endDate: toIso(enrollment.term.endDate),
          isCurrent: enrollment.term.isCurrent,
          isActive: enrollment.term.isActive,
        }
      : null,
    class: {
      id: enrollment.class.id,
      name: enrollment.class.name,
      code: enrollment.class.code,
      level: enrollment.class.level,
    },
    section: enrollment.section,
    program: enrollment.program,
  };
}

type StudentAttendanceRecord = Awaited<
  ReturnType<typeof repository.findStudentAttendanceRecords>
>[number];

function startOfUtcWeek(value: Date): Date {
  const result = new Date(Date.UTC(
    value.getUTCFullYear(),
    value.getUTCMonth(),
    value.getUTCDate(),
  ));
  const day = result.getUTCDay();
  const daysSinceMonday = (day + 6) % 7;
  result.setUTCDate(result.getUTCDate() - daysSinceMonday);
  return result;
}

function addUtcDays(value: Date, days: number): Date {
  const result = new Date(value);
  result.setUTCDate(result.getUTCDate() + days);
  return result;
}

function dateKey(value: Date): string {
  return value.toISOString().slice(0, 10);
}

function presentCurrentContext(enrollment: StudentEnrollmentRecord) {
  return {
    academicSession: {
      id: enrollment.academicSession.id,
      name: enrollment.academicSession.name,
    },
    term: enrollment.term
      ? {
          id: enrollment.term.id,
          name: enrollment.term.name,
        }
      : null,
    class: {
      id: enrollment.class.id,
      name: enrollment.class.name,
      code: enrollment.class.code,
      level: enrollment.class.level.name,
    },
   section: enrollment.section
  ? {
      id: enrollment.section.id,
      name: enrollment.section.name,
      code: enrollment.section.code,
    }
  : null,
    program: enrollment.program
      ? {
          id: enrollment.program.id,
          name: enrollment.program.name,
          code: enrollment.program.code,
        }
      : null,
  };
}

function presentAcademicOption(enrollment: StudentEnrollmentRecord) {
  return {
    id: enrollment.id,
    academicSession: enrollment.academicSession.name,
    term: enrollment.term?.name ?? null,
    class: enrollment.class.name,
    section: enrollment.section?.name ?? null,
    campus: enrollment.academicSession.campus?.name ?? null,
  };
}

function weekLabel(value: Date): string {
  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(value);
}

function attendanceRate(attended: number, eligible: number): number | null {
  return eligible > 0 ? Math.round((attended / eligible) * 1000) / 10 : null;
}

function buildAttendanceOverview(
  enrollment: StudentEnrollmentRecord,
  records: StudentAttendanceRecord[],
): StudentPortalAttendanceOverviewDto {
  const counts = { present: 0, late: 0, absent: 0, excused: 0 };
  const validRecords = records.filter((record) => {
    const status = String(record.status);
    return status === "PRESENT" || status === "LATE" || status === "ABSENT" || status === "EXCUSED";
  });

  for (const record of validRecords) {
    const status = String(record.status).toLowerCase() as keyof typeof counts;
    counts[status] += 1;
  }

  // Present and late both count as attended. Excused sessions are excluded
  // from the denominator so approved absence does not reduce the rate.
  const attended = counts.present + counts.late;
  const eligible = attended + counts.absent;
  const totalRecordedSessions = validRecords.length;

  const today = new Date();
  const currentWeek = startOfUtcWeek(today);
  const termStart = enrollment.term?.startDate ?? enrollment.academicSession.startDate;
  const earliestWeek = termStart ? startOfUtcWeek(termStart) : addUtcDays(currentWeek, -49);
  const eightWeekStart = addUtcDays(currentWeek, -49);
  const firstWeek = earliestWeek > eightWeekStart ? earliestWeek : eightWeekStart;
  const weeklyBuckets = new Map<string, { present: number; late: number; absent: number; excused: number }>();

  for (let index = 0; index < 8; index += 1) {
    const week = addUtcDays(firstWeek, index * 7);
    if (week > currentWeek) break;
    weeklyBuckets.set(dateKey(week), { present: 0, late: 0, absent: 0, excused: 0 });
  }

  for (const record of validRecords) {
    const week = startOfUtcWeek(record.session.attendanceDate);
    const bucket = weeklyBuckets.get(dateKey(week));
    if (!bucket) continue;
    const status = String(record.status).toLowerCase() as keyof typeof counts;
    bucket[status] += 1;
  }

  const validRecordIds = new Set(validRecords.map((record) => record.id));

  const weeklyTrend: StudentPortalAttendanceWeekDto[] = [...weeklyBuckets.entries()].map(([key, value]) => {
    const weekDate = new Date(`${key}T00:00:00.000Z`);
    const weekAttended = value.present + value.late;
    const weekEligible = weekAttended + value.absent;
    return {
      weekStart: weekDate.toISOString(),
      weekLabel: weekLabel(weekDate),
      ...value,
      total: value.present + value.late + value.absent + value.excused,
      eligible: weekEligible,
      attendanceRate: attendanceRate(weekAttended, weekEligible),
    };
  });

  return {
    academicPeriod: {
      academicSessionId: enrollment.academicSessionId,
      academicSessionName: enrollment.academicSession.name,
      termId: enrollment.termId,
      termName: enrollment.term?.name ?? null,
      className: enrollment.class.name,
      sectionName: enrollment.section?.name ?? null,
    },
    summary: {
      totalRecordedSessions,
      eligibleSessions: eligible,
      attended,
      present: counts.present,
      late: counts.late,
      absent: counts.absent,
      excused: counts.excused,
      attendanceRate: attendanceRate(attended, eligible),
    },
    weeklyTrend,
    recentRecords: records
      .filter((record) => validRecordIds.has(record.id))
      .slice(0, 12)
      .map((record) => ({
        id: record.id,
        attendanceDate: record.session.attendanceDate.toISOString(),
        status: String(record.status),
        method: String(record.method),
        checkInTime: toIso(record.checkInTime),
      })),
    calculationNote: "Only finalized attendance registers are included. Present and late count as attended; excused sessions are excluded from the attendance-rate calculation.",
  };
}

async function getAttendanceOverviewForEnrollment(
  schoolId: string,
  studentId: string,
  enrollment: StudentEnrollmentRecord,
): Promise<StudentPortalAttendanceOverviewDto> {
  const records = await repository.findStudentAttendanceRecords({
    schoolId,
    studentId,
    academicSessionId: enrollment.academicSessionId,
    termId: enrollment.termId,
    classId: enrollment.classId,
    sectionId: enrollment.sectionId,
  });
  return buildAttendanceOverview(enrollment, records);
}

export async function getMyStudentProfile(schoolId: string, userId: string) {
  const student = await requireStudent(schoolId, userId);
  return presentStudent(student);
}

export async function listMyEnrollments(schoolId: string, userId: string) {
  const student = await requireStudent(schoolId, userId);
  const enrollments = await repository.findStudentEnrollments(schoolId, student.id);

  return {
    items: enrollments.map(presentEnrollment),
    totalItems: enrollments.length,
  };
}

export async function getMyDashboard(schoolId: string, userId: string) {
  const student = await requireStudent(schoolId, userId);
  const enrollments = await repository.findStudentEnrollments(schoolId, student.id);
  const currentCandidates = getCurrentEnrollmentCandidates(enrollments);

  // Never silently select one of multiple current campus calendars/enrolments.
  // The student can be offered an explicit choice in a later UI iteration.
  if (currentCandidates.length > 1) {
    return {
      student: presentStudent(student),
      academicContext: null,
      currentEnrollment: null,
      currentAcademicOptions: currentCandidates.map(presentEnrollment),
      subjects: [],
      attendanceOverview: null,
      summary: {
        totalEnrollments: enrollments.length,
        previousEnrollments: enrollments.filter((item) => !isCurrentEnrollment(item)).length,
        currentSubjectCount: null,
      },
      contextRequired: true,
      contextMessage: "More than one current academic enrolment is linked to your profile. Please contact your school to confirm your active campus and class context.",
    };
  }

  const currentEnrollment = currentCandidates[0] ?? null;
  if (!currentEnrollment) {
    return {
      student: presentStudent(student),
      academicContext: null,
      currentEnrollment: null,
      currentAcademicOptions: [],
      subjects: [],
      attendanceOverview: null,
      summary: {
        totalEnrollments: enrollments.length,
        previousEnrollments: enrollments.length,
        currentSubjectCount: 0,
      },
      contextRequired: false,
      contextMessage: null,
    };
  }

  let academicContext;
  try {
    academicContext = await resolveAcademicContext({
      schoolId,
      ...(currentEnrollment.academicSession.campusId
        ? { campusId: currentEnrollment.academicSession.campusId }
        : {}),
      academicSessionId: currentEnrollment.academicSessionId,
      ...(currentEnrollment.termId ? { termId: currentEnrollment.termId } : {}),
    });
  } catch (error) {
    if (error instanceof AcademicContextError) {
      throw new StudentPortalError(error.message, error.statusCode);
    }
    throw error;
  }

  const [subjects, attendanceOverview] = await Promise.all([
    repository.findSubjectsForEnrollment({
      schoolId,
      classId: currentEnrollment.classId,
      programId: currentEnrollment.programId,
    }),
    getAttendanceOverviewForEnrollment(schoolId, student.id, currentEnrollment),
  ]);

  return {
    student: presentStudent(student),
    academicContext: {
      academicSessionId: academicContext.academicSessionId,
      academicSessionName: academicContext.academicSessionName,
      termId: academicContext.termId,
      termName: academicContext.termName,
      campusId: academicContext.campusId,
      campusIsActive: academicContext.campusIsActive,
    },
    currentEnrollment: presentEnrollment(currentEnrollment),
    currentAcademicOptions: [],
    attendanceOverview,
    subjects: subjects.map((item) => ({
      classSubjectId: item.id,
      subjectId: item.subject.id,
      name: item.subject.name,
      code: item.subject.code,
      description: item.subject.description,
      isCompulsory: item.isCompulsory,
      teacher: item.teacher
        ? {
            id: item.teacher.id,
            fullName: fullName([item.teacher.firstName, item.teacher.lastName]),
            staffNumber: item.teacher.staffNumber,
          }
        : null,
    })),
    summary: {
      totalEnrollments: enrollments.length,
      previousEnrollments: enrollments.filter((item) => !isCurrentEnrollment(item)).length,
      currentSubjectCount: subjects.length,
    },
    contextRequired: false,
    contextMessage: null,
  };
}


export async function getMyStudentAttendance(
  schoolId: string,
  userId: string,
): Promise<StudentPortalAttendanceResponseDto> {
  const student = await requireStudent(schoolId, userId);
  const enrollments = await repository.findStudentEnrollments(schoolId, student.id);
  const currentCandidates = getCurrentEnrollmentCandidates(enrollments);

  if (currentCandidates.length > 1) {
    return {
      attendance: null,
      currentEnrollment: null,
      contextRequired: true,
      contextMessage: "More than one current academic enrolment is linked to your profile. Please contact your school to confirm the correct campus and class placement.",
    };
  }

  const currentEnrollment = currentCandidates[0] ?? null;
  if (!currentEnrollment) {
    return {
      attendance: null,
      currentEnrollment: null,
      contextRequired: false,
      contextMessage: "No current active academic placement is linked to your student profile.",
    };
  }

  return {
    attendance: await getAttendanceOverviewForEnrollment(schoolId, student.id, currentEnrollment),
    currentEnrollment: presentEnrollment(currentEnrollment),
    contextRequired: false,
    contextMessage: null,
  };
}





export async function getMyStudentTimetable(
  schoolId: string,
  userId: string,
) {
  if (!schoolId?.trim() || !userId?.trim()) {
    throw new StudentPortalError(
      "A valid school and authenticated account are required.",
      401,
    );
  }

  const student = await studentRepository.findStudentByUser(schoolId, userId);
  if (!student) {
    throw new StudentPortalError(
      "Your active student profile is not linked to this account. Please contact your school administrator.",
      403,
    );
  }

  const enrollments = await studentRepository.findStudentEnrollments(
    schoolId,
    student.id,
  );
  const candidates = getCurrentEnrollmentCandidates(enrollments);

  if (candidates.length > 1) {
    return {
      contextRequired: true,
      contextMessage:
        "More than one current academic enrolment is linked to your profile. Please contact your school to confirm your active campus and class.",
      currentAcademicOptions: candidates.map(presentAcademicOption),
      context: null,
      configuration: null,
      schedules: [],
      entries: [],
      hasPublishedTimetable: false,
      message: "Your current academic placement needs confirmation.",
    };
  }

  const enrollment = candidates[0] ?? null;
  if (!enrollment) {
    return {
      contextRequired: false,
      contextMessage: null,
      currentAcademicOptions: [],
      context: null,
      configuration: null,
      schedules: [],
      entries: [],
      hasPublishedTimetable: false,
      message:
        "No current active class placement was found for your student profile.",
    };
  }

  const schedules = await timetableRepository.findPublishedTimetablesForStudent(
    schoolId,
    {
      academicSessionId: enrollment.academicSessionId,
      termId: enrollment.termId,
      classId: enrollment.classId,
      sectionId: enrollment.sectionId,
      programId: enrollment.programId,
    },
  );

  const schoolSchedules = schedules.filter((schedule) => schedule.scope === "SCHOOL");
  const classSchedules = schedules.filter((schedule) => schedule.scope === "CLASS");
  const sectionSchedules = schedules.filter((schedule) => schedule.scope === "SECTION");

  // These conditions are enforced by the timetable builder. Fail clearly if
  // legacy/manual data violates them instead of mixing conflicting timetables.
  if (schoolSchedules.length > 1 || classSchedules.length > 1 || sectionSchedules.length > 1) {
    throw new StudentPortalError(
      "More than one published timetable exists for the same academic scope. Please contact your school administrator.",
      409,
    );
  }

  if (classSchedules.length > 0 && sectionSchedules.length > 0) {
    throw new StudentPortalError(
      "Both class-wide and section-specific timetables are published for your class. The school must resolve this timetable configuration.",
      409,
    );
  }

  const selectedSchedules = [...schoolSchedules, ...classSchedules, ...sectionSchedules];
  const configurationIds = new Set(
    selectedSchedules.map((schedule) => schedule.configurationId),
  );

  if (configurationIds.size > 1) {
    throw new StudentPortalError(
      "The published school and class timetables use different timetable configurations. Please contact your school administrator.",
      409,
    );
  }

  const configuration = selectedSchedules[0]?.configuration ?? null;
  const periodSequence = new Map(
    (configuration?.periods ?? []).map((period) => [period.id, period.sequence]),
  );
  const daySequence = new Map(
    (configuration?.workingDays ?? []).map((day, index) => [String(day), index]),
  );

  const entries = selectedSchedules.flatMap((schedule) =>
    schedule.entries.map((entry) => {
      const teacher = entry.teacher ?? entry.classSubject?.teacher ?? null;
      const subjectName = entry.classSubject?.subject.name ?? null;
      const title =
        subjectName?.trim() ||
        entry.customSubjectName?.trim() ||
        "Scheduled activity";

      return {
        id: entry.id,
        scheduleId: schedule.id,
        scope: String(schedule.scope),
        dayOfWeek: String(entry.dayOfWeek),
        title,
        subjectCode: entry.classSubject?.subject.code ?? null,
        activityType: entry.classSubject ? "LESSON" : "ACTIVITY",
        period: {
          id: entry.period.id,
          name: entry.period.name,
          sequence: entry.period.sequence,
          startTime: entry.period.startTime,
          endTime: entry.period.endTime,
        },
        teacher: teacher
          ? {
              id: teacher.id,
              fullName: fullName([teacher.firstName, teacher.lastName]),
            }
          : null,
        room: entry.room
          ? { id: entry.room.id, name: entry.room.name }
          : null,
      };
    }),
  );

  entries.sort((a, b) => {
    const dayDifference =
      (daySequence.get(a.dayOfWeek) ?? 999) -
      (daySequence.get(b.dayOfWeek) ?? 999);
    if (dayDifference !== 0) return dayDifference;

    const periodDifference =
      (periodSequence.get(a.period.id) ?? a.period.sequence) -
      (periodSequence.get(b.period.id) ?? b.period.sequence);
    if (periodDifference !== 0) return periodDifference;

    return a.title.localeCompare(b.title);
  });

  return {
    contextRequired: false,
    contextMessage: null,
    currentAcademicOptions: [],
    context: presentCurrentContext(enrollment),
    configuration: configuration
      ? {
          id: configuration.id,
          name: configuration.name,
          workingDays: configuration.workingDays.map(String),
          periods: configuration.periods.map((period) => ({
            id: period.id,
            name: period.name,
            sequence: period.sequence,
            startTime: period.startTime,
            endTime: period.endTime,
          })),
          breaks: configuration.breaks.map((item) => ({
            id: item.id,
            name: item.name,
            afterPeriod: item.afterPeriod,
            durationMinutes: item.durationMinutes,
            type: String(item.type),
          })),
        }
      : null,
    schedules: selectedSchedules.map((schedule) => ({
      id: schedule.id,
      scope: String(schedule.scope),
      name: schedule.name,
      version: schedule.version,
      publishedAt: toIso(schedule.publishedAt),
    })),
    entries,
    hasPublishedTimetable: selectedSchedules.length > 0,
    message: selectedSchedules.length
      ? null
      : "Your school has not published a timetable for your current academic placement yet.",
  };
}






type StudentTimetableEnrollment = {
  academicSessionId: string;
  termId: string | null;
  classId: string;
  sectionId: string;
  programId: string | null;
};

/**
 * Reads only published schedules matching the student's own current
 * enrollment. The school-wide schedule is independent of the class/section
 * timetable, as defined by the timetable builder.
 *
 * The active timetable schema stores scope/classId/sectionId on
 * TimetableSchedule; TimetableEntry has no classId or sectionId fields.
 */
export async function findPublishedTimetablesForStudent(
  schoolId: string,
  enrollment: StudentTimetableEnrollment,
) {
  return prisma.timetableSchedule.findMany({
    where: {
      schoolId,
      isDeleted: false,
      status: "PUBLISHED",
      academicSessionId: enrollment.academicSessionId,
      // A timetable is either term-specific or session-wide. Match the
      // enrollment's exact term scope; do not silently mix periods.
      termId: enrollment.termId,
      OR: [
        {
          scope: "SCHOOL",
          classId: null,
          sectionId: null,
        },
        {
          scope: "CLASS",
          classId: enrollment.classId,
          sectionId: null,
        },
        {
          scope: "SECTION",
          classId: enrollment.classId,
          sectionId: enrollment.sectionId,
        },
      ],
    },
    orderBy: [
      { scope: "asc" },
      { version: "desc" },
      { publishedAt: "desc" },
    ],
    select: {
      id: true,
      scope: true,
      name: true,
      version: true,
      classId: true,
      sectionId: true,
      configurationId: true,
      publishedAt: true,
      configuration: {
        select: {
          id: true,
          name: true,
          workingDays: true,
          periods: {
            where: { isDeleted: false },
            orderBy: { sequence: "asc" },
            select: {
              id: true,
              name: true,
              startTime: true,
              endTime: true,
              sequence: true,
            },
          },
          breaks: {
            where: { isDeleted: false },
            orderBy: [{ afterPeriod: "asc" }, { name: "asc" }],
            select: {
              id: true,
              name: true,
              afterPeriod: true,
              durationMinutes: true,
              type: true,
            },
          },
        },
      },
      entries: {
        where: {
          schoolId,
          academicSessionId: enrollment.academicSessionId,
          termId: enrollment.termId,
          isDeleted: false,
          isActive: true,
          OR: [
            // Manually entered school/class activities have no ClassSubject.
            { classSubjectId: null },
            {
              classSubject: {
                is: {
                  schoolId,
                  OR: enrollment.programId
                    ? [{ programId: null }, { programId: enrollment.programId }]
                    : [{ programId: null }],
                  subject: {
                    is: { schoolId },
                  },
                },
              },
            },
          ],
        },
        orderBy: [{ dayOfWeek: "asc" }, { createdAt: "asc" }],
        select: {
          id: true,
          dayOfWeek: true,
          customSubjectName: true,
          teacherId: true,
          period: {
            select: {
              id: true,
              name: true,
              startTime: true,
              endTime: true,
              sequence: true,
            },
          },
          classSubject: {
            select: {
              id: true,
              programId: true,
              subject: {
                select: {
                  id: true,
                  name: true,
                  code: true,
                },
              },
              teacher: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                },
              },
            },
          },
          teacher: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
            },
          },
          room: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
    },
  });
}
