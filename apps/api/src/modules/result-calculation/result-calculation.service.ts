import {
  AcademicContextError,
  assertAcademicContextWritable,
  resolveAcademicContext,
} from "../academic/academic-context/academic-context.service.js";
import {
  calculateSubjectResultsRepository,
  calculateTermResultsRepository,
  ResultCalculationRepositoryError,
} from "./result-calculation.repository.js";
import type {
  CalculateSubjectResultsInput,
  CalculateTermResultsInput,
} from "./result-calculation.schema.js";
import type {
  SubjectCalculationResult,
  TermCalculationResult,
  VerifiedAcademicScope,
} from "./result-calculation.types.js";

export class ResultCalculationServiceError extends Error {
  constructor(message: string, public readonly statusCode = 400) {
    super(message);
    this.name = "ResultCalculationServiceError";
  }
}

function translateRepositoryError(error: unknown): never {
  if (error instanceof ResultCalculationRepositoryError) {
    throw new ResultCalculationServiceError(error.message, error.statusCode);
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

  // Calculation writes are only allowed in active periods. Historical academic
  // records remain retrievable but are not recalculated by these endpoints.
  assertAcademicContextWritable(context, { requireTerm: true });
  if (!context.termId || !context.term) {
    throw new AcademicContextError("An academic term is required for result calculation.", 409);
  }
  return context;
}

export async function calculateSubjectResults(
  scope: VerifiedAcademicScope,
  actorUserId: string,
  input: CalculateSubjectResultsInput,
): Promise<SubjectCalculationResult> {
  try {
    const context = await resolveWritableTerm(scope, input);
    return await calculateSubjectResultsRepository(scope, actorUserId, context, input);
  } catch (error) {
    translateRepositoryError(error);
  }
}

export async function calculateTermResults(
  scope: VerifiedAcademicScope,
  actorUserId: string,
  input: CalculateTermResultsInput,
): Promise<TermCalculationResult> {
  try {
    const context = await resolveWritableTerm(scope, input);
    return await calculateTermResultsRepository(scope, actorUserId, context, input);
  } catch (error) {
    translateRepositoryError(error);
  }
}
