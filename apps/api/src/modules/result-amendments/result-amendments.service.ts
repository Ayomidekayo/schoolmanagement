
import { AcademicContextError, resolveAcademicContext } from "../academics/academic-context/academic-context.service.js";
import {
  approveResultAmendmentRepository,
  getResultAmendmentRepository,
  listResultAmendmentsRepository,
  rejectResultAmendmentRepository,
  requestSubjectResultAmendmentRepository,
  ResultAmendmentRepositoryError,
} from "./result-amendments.repository.js";
import type {
  ListResultAmendmentsQuery,
  RejectResultAmendmentInput,
  RequestSubjectResultAmendmentInput,
} from "./result-amendments.schema.js";
import type { VerifiedAcademicScope } from "./result-amendments.types.js";

export class ResultAmendmentServiceError extends Error {
  constructor(message: string, public readonly statusCode = 400) {
    super(message);
    this.name = "ResultAmendmentServiceError";
  }
}

function translateError(error: unknown): never {
  if (error instanceof ResultAmendmentRepositoryError) {
    throw new ResultAmendmentServiceError(error.message, error.statusCode);
  }
  if (error instanceof AcademicContextError) {
    throw new ResultAmendmentServiceError(error.message, error.statusCode);
  }
  throw error;
}

export async function requestSubjectResultAmendment(
  scope: VerifiedAcademicScope,
  actorUserId: string,
  subjectResultId: string,
  input: RequestSubjectResultAmendmentInput,
) {
  try {
    // Deliberately require explicit IDs: a correction must never depend on the
    // current session/term because the result may be historical.
    const context = await resolveAcademicContext({
      schoolId: scope.schoolId,
      ...(scope.campusId ? { campusId: scope.campusId } : {}),
      academicSessionId: input.academicSessionId,
      termId: input.termId,
      requireTerm: true,
    });
    if (!context.termId || !context.term) {
      throw new ResultAmendmentServiceError("An academic term is required for a result amendment.", 409);
    }
    return await requestSubjectResultAmendmentRepository(
      scope,
      actorUserId,
      context,
      subjectResultId,
      input,
    );
  } catch (error) {
    translateError(error);
  }
}

export async function approveResultAmendment(
  scope: VerifiedAcademicScope,
  actorUserId: string,
  amendmentId: string,
  note?: string,
) {
  try {
    return await approveResultAmendmentRepository(scope, actorUserId, amendmentId, note);
  } catch (error) {
    translateError(error);
  }
}

export async function rejectResultAmendment(
  scope: VerifiedAcademicScope,
  actorUserId: string,
  amendmentId: string,
  input: RejectResultAmendmentInput,
) {
  try {
    return await rejectResultAmendmentRepository(scope, actorUserId, amendmentId, input);
  } catch (error) {
    translateError(error);
  }
}

export async function getResultAmendment(scope: VerifiedAcademicScope, amendmentId: string) {
  try {
    return await getResultAmendmentRepository(scope, amendmentId);
  } catch (error) {
    translateError(error);
  }
}

export async function listResultAmendments(scope: VerifiedAcademicScope, query: ListResultAmendmentsQuery) {
  try {
    return await listResultAmendmentsRepository(scope, query);
  } catch (error) {
    translateError(error);
  }
}
