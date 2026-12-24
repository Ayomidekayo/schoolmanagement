import {
  AcademicContextError,
  assertAcademicContextWritable,
  resolveAcademicContext,
} from "../academics/academic-context/academic-context.service.js";
import {
  approvePublicationBatch as approvePublicationBatchRepository,
  getPublicationBatch as getPublicationBatchRepository,
  listPublicationBatches as listPublicationBatchesRepository,
  publishPublicationBatch as publishPublicationBatchRepository,
  getPublicationSettings as getPublicationSettingsRepository,
  updatePublicationSettings as updatePublicationSettingsRepository,
  rejectPublicationBatch as rejectPublicationBatchRepository,
  ResultPublicationRepositoryError,
  submitSubjectPublicationBatch as submitSubjectPublicationBatchRepository,
  submitTermPublicationBatch as submitTermPublicationBatchRepository,
} from "./result-publication.repository.js";
import type {
  ListPublicationBatchesQuery,
  SubmitSubjectResultsInput,
  SubmitTermResultsInput,
  UpdatePublicationSettingsInput,
} from "./result-publication.schema.js";
import type { VerifiedAcademicScope } from "./result-publication.types.js";

export class ResultPublicationServiceError extends Error {
  constructor(message: string, public readonly statusCode = 400) {
    super(message);
    this.name = "ResultPublicationServiceError";
  }
}

function translateRepositoryError(error: unknown): never {
  if (error instanceof ResultPublicationRepositoryError) {
    throw new ResultPublicationServiceError(error.message, error.statusCode);
  }
  if (error instanceof AcademicContextError) {
    throw new ResultPublicationServiceError(error.message, error.statusCode);
  }
  throw error;
}

async function resolveWritableTerm(
  scope: VerifiedAcademicScope,
  input: { academicSessionId?: string; termId?: string },
) {
  const context = await resolveAcademicContext({
    schoolId: scope.schoolId,
    ...(scope.campusId ? { campusId: scope.campusId } : {}),
    ...(input.academicSessionId ? { academicSessionId: input.academicSessionId } : {}),
    ...(input.termId ? { termId: input.termId } : {}),
    requireTerm: true,
  });
  assertAcademicContextWritable(context, { requireTerm: true });
  if (!context.termId || !context.term) {
    throw new ResultPublicationServiceError("An academic term is required for result publication.", 409);
  }
  return context;
}

export async function submitSubjectResults(
  scope: VerifiedAcademicScope,
  actorUserId: string,
  input: SubmitSubjectResultsInput,
) {
  try {
    const context = await resolveWritableTerm(scope, input);
    return await submitSubjectPublicationBatchRepository(scope, actorUserId, context, input);
  } catch (error) {
    translateRepositoryError(error);
  }
}

export async function submitTermResults(
  scope: VerifiedAcademicScope,
  actorUserId: string,
  input: SubmitTermResultsInput,
) {
  try {
    const context = await resolveWritableTerm(scope, input);
    return await submitTermPublicationBatchRepository(scope, actorUserId, context, input);
  } catch (error) {
    translateRepositoryError(error);
  }
}

export async function approvePublicationBatch(
  scope: VerifiedAcademicScope,
  actorUserId: string,
  batchId: string,
  note?: string,
) {
  try {
    return await approvePublicationBatchRepository(scope, actorUserId, batchId, note);
  } catch (error) {
    translateRepositoryError(error);
  }
}

export async function rejectPublicationBatch(
  scope: VerifiedAcademicScope,
  actorUserId: string,
  batchId: string,
  reason: string,
) {
  try {
    return await rejectPublicationBatchRepository(scope, actorUserId, batchId, reason);
  } catch (error) {
    translateRepositoryError(error);
  }
}

export async function publishPublicationBatch(
  scope: VerifiedAcademicScope,
  actorUserId: string,
  batchId: string,
  note?: string,
) {
  try {
    return await publishPublicationBatchRepository(scope, actorUserId, batchId, note);
  } catch (error) {
    translateRepositoryError(error);
  }
}

export async function getPublicationBatch(scope: VerifiedAcademicScope, batchId: string) {
  try {
    return await getPublicationBatchRepository(scope, batchId);
  } catch (error) {
    translateRepositoryError(error);
  }
}

export async function listPublicationBatches(
  scope: VerifiedAcademicScope,
  query: ListPublicationBatchesQuery,
) {
  try {
    return await listPublicationBatchesRepository(scope, query);
  } catch (error) {
    translateRepositoryError(error);
  }
}


export async function getPublicationSettings(scope: VerifiedAcademicScope) {
  try {
    return await getPublicationSettingsRepository(scope);
  } catch (error) {
    translateRepositoryError(error);
  }
}

export async function updatePublicationSettings(
  scope: VerifiedAcademicScope,
  actorUserId: string,
  input: UpdatePublicationSettingsInput,
) {
  try {
    return await updatePublicationSettingsRepository(scope, actorUserId, input);
  } catch (error) {
    translateRepositoryError(error);
  }
}
