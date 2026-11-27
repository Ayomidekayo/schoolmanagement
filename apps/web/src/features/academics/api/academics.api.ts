import { api } from '../../../lib/api'
import type { Section, Term } from '../../students/types/student.types'
import type { AcademicClass } from '../types/academic-class.types'
import type { AcademicLevel } from '../types/academic-level.types'
import type { AcademicSession } from '../types/academic.types'



interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
}

export async function getAcademicSessions(): Promise<AcademicSession[]> {
  const response =
    await api<ApiResponse<AcademicSession[]>>('/academic-sessions')

  return response.data
}

export async function getTerms(academicSessionId?: string): Promise<Term[]> {
  const query = academicSessionId
    ? `?academicSessionId=${encodeURIComponent(academicSessionId)}`
    : ''

  const response = await api<ApiResponse<Term[]>>(`/terms${query}`)

  return response.data
}

export async function getAcademicLevels(): Promise<AcademicLevel[]> {
  const response = await api<ApiResponse<AcademicLevel[]>>('/levels')

  return response.data
}

export async function getAcademicClasses(
  levelId?: string,
): Promise<AcademicClass[]> {
  const query = levelId ? `?levelId=${encodeURIComponent(levelId)}` : ''

  const response = await api<ApiResponse<AcademicClass[]>>(
    `/academic-classes${query}`,
  )

  return response.data
}

export async function getSections(classId?: string): Promise<Section[]> {
  const query = classId ? `?classId=${encodeURIComponent(classId)}` : ''

  const response = await api<ApiResponse<Section[]>>(`/sections${query}`)

  return response.data
}
