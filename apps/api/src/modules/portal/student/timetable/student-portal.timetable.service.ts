import * as timetableRepository from "./student-portal.timetable.repository.js";
import * as studentRepository from "../../student-portal/student-portal.repository.js";
import { StudentPortalError } from "../../student-portal/student-portal.service.js";

type EnrollmentRecord = Awaited<
  ReturnType<typeof studentRepository.findStudentEnrollments>
>[number];

function isCurrentEnrollment(enrollment: EnrollmentRecord): boolean {
  return (
    enrollment.status === "ACTIVE" &&
    enrollment.academicSession.isCurrent &&
    enrollment.academicSession.isActive &&
    (!enrollment.term ||
      (enrollment.term.isCurrent && enrollment.term.isActive))
  );
}

function getCurrentEnrollmentCandidates(
  enrollments: EnrollmentRecord[],
): EnrollmentRecord[] {
  const current = enrollments.filter(isCurrentEnrollment);
  const grouped = new Map<string, EnrollmentRecord[]>();

  for (const enrollment of current) {
    const group = grouped.get(enrollment.academicSessionId) ?? [];
    group.push(enrollment);
    grouped.set(enrollment.academicSessionId, group);
  }

  return [...grouped.values()].flatMap((group) => {
    const termSpecific = group.filter((item) => item.termId !== null);
    return termSpecific.length ? termSpecific : group.slice(0, 1);
  });
}

function fullName(firstName?: string | null, lastName?: string | null) {
  return [firstName, lastName].filter((part) => Boolean(part?.trim())).join(" ");
}

function toIso(value: Date | null) {
  return value ? value.toISOString() : null;
}

function presentCurrentContext(enrollment: EnrollmentRecord) {
  return {
    academicSession: {
      id: enrollment.academicSession.id,
      name: enrollment.academicSession.name,
    },
    term: enrollment.term
      ? { id: enrollment.term.id, name: enrollment.term.name }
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

function presentAcademicOption(enrollment: EnrollmentRecord) {
  return {
    id: enrollment.id,
    academicSession: enrollment.academicSession.name,
    term: enrollment.term?.name ?? null,
    class: enrollment.class.name,
    section: enrollment.section?.name ?? null,
    campus: enrollment.academicSession.campus?.name ?? null,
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
              fullName: fullName(teacher.firstName, teacher.lastName),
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
