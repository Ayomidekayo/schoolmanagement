export interface CreateStudentInput {
  admissionNumber: string;

  firstName: string;
  middleName?: string;
  lastName: string;

  dateOfBirth?: Date;
  gender?: "MALE" | "FEMALE" | "OTHER";

  email?: string;
  phone?: string;
  address?: string;
}

export interface UpdateStudentInput {
  admissionNumber?: string;

  firstName?: string;
  middleName?: string;
  lastName?: string;

  dateOfBirth?: Date | null;
  gender?: "MALE" | "FEMALE" | "OTHER" | null;

  email?: string | null;
  phone?: string | null;
  address?: string | null;
}