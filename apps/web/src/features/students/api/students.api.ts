import { api } from "../../../lib/api";

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface Student {
  id: string;
  schoolId: string;

  admissionNumber: string;

  firstName: string;
  middleName?: string | null;
  lastName: string;

  dateOfBirth?: string | null;
  gender?: "MALE" | "FEMALE" | "OTHER" | null;

  email?: string | null;
  phone?: string | null;
  address?: string | null;

  profilePhotoUrl?: string | null;
  profilePhotoKey?: string | null;

  status:
    | "ACTIVE"
    | "INACTIVE"
    | "GRADUATED"
    | "TRANSFERRED"
    | "WITHDRAWN";

  createdAt: string;
  updatedAt: string;

  enrollments?: StudentEnrollment[];
}

export interface StudentEnrollment {
  id: string;
  academicSessionId: string;
  termId?: string | null;
  classId: string;
  sectionId: string;
  status:
    | "ACTIVE"
    | "COMPLETED"
    | "TRANSFERRED"
    | "WITHDRAWN";

  academicSession?: {
    id: string;
    name: string;
  };

  term?: {
    id: string;
    name: string;
  } | null;

  class?: {
    id: string;
    name: string;
  };

  section?: {
    id: string;
    name: string;
  };
}

// export interface StudentListQuery {
//   search?: string;
//   status?:
//     | "ACTIVE"
//     | "INACTIVE"
//     | "GRADUATED"
//     | "TRANSFERRED"
//     | "WITHDRAWN";

//   classId?: string;
//   sectionId?: string;
//   academicSessionId?: string;
//   termId?: string;

//   page?: number;
//   limit?: number;
// }

export interface StudentListQuery {
  search?: string;

  status?:
    | "ACTIVE"
    | "INACTIVE"
    | "GRADUATED"
    | "TRANSFERRED"
    | "WITHDRAWN";

  classId?: string;
  programId?: string;
  sectionId?: string;

  academicSessionId?: string;
  termId?: string;

  page?: number;
  limit?: number;
}

export interface PaginatedStudents {
  items: Student[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface CreateStudentInput {
  admissionNumber: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  dateOfBirth?: string;
  gender?: "MALE" | "FEMALE" | "OTHER";
  email?: string;
  phone?: string;
  address?: string;
}

export async function getStudents(
  query: StudentListQuery = {},
): Promise<PaginatedStudents> {
  const params = new URLSearchParams();

  Object.entries(query).forEach(([key, value]) => {
    if (
      value !== undefined &&
      value !== null &&
      value !== ""
    ) {
      params.set(key, String(value));
    }
  });

  const queryString = params.toString();

  const response = await api<ApiResponse<PaginatedStudents>>(
    `/students${queryString ? `?${queryString}` : ""}`,
  );

  return response.data;
}

export async function getStudent(
  studentId: string,
): Promise<Student> {
  const response = await api<ApiResponse<Student>>(
    `/students/${studentId}`,
  );

  return response.data;
}

export async function createStudent(
  input: CreateStudentInput,
): Promise<Student> {
  const response = await api<ApiResponse<Student>>(
    "/students",
    {
      method: "POST",
      body: JSON.stringify(input),
    },
  );

  return response.data;
}

export async function updateStudent(
  studentId: string,
  input: Partial<CreateStudentInput>,
): Promise<Student> {
  const response = await api<ApiResponse<Student>>(
    `/students/${studentId}`,
    {
      method: "PATCH",
      body: JSON.stringify(input),
    },
  );

  return response.data;
}

export async function deactivateStudent(
  studentId: string,
): Promise<Student> {
  const response = await api<ApiResponse<Student>>(
    `/students/${studentId}/deactivate`,
    {
      method: "PATCH",
    },
  );

  

  return response.data;
}

export async function activateStudent(
  studentId: string,
): Promise<Student> {
  const response = await api<ApiResponse<Student>>(
    `/students/${studentId}/activate`,
    {
      method: "PATCH",
    },
  );

  

  return response.data;
}



export interface StudentProfilePhotoSignature {
  timestamp: number;
  signature: string;
  folder: string;
  cloudName: string;
  apiKey: string;
}

export interface StudentProfilePhotoSignature {
  timestamp: number;
  signature: string;
  folder: string;
  cloudName: string;
  apiKey: string;
}

export async function getStudentProfilePhotoSignature(
  studentId: string,
): Promise<StudentProfilePhotoSignature> {
  const response =
    await api<ApiResponse<StudentProfilePhotoSignature>>(
      `/students/${studentId}/profile-photo/signature`,
      {
        method: "POST",
      },
    );

  return response.data;
}

export async function updateStudentProfilePhoto(
  studentId: string,
  data: {
    profilePhotoUrl: string;
    profilePhotoKey: string;
  },
): Promise<Student> {
  const response = await api<ApiResponse<Student>>(
    `/students/${studentId}/profile-photo`,
    {
      method: "PATCH",
      body: JSON.stringify(data),
    },
  );

  return response.data;
}

export async function removeStudentProfilePhoto(
  studentId: string,
): Promise<Student> {
  const response = await api<ApiResponse<Student>>(
    `/students/${studentId}/profile-photo`,
    {
      method: "DELETE",
    },
  );

  return response.data;
}




