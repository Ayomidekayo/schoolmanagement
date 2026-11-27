import { api } from "../../../lib/api";

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export type ParentRelationship =
  | "FATHER"
  | "MOTHER"
  | "GUARDIAN"
  | "GRANDFATHER"
  | "GRANDMOTHER"
  | "UNCLE"
  | "AUNT"
  | "SIBLING"
  | "OTHER";

export interface ParentSearchResult {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string;
  isActive: boolean;
}

export interface StudentParentLink {
  id: string;
  studentId: string;
  parentId: string;
  relationship: ParentRelationship;
  isPrimary: boolean;
  isEmergency: boolean;
  canPickup: boolean;
  receivesAlerts: boolean;
  parent: ParentSearchResult;
}

export interface ParentRelationshipSettings {
  relationship: ParentRelationship;
  isPrimary: boolean;
  isEmergency: boolean;
  canPickup: boolean;
  receivesAlerts: boolean;
}

export interface CreateParentForStudentInput {
  parent: {
    firstName: string;
    lastName: string;
    phone: string;
    email?: string;
    address?: string;
    occupation?: string;
  };
  relationship: ParentRelationshipSettings;
}

export interface LinkExistingParentInput extends ParentRelationshipSettings {
  parentId: string;
}

export async function getStudentParents(
  studentId: string,
): Promise<StudentParentLink[]> {
  const response = await api<ApiResponse<StudentParentLink[]>>(
    `/parents/for-student/${studentId}`,
  );
  return response.data;
}

export async function searchParentsForStudent(
  studentId: string,
  search: string,
  limit = 20,
): Promise<ParentSearchResult[]> {
  const params = new URLSearchParams({
    search,
    limit: String(limit),
  });

  const response = await api<ApiResponse<ParentSearchResult[]>>(
    `/parents/for-student/${studentId}/search?${params.toString()}`,
  );
  return response.data;
}

export async function linkExistingParentToStudent(
  studentId: string,
  input: LinkExistingParentInput,
): Promise<StudentParentLink> {
  const response = await api<ApiResponse<StudentParentLink>>(
    `/parents/for-student/${studentId}/link`,
    {
      method: "POST",
      body: JSON.stringify(input),
    },
  );
  return response.data;
}

export async function createAndLinkParentToStudent(
  studentId: string,
  input: CreateParentForStudentInput,
): Promise<StudentParentLink> {
  const response = await api<ApiResponse<StudentParentLink>>(
    `/parents/for-student/${studentId}/create-and-link`,
    {
      method: "POST",
      body: JSON.stringify(input),
    },
  );
  return response.data;
}
