export type CreateAcademicSessionRecord = {
  schoolId: string;
  campusId?: string | null;
  name: string;
  startDate: Date;
  endDate: Date;
  isCurrent: boolean;
  isActive: boolean;
};

export type UpdateAcademicSessionRecord = {
  name?: string;
  campusId?: string | null;
  startDate?: Date;
  endDate?: Date;
  isCurrent?: boolean;
};