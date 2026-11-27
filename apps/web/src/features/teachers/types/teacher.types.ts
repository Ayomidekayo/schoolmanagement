// src/features/teachers/types/teacher.types.ts

export type TeacherStatus =
  | "ACTIVE"
  | "INACTIVE"
  | "SUSPENDED"
  | "LEFT";

export interface TeacherUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  status: string;
  emailVerifiedAt: string | null;
  profilePhotoUrl: string | null;
}

export interface Teacher {
  id: string;
  schoolId: string;
  userId: string | null;

  staffNumber: string;

  firstName: string;
  middleName: string | null;
  lastName: string;

  email: string | null;
  phone: string | null;

  staffType: "TEACHER";
  status: TeacherStatus;

  employmentDate: string | null;

  createdAt: string;
  updatedAt: string;

  user: TeacherUser | null;

  _count: {
    classSubjects: number;
  };
}

export interface TeacherPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface TeacherListData {
  items: Teacher[];
  pagination: TeacherPagination;
}

export interface TeacherListResponse {
  success: boolean;
  message: string;
  data: TeacherListData;
}

export interface TeacherResponse {
  success: boolean;
  message: string;
  data: Teacher;
}

export interface TeacherListQuery {
  search?: string;
  status?: TeacherStatus;
  page?: number;
  limit?: number;
}

export interface TeacherLookupQuery {
  search?: string;
  limit?: number;
}