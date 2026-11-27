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

async function assertExamReadyForPublication(tx: Tx, schoolId: string, examId: string) {
  const exam = await tx.exam.findFirst({
    where: { id: examId, schoolId, isDeleted: false },
    select: {
      id: true,
      status: true,
      startDate: true,
      endDate: true,
      examSubjects: {
        where: { isDeleted: false },
        select: {
          id: true,
          totalMarks: true,
          passMark: true,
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
  if (exam.status !== "DRAFT") {
    throw new Error("Only a draft examination can be published. Use Republish for a withdrawn examination.");
  }
  if (exam.endDate && exam.endDate <= new Date()) {
    throw new Error("The examination end date has already passed. Update the dates before publishing.");
  }
  if (exam.examSubjects.length === 0) {
    throw new Error("Add at least one subject before publishing this examination.");
  }

  for (const subject of exam.examSubjects) {
    if (subject.questions.length === 0) {
      throw new Error("Every examination subject must contain at least one question.");
    }
    const totalMarks = Number(subject.totalMarks);
    const passMark = Number(subject.passMark);
    const allocatedMarks = roundToTwo(
      subject.questions.reduce((sum, question) => sum + Number(question.marks), 0),
    );

    if (!Number.isFinite(totalMarks) || totalMarks <= 0 || passMark < 0 || passMark > totalMarks) {
      throw new Error("An examination subject has an invalid marks allocation or pass mark.");
    }
    if (allocatedMarks !== roundToTwo(totalMarks)) {
      throw new Error(
        `Question marks for one subject total ${allocatedMarks}, but the paper is configured for ${roundToTwo(totalMarks)} marks.`,
      );
    }

    for (const question of subject.questions) {
      if (
        (question.questionType === "MULTIPLE_CHOICE" || question.questionType === "TRUE_FALSE") &&
        (!question.correctOption || !question.options.some((option) => option.option === question.correctOption))
      ) {
        throw new Error("A multiple-choice or true/false question has no valid correct option.");
      }
    }
  }

  return exam;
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
  return prisma.$transaction(async (tx) => {
    await lockExamRow(tx, schoolId, examId);
    const exam = await tx.exam.findFirst({
      where: { id: examId, schoolId, isDeleted: false },
      select: publicationExamSelect,
    });
    if (!exam) throw new Error("Examination not found.");

    await assertPublicationAuthority(tx, schoolId, userId, membershipId, exam);

    if (exam.publicationStatus === "PUBLISHED") return exam;
    if (exam.publicationStatus !== "UNPUBLISHED" || exam.status !== "DRAFT") {
      throw new Error("This examination cannot be published from its current state.");
    }

    const readyExam = await assertExamReadyForPublication(tx, schoolId, examId);
    const now = new Date();
    const nextStatus = lifecycleStatusForNow(readyExam.startDate, readyExam.endDate, now);
    const updated = await tx.exam.updateMany({
      where: {
        id: examId,
        schoolId,
        isDeleted: false,
        status: "DRAFT",
        publicationStatus: "UNPUBLISHED",
      },
      data: {
        status: nextStatus,
        publicationStatus: "PUBLISHED",
        publishedAt: now,
        withdrawnAt: null,
        withdrawalReason: null,
      },
    });

    if (updated.count !== 1) {
      throw new Error("The examination changed while it was being published. Refresh and try again.");
    }

    await createPublicationEvent(tx, {
      schoolId,
      examId,
      membershipId,
      action: "PUBLISHED",
      details: { previousStatus: "DRAFT", nextStatus },
    });

    return tx.exam.findFirstOrThrow({
      where: { id: examId, schoolId },
      select: publicationExamSelect,
    });
  }, { timeout: 15_000, maxWait: 5_000 });
}

export async function withdrawExam(
  schoolId: string,
  userId: string,
  membershipId: string,
  examId: string,
  reason: string,
) {
  const normalizedReason = reason.trim();
  if (normalizedReason.length < 8 || normalizedReason.length > 500) {
    throw new Error("Provide a withdrawal reason between 8 and 500 characters.");
  }

  return prisma.$transaction(async (tx) => {
    await lockExamRow(tx, schoolId, examId);
    const exam = await tx.exam.findFirst({
      where: { id: examId, schoolId, isDeleted: false },
      select: publicationExamSelect,
    });
    if (!exam) throw new Error("Examination not found.");
    await assertPublicationAuthority(tx, schoolId, userId, membershipId, exam);

    if (exam.publicationStatus === "WITHDRAWN") return exam;
    if (exam.publicationStatus !== "PUBLISHED") {
      throw new Error("Only a published examination can be withdrawn.");
    }

    const now = new Date();
    const updated = await tx.exam.updateMany({
      where: {
        id: examId,
        schoolId,
        isDeleted: false,
        publicationStatus: "PUBLISHED",
      },
      data: {
        publicationStatus: "WITHDRAWN",
        withdrawnAt: now,
        withdrawalReason: normalizedReason,
      },
    });
    if (updated.count !== 1) {
      throw new Error("The examination changed while it was being withdrawn. Refresh and try again.");
    }

    await createPublicationEvent(tx, {
      schoolId,
      examId,
      membershipId,
      action: "WITHDRAWN",
      reason: normalizedReason,
      details: { previousStatus: exam.status },
    });

    return tx.exam.findFirstOrThrow({
      where: { id: examId, schoolId },
      select: publicationExamSelect,
    });
  }, { timeout: 15_000, maxWait: 5_000 });
}

export async function republishExam(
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

    if (exam.publicationStatus === "PUBLISHED") return exam;
    if (exam.publicationStatus !== "WITHDRAWN") {
      throw new Error("Only a withdrawn examination can be republished.");
    }
    if (exam.status === "CANCELLED" || exam.status === "DRAFT") {
      throw new Error("This examination is not eligible for republication.");
    }

    const now = new Date();
    const nextStatus = lifecycleStatusForNow(exam.startDate, exam.endDate, now);
    const updated = await tx.exam.updateMany({
      where: {
        id: examId,
        schoolId,
        isDeleted: false,
        publicationStatus: "WITHDRAWN",
      },
      data: {
        publicationStatus: "PUBLISHED",
        status: nextStatus,
        publishedAt: now,
        withdrawnAt: null,
        withdrawalReason: null,
      },
    });
    if (updated.count !== 1) {
      throw new Error("The examination changed while it was being republished. Refresh and try again.");
    }

    await createPublicationEvent(tx, {
      schoolId,
      examId,
      membershipId,
      action: "REPUBLISHED",
      reason: reason?.trim() || null,
      details: { previousStatus: exam.status, nextStatus },
    });

    return tx.exam.findFirstOrThrow({
      where: { id: examId, schoolId },
      select: publicationExamSelect,
    });
  }, { timeout: 15_000, maxWait: 5_000 });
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
            totalMarks: true,
            passMark: true,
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
        sectionId: source.sectionId,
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
          totalMarks: subject.totalMarks,
          passMark: subject.passMark,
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
