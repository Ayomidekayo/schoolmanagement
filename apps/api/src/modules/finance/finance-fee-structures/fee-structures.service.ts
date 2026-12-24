import * as repository from "./fee-structures.repository.js";

import type {
  CreateFeeStructureInput,
  FeeStructureLineInput,
  FeeStructureListFilters,
  FeeStructurePreview,
  FeeStructureTargetInput,
  UpdateFeeStructureInput,
} from "./fee-structures.types.js";
import { FeeStructureError } from "./fee-structures.types.js";

function normalizeCode(value: string): string {
  return value.trim().toUpperCase();
}

function isPrismaError(error: unknown, code: string): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === code
  );
}

function normalizeTargets(targets: FeeStructureTargetInput[]) {
  const seen = new Set<string>();
  for (const target of targets) {
    const targetId =
      target.targetType === "LEVEL" ? target.levelId :
      target.targetType === "CLASS" ? target.classId :
      target.targetType === "SECTION" ? `${target.classId}:${target.sectionId}` :
      target.programId;
    const key = `${target.targetType}:${targetId}`;
    if (seen.has(key)) {
      throw new FeeStructureError(400, `Duplicate fee structure target: ${target.targetType}`);
    }
    seen.add(key);
  }
  return targets;
}

async function validateAcademicContext(
  schoolId: string,
  academicSessionId: string,
  campusId: string | null,
  termId: string | null,
) {
  const session = await repository.findAcademicSession(schoolId, academicSessionId);
  if (!session) {
    throw new FeeStructureError(400, "Select an active academic session belonging to this school");
  }

  if (campusId) {
    const campus = await repository.findActiveCampus(schoolId, campusId);
    if (!campus) {
      throw new FeeStructureError(400, "Select an active campus belonging to this school");
    }

    if (session.campusId !== campusId) {
      throw new FeeStructureError(
        400,
        "The selected academic session is not assigned to this campus. Select a campus-specific session or remove the campus restriction.",
      );
    }
  }

  if (termId) {
    const term = await repository.findTerm(academicSessionId, termId);
    if (!term) {
      throw new FeeStructureError(400, "The selected academic period does not belong to the selected academic session or is inactive");
    }
  }
}

async function validateTargets(schoolId: string, targets: FeeStructureTargetInput[]) {
  normalizeTargets(targets);

  for (const target of targets) {
    switch (target.targetType) {
      case "LEVEL": {
        const record = await repository.findActiveLevel(schoolId, target.levelId);
        if (!record) {
          throw new FeeStructureError(400, "A selected level does not belong to this school or is inactive");
        }
        break;
      }
      case "CLASS": {
        const record = await repository.findActiveClass(schoolId, target.classId);
        if (!record) {
          throw new FeeStructureError(400, "A selected class does not belong to this school or is inactive");
        }
        break;
      }
      case "SECTION": {
        const record = await repository.findActiveSection(schoolId, target.classId, target.sectionId);
        if (!record) {
          throw new FeeStructureError(400, "A selected section does not belong to the selected class and school, or is inactive");
        }
        break;
      }
      case "PROGRAM": {
        const record = await repository.findActiveProgram(schoolId, target.programId);
        if (!record) {
          throw new FeeStructureError(400, "A selected programme does not belong to this school or is inactive");
        }
        break;
      }
    }
  }
}

async function validateLines(
  schoolId: string,
  currencyCode: string,
  lines: FeeStructureLineInput[],
) {
  const itemIds = lines.map((line) => line.feeItemId);
  if (new Set(itemIds).size !== itemIds.length) {
    throw new FeeStructureError(400, "A fee item can only appear once in a fee structure");
  }

  const feeItems = await repository.findActiveFeeItems(schoolId, [...new Set(itemIds)]);
  if (feeItems.length !== new Set(itemIds).size) {
    throw new FeeStructureError(400, "Every fee item must be active and belong to this school");
  }

  const currencyMismatch = feeItems.find(
    (item) => item.currencyCode.trim().toUpperCase() !== currencyCode,
  );
  if (currencyMismatch) {
    throw new FeeStructureError(
      400,
      `Fee item "${currencyMismatch.name}" uses a different currency from this fee structure`,
    );
  }
}

function validateEffectiveDates(from: string | null | undefined, until: string | null | undefined) {
  if (from && until && new Date(until).getTime() < new Date(from).getTime()) {
    throw new FeeStructureError(400, "Effective-until date cannot be before effective-from date");
  }
}

export async function getFeeStructures(
  schoolId: string,
  filters: FeeStructureListFilters,
) {
  return repository.findMany(schoolId, filters);
}

export async function getFeeStructureById(schoolId: string, id: string) {
  const structure = await repository.findById(schoolId, id);
  if (!structure) {
    throw new FeeStructureError(404, "Fee structure not found");
  }
  return structure;
}

export async function createFeeStructure(
  schoolId: string,
  membershipId: string,
  input: CreateFeeStructureInput,
) {
  const data: CreateFeeStructureInput = {
    ...input,
    name: input.name.trim(),
    code: normalizeCode(input.code),
    description: input.description?.trim() || null,
    campusId: input.campusId ?? null,
    termId: input.termId ?? null,
  };

  validateEffectiveDates(data.effectiveFrom, data.effectiveUntil);
  await validateAcademicContext(schoolId, data.academicSessionId, data.campusId ?? null, data.termId ?? null);
  await validateTargets(schoolId, data.targets);

  const currencyCode = await repository.findSchoolCurrency(schoolId);
  await validateLines(schoolId, currencyCode, data.lines);

  const existing = await repository.findByCode(schoolId, data.code);
  if (existing) {
    throw new FeeStructureError(409, "A fee structure with this code already exists");
  }

  try {
    return await repository.create(schoolId, membershipId, currencyCode, data);
  } catch (error) {
    if (isPrismaError(error, "P2002")) {
      throw new FeeStructureError(409, "A fee structure with this code already exists");
    }
    if (isPrismaError(error, "P2003")) {
      throw new FeeStructureError(400, "One of the selected academic or fee records is no longer available");
    }
    throw error;
  }
}

export async function updateFeeStructure(
  schoolId: string,
  id: string,
  input: UpdateFeeStructureInput,
) {
  const current = await repository.findById(schoolId, id);
  if (!current) {
    throw new FeeStructureError(404, "Fee structure not found");
  }
  if (current.status !== "DRAFT") {
    throw new FeeStructureError(409, "Published fee structures cannot be edited directly. Create a revision first, then edit the new draft version.");
  }

  const data: UpdateFeeStructureInput = {
    ...input,
    ...(input.name !== undefined ? { name: input.name.trim() } : {}),
    ...(input.code !== undefined ? { code: normalizeCode(input.code) } : {}),
    ...(input.description !== undefined
      ? { description: input.description?.trim() || null }
      : {}),
  };

  const effectiveFrom = data.effectiveFrom !== undefined
    ? data.effectiveFrom
    : current.effectiveFrom?.toISOString() ?? null;
  const effectiveUntil = data.effectiveUntil !== undefined
    ? data.effectiveUntil
    : current.effectiveUntil?.toISOString() ?? null;
  validateEffectiveDates(effectiveFrom, effectiveUntil);

  if (data.targets !== undefined) {
    await validateTargets(schoolId, data.targets);
  }

  if (data.lines !== undefined) {
    await validateLines(schoolId, current.currencyCode, data.lines);
  }

  if (data.code && data.code !== current.code) {
    const existing = await repository.findByCode(schoolId, data.code);
    if (existing && existing.id !== id) {
      throw new FeeStructureError(409, "A fee structure with this code already exists");
    }
  }

  try {
    const updated = await repository.updateDraft(schoolId, id, data);
    if (!updated) {
      throw new FeeStructureError(409, "This fee structure is no longer a draft and cannot be edited");
    }
    return updated;
  } catch (error) {
    if (error instanceof FeeStructureError) throw error;
    if (isPrismaError(error, "P2002")) {
      throw new FeeStructureError(409, "A fee structure with this code already exists");
    }
    if (isPrismaError(error, "P2003")) {
      throw new FeeStructureError(400, "One of the selected academic or fee records is no longer available");
    }
    throw error;
  }
}

export async function createFeeStructureRevision(
  schoolId: string,
  membershipId: string,
  sourceId: string,
) {
  const source = await repository.findById(schoolId, sourceId);
  if (!source) {
    throw new FeeStructureError(404, "Fee structure not found");
  }
  if (source.status !== "ACTIVE") {
    throw new FeeStructureError(409, "Only the current published fee structure can be revised. Open its current version instead.");
  }

  const draft = await repository.createRevision(schoolId, membershipId, sourceId);
  if (!draft) {
    throw new FeeStructureError(409, "This fee structure is no longer the current published version. Refresh and try again.");
  }
  return draft;
}

export async function getFeeStructureHistory(schoolId: string, id: string) {
  const history = await repository.findRevisionHistory(schoolId, id);
  if (!history) {
    throw new FeeStructureError(404, "Fee structure not found");
  }
  return history;
}

export async function publishFeeStructure(schoolId: string, id: string) {
  const current = await repository.findById(schoolId, id);
  if (!current) {
    throw new FeeStructureError(404, "Fee structure not found");
  }
  if (current.status !== "DRAFT") {
    throw new FeeStructureError(409, "Only draft fee structures can be published");
  }
  if (current.lines.length === 0) {
    throw new FeeStructureError(400, "Add at least one fee item before publishing this structure");
  }

  validateEffectiveDates(
    current.effectiveFrom?.toISOString() ?? null,
    current.effectiveUntil?.toISOString() ?? null,
  );

  await validateAcademicContext(
    schoolId,
    current.academicSessionId,
    current.campusId,
    current.termId,
  );

  const targetInputs: FeeStructureTargetInput[] = current.targets.map((target) => {
    switch (target.targetType) {
      case "LEVEL":
        return { targetType: "LEVEL", levelId: target.levelId ?? "" };
      case "CLASS":
        return { targetType: "CLASS", classId: target.classId ?? "" };
      case "SECTION":
        return {
          targetType: "SECTION",
          classId: target.sectionRelationClassId ?? "",
          sectionId: target.sectionId ?? "",
        };
      case "PROGRAM":
        return { targetType: "PROGRAM", programId: target.programId ?? "" };
    }
  });
  await validateTargets(schoolId, targetInputs);

  const lineInputs: FeeStructureLineInput[] = current.lines.map((line) => ({
    feeItemId: line.feeItemId,
    amount: line.amount.toString(),
    quantity: line.quantity.toString(),
    isMandatory: line.isMandatory,
    dueDateOffsetDays: line.dueDateOffsetDays,
    description: line.description,
  }));
  await validateLines(schoolId, current.currencyCode, lineInputs);

  const published = await repository.publish(schoolId, id);
  if (!published) {
    throw new FeeStructureError(409, "This fee structure has already changed and can no longer be published");
  }
  return published;
}

export async function archiveFeeStructure(schoolId: string, id: string) {
  const current = await repository.findById(schoolId, id);
  if (!current) {
    throw new FeeStructureError(404, "Fee structure not found");
  }
  if (current.status === "ARCHIVED") {
    throw new FeeStructureError(409, "Fee structure is already archived");
  }
  if (current.status === "SUPERSEDED") {
    throw new FeeStructureError(409, "Superseded fee structure versions are retained as history and cannot be archived separately.");
  }
  if (current.status === "ACTIVE" && await repository.hasDraftRevision(schoolId, id)) {
    throw new FeeStructureError(409, "A revision draft is in progress. Publish or archive that draft before archiving the current version.");
  }

  const archived = await repository.archive(schoolId, id);
  if (!archived) {
    throw new FeeStructureError(409, "This fee structure has already changed and can no longer be archived");
  }
  return archived;
}

function decimalToMinorUnits(value: string): bigint {
  const [whole, fraction = ""] = value.split(".");
  return BigInt(whole) * 100n + BigInt((fraction + "00").slice(0, 2));
}

function quantityToThousandths(value: string): bigint {
  const [whole, fraction = ""] = value.split(".");
  return BigInt(whole) * 1000n + BigInt((fraction + "000").slice(0, 3));
}

function formatMinorUnits(value: bigint): string {
  const whole = value / 100n;
  const fraction = (value % 100n).toString().padStart(2, "0");
  return `${whole.toString()}.${fraction}`;
}

function calculateLineTotal(amount: string, quantity: string): string {
  const product = decimalToMinorUnits(amount) * quantityToThousandths(quantity);
  // Round half up to the nearest minor currency unit.
  return formatMinorUnits((product + 500n) / 1000n);
}

export async function previewFeeStructure(schoolId: string, id: string): Promise<FeeStructurePreview> {
  const structure = await repository.findById(schoolId, id);
  if (!structure) {
    throw new FeeStructureError(404, "Fee structure not found");
  }
  if (structure.status === "ARCHIVED") {
    throw new FeeStructureError(409, "Archived fee structures cannot be previewed");
  }

  const enrollments = await repository.findEnrollmentsForPreview({
    schoolId,
    academicSessionId: structure.academicSessionId,
    termId: structure.termId,
    targets: structure.targets.map((target) => ({
      targetType: target.targetType,
      levelId: target.levelId,
      classId: target.targetType === "SECTION"
        ? target.sectionRelationClassId
        : target.classId,
      sectionId: target.sectionId,
      programId: target.programId,
    })),
  });

  const lines = structure.lines.map((line) => {
    const unitAmount = line.amount.toString();
    const quantity = line.quantity.toString();
    return {
      feeItemId: line.feeItemId,
      name: line.feeItem.name,
      code: line.feeItem.code,
      quantity,
      unitAmount,
      lineTotal: calculateLineTotal(unitAmount, quantity),
      mandatory: line.isMandatory ?? line.feeItem.isMandatory,
    };
  });

  const perStudentMinor = lines.reduce(
    (sum, line) => sum + decimalToMinorUnits(line.lineTotal),
    0n,
  );
  const estimatedMinor = perStudentMinor * BigInt(enrollments.length);

  const targets = await repository.getTargetDisplayNames(
    schoolId,
    structure.targets.map((target) => ({
      targetType: target.targetType,
      levelId: target.levelId,
      classId: target.targetType === "SECTION"
        ? target.sectionRelationClassId
        : target.classId,
      sectionId: target.sectionId,
      programId: target.programId,
    })),
  );

  return {
    feeStructureId: structure.id,
    currencyCode: structure.currencyCode,
    studentCount: enrollments.length,
    perStudentTotal: formatMinorUnits(perStudentMinor),
    estimatedTotal: formatMinorUnits(estimatedMinor),
    targets: targets.length > 0
      ? targets
      : [{
          targetType: "SCHOOL",
          targetName: structure.campus?.name
            ? `All eligible students in ${structure.campus.name}`
            : "All eligible students in this school",
        }],
    lines,
    note: "Preview is an estimate based on active enrolments. It is not an invoice and does not create a financial charge.",
  };
}
