import { api } from "../../../lib/api";

export interface ParentStudentEnrollment {
  id: string;

  academicSession?: {
    id: string;
    name: string;
  } | null;

  term?: {
    id: string;
    name: string;
  } | null;

  class?: {
    id: string;
    name: string;
  } | null;

  section?: {
    id: string;
    name: string;
  } | null;
}

export interface ParentStudent {
  id: string;
  admissionNumber: string;
  firstName: string;
  middleName?: string | null;
  lastName: string;
  status: string;
  enrollments: ParentStudentEnrollment[];
}

export interface ParentStudentRelationship {
  id: string;
  relationship: string;
  isPrimary: boolean;
  isEmergency: boolean;
  canPickup: boolean;
  receivesAlerts: boolean;
  student: ParentStudent;
}

export interface Parent {
  id: string;
  schoolId: string;
  firstName: string;
  lastName: string;
  email?: string | null;
  phone: string;
  address?: string | null;
  occupation?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  students: ParentStudentRelationship[];
}

export interface CreateParentInput {
  firstName: string;
  lastName: string;
  email?: string;
  phone: string;
  address?: string;
  occupation?: string;
}

export type UpdateParentInput =
  Partial<CreateParentInput>;

export interface LinkParentToStudentInput {
  studentId: string;

  relationship:
    | "FATHER"
    | "MOTHER"
    | "GUARDIAN"
    | "GRANDFATHER"
    | "GRANDMOTHER"
    | "UNCLE"
    | "AUNT"
    | "SIBLING"
    | "OTHER";

  isPrimary?: boolean;
  isEmergency?: boolean;
  canPickup?: boolean;
  receivesAlerts?: boolean;
}

interface ParentResponse {
  success: boolean;
  message: string;
  data: Parent;
}

interface ParentsResponse {
  success: boolean;
  message: string;
  data: Parent[];
}

interface LinkParentResponse {
  success: boolean;
  message: string;
  data: ParentStudentRelationship;
}

/**
 * GET /parents
 */
export async function getParents(
  includeInactive = false,
): Promise<Parent[]> {
  const response = await api<ParentsResponse>(
    `/parents?includeInactive=${includeInactive}`,
    {
      method: "GET",
    },
  );

  return response.data;
}

/**
 * GET /parents/:id
 */
export async function getParent(
  parentId: string,
): Promise<Parent> {
  const response = await api<ParentResponse>(
    `/parents/${parentId}`,
    {
      method: "GET",
    },
  );

  return response.data;
}

/**
 * POST /parents
 */
export async function createParent(
  input: CreateParentInput,
): Promise<Parent> {
  const response = await api<ParentResponse>(
    "/parents",
    {
      method: "POST",
      body: input,
    },
  );

  return response.data;
}

/**
 * PATCH /parents/:id
 */
export async function updateParent(
  parentId: string,
  input: UpdateParentInput,
): Promise<Parent> {
  const response = await api<ParentResponse>(
    `/parents/${parentId}`,
    {
      method: "PATCH",
      body: input,
    },
  );

  return response.data;
}

/**
 * PATCH /parents/:id/deactivate
 */
export async function deactivateParent(
  parentId: string,
): Promise<Parent> {
  const response = await api<ParentResponse>(
    `/parents/${parentId}/deactivate`,
    {
      method: "PATCH",
    },
  );

  return response.data;
}

/**
 * PATCH /parents/:id/activate
 */
export async function activateParent(
  parentId: string,
): Promise<Parent> {
  const response = await api<ParentResponse>(
    `/parents/${parentId}/activate`,
    {
      method: "PATCH",
    },
  );

  return response.data;
}

/**
 * POST /parents/:id/students
 */
export async function linkParentToStudent(
  parentId: string,
  input: LinkParentToStudentInput,
): Promise<ParentStudentRelationship> {
  const response =
    await api<LinkParentResponse>(
      `/parents/${parentId}/students`,
      {
        method: "POST",
        body: input,
      },
    );

  return response.data;
}

/**
 * DELETE /parents/:id/students/:studentId
 */
export async function unlinkParentFromStudent(
  parentId: string,
  studentId: string,
): Promise<void> {
  await api<void>(
    `/parents/${parentId}/students/${studentId}`,
    {
      method: "DELETE",
    },
  );
}