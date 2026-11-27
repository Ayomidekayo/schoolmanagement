export interface CreateTermInput {
  academicSessionId: string;
  name: string;
  startDate?: Date;
  endDate?: Date;
  sequence: number;
  isCurrent?: boolean;
}

export interface UpdateTermInput {
  name?: string;
  startDate?: Date | null;
  endDate?: Date | null;
  sequence?: number;
  isCurrent?: boolean;
}

export type CreateTermRecord = {
  academicSessionId: string;
  name: string;
  startDate: Date | null;
  endDate: Date | null;
  sequence: number;
  isCurrent: boolean;
};

export type UpdateTermRecord = {
  name?: string;
  startDate?: Date | null;
  endDate?: Date | null;
  sequence?: number;
  isCurrent?: boolean;
};