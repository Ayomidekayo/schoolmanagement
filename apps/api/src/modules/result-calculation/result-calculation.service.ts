import {
  AcademicContextError,
  assertAcademicContextWritable,
  resolveAcademicContext,
} from "../academics/academic-context/academic-context.service.js";
import {
  calculateSubjectResultsRepository,
  calculateTermResultsRepository,
  migrateClassGradingConfigurationRepository,
  previewClassGradingConfigurationMigrationRepository,
  ResultCalculationRepositoryError,
} from "./result-calculation.repository.js";
import type {
  CalculateSubjectResultsInput,
  CalculateTermResultsInput,
  ClassGradingConfigurationMigrationInput,
} from "./result-calculation.schema.js";
import type {
  GradingConfigurationMigrationPreview,
  GradingConfigurationMigrationResult,
} from "./result-calculation.repository.js";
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

/**
 * Read-only planning pass. It does not change score records or result rows.
 */
export async function previewClassGradingConfigurationMigration(
  scope: VerifiedAcademicScope,
  input: ClassGradingConfigurationMigrationInput,
): Promise<GradingConfigurationMigrationPreview> {
  try {
    const context = await resolveWritableTerm(scope, input);
    return await previewClassGradingConfigurationMigrationRepository(scope, context, input);
  } catch (error) {
    translateRepositoryError(error);
  }
}

/**
 * Execute only a previously previewable, class/term-scoped migration.
 * The repository rebuilds the plan inside a serializable transaction.
 */
export async function migrateClassGradingConfiguration(
  scope: VerifiedAcademicScope,
  actorUserId: string,
  input: ClassGradingConfigurationMigrationInput,
): Promise<GradingConfigurationMigrationResult> {
  try {
    const context = await resolveWritableTerm(scope, input);
    return await migrateClassGradingConfigurationRepository(scope, actorUserId, context, input);
  } catch (error) {
    translateRepositoryError(error);
  }
}
