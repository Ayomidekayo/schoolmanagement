import * as repository from "./fee-categories.repository.js";

import type {
  CreateFeeCategoryInput,
  FeeCategoryListFilters,
  UpdateFeeCategoryInput,
} from "./fee-categories.types.js";
import { FeeCategoryError } from "./fee-categories.types.js";

function normalizeCode(value: string): string {
  return value.trim().toUpperCase();
}

function normalizeCreateInput(data: CreateFeeCategoryInput): CreateFeeCategoryInput {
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

export async function getFeeCategories(
  schoolId: string,
  filters: FeeCategoryListFilters,
) {
  return repository.findMany(schoolId, filters);
}

export async function getFeeCategoryById(schoolId: string, id: string) {
  const category = await repository.findById(schoolId, id);

  if (!category) {
    throw new FeeCategoryError(404, "Fee category not found");
  }

  return category;
}

export async function createFeeCategory(
  schoolId: string,
  input: CreateFeeCategoryInput,
) {
  const data = normalizeCreateInput(input);
  const existing = await repository.findByCode(schoolId, data.code);

  if (existing) {
    throw new FeeCategoryError(409, "A fee category with this code already exists");
  }

  try {
    return await repository.create(schoolId, data);
  } catch (error) {
    // The database unique constraint is the final protection against concurrent requests.
    if (isPrismaUniqueConstraintError(error)) {
      throw new FeeCategoryError(409, "A fee category with this code already exists");
    }
    throw error;
  }
}

export async function updateFeeCategory(
  schoolId: string,
  id: string,
  input: UpdateFeeCategoryInput,
) {
  const current = await repository.findById(schoolId, id);

  if (!current) {
    throw new FeeCategoryError(404, "Fee category not found");
  }

  const data: UpdateFeeCategoryInput = {
    ...input,
    ...(input.name !== undefined ? { name: input.name.trim() } : {}),
    ...(input.code !== undefined ? { code: normalizeCode(input.code) } : {}),
    ...(input.description !== undefined
      ? { description: input.description?.trim() || null }
      : {}),
  };

  if (data.code && data.code !== current.code) {
    const existing = await repository.findByCode(schoolId, data.code);
    if (existing && existing.id !== id) {
      throw new FeeCategoryError(409, "A fee category with this code already exists");
    }
  }

  try {
    const updated = await repository.update(schoolId, id, data);
    if (!updated) {
      throw new FeeCategoryError(404, "Fee category not found");
    }
    return updated;
  } catch (error) {
    if (isPrismaUniqueConstraintError(error)) {
      throw new FeeCategoryError(409, "A fee category with this code already exists");
    }
    throw error;
  }
}

export async function deleteFeeCategory(schoolId: string, id: string) {
  const current = await repository.findById(schoolId, id);

  if (!current) {
    throw new FeeCategoryError(404, "Fee category not found");
  }

  const linkedItems = await repository.countLinkedFeeItems(schoolId, id);
  if (linkedItems > 0) {
    throw new FeeCategoryError(
      409,
      "This category is linked to fee items. Deactivate it instead of deleting it.",
    );
  }

  const deleted = await repository.softDelete(schoolId, id);
  if (!deleted) {
    throw new FeeCategoryError(404, "Fee category not found");
  }

  return { id, deleted: true };
}
