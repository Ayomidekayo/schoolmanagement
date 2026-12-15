import { prisma } from "../../database/prisma.js";
import type { Prisma } from "../../generated/prisma/client.js";
import {
  assertTeacherCanAccessClass,
  assertTeacherCanManageClassSubject,
  resolveExamAccessActor,
} from "../exams/exam-access-policy.repository.js";
import { lockExamRevisionGroup, lockExamRow } from "../exams/exam-lock.repository.js";

type Tx = Prisma.TransactionClient;
type PublicationPolicy =
  | "ADMIN_ONLY"
  | "CLASS_TEACHER_OR_ADMIN"
  | "USERS_WITH_PUBLISH_PERMISSION";

type PublicationAction =
  | "PUBLISHED"
  | "REPUBLISHED"
  | "WITHDRAWN"
  | "RETURNED_TO_DRAFT"
  | "REVISION_CREATED";

const PUBLISH_PERMISSION = "SCHOOL.EXAMINATIONS.PUBLISH";

const PUBLICATION_POLICIES: readonly PublicationPolicy[] = [
  "ADMIN_ONLY",
  "CLASS_TEACHER_OR_ADMIN",
  "USERS_WITH_PUBLISH_PERMISSION",
];

export async function readExamPublicationPolicy(
  schoolId: string,
  userId: string,
  membershipId: string,
) {
  return prisma.$transaction(async (tx) => {
    await requireActorMembership(tx, schoolId, userId, membershipId);
    const actor = await resolveExamAccessActor(tx, schoolId, userId);
    if (!actor.isSchoolAdministrator) {
      throw new Error("Only a School Owner or School Admin can view publication policy settings.");
    }

    const setting = await tx.schoolSetting.findFirst({
      where: { schoolId, isDeleted: false },
      select: { examPublicationPolicy: true, updatedAt: true },
    });

    return {
      policy: setting?.examPublicationPolicy ?? "ADMIN_ONLY",
      updatedAt: setting?.updatedAt ?? null,
    };
  });
}

export async function updateExamPublicationPolicy(
  schoolId: string,
  userId: string,
  membershipId: string,
  policy: PublicationPolicy,
) {
  if (!PUBLICATION_POLICIES.includes(policy)) {
    throw new Error("Select a valid examination publication policy.");
  }

  return prisma.$transaction(async (tx) => {
    await requireActorMembership(tx, schoolId, userId, membershipId);
    const actor = await resolveExamAccessActor(tx, schoolId, userId);
    if (!actor.isSchoolAdministrator) {
      throw new Error("Only a School Owner or School Admin can change publication policy settings.");
    }

    const previous = await tx.schoolSetting.findFirst({
      where: { schoolId, isDeleted: false },
      select: { examPublicationPolicy: true },
    });
    const updated = await tx.schoolSetting.upsert({
      where: { schoolId },
      create: { schoolId, examPublicationPolicy: policy },
      update: { examPublicationPolicy: policy, isDeleted: false },
      select: { examPublicationPolicy: true, updatedAt: true },
    });

    await tx.authorizationAuditLog.create({
      data: {
        schoolId,
        actorMembershipId: membershipId,
        action: "SCHOOL.EXAMINATIONS.PUBLICATION_POLICY_UPDATED",
        previousValue: { policy: previous?.examPublicationPolicy ?? "ADMIN_ONLY" },
        newValue: { policy: updated.examPublicationPolicy },
      },
    });

    return {
      policy: updated.examPublicationPolicy,
      updatedAt: updated.updatedAt,
    };
  });
}

const publicationExamSelect = {
  id: true,
  schoolId: true,
  name: true,
  status: true,
  publicationStatus: true,
  publishedAt: true,
  withdrawnAt: true,
  withdrawalReason: true,
  startDate: true,
  endDate: true,
  classId: true,
  sectionId: true,
  academicSessionId: true,
  termId: true,
  revisionGroupId: true,
  revisionNumber: true,
  revisionOfId: true,
} satisfies Prisma.ExamSelect;

async function requireActorMembership(
  tx: Tx,
  schoolId: string,
  userId: string,
  membershipId: string,
) {
  const membership = await tx.schoolMembership.findFirst({
    where: {
      id: membershipId,
      schoolId,
      userId,
      status: "ACTIVE",
      isDeleted: false,
    },
    select: { id: true },
  });

  if (!membership) {
    throw new Error("An active membership in this school is required.");
  }
}

async function hasSchoolPublishPermission(
  tx: Tx,
  schoolId: string,
  userId: string,
  membershipId: string,
): Promise<boolean> {
  // This query evaluates the SCHOOL scope directly and fails closed. A DENY
  // override takes precedence over role grants. Per-user GRANT overrides are
  // accepted only when the permission is explicitly delegable.
  const rows = await tx.$queryRaw<Array<{ allowed: boolean }>>`
    SELECT (
      (
        EXISTS (
          SELECT 1
          FROM "UserRole" ur
          INNER JOIN "SchoolRole" sr
            ON sr."id" = ur."roleId"
           AND sr."schoolId" = ur."schoolId"
          INNER JOIN "SchoolRolePermission" srp
            ON srp."roleId" = sr."id"
           AND srp."schoolId" = sr."schoolId"
          INNER JOIN "Permission" p
            ON p."id" = srp."permissionId"
          WHERE ur."schoolId" = ${schoolId}
            AND ur."membershipId" = ${membershipId}
            AND sr."isActive" = true
            AND sr."isDeleted" = false
            AND srp."isEnabled" = true
            AND srp."scope"::text = 'SCHOOL'
            AND p."name" = ${PUBLISH_PERMISSION}
            AND p."isActive" = true
        )
        OR EXISTS (
          SELECT 1
          FROM "MembershipPermissionOverride" mpo
          INNER JOIN "Permission" p
            ON p."id" = mpo."permissionId"
          WHERE mpo."schoolId" = ${schoolId}
            AND mpo."membershipId" = ${membershipId}
            AND mpo."effect"::text = 'GRANT'
            AND mpo."scope"::text = 'SCHOOL'
            AND mpo."isActive" = true
            AND (mpo."expiresAt" IS NULL OR mpo."expiresAt" > CURRENT_TIMESTAMP)
            AND p."name" = ${PUBLISH_PERMISSION}
            AND p."isActive" = true
            AND p."isDelegable" = true
        )
      )
      AND NOT EXISTS (
        SELECT 1
        FROM "MembershipPermissionOverride" mpo
        INNER JOIN "Permission" p
          ON p."id" = mpo."permissionId"
        WHERE mpo."schoolId" = ${schoolId}
          AND mpo."membershipId" = ${membershipId}
          AND mpo."effect"::text = 'DENY'
          AND mpo."scope"::text = 'SCHOOL'
          AND mpo."isActive" = true
          AND (mpo."expiresAt" IS NULL OR mpo."expiresAt" > CURRENT_TIMESTAMP)
          AND p."name" = ${PUBLISH_PERMISSION}
      )
    ) AS "allowed"
    FROM "SchoolMembership" sm
    WHERE sm."id" = ${membershipId}
      AND sm."schoolId" = ${schoolId}
      AND sm."userId" = ${userId}
      AND sm."status"::text = 'ACTIVE'
      AND sm."isDeleted" = false
  `;

  return rows[0]?.allowed === true;
}

async function assertPublicationAuthority(
  tx: Tx,
  schoolId: string,
  userId: string,
  membershipId: string,
  exam: {
    classId: string | null;
    academicSessionId: string;
  },
) {
  await requireActorMembership(tx, schoolId, userId, membershipId);

  const actor = await resolveExamAccessActor(tx, schoolId, userId);
  if (actor.isSchoolAdministrator) return;

  const setting = await tx.schoolSetting.findFirst({
    where: { schoolId, isDeleted: false },
    select: { examPublicationPolicy: true },
  });
  const policy: PublicationPolicy =
    setting?.examPublicationPolicy ?? "ADMIN_ONLY";

  if (policy === "ADMIN_ONLY") {
    throw new Error("Only a School Owner or School Admin can publish examinations.");
  }

  if (policy === "CLASS_TEACHER_OR_ADMIN") {
    if (!actor.teacherId || !exam.classId) {
      throw new Error("Only the class teacher or a School Admin can manage publication.");
    }

    const now = new Date();
    const assignment = await tx.staffClassAssignment.findFirst({
      where: {
        schoolId,
        staffId: actor.teacherId,
        classId: exam.classId,
        academicSessionId: exam.academicSessionId,
        isClassTeacher: true,
        isActive: true,
        validFrom: { lte: now },
        OR: [{ validUntil: null }, { validUntil: { gte: now } }],
      },
      select: { id: true },
    });

    if (!assignment) {
      throw new Error("You must be the assigned class teacher or a School Admin to manage publication.");
    }
    return;
  }

  if (policy === "USERS_WITH_PUBLISH_PERMISSION") {
    const allowed = await hasSchoolPublishPermission(
      tx,
      schoolId,
      userId,
      membershipId,
    );
    if (!allowed) {
      throw new Error(`The ${PUBLISH_PERMISSION} permission is required.`);
    }
    return;
  }

  throw new Error("The school's examination publication policy is invalid.");
}

function lifecycleStatusForNow(
  startDate: Date | null,
  endDate: Date | null,
  now: Date,
): "SCHEDULED" | "OPEN" | "CLOSED" {
  if (endDate && endDate <= now) return "CLOSED";
  if (startDate && startDate > now) return "SCHEDULED";
  return "OPEN";
}

function roundToTwo(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

async function assertExamReadyForPublication(
  tx: Tx,
  schoolId: string,
  examId: string,
  options: {
    subjectIds?: string[];
    requireDraft?: boolean;
    requireFutureEndDate?: boolean;
  } = {},
) {
  const requireDraft = options.requireDraft ?? false;
  const requireFutureEndDate = options.requireFutureEndDate ?? true;
  const requestedIds = options.subjectIds;

  const exam = await tx.exam.findFirst({
    where: { id: examId, schoolId, isDeleted: false },
    select: {
      id: true,
      status: true,
      startDate: true,
      endDate: true,
      durationMinutes: true,
      examSubjects: {
        where: {
          isDeleted: false,
          ...(requestedIds?.length
            ? { id: { in: requestedIds } }
            : { publicationStatus: "UNPUBLISHED" }),
        },
        select: {
          id: true,
          sectionId: true,
          publicationStatus: true,
          totalMarks: true,
          passMark: true,
          durationMinutes: true,
          scheduledStartAt: true,
          scheduledEndAt: true,
          questions: {
            where: { isDeleted: false },
            select: {
              id: true,
              marks: true,
              questionType: true,
              correctOption: true,
              options: {
                where: { isDeleted: false },
                select: { option: true },
              },
            },
          },
        },
      },
    },
  });

  if (!exam) throw new Error("Examination not found.");

  if (requireDraft && exam.status !== "DRAFT") {
    throw new Error("Only a draft examination can be published.");
  }
  if (exam.status === "CANCELLED" || exam.status === "CLOSED") {
    throw new Error("A cancelled or closed examination cannot publish additional subject papers.");
  }
  if (requestedIds?.length && exam.examSubjects.length !== requestedIds.length) {
    throw new Error("One or more selected subject papers do not belong to this examination.");
  }
  if (exam.examSubjects.length === 0) {
    throw new Error("Select at least one unpublished subject paper to publish.");
  }

  const now = new Date();
  const scheduledPapers: Array<{
    id: string;
    sectionId: string | null;
    startAt: Date;
    endAt: Date;
  }> = [];

  for (const subject of exam.examSubjects) {
    if (subject.publicationStatus !== "UNPUBLISHED" && subject.publicationStatus !== "WITHDRAWN") {
      throw new Error("Only unpublished or withdrawn subject papers can be published or republished.");
    }
    if (subject.questions.length === 0) {
      throw new Error("Every selected subject paper must contain at least one question.");
    }

    const effectiveDuration = subject.durationMinutes ?? exam.durationMinutes;
    if (!Number.isInteger(effectiveDuration) || !effectiveDuration || effectiveDuration < 1 || effectiveDuration > 600) {
      throw new Error("Every selected subject paper must have a valid duration between 1 and 600 minutes. Set a subject duration or the examination default.");
    }

    const hasStart = subject.scheduledStartAt !== null;
    const hasEnd = subject.scheduledEndAt !== null;
    if (hasStart !== hasEnd) {
      throw new Error("Set both start and end times for a subject paper, or clear both to use the overall examination period.");
    }

    const effectiveStart = subject.scheduledStartAt ?? exam.startDate;
    const effectiveEnd = subject.scheduledEndAt ?? exam.endDate;

    if (effectiveStart && effectiveEnd &&
      effectiveEnd.getTime() - effectiveStart.getTime() < effectiveDuration * 60_000) {
      throw new Error("The selected subject's effective availability window is shorter than its configured duration.");
    }

    if (requireFutureEndDate && effectiveEnd && effectiveEnd <= now) {
      throw new Error("A selected subject paper's submission window has already ended. Update its timetable before publishing.");
    }
    if (subject.scheduledStartAt && subject.scheduledEndAt) {
      if (subject.scheduledEndAt <= subject.scheduledStartAt) {
        throw new Error("A subject paper's scheduled end time must be after its start time.");
      }
      if (exam.startDate && subject.scheduledStartAt < exam.startDate) {
        throw new Error("A subject paper cannot start before the overall examination period.");
      }
      if (exam.endDate && subject.scheduledEndAt > exam.endDate) {
        throw new Error("A subject paper cannot end after the overall examination period.");
      }
      if (subject.scheduledEndAt.getTime() - subject.scheduledStartAt.getTime() < effectiveDuration * 60_000) {
        throw new Error("A subject's scheduled window is shorter than its configured duration.");
      }
      scheduledPapers.push({
        id: subject.id,
        sectionId: subject.sectionId,
        startAt: subject.scheduledStartAt,
        endAt: subject.scheduledEndAt,
      });
    }

    const totalMarks = Number(subject.totalMarks);
    const passMark = Number(subject.passMark);
    const allocatedMarks = roundToTwo(subject.questions.reduce((sum, question) => sum + Number(question.marks), 0));
    if (!Number.isFinite(totalMarks) || totalMarks <= 0 || passMark < 0 || passMark > totalMarks) {
      throw new Error("A selected subject paper has an invalid marks allocation or pass mark.");
    }
    if (allocatedMarks !== roundToTwo(totalMarks)) {
      throw new Error(`Question marks for one subject total ${allocatedMarks}, but the paper is configured for ${roundToTwo(totalMarks)} marks.`);
    }
    for (const question of subject.questions) {
      if ((question.questionType === "MULTIPLE_CHOICE" || question.questionType === "TRUE_FALSE") &&
        (!question.correctOption || !question.options.some((option) => option.option === question.correctOption))) {
        throw new Error("A multiple-choice or true/false question has no valid correct option.");
      }
    }
  }

  // Validate only the selected papers against one another and already-published
  // papers. Unselected drafts do not block an otherwise valid publication.
  if (scheduledPapers.length > 0) {
    const selectedIds = exam.examSubjects.map((subject) => subject.id);
    const alreadyPublished = await tx.examSubject.findMany({
      where: {
        examId,
        isDeleted: false,
        publicationStatus: "PUBLISHED",
        id: { notIn: selectedIds },
        scheduledStartAt: { not: null },
        scheduledEndAt: { not: null },
      },
      select: { id: true, sectionId: true, scheduledStartAt: true, scheduledEndAt: true },
    });
    for (const paper of alreadyPublished) {
      if (paper.scheduledStartAt && paper.scheduledEndAt) {
        scheduledPapers.push({
          id: paper.id,
          sectionId: paper.sectionId,
          startAt: paper.scheduledStartAt,
          endAt: paper.scheduledEndAt,
        });
      }
    }
  }

  scheduledPapers.sort((a, b) => a.startAt.getTime() - b.startAt.getTime());
  for (let i = 0; i < scheduledPapers.length; i += 1) {
    const current = scheduledPapers[i]!;
    for (let j = i + 1; j < scheduledPapers.length; j += 1) {
      const other = scheduledPapers[j]!;
      if (other.startAt >= current.endAt) break;

      // A shared paper (sectionId = null) affects every section. Two papers
      // assigned to different individual sections can run concurrently.
      const audienceOverlaps =
        current.sectionId === null ||
        other.sectionId === null ||
        current.sectionId === other.sectionId;
      const timeOverlaps =
        current.startAt < other.endAt && other.startAt < current.endAt;

      if (audienceOverlaps && timeOverlaps) {
        throw new Error(
          "The selected timetable overlaps a paper assigned to the same students. Adjust the schedule or publish a different paper.",
        );
      }
    }
  }

  return exam;
}

async function refreshParentPublicationSnapshot(tx: Tx, examId: string) {
  const subjects = await tx.examSubject.findMany({
    where: { examId, isDeleted: false },
    select: { publicationStatus: true, publishedAt: true, withdrawnAt: true, withdrawalReason: true },
  });
  const currentlyPublished = subjects.filter((item) => item.publicationStatus === "PUBLISHED");
  const withdrawn = subjects.filter((item) => item.publicationStatus === "WITHDRAWN");
  const allPublishedDates = subjects.map((item) => item.publishedAt).filter((value): value is Date => Boolean(value));
  const latestPublishedAt = allPublishedDates.length
    ? new Date(Math.max(...allPublishedDates.map((value) => value.getTime())))
    : null;

  if (currentlyPublished.length > 0) {
    await tx.exam.update({
      where: { id: examId },
      data: { publicationStatus: "PUBLISHED", publishedAt: latestPublishedAt, withdrawnAt: null, withdrawalReason: null },
    });
    return "PUBLISHED" as const;
  }
  if (withdrawn.length > 0) {
    const latestWithdrawal = withdrawn
      .filter((item) => item.withdrawnAt)
      .sort((a, b) => (b.withdrawnAt?.getTime() ?? 0) - (a.withdrawnAt?.getTime() ?? 0))[0];
    await tx.exam.update({
      where: { id: examId },
      data: {
        publicationStatus: "WITHDRAWN",
        publishedAt: latestPublishedAt,
        withdrawnAt: latestWithdrawal?.withdrawnAt ?? new Date(),
        withdrawalReason: latestWithdrawal?.withdrawalReason ?? null,
      },
    });
    return "WITHDRAWN" as const;
  }
  await tx.exam.update({
    where: { id: examId },
    data: { publicationStatus: "UNPUBLISHED", publishedAt: null, withdrawnAt: null, withdrawalReason: null },
  });
  return "UNPUBLISHED" as const;
}

async function createPublicationEvent(
  tx: Tx,
  input: {
    schoolId: string;
    examId: string;
    membershipId: string;
    action: PublicationAction;
    reason?: string | null;
    details?: Prisma.InputJsonValue;
  },
) {
  await tx.examPublicationEvent.create({
    data: {
      schoolId: input.schoolId,
      examId: input.examId,
      actorMembershipId: input.membershipId,
      action: input.action,
      reason: input.reason ?? null,
      details: input.details,
    },
  });
}

export async function publishExam(
  schoolId: string,
  userId: string,
  membershipId: string,
  examId: string,
) {
  return publishExamSubjects(schoolId, userId, membershipId, examId);
}

/** Publish all unpublished papers, or only the supplied subject IDs. */
export async function publishExamSubjects(
  schoolId: string,
  userId: string,
  membershipId: string,
  examId: string,
  subjectIds?: string[],
) {
  if (subjectIds && (subjectIds.length === 0 || new Set(subjectIds).size !== subjectIds.length)) {
    throw new Error("Select one or more unique subject papers to publish.");
  }
  return prisma.$transaction(async (tx) => {
    await lockExamRow(tx, schoolId, examId);
    const exam = await tx.exam.findFirst({ where: { id: examId, schoolId, isDeleted: false }, select: publicationExamSelect });
    if (!exam) throw new Error("Examination not found.");
    await assertPublicationAuthority(tx, schoolId, userId, membershipId, exam);
    if (exam.status === "CANCELLED" || exam.status === "CLOSED") {
      throw new Error("A cancelled or closed examination cannot publish additional subject papers.");
    }

    const targets = await tx.examSubject.findMany({
      where: {
        examId,
        isDeleted: false,
        ...(subjectIds ? { id: { in: subjectIds } } : { publicationStatus: "UNPUBLISHED" }),
      },
      select: { id: true, publicationStatus: true },
    });
    if (subjectIds && targets.length !== subjectIds.length) {
      throw new Error("One or more selected subject papers do not belong to this examination.");
    }
    if (!targets.length) throw new Error("There are no unpublished subject papers to publish.");
    if (targets.some((item) => item.publicationStatus !== "UNPUBLISHED")) {
      throw new Error("Only unpublished subject papers can be published. Use Republish for withdrawn papers.");
    }

    const targetIds = targets.map((item) => item.id);
    const readyExam = await assertExamReadyForPublication(tx, schoolId, examId, {
      subjectIds: targetIds,
      requireDraft: false,
      requireFutureEndDate: true,
    });
    const now = new Date();
    const nextStatus = exam.status === "DRAFT"
      ? lifecycleStatusForNow(readyExam.startDate, readyExam.endDate, now)
      : exam.status;

    if (exam.status === "DRAFT") {
      await tx.exam.update({ where: { id: examId }, data: { status: nextStatus } });
    }
    const updated = await tx.examSubject.updateMany({
      where: { examId, id: { in: targetIds }, isDeleted: false, publicationStatus: "UNPUBLISHED" },
      data: { publicationStatus: "PUBLISHED", publishedAt: now, withdrawnAt: null, withdrawalReason: null },
    });
    if (updated.count !== targetIds.length) {
      throw new Error("One or more subject papers changed while being published. Refresh and try again.");
    }
    const aggregateStatus = await refreshParentPublicationSnapshot(tx, examId);
    await createPublicationEvent(tx, {
      schoolId, examId, membershipId, action: "PUBLISHED",
      details: { scope: "SUBJECTS", subjectIds: targetIds, count: targetIds.length, aggregateStatus, nextStatus },
    });
    return tx.exam.findFirstOrThrow({ where: { id: examId, schoolId }, select: publicationExamSelect });
  }, { timeout: 20_000, maxWait: 5_000 });
}

export async function withdrawExam(
  schoolId: string,
  userId: string,
  membershipId: string,
  examId: string,
  reason: string,
) {
  return withdrawExamSubjects(schoolId, userId, membershipId, examId, undefined, reason);
}

/** Withdraw all currently published papers, or only the supplied subject IDs. */
export async function withdrawExamSubjects(
  schoolId: string,
  userId: string,
  membershipId: string,
  examId: string,
  subjectIds: string[] | undefined,
  reason: string,
) {
  const normalizedReason = reason.trim();
  if (normalizedReason.length < 8 || normalizedReason.length > 500) {
    throw new Error("Provide a withdrawal reason between 8 and 500 characters.");
  }
  if (subjectIds && (subjectIds.length === 0 || new Set(subjectIds).size !== subjectIds.length)) {
    throw new Error("Select one or more unique published subject papers to withdraw.");
  }
  return prisma.$transaction(async (tx) => {
    await lockExamRow(tx, schoolId, examId);
    const exam = await tx.exam.findFirst({ where: { id: examId, schoolId, isDeleted: false }, select: publicationExamSelect });
    if (!exam) throw new Error("Examination not found.");
    await assertPublicationAuthority(tx, schoolId, userId, membershipId, exam);
    const targets = await tx.examSubject.findMany({
      where: { examId, isDeleted: false, ...(subjectIds ? { id: { in: subjectIds } } : { publicationStatus: "PUBLISHED" }) },
      select: { id: true, publicationStatus: true },
    });
    if (subjectIds && targets.length !== subjectIds.length) throw new Error("One or more selected subject papers do not belong to this examination.");
    if (!targets.length) throw new Error("There are no published subject papers to withdraw.");
    if (targets.some((item) => item.publicationStatus !== "PUBLISHED")) throw new Error("Only currently published subject papers can be withdrawn.");

    const now = new Date();
    const ids = targets.map((item) => item.id);
    const updated = await tx.examSubject.updateMany({
      where: { examId, id: { in: ids }, isDeleted: false, publicationStatus: "PUBLISHED" },
      data: { publicationStatus: "WITHDRAWN", withdrawnAt: now, withdrawalReason: normalizedReason },
    });
    if (updated.count !== ids.length) throw new Error("One or more subject papers changed while being withdrawn. Refresh and try again.");
    const aggregateStatus = await refreshParentPublicationSnapshot(tx, examId);
    await createPublicationEvent(tx, {
      schoolId, examId, membershipId, action: "WITHDRAWN", reason: normalizedReason,
      details: { scope: "SUBJECTS", subjectIds: ids, count: ids.length, aggregateStatus },
    });
    return tx.exam.findFirstOrThrow({ where: { id: examId, schoolId }, select: publicationExamSelect });
  }, { timeout: 15_000, maxWait: 5_000 });
}

export async function republishExam(
  schoolId: string,
  userId: string,
  membershipId: string,
  examId: string,
  reason?: string,
) {
  return republishExamSubjects(schoolId, userId, membershipId, examId, undefined, reason);
}

/** Republish all withdrawn papers, or only the supplied subject IDs. */
export async function republishExamSubjects(
  schoolId: string,
  userId: string,
  membershipId: string,
  examId: string,
  subjectIds: string[] | undefined,
  reason?: string,
) {
  if (subjectIds && (subjectIds.length === 0 || new Set(subjectIds).size !== subjectIds.length)) {
    throw new Error("Select one or more unique withdrawn subject papers to republish.");
  }
  return prisma.$transaction(async (tx) => {
    await lockExamRow(tx, schoolId, examId);
    const exam = await tx.exam.findFirst({ where: { id: examId, schoolId, isDeleted: false }, select: publicationExamSelect });
    if (!exam) throw new Error("Examination not found.");
    await assertPublicationAuthority(tx, schoolId, userId, membershipId, exam);
    if (exam.status === "CANCELLED" || exam.status === "CLOSED" || exam.status === "DRAFT") {
      throw new Error("This examination is not eligible for republication.");
    }

    const targets = await tx.examSubject.findMany({
      where: { examId, isDeleted: false, ...(subjectIds ? { id: { in: subjectIds } } : { publicationStatus: "WITHDRAWN" }) },
      select: { id: true, publicationStatus: true },
    });
    if (subjectIds && targets.length !== subjectIds.length) throw new Error("One or more selected subject papers do not belong to this examination.");
    if (!targets.length) throw new Error("There are no withdrawn subject papers to republish.");
    if (targets.some((item) => item.publicationStatus !== "WITHDRAWN")) throw new Error("Only withdrawn subject papers can be republished.");

    const ids = targets.map((item) => item.id);
    await assertExamReadyForPublication(tx, schoolId, examId, {
      subjectIds: ids,
      requireDraft: false,
      requireFutureEndDate: true,
    });
    const now = new Date();
    const updated = await tx.examSubject.updateMany({
      where: { examId, id: { in: ids }, isDeleted: false, publicationStatus: "WITHDRAWN" },
      data: { publicationStatus: "PUBLISHED", publishedAt: now, withdrawnAt: null, withdrawalReason: null },
    });
    if (updated.count !== ids.length) throw new Error("One or more subject papers changed while being republished. Refresh and try again.");
    await refreshParentPublicationSnapshot(tx, examId);
    await createPublicationEvent(tx, {
      schoolId, examId, membershipId, action: "REPUBLISHED", reason: reason?.trim() || null,
      details: { scope: "SUBJECTS", subjectIds: ids, count: ids.length },
    });
    return tx.exam.findFirstOrThrow({ where: { id: examId, schoolId }, select: publicationExamSelect });
  }, { timeout: 20_000, maxWait: 5_000 });
}

export async function returnExamToDraft(
  schoolId: string,
  userId: string,
  membershipId: string,
  examId: string,
  reason?: string,
) {
  return prisma.$transaction(async (tx) => {
    await lockExamRow(tx, schoolId, examId);
    const exam = await tx.exam.findFirst({
      where: { id: examId, schoolId, isDeleted: false },
      select: publicationExamSelect,
    });
    if (!exam) throw new Error("Examination not found.");
    await assertPublicationAuthority(tx, schoolId, userId, membershipId, exam);

    if (exam.status === "DRAFT" && exam.publicationStatus === "UNPUBLISHED") return exam;
    if (exam.status === "CANCELLED") {
      throw new Error("A cancelled examination cannot be returned to draft.");
    }

    const [attemptCount, resultCount] = await Promise.all([
      tx.examAttempt.count({
        where: {
          isDeleted: false,
          OR: [
            { examId },
            { examSubject: { is: { examId, isDeleted: false } } },
          ],
        },
      }),
      tx.resultItem.count({
        where: {
          isDeleted: false,
          examSubject: { is: { examId, isDeleted: false } },
        },
      }),
    ]);

    if (attemptCount > 0 || resultCount > 0) {
      throw new Error(
        "This examination has student attempts or results. Use Create Draft Revision so historical records remain unchanged.",
      );
    }

    const updated = await tx.exam.updateMany({
      where: {
        id: examId,
        schoolId,
        isDeleted: false,
        publicationStatus: exam.publicationStatus,
        status: exam.status,
      },
      data: {
        status: "DRAFT",
        publicationStatus: "UNPUBLISHED",
        publishedAt: null,
        withdrawnAt: null,
        withdrawalReason: null,
      },
    });
    if (updated.count !== 1) {
      throw new Error("The examination changed while it was being returned to draft. Refresh and try again.");
    }

    await tx.examSubject.updateMany({
      where: { examId, isDeleted: false },
      data: {
        publicationStatus: "UNPUBLISHED",
        publishedAt: null,
        withdrawnAt: null,
        withdrawalReason: null,
      },
    });

    await createPublicationEvent(tx, {
      schoolId,
      examId,
      membershipId,
      action: "RETURNED_TO_DRAFT",
      reason: reason?.trim() || null,
      details: { previousStatus: exam.status, previousPublicationStatus: exam.publicationStatus },
    });

    return tx.exam.findFirstOrThrow({
      where: { id: examId, schoolId },
      select: publicationExamSelect,
    });
  }, { timeout: 15_000, maxWait: 5_000 });
}

export async function createDraftRevision(
  schoolId: string,
  userId: string,
  membershipId: string,
  examId: string,
) {
  return prisma.$transaction(async (tx) => {
    await lockExamRow(tx, schoolId, examId);
    const source = await tx.exam.findFirst({
      where: { id: examId, schoolId, isDeleted: false },
      select: {
        ...publicationExamSelect,
        description: true,
        type: true,
        durationMinutes: true,
        createdById: true,
        examSubjects: {
          where: { isDeleted: false },
          select: {
            id: true,
            classSubjectId: true,
            sectionId: true,
            totalMarks: true,
            passMark: true,
            durationMinutes: true,
            scheduledStartAt: true,
            scheduledEndAt: true,
            shuffleQuestions: true,
            questions: {
              where: { isDeleted: false },
              orderBy: { order: "asc" },
              select: {
                questionType: true,
                questionText: true,
                marks: true,
                order: true,
                correctOption: true,
                explanation: true,
                imageKey: true,
                imageFormat: true,
                imageAltText: true,
                options: {
                  where: { isDeleted: false },
                  select: { option: true, text: true },
                },
              },
            },
          },
        },
      },
    });
    if (!source) throw new Error("Examination not found.");
    await assertPublicationAuthority(tx, schoolId, userId, membershipId, source);

    if (source.status === "DRAFT" || source.status === "CANCELLED") {
      throw new Error("Create a revision from a published, withdrawn or closed examination, not from a draft or cancelled examination.");
    }

    await assertTeacherCanAccessClass(tx, schoolId, userId, source.classId ?? "", source.academicSessionId);
    for (const subject of source.examSubjects) {
      await assertTeacherCanManageClassSubject(
        tx,
        schoolId,
        userId,
        source.classId ?? "",
        source.academicSessionId,
        subject.classSubjectId,
      );
    }

    // Image keys are namespaced to the original exam/subject by the existing
    // storage ownership check. Copying a key to a new revision would make later
    // replacements fail verification. Refuse rather than silently lose or
    // weaken ownership of question images until the storage layer supports clone.
    if (source.examSubjects.some((subject) => subject.questions.some((question) => question.imageKey))) {
      throw new Error(
        "This examination contains question images. Image-asset cloning must be enabled before creating a revision, so the new draft can safely own its copied images.",
      );
    }

    await lockExamRevisionGroup(tx, schoolId, source.revisionGroupId);

    const activeDraft = await tx.exam.findFirst({
      where: {
        schoolId,
        revisionGroupId: source.revisionGroupId,
        status: "DRAFT",
        publicationStatus: "UNPUBLISHED",
        isDeleted: false,
      },
      select: { id: true, revisionNumber: true },
    });
    if (activeDraft) {
      throw new Error(`Draft revision ${activeDraft.revisionNumber} already exists (${activeDraft.id}). Complete or delete that draft before creating another.`);
    }

    const revisionAggregate = await tx.exam.aggregate({
      where: { schoolId, revisionGroupId: source.revisionGroupId, isDeleted: false },
      _max: { revisionNumber: true },
    });
    const revisionNumber = (revisionAggregate._max.revisionNumber ?? source.revisionNumber) + 1;

    const revision = await tx.exam.create({
      data: {
        schoolId,
        academicSessionId: source.academicSessionId,
        termId: source.termId,
        name: source.name,
        type: source.type,
        status: "DRAFT",
        publicationStatus: "UNPUBLISHED",
        description: source.description,
        startDate: source.startDate,
        endDate: source.endDate,
        durationMinutes: source.durationMinutes,
        createdById: userId,
        classId: source.classId,
        sectionId: null,
        revisionGroupId: source.revisionGroupId,
        revisionNumber,
        revisionOfId: source.id,
      },
      select: { id: true, revisionNumber: true },
    });

    for (const subject of source.examSubjects) {
      const clonedSubject = await tx.examSubject.create({
        data: {
          examId: revision.id,
          classSubjectId: subject.classSubjectId,
          sectionId: subject.sectionId ?? source.sectionId,
          totalMarks: subject.totalMarks,
          passMark: subject.passMark,
          durationMinutes: subject.durationMinutes,
          scheduledStartAt: subject.scheduledStartAt,
          scheduledEndAt: subject.scheduledEndAt,
          shuffleQuestions: subject.shuffleQuestions,
        },
        select: { id: true },
      });

      for (const question of subject.questions) {
        await tx.examQuestion.create({
          data: {
            examSubjectId: clonedSubject.id,
            questionType: question.questionType,
            questionText: question.questionText,
            marks: question.marks,
            order: question.order,
            correctOption: question.correctOption,
            explanation: question.explanation,
            imageKey: null,
            imageFormat: null,
            imageAltText: null,
            options: {
              create: question.options.map((option) => ({
                option: option.option,
                text: option.text,
              })),
            },
          },
        });
      }
    }

    await createPublicationEvent(tx, {
      schoolId,
      examId: source.id,
      membershipId,
      action: "REVISION_CREATED",
      details: {
        newExamId: revision.id,
        revisionNumber: revision.revisionNumber,
      },
    });

    return revision;
  }, { timeout: 30_000, maxWait: 5_000 });
}

export async function listExamPublicationHistory(
  schoolId: string,
  userId: string,
  membershipId: string,
  examId: string,
) {
  return prisma.$transaction(async (tx) => {
    await requireActorMembership(tx, schoolId, userId, membershipId);

    const exam = await tx.exam.findFirst({
      where: { id: examId, schoolId, isDeleted: false },
      select: { id: true, classId: true, academicSessionId: true },
    });
    if (!exam) throw new Error("Examination not found.");

    await assertPublicationAuthority(tx, schoolId, userId, membershipId, exam);

    return tx.examPublicationEvent.findMany({
      where: { schoolId, examId },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        action: true,
        reason: true,
        details: true,
        createdAt: true,
        actorMembership: {
          select: {
            id: true,
            user: { select: { firstName: true, lastName: true, email: true } },
          },
        },
      },
    });
  });
}
