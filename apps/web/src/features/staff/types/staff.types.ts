// src/features/staff/types/staff.types.ts

export type StaffType =
  | "TEACHER"
  | "ADMINISTRATIVE"
  | "ACCOUNTING"
  | "SUPPORT"
  | "OTHER";

export type StaffStatus =
  | "ACTIVE"
  | "INACTIVE"
  | "SUSPENDED"
  | "LEFT";

export interface StaffClassSubject {
  id: string;
  isActive: boolean;

  subject: {
    id: string;
    name: string;
    code: string;
  };

  class: {
    id: string;
    name: string;
    code: string;
  };
}

export interface Staff {
  id: string;
  schoolId: string;
  userId: string | null;

  staffNumber: string;

  firstName: string;
  middleName: string | null;
  lastName: string;

  email: string | null;
  phone: string | null;

  staffType: StaffType;
  status: StaffStatus;

  employmentDate: string | null;

  createdAt: string;
  updatedAt: string;

  classSubjects?: StaffClassSubject[];
}

export interface StaffListPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface StaffListData {
  items: Staff[];
  pagination: StaffListPagination;
}

export interface StaffListResponse {
  success: boolean;
  message: string;
  data: StaffListData;
}

export interface StaffResponse {
  success: boolean;
  message: string;
  data: Staff;
}

export interface DeleteStaffResponse {
  success: boolean;
  message: string;
}

export interface CreateStaffInput {
  staffNumber: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  email?: string;
  phone?: string;
  staffType: StaffType;
  status?: StaffStatus;
  employmentDate?: string;
}

export interface UpdateStaffInput {
  staffNumber?: string;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  staffType?: StaffType;
  status?: StaffStatus;
  employmentDate?: string;
}

export interface StaffListQuery {
  search?: string;
  staffType?: StaffType;
  status?: StaffStatus;
  page?: number;
  limit?: number;
}