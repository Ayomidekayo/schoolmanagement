import type {
  CreateFeeItemSchemaInput,
  ListFeeItemsQuerySchemaInput,
  UpdateFeeItemSchemaInput,
} from "./fee-items.schema.js";

export type CreateFeeItemInput = CreateFeeItemSchemaInput;
export type UpdateFeeItemInput = UpdateFeeItemSchemaInput;
export type FeeItemListFilters = ListFeeItemsQuerySchemaInput;

export interface FeeItemAuthContext {
  schoolId: string;
  membershipId: string;
  userId: string;
}

export interface PaginatedFeeItems {
  items: unknown[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

export class FeeItemError extends Error {
  readonly statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.name = "FeeItemError";
    this.statusCode = statusCode;
  }
}
