import type {
  CreateFeeStructureSchemaInput,
  FeeStructureLineSchemaInput,
  FeeStructureTargetSchemaInput,
  ListFeeStructuresQuerySchemaInput,
  UpdateFeeStructureSchemaInput,
} from "./fee-structures.schema.js";

export type CreateFeeStructureInput = CreateFeeStructureSchemaInput;
export type UpdateFeeStructureInput = UpdateFeeStructureSchemaInput;
export type FeeStructureListFilters = ListFeeStructuresQuerySchemaInput;
export type FeeStructureTargetInput = FeeStructureTargetSchemaInput;
export type FeeStructureLineInput = FeeStructureLineSchemaInput;

export interface FeeStructureAuthContext {
  schoolId: string;
  membershipId: string;
  userId: string;
}

export interface PaginatedFeeStructures {
  items: unknown[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

export interface FeeStructurePreviewLine {
  feeItemId: string;
  name: string;
  code: string;
  quantity: string;
  unitAmount: string;
  lineTotal: string;
  mandatory: boolean;
}

export interface FeeStructurePreview {
  feeStructureId: string;
  currencyCode: string;
  studentCount: number;
  perStudentTotal: string;
  estimatedTotal: string;
  targets: Array<{
    targetType: string;
    targetName: string;
  }>;
  lines: FeeStructurePreviewLine[];
  note: string;
}

export class FeeStructureError extends Error {
  readonly statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.name = "FeeStructureError";
    this.statusCode = statusCode;
  }
}
