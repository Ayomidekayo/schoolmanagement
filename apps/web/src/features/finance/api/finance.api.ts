import { api } from "../../../lib/api";
import type {
  ApiEnvelope,
  CreateFeeCategoryInput,
  CreateFeeItemInput,
  CreateFeeStructureInput,
  UpdateFeeStructureInput,
  FeeStructureRevisionHistoryItem,
  FeeCategory,
  FeeItem,
  FeeStructure,
  FeeStructurePreview,
  Pagination,
} from "../types/finance.types";

export interface PaginatedResult<T> {
  items: T[];
  pagination: Pagination;
}

function queryString(values: Record<string, string | number | boolean | undefined>) {
  const params = new URLSearchParams();
  Object.entries(values).forEach(([key, value]) => {
    if (value !== undefined && value !== "") params.set(key, String(value));
  });
  const query = params.toString();
  return query ? `?${query}` : "";
}

export async function getFeeCategories(filters: {
  search?: string;
  isActive?: boolean;
  page?: number;
  pageSize?: number;
} = {}): Promise<PaginatedResult<FeeCategory>> {
  const response = await api<ApiEnvelope<FeeCategory[]>>(
    `/finance/fee-categories${queryString(filters)}`,
  );
  return {
    items: response.data ?? [],
    pagination: response.pagination ?? { page: 1, pageSize: 20, total: 0, totalPages: 0 },
  };
}

export async function createFeeCategory(input: CreateFeeCategoryInput) {
  const response = await api<ApiEnvelope<FeeCategory>>("/finance/fee-categories", {
    method: "POST",
    body: input,
  });
  return response.data;
}

export async function updateFeeCategory(id: string, input: Partial<CreateFeeCategoryInput> & { isActive?: boolean }) {
  const response = await api<ApiEnvelope<FeeCategory>>(`/finance/fee-categories/${id}`, {
    method: "PATCH",
    body: input,
  });
  return response.data;
}

export async function deleteFeeCategory(id: string) {
  return api<ApiEnvelope<{ id: string; deleted: boolean }>>(`/finance/fee-categories/${id}`, {
    method: "DELETE",
  });
}

export async function getFeeItems(filters: {
  search?: string;
  categoryId?: string;
  billingFrequency?: string;
  billingParty?: string;
  isActive?: boolean;
  page?: number;
  pageSize?: number;
} = {}): Promise<PaginatedResult<FeeItem>> {
  const response = await api<ApiEnvelope<FeeItem[]>>(
    `/finance/fee-items${queryString(filters)}`,
  );
  return {
    items: response.data ?? [],
    pagination: response.pagination ?? { page: 1, pageSize: 20, total: 0, totalPages: 0 },
  };
}

export async function createFeeItem(input: CreateFeeItemInput) {
  const response = await api<ApiEnvelope<FeeItem>>("/finance/fee-items", {
    method: "POST",
    body: input,
  });
  return response.data;
}

export async function updateFeeItem(id: string, input: Partial<CreateFeeItemInput> & { isActive?: boolean }) {
  const response = await api<ApiEnvelope<FeeItem>>(`/finance/fee-items/${id}`, {
    method: "PATCH",
    body: input,
  });
  return response.data;
}

export async function deleteFeeItem(id: string) {
  return api<ApiEnvelope<{ id: string; deleted: boolean }>>(`/finance/fee-items/${id}`, {
    method: "DELETE",
  });
}

export async function getFeeStructures(filters: {
  search?: string;
  status?: string;
  campusId?: string;
  academicSessionId?: string;
  termId?: string;
  page?: number;
  pageSize?: number;
} = {}): Promise<PaginatedResult<FeeStructure>> {
  const response = await api<ApiEnvelope<FeeStructure[]>>(
    `/finance/fee-structures${queryString(filters)}`,
  );
  return {
    items: response.data ?? [],
    pagination: response.pagination ?? { page: 1, pageSize: 20, total: 0, totalPages: 0 },
  };
}

export async function createFeeStructure(input: CreateFeeStructureInput) {
  const response = await api<ApiEnvelope<FeeStructure>>("/finance/fee-structures", {
    method: "POST",
    body: input,
  });
  return response.data;
}

export async function getFeeStructure(id: string) {
  const response = await api<ApiEnvelope<FeeStructure>>(`/finance/fee-structures/${id}`);
  return response.data;
}

export async function updateFeeStructure(id: string, input: UpdateFeeStructureInput) {
  const response = await api<ApiEnvelope<FeeStructure>>(`/finance/fee-structures/${id}`, {
    method: "PATCH",
    body: input,
  });
  return response.data;
}

export async function createFeeStructureRevision(id: string) {
  const response = await api<ApiEnvelope<FeeStructure>>(`/finance/fee-structures/${id}/revisions`, {
    method: "POST",
  });
  return response.data;
}

export async function getFeeStructureHistory(id: string) {
  const response = await api<ApiEnvelope<FeeStructureRevisionHistoryItem[]>>(`/finance/fee-structures/${id}/history`);
  return response.data ?? [];
}

export async function publishFeeStructure(id: string) {
  const response = await api<ApiEnvelope<FeeStructure>>(`/finance/fee-structures/${id}/publish`, {
    method: "POST",
  });
  return response.data;
}

export async function archiveFeeStructure(id: string) {
  const response = await api<ApiEnvelope<FeeStructure>>(`/finance/fee-structures/${id}/archive`, {
    method: "POST",
  });
  return response.data;
}

export async function previewFeeStructure(id: string) {
  const response = await api<ApiEnvelope<FeeStructurePreview>>(`/finance/fee-structures/${id}/preview`);
  return response.data;
}
