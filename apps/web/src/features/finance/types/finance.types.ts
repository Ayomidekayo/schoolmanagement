export interface Pagination {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
  pagination?: Pagination;
}

export interface FeeCategory {
  id: string;
  name: string;
  code: string;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
  isDeleted?: boolean;
  _count?: { feeItems: number };
  createdAt?: string;
  updatedAt?: string;
}

export type FeeBillingFrequency =
  | "ONE_TIME"
  | "PER_TERM"
  | "PER_SESSION"
  | "MONTHLY"
  | "ANNUAL"
  | "CUSTOM";

export type FeeBillingParty = "STUDENT" | "PARENT";

export interface FeeItem {
  id: string;
  categoryId: string;
  name: string;
  code: string;
  description: string | null;
  defaultAmount: string;
  currencyCode: string;
  billingFrequency: FeeBillingFrequency;
  billingParty: FeeBillingParty;
  isMandatory: boolean;
  isRefundable: boolean;
  allowDiscount: boolean;
  isActive: boolean;
  category?: Pick<FeeCategory, "id" | "name" | "code" | "isActive">;
  _count?: {
    structureLines?: number;
    studentOverrides?: number;
    concessions?: number;
    invoiceLines?: number;
  };
  createdAt?: string;
  updatedAt?: string;
}

export type FeeStructureStatus = "DRAFT" | "ACTIVE" | "SUPERSEDED" | "ARCHIVED";
export type FeeTargetType = "LEVEL" | "CLASS" | "SECTION" | "PROGRAM";

export interface FeeStructureLineInput {
  feeItemId: string;
  amount: string;
  quantity: string;
  isMandatory?: boolean | null;
  dueDateOffsetDays?: number | null;
  description?: string | null;
}

export type FeeStructureTargetInput =
  | { targetType: "LEVEL"; levelId: string }
  | { targetType: "CLASS"; classId: string }
  | { targetType: "SECTION"; classId: string; sectionId: string }
  | { targetType: "PROGRAM"; programId: string };

export interface FeeStructure {
  id: string;
  name: string;
  code: string;
  description?: string | null;
  status: FeeStructureStatus;
  currencyCode: string;
  campusId?: string | null;
  academicSessionId: string;
  termId?: string | null;
  revisionGroupId?: string;
  revisionNumber?: number;
  revisionOfId?: string | null;
  _count?: { lines: number; targets: number };
  createdAt?: string;
  publishedAt?: string | null;
  supersededAt?: string | null;
  archivedAt?: string | null;
  academicSession?: { id: string; name: string; startDate?: string | null; endDate?: string | null };
  term?: { id: string; name: string; startDate?: string | null; endDate?: string | null; sequence?: number } | null;
  lines?: Array<{
    id: string;
    feeItemId: string;
    amount: string;
    quantity: string;
    isMandatory?: boolean | null;
    dueDateOffsetDays?: number | null;
    description?: string | null;
    feeItem?: Pick<FeeItem, "id" | "name" | "code" | "categoryId" | "isMandatory" | "billingFrequency" | "description"> & { category?: Pick<FeeCategory, "id" | "name" | "code"> | null };
  }>;
  targets?: Array<{
    id: string;
    targetType: FeeTargetType;
    levelId?: string | null;
    classId?: string | null;
    sectionId?: string | null;
    programId?: string | null;
    level?: { name: string } | null;
    academicClass?: { name: string } | null;
    section?: { name: string } | null;
    program?: { name: string } | null;
  }>;
}

export interface FeeStructurePreview {
  feeStructureId: string;
  currencyCode: string;
  studentCount: number;
  perStudentTotal: string;
  estimatedTotal: string;
  targets: Array<{ targetType: string; targetName: string }>;
  lines: Array<{
    feeItemId: string;
    name: string;
    code: string;
    quantity: string;
    unitAmount: string;
    lineTotal: string;
    mandatory: boolean;
  }>;
  note: string;
}

export interface CreateFeeCategoryInput {
  name: string;
  code: string;
  description?: string | null;
  sortOrder: number;
}

export interface CreateFeeItemInput {
  categoryId: string;
  name: string;
  code: string;
  description?: string | null;
  defaultAmount: string;
  billingFrequency: FeeBillingFrequency;
  billingParty: FeeBillingParty;
  isMandatory: boolean;
  isRefundable: boolean;
  allowDiscount: boolean;
}

export interface CreateFeeStructureInput {
  name: string;
  code: string;
  description?: string | null;
  campusId?: string | null;
  academicSessionId: string;
  termId?: string | null;
  effectiveFrom?: string | null;
  effectiveUntil?: string | null;
  targets: FeeStructureTargetInput[];
  lines: FeeStructureLineInput[];
}

export interface FeeStructureRevisionHistoryItem {
  id: string;
  name: string;
  code: string;
  status: FeeStructureStatus;
  revisionGroupId: string;
  revisionNumber: number;
  revisionOfId?: string | null;
  createdAt: string;
  publishedAt?: string | null;
  supersededAt?: string | null;
  archivedAt?: string | null;
  createdByMembershipId: string;
  _count: { lines: number; targets: number };
}

export type UpdateFeeStructureInput = Partial<Pick<
  CreateFeeStructureInput,
  "name" | "code" | "description" | "effectiveFrom" | "effectiveUntil" | "targets" | "lines"
>>;
