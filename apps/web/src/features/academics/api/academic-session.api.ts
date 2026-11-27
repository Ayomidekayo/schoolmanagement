import { api } from '../../../lib/api'
import type {
  AcademicSessionListQuery,
  AcademicSessionListResponse,
  AcademicSessionResponse,
  CreateAcademicSessionInput,
  CreateTermInput,
  DeleteAcademicSessionResponse,
  TermResponse,
  TermsResponse,
  UpdateAcademicSessionInput,
  UpdateTermInput,
} from '../types/academic.types'

function buildQueryString(query: AcademicSessionListQuery = {}): string {
  const params = new URLSearchParams()

  if (query.search?.trim()) {
    params.set('search', query.search.trim())
  }

  if (query.isCurrent !== undefined) {
    params.set('isCurrent', String(query.isCurrent))
  }

  if (query.isActive !== undefined) {
    params.set('isActive', String(query.isActive))
  }

  if (query.campusId) {
    params.set('campusId', query.campusId)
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

export async function getAcademicSessions(
  query: AcademicSessionListQuery = {},
): Promise<AcademicSessionListResponse> {
  return api<AcademicSessionListResponse>(
    `/academic-sessions${buildQueryString(query)}`,
    {
      method: 'GET',
      auth: true,
    },
  )
}

export async function getAcademicSessionById(
  id: string,
): Promise<AcademicSessionResponse> {
  return api<AcademicSessionResponse>(`/academic-sessions/${id}`, {
    method: 'GET',
    auth: true,
  })
}

export async function createAcademicSession(
  input: CreateAcademicSessionInput,
): Promise<AcademicSessionResponse> {
  return api<AcademicSessionResponse>('/academic-sessions', {
    method: 'POST',
    auth: true,
    body: input,
  })
}

export async function updateAcademicSession(
  id: string,
  input: UpdateAcademicSessionInput,
): Promise<AcademicSessionResponse> {
  return api<AcademicSessionResponse>(`/academic-sessions/${id}`, {
    method: 'PATCH',
    auth: true,
    body: input,
  })
}

export async function deleteAcademicSession(
  id: string,
): Promise<DeleteAcademicSessionResponse> {
  return api<DeleteAcademicSessionResponse>(`/academic-sessions/${id}`, {
    method: 'DELETE',
    auth: true,
  })
}

/* -------------------------------------------------------------------------- */
/* Terms                                                                       */
/* -------------------------------------------------------------------------- */

export async function getTerms(sessionId: string): Promise<TermsResponse> {
  return api<TermsResponse>(`/academic-sessions/${sessionId}/terms`, {
    method: 'GET',
    auth: true,
  })
}

export async function createTerm(
  sessionId: string,
  input: CreateTermInput,
): Promise<TermResponse> {
  return api<TermResponse>(`/academic-sessions/${sessionId}/terms`, {
    method: 'POST',
    auth: true,
    body: input,
  })
}

export async function updateTerm(
  sessionId: string,
  termId: string,
  input: UpdateTermInput,
): Promise<TermResponse> {
  return api<TermResponse>(`/academic-sessions/${sessionId}/terms/${termId}`, {
    method: 'PATCH',
    auth: true,
    body: input,
  })
}

export async function deleteTerm(
  sessionId: string,
  termId: string,
): Promise<DeleteAcademicSessionResponse> {
  return api<DeleteAcademicSessionResponse>(
    `/academic-sessions/${sessionId}/terms/${termId}`,
    {
      method: 'DELETE',
      auth: true,
    },
  )
}
