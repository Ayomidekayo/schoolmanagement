export interface CreateLevelInput {
  name: string;
  code: string;
  sequence?: number;
  isActive?: boolean;
}

export interface UpdateLevelInput {
  name?: string;
  code?: string;
  sequence?: number;
  isActive?: boolean;
}

export interface LevelListQuery {
  search?: string;
  isActive?: boolean;
  page: number;
  limit: number;
}