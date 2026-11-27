import { prisma } from "../../database/prisma.js";
import type { Prisma } from "../../generated/prisma/client.js";
import { TimetableConflictError } from "./timetable-builder.errors.js";
import type {
  CurrentTimetableInput,
  OpenTimetableInput,
  SaveTimetableEntryInput,
  UpdateTimetableEntryInput,
} from "./timetable-builder.types.js";

const scheduleDetailSelect = {
  id: true,
  schoolId: true,
  academicSessionId: true,
  termId: true,
  scope: true,
  classId: true,
  sectionId: true,
  configurationId: true,
  name: true,
  version: true,
  status: true,
  publishedAt: true,
  createdAt: true,
  updatedAt: true,
  configuration: {
    select: {
      id: true,
      name: true,
      workingDays: true,
      periods: {
        where: { isDeleted: false, isActive: true },
        orderBy: [{ sequence: "asc" as const }],
        select: { id: true, name: true, startTime: true, endTime: true, sequence: true },
      },
      breaks: {
        where: { isDeleted: false },
        orderBy: [{ afterPeriod: "asc" as const }, { createdAt: "asc" as const }],
        select: { id: true, name: true, afterPeriod: true, durationMinutes: true, type: true },
      },
    },
  },
  entries: {
    where: { isDeleted: false, isActive: true },
    select: {
      id: true,
      dayOfWeek: true,
      periodId: true,
      classSubjectId: true,
      customSubjectName: true,
      teacherId: true,
      period: { select: { id: true, name: true, startTime: true, endTime: true, sequence: true } },
      classSubject: {
        select: {
          id: true,
          programId: true,
          program: {
            select: { id: true, name: true, code: true },
          },
          subject: { select: { id: true, name: true, code: true } },
        },
      },
      teacher: { select: { id: true, firstName: true, middleName: true, lastName: true } },
    },
  },
} satisfies Prisma.TimetableScheduleSelect;

type Tx = Prisma.TransactionClient;

const SCHEDULE_TRANSACTION_OPTIONS = {
  maxWait: 10_000,
  timeout: 20_000,
  isolationLevel: "ReadCommitted" as const,
};

type ScheduleLockTarget = {
  academicSessionId: string;
  termId?: string | null;
  scope: string;
  classId?: string | null;
  sectionId?: string | null;
};

function getScheduleTargetLockKey(schoolId: string, target: ScheduleLockTarget) {
  // Class-wide and section-specific schedules for the same class share a lock,
  // preventing concurrent creation/publication from bypassing scope checks.
  const owner = target.scope === "SCHOOL" ? "SCHOOL" : (target.classId ?? "NO_CLASS");
  return [schoolId, target.academicSessionId, target.termId ?? "NO_TERM", owner].join(":");
}

async function lockScheduleTarget(
  tx: Tx,
  schoolId: string,
  target: ScheduleLockTarget,
): Promise<void> {
  const lockKey = getScheduleTargetLockKey(schoolId, target);
  await tx.$queryRaw<{ locked: number }[]>`
    WITH lock_acquired AS MATERIALIZED (
      SELECT pg_advisory_xact_lock(73146, hashtext(${lockKey}))
    )
    SELECT 1::int AS locked FROM lock_acquired
  `;
}

const scheduleSummarySelect = {
  id: true,
  name: true,
  version: true,
  status: true,
  scope: true,
  classId: true,
  sectionId: true,
  publishedAt: true,
} satisfies Prisma.TimetableScheduleSelect;


function termWhere(termId?: string | null) {
  return termId ? { termId } : { termId: null };
}

export async function getBuilderOptions(
  schoolId: string,
  academicSessionId: string,
) {
  const now = new Date();
  // Assignment end dates are supplied as calendar dates by the UI. Compare
  // against the start of today so an assignment remains valid through its end date.
  const startOfToday = new Date(now);
  startOfToday.setUTCHours(0, 0, 0, 0);

  const [classes, teachers, configuration, schoolConfiguration, subjectAssignments] =
    await Promise.all([
      prisma.academicClass.findMany({
        where: { schoolId, isDeleted: false, isActive: true },
        orderBy: [{ sequence: "asc" }, { name: "asc" }],
        select: {
          id: true,
          name: true,
          code: true,
          sections: {
            where: { isDeleted: false, isActive: true },
            orderBy: [{ name: "asc" }],
            select: { id: true, name: true, code: true },
          },
          classSubjects: {
            where: {
              isDeleted: false,
              isActive: true,
              subject: { is: { isDeleted: false, isActive: true } },
              OR: [
                { programId: null },
                {
                  program: {
                    is: {
                      schoolId,
                      isDeleted: false,
                      isActive: true,
                    },
                  },
                },
              ],
            },
            orderBy: [{ createdAt: "asc" }],
            select: {
              id: true,
              programId: true,
              isCompulsory: true,
              isActive: true,
              subject: { select: { id: true, name: true, code: true } },
              program: {
                select: { id: true, name: true, code: true },
              },
            },
          },
        },
      }),
      prisma.staff.findMany({
        where: { schoolId, isDeleted: false, status: "ACTIVE", staffType: "TEACHER" },
        orderBy: [{ firstName: "asc" }, { lastName: "asc" }],
        select: { id: true, firstName: true, middleName: true, lastName: true },
      }),
      prisma.timetableConfiguration.findFirst({
        where: { schoolId, isDeleted: false, isActive: true },
        orderBy: [{ updatedAt: "desc" }],
        select: {
          id: true,
          name: true,
          workingDays: true,
          periods: {
            where: { isDeleted: false, isActive: true },
            orderBy: [{ sequence: "asc" }],
            select: { id: true, name: true, startTime: true, endTime: true, sequence: true },
          },
          breaks: {
            where: { isDeleted: false },
            orderBy: [{ afterPeriod: "asc" }, { createdAt: "asc" }],
            select: { id: true, name: true, afterPeriod: true, durationMinutes: true, type: true },
          },
        },
      }),
      prisma.schoolConfiguration.findUnique({
        where: { schoolId },
        select: {
          isDeleted: true,
          programEnabled: true,
          programLabel: true,
        },
      }),
      prisma.staffSubjectAssignment.findMany({
        where: {
          schoolId,
          academicSessionId,
          isActive: true,
          validFrom: { lte: now },
          OR: [
            { validUntil: null },
            { validUntil: { gte: startOfToday } },
          ],
          classSubject: {
            is: {
              schoolId,
              isDeleted: false,
              isActive: true,
            },
          },
          staff: {
            is: {
              schoolId,
              isDeleted: false,
              staffType: "TEACHER",
              status: "ACTIVE",
            },
          },
        },
        orderBy: [{ validFrom: "asc" }, { createdAt: "asc" }],
        select: {
          id: true,
          classSubjectId: true,
          staffId: true,
          validFrom: true,
          validUntil: true,
          staff: {
            select: {
              id: true,
              firstName: true,
              middleName: true,
              lastName: true,
            },
          },
        },
      }),
    ]);

  const assignmentsByClassSubject = new Map<
    string,
    Array<{
      id: string;
      staffId: string;
      validFrom: Date;
      validUntil: Date | null;
      staff: {
        id: string;
        firstName: string;
        middleName: string | null;
        lastName: string;
      };
    }>
  >();

  for (const assignment of subjectAssignments) {
    const current = assignmentsByClassSubject.get(assignment.classSubjectId) ?? [];
    current.push({
      id: assignment.id,
      staffId: assignment.staffId,
      validFrom: assignment.validFrom,
      validUntil: assignment.validUntil,
      staff: assignment.staff,
    });
    assignmentsByClassSubject.set(assignment.classSubjectId, current);
  }

  const classesWithTeachers = classes.map((academicClass) => ({
    ...academicClass,
    classSubjects: academicClass.classSubjects.map((classSubject) => ({
      ...classSubject,
      currentTeacherAssignments:
        assignmentsByClassSubject.get(classSubject.id) ?? [],
    })),
  }));

  const hasSchoolConfiguration = Boolean(
    schoolConfiguration && !schoolConfiguration.isDeleted,
  );

  return {
    classes: classesWithTeachers,
    teachers,
    configuration,
    programEnabled: hasSchoolConfiguration
      ? schoolConfiguration!.programEnabled
      : false,
    programLabel: hasSchoolConfiguration
      ? schoolConfiguration!.programLabel.trim() || "Program"
      : "Program",
  };
}

async function validateTarget(tx: Tx, schoolId: string, input: CurrentTimetableInput) {
  const session = await tx.academicSession.findFirst({
    where: { id: input.academicSessionId, schoolId, isDeleted: false, isActive: true },
    select: { id: true, name: true },
  });
  if (!session) throw new Error("Select a valid active academic session.");

  if (input.termId) {
    const term = await tx.term.findFirst({
      where: { id: input.termId, academicSessionId: session.id, isDeleted: false, isActive: true },
      select: { id: true },
    });
    if (!term) throw new Error("The selected term does not belong to this academic session.");
  }

  let className: string | null = null;
  let sectionName: string | null = null;
  if (input.scope !== "SCHOOL") {
    const academicClass = await tx.academicClass.findFirst({
      where: { id: input.classId ?? "", schoolId, isDeleted: false, isActive: true },
      select: { id: true, name: true },
    });
    if (!academicClass) throw new Error("Select a valid active class.");
    className = academicClass.name;
  }

  if (input.scope === "SECTION") {
    const section = await tx.section.findFirst({
      where: { id: input.sectionId ?? "", classId: input.classId ?? "", isDeleted: false, isActive: true },
      select: { id: true, name: true },
    });
    if (!section) throw new Error("The selected section does not belong to the selected class.");
    sectionName = section.name;
  }

  return { session, className, sectionName };
}

function sameTargetWhere(input: CurrentTimetableInput) {
  return {
    scope: input.scope,
    classId: input.scope === "SCHOOL" ? null : input.classId ?? null,
    sectionId: input.scope === "SECTION" ? input.sectionId ?? null : null,
  };
}

export async function openOrCreateSchedule(schoolId: string, input: OpenTimetableInput) {
  return prisma.$transaction(async (tx) => {
    await lockScheduleTarget(tx, schoolId, input);
    const target = await validateTarget(tx, schoolId, input);

    // A class-wide timetable and section-specific timetables must not coexist
    // for the same class and academic period.
    if (input.scope === "CLASS" || input.scope === "SECTION") {
      const conflictingScope = input.scope === "CLASS" ? "SECTION" : "CLASS";
      const scopeConflicts = await tx.timetableSchedule.findMany({
        where: {
          schoolId,
          academicSessionId: input.academicSessionId,
          ...termWhere(input.termId),
          classId: input.classId ?? null,
          scope: conflictingScope,
          status: { in: ["DRAFT", "PUBLISHED"] },
          isDeleted: false,
        },
        orderBy: [{ version: "desc" }],
        select: scheduleSummarySelect,
      });

      if (scopeConflicts.length > 0) {
        throw new TimetableConflictError(
          input.scope === "CLASS"
            ? "This class already has section-specific timetables. Open those timetables or archive them before creating a class-wide timetable."
            : "This class already has a class-wide timetable. Open it or archive it before creating section-specific timetables.",
          "TIMETABLE_SCOPE_CONFLICT",
          {
            existingSchedules: scopeConflicts.map((schedule) => ({
              ...schedule,
              availableActions: {
                canView: true,
                canCreateRevision: schedule.status === "PUBLISHED",
                canArchive: schedule.status === "PUBLISHED",
              },
            })),
          },
        );
      }
    }

    const targetWhere = sameTargetWhere(input);
    const baseWhere = {
      schoolId,
      academicSessionId: input.academicSessionId,
      ...termWhere(input.termId),
      ...targetWhere,
      isDeleted: false,
    };

    const existingDraft = await tx.timetableSchedule.findFirst({
      where: { ...baseWhere, status: "DRAFT" },
      orderBy: [{ version: "desc" }],
      select: { id: true },
    });
    if (existingDraft) {
      return tx.timetableSchedule.findFirstOrThrow({
        where: { id: existingDraft.id, schoolId, isDeleted: false },
        select: scheduleDetailSelect,
      });
    }

    const published = await tx.timetableSchedule.findFirst({
      where: { ...baseWhere, status: "PUBLISHED" },
      orderBy: [{ version: "desc" }],
      select: scheduleSummarySelect,
    });

    if (published) {
      throw new TimetableConflictError(
        `A published timetable already exists for ${published.name}. Open it or create a new version to make changes.`,
        "PUBLISHED_TIMETABLE_EXISTS",
        {
          existingSchedules: [published],
          availableActions: { canView: true, canCreateRevision: true, canArchive: true },
        },
      );
    }

    const activeConfiguration = await tx.timetableConfiguration.findFirst({
      where: { schoolId, isDeleted: false, isActive: true },
      orderBy: [{ updatedAt: "desc" }],
      select: { id: true },
    });
    if (!activeConfiguration) {
      throw new Error("Set up and activate a timetable configuration before creating a timetable.");
    }

    const latestVersion = await tx.timetableSchedule.findFirst({
      where: baseWhere,
      orderBy: [{ version: "desc" }],
      select: { version: true },
    });

    const defaultName = input.scope === "SCHOOL"
      ? "School-wide Timetable"
      : input.scope === "SECTION"
        ? `${target.className ?? "Class"} - ${target.sectionName ?? "Section"} Timetable`
        : `${target.className ?? "Class"} Timetable`;

    const created = await tx.timetableSchedule.create({
      data: {
        schoolId,
        academicSessionId: input.academicSessionId,
        termId: input.termId ?? null,
        scope: input.scope,
        classId: input.scope === "SCHOOL" ? null : input.classId ?? null,
        sectionId: input.scope === "SECTION" ? input.sectionId ?? null : null,
        configurationId: activeConfiguration.id,
        name: input.name?.trim() || defaultName,
        version: (latestVersion?.version ?? 0) + 1,
        status: "DRAFT",
      },
      select: { id: true },
    });

    return tx.timetableSchedule.findFirstOrThrow({
      where: { id: created.id, schoolId, isDeleted: false },
      select: scheduleDetailSelect,
    });
  }, SCHEDULE_TRANSACTION_OPTIONS);
}

export async function findScheduleById(schoolId: string, scheduleId: string) {
  return prisma.timetableSchedule.findFirst({
    where: { id: scheduleId, schoolId, isDeleted: false },
    select: scheduleDetailSelect,
  });
}

export async function findSchedulesForTarget(
  schoolId: string,
  input: CurrentTimetableInput,
) {
  return prisma.$transaction(async (tx) => {
    await validateTarget(tx, schoolId, input);
    const baseWhere = {
      schoolId,
      academicSessionId: input.academicSessionId,
      ...termWhere(input.termId),
      ...sameTargetWhere(input),
      isDeleted: false,
      status: { in: ["DRAFT", "PUBLISHED"] },
    } satisfies Prisma.TimetableScheduleWhereInput;

    const schedules = await tx.timetableSchedule.findMany({
      where: baseWhere,
      orderBy: [{ version: "desc" }],
      select: scheduleDetailSelect,
    });

    let conflictingSchedules: Array<{
      id: string;
      name: string;
      version: number;
      status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
      scope: "SCHOOL" | "CLASS" | "SECTION";
      classId: string | null;
      sectionId: string | null;
      publishedAt: Date | null;
    }> = [];

    if (input.scope === "CLASS" || input.scope === "SECTION") {
      const conflictingScope = input.scope === "CLASS" ? "SECTION" : "CLASS";
      conflictingSchedules = await tx.timetableSchedule.findMany({
        where: {
          schoolId,
          academicSessionId: input.academicSessionId,
          ...termWhere(input.termId),
          classId: input.classId ?? null,
          scope: conflictingScope,
          status: { in: ["DRAFT", "PUBLISHED"] },
          isDeleted: false,
        },
        orderBy: [{ version: "desc" }],
        select: scheduleSummarySelect,
      });
    }

    return { schedules, conflictingSchedules };
  }, SCHEDULE_TRANSACTION_OPTIONS);
}

export async function createScheduleRevision(
  schoolId: string,
  scheduleId: string,
  academicSessionId: string,
  termId: string | null,
) {
  return prisma.$transaction(async (tx) => {
    const initial = await tx.timetableSchedule.findFirst({
      where: { id: scheduleId, schoolId, isDeleted: false },
      select: {
        id: true,
        academicSessionId: true,
        termId: true,
        scope: true,
        classId: true,
        sectionId: true,
      },
    });
    if (!initial) throw new Error("Timetable not found.");

    if (initial.academicSessionId !== academicSessionId || initial.termId !== termId) {
      throw new Error("Only a timetable belonging to the current academic session and term can be revised here.");
    }

    await lockScheduleTarget(tx, schoolId, initial);

    const source = await tx.timetableSchedule.findFirst({
      where: { id: scheduleId, schoolId, isDeleted: false },
      select: {
        id: true,
        name: true,
        version: true,
        status: true,
        academicSessionId: true,
        termId: true,
        scope: true,
        classId: true,
        sectionId: true,
        configurationId: true,
      },
    });
    if (!source) throw new Error("Timetable not found.");
    if (source.status !== "PUBLISHED") {
      throw new Error("Only a published timetable can be used to create a new version.");
    }

    const targetWhere = {
      scope: source.scope,
      classId: source.classId,
      sectionId: source.sectionId,
    };
    const baseWhere = {
      schoolId,
      academicSessionId: source.academicSessionId,
      ...termWhere(source.termId),
      ...targetWhere,
      isDeleted: false,
    };

    const existingDraft = await tx.timetableSchedule.findFirst({
      where: { ...baseWhere, status: "DRAFT" },
      orderBy: [{ version: "desc" }],
      select: { id: true },
    });
    if (existingDraft) {
      return tx.timetableSchedule.findFirstOrThrow({
        where: { id: existingDraft.id, schoolId, isDeleted: false },
        select: scheduleDetailSelect,
      });
    }

    const latestPublished = await tx.timetableSchedule.findFirst({
      where: { ...baseWhere, status: "PUBLISHED" },
      orderBy: [{ version: "desc" }],
      select: { id: true },
    });
    if (latestPublished?.id !== source.id) {
      throw new TimetableConflictError(
        "This is no longer the current published timetable. Refresh the timetable before creating a revision.",
        "PUBLISHED_TIMETABLE_EXISTS",
        { existingSchedules: latestPublished ? [latestPublished] : [] },
      );
    }

    const latestVersion = await tx.timetableSchedule.findFirst({
      where: baseWhere,
      orderBy: [{ version: "desc" }],
      select: { version: true },
    });

    const created = await tx.timetableSchedule.create({
      data: {
        schoolId,
        academicSessionId: source.academicSessionId,
        termId: source.termId,
        scope: source.scope,
        classId: source.classId,
        sectionId: source.sectionId,
        configurationId: source.configurationId,
        name: source.name,
        version: (latestVersion?.version ?? source.version) + 1,
        status: "DRAFT",
      },
      select: { id: true },
    });

    const previousEntries = await tx.timetableEntry.findMany({
      where: { scheduleId: source.id, schoolId, isDeleted: false, isActive: true },
      select: {
        schoolId: true,
        academicSessionId: true,
        termId: true,
        classSubjectId: true,
        customSubjectName: true,
        teacherId: true,
        periodId: true,
        roomId: true,
        dayOfWeek: true,
        isActive: true,
        classSubject: { select: { teacherId: true } },
      },
    });

    if (previousEntries.length > 0) {
      await tx.timetableEntry.createMany({
        data: previousEntries.map((entry) => ({
          schoolId: entry.schoolId,
          academicSessionId: entry.academicSessionId,
          termId: entry.termId,
          classSubjectId: entry.classSubjectId,
          customSubjectName: entry.customSubjectName,
          // Preserve the teacher assigned on the published timetable. A new
          // class-subject assignment can be reconciled by editing the draft.
          teacherId: entry.teacherId,
          periodId: entry.periodId,
          roomId: entry.roomId,
          dayOfWeek: entry.dayOfWeek,
          isActive: entry.isActive,
          scheduleId: created.id,
          isDeleted: false,
        })),
      });
    }

    return tx.timetableSchedule.findFirstOrThrow({
      where: { id: created.id, schoolId, isDeleted: false },
      select: scheduleDetailSelect,
    });
  }, SCHEDULE_TRANSACTION_OPTIONS);
}

export async function archiveSchedule(schoolId: string, scheduleId: string) {
  return prisma.$transaction(async (tx) => {
    const initial = await tx.timetableSchedule.findFirst({
      where: { id: scheduleId, schoolId, isDeleted: false },
      select: {
        id: true,
        academicSessionId: true,
        termId: true,
        scope: true,
        classId: true,
        sectionId: true,
        status: true,
      },
    });
    if (!initial) throw new Error("Timetable not found.");

    await lockScheduleTarget(tx, schoolId, initial);

    const current = await tx.timetableSchedule.findFirst({
      where: { id: scheduleId, schoolId, isDeleted: false },
      select: { id: true, status: true },
    });
    if (!current) throw new Error("Timetable not found.");
    if (current.status === "ARCHIVED") {
      return tx.timetableSchedule.findFirstOrThrow({
        where: { id: scheduleId, schoolId, isDeleted: false },
        select: scheduleSummarySelect,
      });
    }
    if (current.status !== "PUBLISHED") {
      throw new Error("Only a published timetable can be archived. Delete or discard a draft through the draft management workflow.");
    }

    await tx.timetableSchedule.update({
      where: { id: scheduleId },
      data: { status: "ARCHIVED" },
    });

    return tx.timetableSchedule.findFirstOrThrow({
      where: { id: scheduleId, schoolId, isDeleted: false },
      select: scheduleSummarySelect,
    });
  }, SCHEDULE_TRANSACTION_OPTIONS);
}

async function findEditableSchedule(tx: Tx, schoolId: string, scheduleId: string) {
  const schedule = await tx.timetableSchedule.findFirst({
    where: { id: scheduleId, schoolId, isDeleted: false },
    select: {
      id: true,
      schoolId: true,
      academicSessionId: true,
      termId: true,
      scope: true,
      classId: true,
      sectionId: true,
      configurationId: true,
      status: true,
    },
  });
  if (!schedule) throw new Error("Timetable not found.");
  if (schedule.status !== "DRAFT") throw new Error("This timetable has been published and is read-only. Prepare a new draft to make changes.");
  return schedule;
}

async function resolveEntryDetails(tx: Tx, schoolId: string, schedule: {
  scope: string; classId: string | null; configurationId: string; academicSessionId: string; termId: string | null;
}, input: SaveTimetableEntryInput) {
  const period = await tx.timetablePeriod.findFirst({
    where: { id: input.periodId, configurationId: schedule.configurationId, isDeleted: false, isActive: true },
    select: { id: true },
  });
  if (!period) throw new Error("Select an active period from this timetable's configuration.");

  if (input.classSubjectId) {
    if (schedule.scope === "SCHOOL" || !schedule.classId) {
      throw new Error("School-wide timetable activities must be entered manually.");
    }

    const classSubject = await tx.classSubject.findFirst({
      where: {
        id: input.classSubjectId,
        schoolId,
        classId: schedule.classId,
        isDeleted: false,
        isActive: true,
        class: { is: { schoolId, isDeleted: false, isActive: true } },
        subject: { is: { schoolId, isDeleted: false, isActive: true } },
        OR: [
          { programId: null },
          {
            program: {
              is: {
                schoolId,
                isDeleted: false,
                isActive: true,
              },
            },
          },
        ],
      },
      select: { id: true },
    });

    if (!classSubject) {
      throw new Error(
        "The selected class-subject allocation is inactive, unavailable, or does not belong to this class.",
      );
    }

    const now = new Date();
    const startOfToday = new Date(now);
    startOfToday.setUTCHours(0, 0, 0, 0);
    const currentAssignments = await tx.staffSubjectAssignment.findMany({
      where: {
        schoolId,
        classSubjectId: classSubject.id,
        academicSessionId: schedule.academicSessionId,
        isActive: true,
        validFrom: { lte: now },
        OR: [
          { validUntil: null },
          { validUntil: { gte: startOfToday } },
        ],
        staff: {
          is: {
            schoolId,
            isDeleted: false,
            staffType: "TEACHER",
            status: "ACTIVE",
          },
        },
      },
      select: { staffId: true },
      orderBy: [{ validFrom: "asc" }, { createdAt: "asc" }],
    });

    const assignedTeacherIds = new Set(
      currentAssignments.map((assignment) => assignment.staffId),
    );

    let teacherId: string | null = null;

    if (input.teacherId) {
      if (!assignedTeacherIds.has(input.teacherId)) {
        throw new Error(
          "The selected teacher is not currently assigned to this class-subject allocation for the active academic session.",
        );
      }
      teacherId = input.teacherId;
    } else if (currentAssignments.length === 1) {
      // Avoid forcing the frontend to submit a teacher when there is only
      // one valid teacher assignment for this exact class-subject allocation.
      teacherId = currentAssignments[0].staffId;
    } else if (currentAssignments.length > 1) {
      throw new Error(
        "Select a teacher assigned to this class-subject allocation.",
      );
    }

    return {
      classSubjectId: classSubject.id,
      customSubjectName: null,
      teacherId,
    };
  }

  const customSubjectName = input.customSubjectName?.trim();
  if (!customSubjectName) throw new Error("Enter a subject or activity name.");
  if (input.teacherId) await assertValidTeacher(tx, schoolId, input.teacherId);
  return { classSubjectId: null, customSubjectName, teacherId: input.teacherId ?? null };
}

async function assertValidTeacher(tx: Tx, schoolId: string, teacherId: string) {
  const teacher = await tx.staff.findFirst({
    where: { id: teacherId, schoolId, staffType: "TEACHER", status: "ACTIVE", isDeleted: false },
    select: { id: true },
  });
  if (!teacher) throw new Error("Select an active teacher from this school.");
}

async function assertSlotAvailable(tx: Tx, schoolId: string, schedule: {
  id: string; academicSessionId: string; termId: string | null; scope: string; classId: string | null; sectionId: string | null;
}, input: SaveTimetableEntryInput, teacherId: string | null, ignoreEntryId?: string) {
  const slotConflict = await tx.timetableEntry.findFirst({
    where: {
      scheduleId: schedule.id,
      periodId: input.periodId,
      dayOfWeek: input.dayOfWeek,
      isDeleted: false,
      isActive: true,
      ...(ignoreEntryId ? { id: { not: ignoreEntryId } } : {}),
    },
    select: { id: true },
  });
  if (slotConflict) throw new Error("This timetable slot is already occupied. Edit or remove the existing entry first.");

  if (!teacherId) return;
  const candidates = await tx.timetableEntry.findMany({
    where: {
      schoolId,
      academicSessionId: schedule.academicSessionId,
      termId: schedule.termId,
      periodId: input.periodId,
      dayOfWeek: input.dayOfWeek,
      teacherId,
      isDeleted: false,
      isActive: true,
      schedule: { is: { isDeleted: false, status: { in: ["DRAFT", "PUBLISHED"] } } },
      ...(ignoreEntryId ? { id: { not: ignoreEntryId } } : {}),
    },
    select: { id: true, schedule: { select: { id: true, scope: true, classId: true, sectionId: true } } },
  });

  const conflicting = candidates.find((entry) => {
    const other = entry.schedule;
    if (other.id === schedule.id) return false;
    // A previous published version of the same target is expected to
    // contain the same teacher slots while its replacement is being drafted.
    const sameTarget = other.scope === schedule.scope
      && other.classId === schedule.classId
      && other.sectionId === schedule.sectionId;
    return !sameTarget;
  });
  if (conflicting) throw new Error("This teacher is already scheduled for another class or school activity during this period.");
}

export async function createScheduleEntry(schoolId: string, scheduleId: string, input: SaveTimetableEntryInput) {
  return prisma.$transaction(async (tx) => {
    const schedule = await findEditableSchedule(tx, schoolId, scheduleId);
    const resolved = await resolveEntryDetails(tx, schoolId, schedule, input);
    await assertSlotAvailable(tx, schoolId, schedule, input, resolved.teacherId);
    return tx.timetableEntry.create({
      data: {
        schoolId,
        academicSessionId: schedule.academicSessionId,
        termId: schedule.termId,
        scheduleId: schedule.id,
        periodId: input.periodId,
        dayOfWeek: input.dayOfWeek,
        ...resolved,
      },
      select: { id: true, scheduleId: true },
    });
  });
}

export async function updateScheduleEntry(schoolId: string, scheduleId: string, entryId: string, input: UpdateTimetableEntryInput) {
  return prisma.$transaction(async (tx) => {
    const schedule = await findEditableSchedule(tx, schoolId, scheduleId);
    const current = await tx.timetableEntry.findFirst({
      where: { id: entryId, scheduleId, schoolId, isDeleted: false },
      select: {
        id: true,
        dayOfWeek: true,
        periodId: true,
        classSubjectId: true,
        customSubjectName: true,
        teacherId: true,
      },
    });
    if (!current) throw new Error("Timetable entry not found.");

    const merged: SaveTimetableEntryInput = {
      dayOfWeek: input.dayOfWeek ?? current.dayOfWeek,
      periodId: input.periodId ?? current.periodId,
      classSubjectId: input.classSubjectId !== undefined ? input.classSubjectId : current.classSubjectId,
      customSubjectName: input.customSubjectName !== undefined ? input.customSubjectName : current.customSubjectName,
      teacherId: input.teacherId !== undefined ? input.teacherId : current.teacherId,
    };
    const resolved = await resolveEntryDetails(tx, schoolId, schedule, merged);
    await assertSlotAvailable(tx, schoolId, schedule, merged, resolved.teacherId, entryId);
    return tx.timetableEntry.update({
      where: { id: entryId },
      data: { ...merged, ...resolved },
      select: { id: true, scheduleId: true },
    });
  });
}

export async function deleteScheduleEntry(schoolId: string, scheduleId: string, entryId: string) {
  return prisma.$transaction(async (tx) => {
    await findEditableSchedule(tx, schoolId, scheduleId);
    const result = await tx.timetableEntry.updateMany({
      where: { id: entryId, scheduleId, schoolId, isDeleted: false },
      data: { isDeleted: true, isActive: false },
    });
    if (result.count === 0) throw new Error("Timetable entry not found.");
    return { id: entryId, isDeleted: true };
  });
}

export async function publishSchedule(schoolId: string, userId: string, scheduleId: string) {
  return prisma.$transaction(async (tx) => {
    const initial = await tx.timetableSchedule.findFirst({
      where: { id: scheduleId, schoolId, isDeleted: false },
      select: {
        id: true,
        academicSessionId: true,
        termId: true,
        scope: true,
        classId: true,
        sectionId: true,
      },
    });
    if (!initial) throw new Error("Timetable not found.");

    await lockScheduleTarget(tx, schoolId, initial);

    const schedule = await tx.timetableSchedule.findFirst({
      where: { id: scheduleId, schoolId, isDeleted: false },
      select: {
        id: true,
        academicSessionId: true,
        termId: true,
        scope: true,
        classId: true,
        sectionId: true,
        status: true,
      },
    });
    if (!schedule) throw new Error("Timetable not found.");
    if (schedule.status !== "DRAFT") throw new Error("Only a draft timetable can be published.");

    const entries = await tx.timetableEntry.findMany({
      where: { scheduleId, schoolId, isDeleted: false, isActive: true },
      select: { id: true, dayOfWeek: true, periodId: true, teacherId: true },
    });
    if (entries.length === 0) {
      throw new Error("Add at least one subject or school activity before publishing.");
    }

    // Re-check teacher clashes at publish time. This remains the final
    // authoritative validation, even if drafts were prepared concurrently.
    for (const entry of entries) {
      if (!entry.teacherId) continue;
      const conflicts = await tx.timetableEntry.findMany({
        where: {
          schoolId,
          academicSessionId: schedule.academicSessionId,
          termId: schedule.termId,
          teacherId: entry.teacherId,
          dayOfWeek: entry.dayOfWeek,
          periodId: entry.periodId,
          isDeleted: false,
          isActive: true,
          schedule: {
            is: {
              isDeleted: false,
              status: "PUBLISHED",
              id: { not: schedule.id },
            },
          },
        },
        select: {
          id: true,
          schedule: {
            select: { id: true, name: true, scope: true, classId: true, sectionId: true },
          },
        },
      });

      const conflict = conflicts.find((item) => !(
        item.schedule.scope === schedule.scope
        && item.schedule.classId === schedule.classId
        && item.schedule.sectionId === schedule.sectionId
      ));

      if (conflict) {
        throw new Error(
          `A teacher has a conflicting published timetable (${conflict.schedule.name}). Resolve the clash before publishing.`,
        );
      }
    }

    const currentPublished = await tx.timetableSchedule.findFirst({
      where: {
        schoolId,
        academicSessionId: schedule.academicSessionId,
        termId: schedule.termId,
        scope: schedule.scope,
        classId: schedule.classId,
        sectionId: schedule.sectionId,
        status: "PUBLISHED",
        isDeleted: false,
        id: { not: schedule.id },
      },
      select: { id: true },
    });

    if (currentPublished) {
      await tx.timetableSchedule.update({
        where: { id: currentPublished.id },
        data: { status: "ARCHIVED" },
      });
    }

    return tx.timetableSchedule.update({
      where: { id: schedule.id },
      data: {
        status: "PUBLISHED",
        publishedAt: new Date(),
        publishedById: userId,
      },
      select: { id: true, name: true, version: true, status: true, publishedAt: true },
    });
  }, SCHEDULE_TRANSACTION_OPTIONS);
}
