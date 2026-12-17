import type {
  CreateFeeCategorySchemaInput,
  ListFeeCategoriesQuerySchemaInput,
  UpdateFeeCategorySchemaInput,
} from "./fee-categories.schema.js";

export type CreateFeeCategoryInput = CreateFeeCategorySchemaInput;
export type UpdateFeeCategoryInput = UpdateFeeCategorySchemaInput;
export type FeeCategoryListFilters = ListFeeCategoriesQuerySchemaInput;

export interface FeeCategoryAuthContext {
  schoolId: string;
  membershipId: string;
  userId: string;
}

export interface PaginatedFeeCategories {
  items: unknown[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

export class FeeCategoryError extends Error {
  readonly statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.name = "FeeCategoryError";
    this.statusCode = statusCode;
  }
}
