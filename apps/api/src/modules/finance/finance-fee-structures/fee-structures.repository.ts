import { prisma } from "../../../database/prisma.js";
import type { Prisma } from "../../../generated/prisma/client.js";

import type {
  CreateFeeStructureInput,
  FeeStructureListFilters,
  FeeStructureTargetInput,
  UpdateFeeStructureInput,
} from "./fee-structures.types.js";

const feeStructureDetailInclude = {
  campus: {
    select: { id: true, name: true, code: true },
  },
  academicSession: {
    select: { id: true, name: true, startDate: true, endDate: true },
  },
  term: {
    select: { id: true, name: true, startDate: true, endDate: true, sequence: true },
  },
  targets: {
    orderBy: [{ targetType: "asc" as const }, { createdAt: "asc" as const }],
    include: {
      level: { select: { id: true, name: true, code: true } },
      academicClass: { select: { id: true, name: true, code: true } },
      section: { select: { id: true, name: true, code: true } },
      sectionClass: { select: { id: true, name: true, code: true } },
      program: { select: { id: true, name: true, code: true } },
    },
  },
  lines: {
    orderBy: { createdAt: "asc" as const },
    include: {
      feeItem: {
        select: {
          id: true,
          name: true,
          code: true,
          currencyCode: true,
          billingFrequency: true,
          billingParty: true,
          isMandatory: true,
          isActive: true,
          categoryId: true,
          description: true,
          category: { select: { id: true, name: true, code: true } },
        },
      },
    },
  },
} satisfies Prisma.FeeStructureInclude;

const feeStructureListInclude = {
  campus: { select: { id: true, name: true, code: true } },
  academicSession: { select: { id: true, name: true } },
  term: { select: { id: true, name: true, sequence: true } },
  _count: { select: { targets: true, lines: true } },
} satisfies Prisma.FeeStructureInclude;

function mapTargetFields(schoolId: string, target: FeeStructureTargetInput) {
  const empty = {
    levelId: null,
    levelSchoolId: null,
    classId: null,
    classSchoolId: null,
    sectionId: null,
    sectionRelationClassId: null,
    sectionAcademicClassId: null,
    sectionAcademicClassSchoolId: null,
    programId: null,
    programSchoolId: null,
  };

  // schoolId is intentionally omitted here. When this object is used in a
  // nested FeeStructure.targets.create, Prisma supplies schoolId through the
  // parent FeeStructure relation (feeStructureId + schoolId).
  switch (target.targetType) {
    case "LEVEL":
      return {
        ...empty,
        targetType: target.targetType,
        levelId: target.levelId,
        levelSchoolId: schoolId,
      };
    case "CLASS":
      return {
        ...empty,
        targetType: target.targetType,
        classId: target.classId,
        classSchoolId: schoolId,
      };
    case "SECTION":
      return {
        ...empty,
        targetType: target.targetType,
        sectionId: target.sectionId,
        sectionRelationClassId: target.classId,
        sectionAcademicClassId: target.classId,
        sectionAcademicClassSchoolId: schoolId,
      };
    case "PROGRAM":
      return {
        ...empty,
        targetType: target.targetType,
        programId: target.programId,
        programSchoolId: schoolId,
      };
  }
}

// createMany is not nested under FeeStructure, so it must receive schoolId
// explicitly. Keep this mapper for updateDraft's bulk inserts.
function mapTargetForCreate(schoolId: string, target: FeeStructureTargetInput) {
  // Standalone createMany rows need the parent tenant key explicitly.
  return {
    ...mapTargetFields(schoolId, target),
    schoolId,
  };
}

function mapLineFields(line: CreateFeeStructureInput["lines"][number]) {
  return {
    feeItemId: line.feeItemId,
    amount: line.amount,
    quantity: line.quantity,
    isMandatory: line.isMandatory ?? null,
    dueDateOffsetDays: line.dueDateOffsetDays ?? null,
    description: line.description ?? null,
  };
}

// createMany is used by updateDraft, so this mapper includes schoolId.
function mapLineForCreate(
  schoolId: string,
  line: CreateFeeStructureInput["lines"][number],
) {
  return {
    schoolId,
    ...mapLineFields(line),
  };
}

function mapExistingTargetForNestedCreate(target: {
  targetType: "LEVEL" | "CLASS" | "SECTION" | "PROGRAM";
  levelId: string | null;
  levelSchoolId: string | null;
  classId: string | null;
  classSchoolId: string | null;
  sectionId: string | null;
  sectionRelationClassId: string | null;
  sectionAcademicClassId: string | null;
  sectionAcademicClassSchoolId: string | null;
  programId: string | null;
  programSchoolId: string | null;
}) {
  return {
    targetType: target.targetType,
    levelId: target.levelId,
    levelSchoolId: target.levelSchoolId,
    classId: target.classId,
    classSchoolId: target.classSchoolId,
    sectionId: target.sectionId,
    sectionRelationClassId: target.sectionRelationClassId,
    sectionAcademicClassId: target.sectionAcademicClassId,
    sectionAcademicClassSchoolId: target.sectionAcademicClassSchoolId,
    programId: target.programId,
    programSchoolId: target.programSchoolId,
  };
}

function mapExistingLineForNestedCreate(line: {
  feeItemId: string;
  amount: { toString(): string };
  quantity: { toString(): string };
  isMandatory: boolean | null;
  dueDateOffsetDays: number | null;
  description: string | null;
}) {
  return {
    feeItemId: line.feeItemId,
    amount: line.amount.toString(),
    quantity: line.quantity.toString(),
    isMandatory: line.isMandatory,
    dueDateOffsetDays: line.dueDateOffsetDays,
    description: line.description,
  };
}

export async function findMany(
  schoolId: string,
  filters: FeeStructureListFilters,
) {
  const { page, pageSize, search, status, campusId, academicSessionId, termId } = filters;

  const where = {
    schoolId,
    ...(status ? { status } : {}),
    ...(campusId ? { campusId } : {}),
    ...(academicSessionId ? { academicSessionId } : {}),
    ...(termId ? { termId } : {}),
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" as const } },
            { code: { contains: search, mode: "insensitive" as const } },
            { description: { contains: search, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [items, total] = await prisma.$transaction([
    prisma.feeStructure.findMany({
      where,
      include: feeStructureListInclude,
      orderBy: [{ createdAt: "desc" }, { name: "asc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.feeStructure.count({ where }),
  ]);

  return {
    items,
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
    },
  };
}

export async function findById(schoolId: string, id: string) {
  return prisma.feeStructure.findFirst({
    where: { id, schoolId },
    include: feeStructureDetailInclude,
  });
}

export async function findByCode(schoolId: string, code: string) {
  return prisma.feeStructure.findFirst({
    where: { schoolId, code },
    select: { id: true, status: true },
  });
}

export async function findSchoolCurrency(schoolId: string) {
  const settings = await prisma.schoolSetting.findUnique({
    where: { schoolId },
    select: { currency: true },
  });

  return settings?.currency?.trim().toUpperCase() || "NGN";
}

export async function findAcademicSession(schoolId: string, academicSessionId: string) {
  return prisma.academicSession.findFirst({
    where: {
      id: academicSessionId,
      schoolId,
      isDeleted: false,
      isActive: true,
    },
    select: { id: true, campusId: true, name: true },
  });
}

export async function findTerm(academicSessionId: string, termId: string) {
  return prisma.term.findFirst({
    where: {
      id: termId,
      academicSessionId,
      isDeleted: false,
      isActive: true,
    },
    select: { id: true, name: true },
  });
}

export async function findActiveCampus(schoolId: string, campusId: string) {
  return prisma.campus.findFirst({
    where: { id: campusId, schoolId, isDeleted: false, isActive: true },
    select: { id: true, name: true },
  });
}

export async function findActiveLevel(schoolId: string, levelId: string) {
  return prisma.level.findFirst({
    where: { id: levelId, schoolId, isDeleted: false, isActive: true },
    select: { id: true },
  });
}

export async function findActiveClass(schoolId: string, classId: string) {
  return prisma.academicClass.findFirst({
    where: { id: classId, schoolId, isDeleted: false, isActive: true },
    select: { id: true },
  });
}

export async function findActiveSection(
  schoolId: string,
  classId: string,
  sectionId: string,
) {
  return prisma.section.findFirst({
    where: {
      id: sectionId,
      classId,
      isDeleted: false,
      isActive: true,
      class: {
        schoolId,
        isDeleted: false,
        isActive: true,
      },
    },
    select: { id: true, classId: true },
  });
}

export async function findActiveProgram(schoolId: string, programId: string) {
  return prisma.program.findFirst({
    where: { id: programId, schoolId, isDeleted: false, isActive: true },
    select: { id: true },
  });
}

export async function findActiveFeeItems(schoolId: string, feeItemIds: string[]) {
  return prisma.feeItem.findMany({
    where: {
      schoolId,
      id: { in: feeItemIds },
      isActive: true,
      isDeleted: false,
    },
    select: { id: true, currencyCode: true, name: true },
  });
}

export async function create(
  schoolId: string,
  membershipId: string,
  currencyCode: string,
  data: CreateFeeStructureInput,
) {
  return prisma.feeStructure.create({
    data: {
      schoolId,
      campusId: data.campusId ?? null,
      campusSchoolId: data.campusId ? schoolId : null,
      academicSessionId: data.academicSessionId,
      termId: data.termId ?? null,
      termAcademicSessionId: data.termId ? data.academicSessionId : null,
      name: data.name.trim(),
      code: data.code.trim().toUpperCase(),
      description: data.description?.trim() || null,
      currencyCode,
      status: "DRAFT",
      effectiveFrom: data.effectiveFrom ? new Date(data.effectiveFrom) : null,
      effectiveUntil: data.effectiveUntil ? new Date(data.effectiveUntil) : null,
      createdByMembershipId: membershipId,
      targets: {
        create: data.targets.map((target) => mapTargetFields(schoolId, target)),
      },
      lines: {
        create: data.lines.map((line) => mapLineFields(line)),
      },
    },
    include: feeStructureDetailInclude,
  });
}

export async function updateDraft(
  schoolId: string,
  id: string,
  data: UpdateFeeStructureInput,
) {
  return prisma.$transaction(async (tx) => {
    const updateData = {
      ...(data.name !== undefined ? { name: data.name.trim() } : {}),
      ...(data.code !== undefined ? { code: data.code.trim().toUpperCase() } : {}),
      ...(data.description !== undefined
        ? { description: data.description?.trim() || null }
        : {}),
      ...(data.effectiveFrom !== undefined
        ? { effectiveFrom: data.effectiveFrom ? new Date(data.effectiveFrom) : null }
        : {}),
      ...(data.effectiveUntil !== undefined
        ? { effectiveUntil: data.effectiveUntil ? new Date(data.effectiveUntil) : null }
        : {}),
    };

    const draft = await tx.feeStructure.findFirst({
      where: { id, schoolId, status: "DRAFT" },
      select: { id: true },
    });

    if (!draft) return null;

    if (Object.keys(updateData).length > 0) {
      const updated = await tx.feeStructure.updateMany({
        where: { id, schoolId, status: "DRAFT" },
        data: updateData,
      });
      if (updated.count === 0) return null;
    }

    if (data.targets !== undefined) {
      await tx.feeStructureTarget.deleteMany({ where: { schoolId, feeStructureId: id } });
      if (data.targets.length > 0) {
        await tx.feeStructureTarget.createMany({
          data: data.targets.map((target) => ({
            ...mapTargetForCreate(schoolId, target),
            feeStructureId: id,
          })),
        });
      }
    }

    if (data.lines !== undefined) {
      await tx.feeStructureLine.deleteMany({ where: { schoolId, feeStructureId: id } });
      await tx.feeStructureLine.createMany({
        data: data.lines.map((line) => ({
          ...mapLineForCreate(schoolId, line),
          feeStructureId: id,
        })),
      });
    }

    return tx.feeStructure.findFirst({
      where: { id, schoolId },
      include: feeStructureDetailInclude,
    });
  });
}

export async function publish(schoolId: string, id: string) {
  const now = new Date();
  try {
    await prisma.$transaction(async (tx) => {
      const draft = await tx.feeStructure.findFirst({
        where: { id, schoolId, status: "DRAFT" },
        select: { id: true, revisionOfId: true },
      });
      if (!draft) throw new Error("FEE_STRUCTURE_DRAFT_NOT_FOUND");

      if (draft.revisionOfId) {
        const predecessor = await tx.feeStructure.updateMany({
          where: { id: draft.revisionOfId, schoolId, status: "ACTIVE" },
          data: { status: "SUPERSEDED", supersededAt: now },
        });
        if (predecessor.count !== 1) throw new Error("FEE_STRUCTURE_PREDECESSOR_CHANGED");
      }

      const activated = await tx.feeStructure.updateMany({
        where: { id, schoolId, status: "DRAFT" },
        data: { status: "ACTIVE", publishedAt: now, archivedAt: null },
      });
      if (activated.count !== 1) throw new Error("FEE_STRUCTURE_DRAFT_CHANGED");
    }, { isolationLevel: "Serializable" });
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("FEE_STRUCTURE_")) return null;
    const code = typeof error === "object" && error !== null && "code" in error
      ? String(error.code)
      : "";
    if (code === "P2034") return null;
    throw error;
  }

  return findById(schoolId, id);
}

export async function createRevision(
  schoolId: string,
  membershipId: string,
  sourceId: string,
) {
  try {
    return await prisma.$transaction(async (tx) => {
      const source = await tx.feeStructure.findFirst({
        where: { id: sourceId, schoolId, status: "ACTIVE" },
        include: { targets: true, lines: true },
      });
      if (!source) return null;

      // Repeated clicks resume the open revision instead of making duplicates.
      const existingDraft = await tx.feeStructure.findFirst({
        where: {
          schoolId,
          revisionOfId: source.id,
          revisionOfSchoolId: schoolId,
          status: "DRAFT",
        },
        include: feeStructureDetailInclude,
      });
      if (existingDraft) return existingDraft;

      const latest = await tx.feeStructure.aggregate({
        where: { schoolId, revisionGroupId: source.revisionGroupId },
        _max: { revisionNumber: true },
      });
      const nextVersion = (latest._max.revisionNumber ?? source.revisionNumber) + 1;

      const suffix = `_V${nextVersion}`;
      let code = `${source.code.slice(0, Math.max(2, 40 - suffix.length))}${suffix}`;
      let collision = 1;
      while (await tx.feeStructure.findFirst({ where: { schoolId, code }, select: { id: true } })) {
        const collisionSuffix = `_V${nextVersion}_${collision}`;
        code = `${source.code.slice(0, Math.max(2, 40 - collisionSuffix.length))}${collisionSuffix}`;
        collision += 1;
      }

      return tx.feeStructure.create({
        data: {
          schoolId,
          campusId: source.campusId,
          campusSchoolId: source.campusId ? schoolId : null,
          academicSessionId: source.academicSessionId,
          termId: source.termId,
          termAcademicSessionId: source.termId ? source.academicSessionId : null,
          name: source.name,
          code,
          description: source.description,
          currencyCode: source.currencyCode,
          status: "DRAFT",
          effectiveFrom: source.effectiveFrom,
          effectiveUntil: source.effectiveUntil,
          createdByMembershipId: membershipId,
          revisionGroupId: source.revisionGroupId,
          revisionNumber: nextVersion,
          revisionOfId: source.id,
          revisionOfSchoolId: schoolId,
          targets: { create: source.targets.map(mapExistingTargetForNestedCreate) },
          // Composite parent relation supplies schoolId/feeStructureId.
          lines: { create: source.lines.map(mapExistingLineForNestedCreate) },
        },
        include: feeStructureDetailInclude,
      });
    }, { isolationLevel: "Serializable" });
  } catch (error) {
    const code = typeof error === "object" && error !== null && "code" in error
      ? String(error.code)
      : "";
    if (code === "P2002" || code === "P2034") {
      const existingDraft = await prisma.feeStructure.findFirst({
        where: {
          schoolId,
          revisionOfId: sourceId,
          revisionOfSchoolId: schoolId,
          status: "DRAFT",
        },
        include: feeStructureDetailInclude,
      });
      if (existingDraft) return existingDraft;
      const latestSource = await prisma.feeStructure.findFirst({
        where: { id: sourceId, schoolId },
        select: { status: true },
      });
      if (!latestSource || latestSource.status !== "ACTIVE") return null;
    }
    throw error;
  }
}

export async function findRevisionHistory(schoolId: string, id: string) {
  const selected = await prisma.feeStructure.findFirst({
    where: { id, schoolId },
    select: { revisionGroupId: true },
  });
  if (!selected) return null;

  return prisma.feeStructure.findMany({
    where: { schoolId, revisionGroupId: selected.revisionGroupId },
    select: {
      id: true,
      name: true,
      code: true,
      status: true,
      revisionGroupId: true,
      revisionNumber: true,
      revisionOfId: true,
      createdAt: true,
      publishedAt: true,
      supersededAt: true,
      archivedAt: true,
      createdByMembershipId: true,
      _count: { select: { lines: true, targets: true } },
    },
    orderBy: { revisionNumber: "asc" },
  });
}

export async function hasDraftRevision(schoolId: string, id: string) {
  const draft = await prisma.feeStructure.findFirst({
    where: {
      schoolId,
      revisionOfId: id,
      revisionOfSchoolId: schoolId,
      status: "DRAFT",
    },
    select: { id: true },
  });
  return Boolean(draft);
}

export async function archive(schoolId: string, id: string) {
  const result = await prisma.feeStructure.updateMany({
    where: { id, schoolId, status: { in: ["DRAFT", "ACTIVE"] } },
    data: { status: "ARCHIVED", archivedAt: new Date() },
  });

  if (result.count === 0) return null;
  return findById(schoolId, id);
}

export async function findEnrollmentsForPreview(args: {
  schoolId: string;
  academicSessionId: string;
  termId: string | null;
  targets: Array<{
    targetType: string;
    levelId: string | null;
    classId: string | null;
    sectionId: string | null;
    programId: string | null;
  }>;
}) {
  const targetConditions = args.targets.map((target) => {
    switch (target.targetType) {
      case "LEVEL":
        return {
          class: {
            schoolId: args.schoolId,
            isDeleted: false,
            levelId: target.levelId ?? undefined,
          },
        };
      case "CLASS":
        return { classId: target.classId ?? undefined };
      case "SECTION":
        return {
          classId: target.classId ?? undefined,
          sectionId: target.sectionId ?? undefined,
        };
      case "PROGRAM":
        return { programId: target.programId ?? undefined };
      default:
        return { id: "__invalid_target__" };
    }
  });

  const where = {
    isDeleted: false,
    status: "ACTIVE" as const,
    academicSessionId: args.academicSessionId,
    ...(args.termId ? { termId: args.termId } : {}),
    student: {
      schoolId: args.schoolId,
      isDeleted: false,
      status: "ACTIVE" as const,
    },
    class: {
      schoolId: args.schoolId,
      isDeleted: false,
      isActive: true,
    },
    ...(targetConditions.length > 0 ? { OR: targetConditions } : {}),
  };

  return prisma.enrollment.findMany({
    where,
    distinct: ["studentId"],
    orderBy: { studentId: "asc" },
    select: { studentId: true },
  });
}

export async function getTargetDisplayNames(
  schoolId: string,
  targets: Array<{
    targetType: string;
    levelId: string | null;
    classId: string | null;
    sectionId: string | null;
    programId: string | null;
  }>,
) {
  return Promise.all(
    targets.map(async (target) => {
      switch (target.targetType) {
        case "LEVEL": {
          const record = await prisma.level.findFirst({
            where: { id: target.levelId ?? "", schoolId },
            select: { name: true },
          });
          return { targetType: target.targetType, targetName: record?.name ?? "Level" };
        }
        case "CLASS": {
          const record = await prisma.academicClass.findFirst({
            where: { id: target.classId ?? "", schoolId },
            select: { name: true },
          });
          return { targetType: target.targetType, targetName: record?.name ?? "Class" };
        }
        case "SECTION": {
          const record = await prisma.section.findFirst({
            where: { id: target.sectionId ?? "", classId: target.classId ?? "" },
            select: { name: true, class: { select: { name: true } } },
          });
          return {
            targetType: target.targetType,
            targetName: record ? `${record.class.name} / ${record.name}` : "Section",
          };
        }
        case "PROGRAM": {
          const record = await prisma.program.findFirst({
            where: { id: target.programId ?? "", schoolId },
            select: { name: true },
          });
          return { targetType: target.targetType, targetName: record?.name ?? "Programme" };
        }
        default:
          return { targetType: target.targetType, targetName: "Unknown target" };
      }
    }),
  );
}
