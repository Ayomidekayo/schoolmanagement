

import { api } from '../../../lib/api'
import type {
  AcademicLevelListQuery,
  AcademicLevelListResponse,
  AcademicLevelResponse,
  CreateAcademicLevelInput,
  UpdateAcademicLevelInput,
} from '../types/academic-level.types'

function buildQueryString(
  query: AcademicLevelListQuery = {},
): string {
  const params = new URLSearchParams()

  if (query.search?.trim()) {
    params.set('search', query.search.trim())
  }

  if (query.isActive !== undefined) {
    params.set('isActive', String(query.isActive))
  }

  if (query.page !== undefined) {
    params.set('page', String(query.page))
  }

  if (query.limit !== undefined) {
    params.set('limit', String(query.limit))
  }

  const queryString = params.toString()

  return queryString ? `?${queryString}` : ''
}

/* -------------------------------------------------------------------------- */
/* Academic Levels                                                             */
/* -------------------------------------------------------------------------- */

export async function getAcademicLevels(
  query: AcademicLevelListQuery = {},
): Promise<AcademicLevelListResponse> {
  return api<AcademicLevelListResponse>(
    `/academic-levels${buildQueryString(query)}`,
    {
      method: 'GET',
      auth: true,
    },
  )
}

export async function getAcademicLevelById(
  id: string,
): Promise<AcademicLevelResponse> {
  return api<AcademicLevelResponse>(
    `/academic-levels/${id}`,
    {
      method: 'GET',
      auth: true,
    },
  )
}

export async function createAcademicLevel(
  input: CreateAcademicLevelInput,
): Promise<AcademicLevelResponse> {
  return api<AcademicLevelResponse>(
    '/academic-levels',
    {
      method: 'POST',
      auth: true,
      body: input,
    },
  )
}

export async function updateAcademicLevel(
  id: string,
  input: UpdateAcademicLevelInput,
): Promise<AcademicLevelResponse> {
  return api<AcademicLevelResponse>(
    `/academic-levels/${id}`,
    {
      method: 'PATCH',
      auth: true,
      body: input,
    },
  )
}

export async function deactivateAcademicLevel(
  id: string,
): Promise<AcademicLevelResponse> {
  return api<AcademicLevelResponse>(
    `/academic-levels/${id}/deactivate`,
    {
      method: 'PATCH',
      auth: true,
    },
  )
}

export async function reactivateAcademicLevel(
  id: string,
): Promise<AcademicLevelResponse> {
  return api<AcademicLevelResponse>(
    `/academic-levels/${id}/reactivate`,
    {
      method: 'PATCH',
      auth: true,
    },
  )
}