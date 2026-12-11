import {
  getResultEntrySheetRepository,
  ResultEntryRepositoryError,
  saveResultEntrySheetRepository,
  synchronizeAutomaticScoresRepository,
} from "./result-entry.repository.js";
import type {
  AutomaticSyncResult,
  ResultEntrySheet,
  ResultEntrySheetQueryInput,
  SaveResultEntrySheetInput,
  VerifiedAcademicScope,
} from "./result-entry.types.js";

export class ResultEntryServiceError extends Error {
  constructor(message: string, public readonly statusCode = 400) {
    super(message);
    this.name = "ResultEntryServiceError";
  }
}

function translateRepositoryError(error: unknown): never {
  if (error instanceof ResultEntryRepositoryError) {
    throw new ResultEntryServiceError(error.message, error.statusCode);
  }
  throw error;
}

export async function getResultEntrySheet(
  scope: VerifiedAcademicScope,
  input: ResultEntrySheetQueryInput,
): Promise<ResultEntrySheet> {
  try {
    return await getResultEntrySheetRepository(scope, input);
  } catch (error) {
    translateRepositoryError(error);
  }
}

export async function saveResultEntrySheet(
  scope: VerifiedAcademicScope,
  actorUserId: string,
  input: SaveResultEntrySheetInput,
): Promise<ResultEntrySheet> {
  try {
    return await saveResultEntrySheetRepository(scope, actorUserId, input);
  } catch (error) {
    translateRepositoryError(error);
  }
}

export async function synchronizeAutomaticScores(
  scope: VerifiedAcademicScope,
  actorUserId: string,
  input: ResultEntrySheetQueryInput,
): Promise<AutomaticSyncResult> {
  try {
    return await synchronizeAutomaticScoresRepository(scope, actorUserId, input);
  } catch (error) {
    translateRepositoryError(error);
  }
}
