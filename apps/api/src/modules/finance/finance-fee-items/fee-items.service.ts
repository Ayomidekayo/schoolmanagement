import * as repository from "./fee-items.repository.js";

import type {
  CreateFeeItemInput,
  FeeItemListFilters,
  UpdateFeeItemInput,
} from "./fee-items.types.js";
import { FeeItemError } from "./fee-items.types.js";

function normalizeCode(value: string): string {
  return value.trim().toUpperCase();
}

function normalizeCreateInput(data: CreateFeeItemInput): CreateFeeItemInput {
  return {
    ...data,
    name: data.name.trim(),
    code: normalizeCode(data.code),
    description: data.description?.trim() || null,
  };
}

function isPrismaUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  );
}

function isPrismaForeignKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2003"
  );
}

export async function getFeeItems(
  schoolId: string,
  filters: FeeItemListFilters,
) {
  return repository.findMany(schoolId, filters);
}

export async function getFeeItemById(schoolId: string, id: string) {
  const item = await repository.findById(schoolId, id);

  if (!item) {
    throw new FeeItemError(404, "Fee item not found");
  }

  return item;
}

export async function createFeeItem(
  schoolId: string,
  input: CreateFeeItemInput,
) {
  const data = normalizeCreateInput(input);

  const category = await repository.findActiveCategory(schoolId, data.categoryId);
  if (!category) {
    throw new FeeItemError(
      400,
      "Select an active fee category belonging to this school",
    );
  }

  const existing = await repository.findByCode(schoolId, data.code);
  if (existing) {
    throw new FeeItemError(409, "A fee item with this code already exists");
  }

  const currencyCode = await repository.findSchoolCurrency(schoolId);

  try {
    return await repository.create(schoolId, currencyCode, data);
  } catch (error) {
    if (isPrismaUniqueConstraintError(error)) {
      throw new FeeItemError(409, "A fee item with this code already exists");
    }
    if (isPrismaForeignKeyError(error)) {
      throw new FeeItemError(400, "The selected fee category is no longer available");
    }
    throw error;
  }
}

export async function updateFeeItem(
  schoolId: string,
  id: string,
  input: UpdateFeeItemInput,
) {
  const current = await repository.findById(schoolId, id);

  if (!current) {
    throw new FeeItemError(404, "Fee item not found");
  }

  const data: UpdateFeeItemInput = {
    ...input,
    ...(input.name !== undefined ? { name: input.name.trim() } : {}),
    ...(input.code !== undefined ? { code: normalizeCode(input.code) } : {}),
    ...(input.description !== undefined
      ? { description: input.description?.trim() || null }
      : {}),
  };

  if (data.categoryId && data.categoryId !== current.categoryId) {
    const category = await repository.findActiveCategory(schoolId, data.categoryId);
    if (!category) {
      throw new FeeItemError(
        400,
        "Select an active fee category belonging to this school",
      );
    }

    const linked = await repository.countLinkedRecords(schoolId, id);
    if (linked.total > 0) {
      throw new FeeItemError(
        409,
        "This fee item already has financial records and cannot be moved to another category. Deactivate it and create a new fee item instead.",
      );
    }
  }

  if (data.code && data.code !== current.code) {
    const existing = await repository.findByCode(schoolId, data.code);
    if (existing && existing.id !== id) {
      throw new FeeItemError(409, "A fee item with this code already exists");
    }
  }

  try {
    const updated = await repository.update(schoolId, id, data);
    if (!updated) {
      throw new FeeItemError(404, "Fee item not found");
    }
    return updated;
  } catch (error) {
    if (error instanceof FeeItemError) throw error;
    if (isPrismaUniqueConstraintError(error)) {
      throw new FeeItemError(409, "A fee item with this code already exists");
    }
    if (isPrismaForeignKeyError(error)) {
      throw new FeeItemError(400, "The selected fee category is no longer available");
    }
    throw error;
  }
}

export async function deleteFeeItem(schoolId: string, id: string) {
  const current = await repository.findById(schoolId, id);

  if (!current) {
    throw new FeeItemError(404, "Fee item not found");
  }

  const linked = await repository.countLinkedRecords(schoolId, id);
  if (linked.total > 0) {
    throw new FeeItemError(
      409,
      "This fee item has financial records attached. Deactivate it instead of deleting it.",
    );
  }

  const deleted = await repository.softDelete(schoolId, id);
  if (!deleted) {
    throw new FeeItemError(404, "Fee item not found");
  }

  return { id, deleted: true };
}
