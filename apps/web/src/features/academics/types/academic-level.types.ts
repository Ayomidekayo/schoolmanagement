export interface AcademicLevel {
  id: string
  schoolId: string
  name: string
  code: string
  sequence: number
  isActive: boolean
  createdAt: string
  updatedAt: string
  _count?: {
    classes: number
  }
}

export interface AcademicLevelPagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface AcademicLevelListData {
  items: AcademicLevel[]
  pagination: AcademicLevelPagination
}

// export interface AcademicLevelListResponse {
//   success: boolean
//   message: string
//   data: AcademicLevelListData
// }

export interface AcademicLevelResponse {
  success: boolean
  message: string
  data: AcademicLevel
}

export interface CreateAcademicLevelInput {
  name: string
  code?: string
  sequence?: number
  isActive?: boolean
}

export interface UpdateAcademicLevelInput {
  name?: string
  code?: string
  sequence?: number
  isActive?: boolean
}

export interface AcademicLevelListQuery {
  search?: string
  isActive?: boolean
  page?: number
  limit?: number
}



/////


export interface AcademicLevelClass {
  id: string
  schoolId: string
  levelId: string
  name: string
  code: string
  sequence: number
  isActive: boolean
  isDeleted?: boolean
  createdAt: string
  updatedAt: string
}

export interface AcademicLevel {
  id: string
  schoolId: string
  name: string
  code: string
  sequence: number
  isActive: boolean
  isDeleted?: boolean
  createdAt: string
  updatedAt: string

  classes?: AcademicLevelClass[]

  _count?: {
    classes: number
  }
}

export interface AcademicLevelPagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface AcademicLevelListData {
  items: AcademicLevel[]
  pagination: AcademicLevelPagination
}

export interface AcademicLevelListResponse {
  success: boolean
  message?: string
  data: AcademicLevel[] | AcademicLevelListData
}

export interface AcademicLevelResponse {
  success: boolean
  message: string
  data: AcademicLevel
}