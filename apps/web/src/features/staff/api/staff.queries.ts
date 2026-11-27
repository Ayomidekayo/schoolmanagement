// src/features/staff/api/staff.api.ts

import { api } from "../../../lib/api";

import type {
  CreateStaffInput,
  DeleteStaffResponse,
  StaffListQuery,
  StaffListResponse,
  StaffResponse,
  UpdateStaffInput,
} from "../types/staff.types";

function buildQueryString(
  query: StaffListQuery = {},
): string {
  const params = new URLSearchParams();

  if (query.search?.trim()) {
    params.set("search", query.search.trim());
  }

  if (query.staffType) {
    params.set("staffType", query.staffType);
  }

  if (query.status) {
    params.set("status", query.status);
  }

  if (query.page !== undefined) {
    params.set("page", String(query.page));
  }

  if (query.limit !== undefined) {
    params.set("limit", String(query.limit));
  }

  const queryString = params.toString();

  return queryString ? `?${queryString}` : "";
}

export async function getStaff(
  query: StaffListQuery = {},
): Promise<StaffListResponse> {
  return api<StaffListResponse>(
    `/staff${buildQueryString(query)}`,
    {
      method: "GET",
      auth: true,
    },
  );
}

export async function getStaffById(
  id: string,
): Promise<StaffResponse> {
  return api<StaffResponse>(
    `/staff/${id}`,
    {
      method: "GET",
      auth: true,
    },
  );
}

export async function createStaff(
  input: CreateStaffInput,
): Promise<StaffResponse> {
  return api<StaffResponse>(
    "/staff",
    {
      method: "POST",
      auth: true,
      body: input,
    },
  );
}

export async function updateStaff(
  id: string,
  input: UpdateStaffInput,
): Promise<StaffResponse> {
  return api<StaffResponse>(
    `/staff/${id}`,
    {
      method: "PATCH",
      auth: true,
      body: input,
    },
  );
}

export async function deleteStaff(
  id: string,
): Promise<DeleteStaffResponse> {
  return api<DeleteStaffResponse>(
    `/staff/${id}`,
    {
      method: "DELETE",
      auth: true,
    },
  );
}