// import {
//   AcademicContextError,
//   assertAcademicContextWritable,
//   resolveAcademicContext,
// } from "../academics/academic-context/academic-context.service.js";
// import {
//   finalizeReportCardDetailsRepository,
//   getClassReportCardsRepository,
//   getStudentReportCardRepository,
//   ReportCardsRepositoryError,
//   saveReportCardDetailsRepository,
// } from "./report-cards.respository.js";
// import type {
//   ClassReportExportQueryInput,
//   ReportCardQueryInput,
//   UpdateReportCardDetailsInput,
// } from "./report-cards.schema.js";
// import type {
//   ReportCardExportResult,
//   StudentReportCard,
//   VerifiedAcademicScope,
// } from "./report-cards.types.js";

// export class ReportCardsServiceError extends Error {
//   constructor(
//     message: string,
//     public readonly statusCode = 400,
//     public readonly code?: string,
//     public readonly details?: Record<string, unknown>,
//   ) {
//     super(message);
//     this.name = "ReportCardsServiceError";
//   }
// }

// function translateError(error: unknown): never {
//   if (error instanceof ReportCardsRepositoryError) {
//     throw new ReportCardsServiceError(
//       error.message,
//       error.statusCode,
//       error.code,
//       error.details,
//     );
//   }
//   throw error;
// }

// async function resolvePeriod(
//   scope: VerifiedAcademicScope,
//   input: { academicSessionId?: string; termId?: string },
// ) {
//   return resolveAcademicContext({
//     schoolId: scope.schoolId,
//     ...(scope.campusId ? { campusId: scope.campusId } : {}),
//     ...(input.academicSessionId ? { academicSessionId: input.academicSessionId } : {}),
//     ...(input.termId ? { termId: input.termId } : {}),
//     requireTerm: true,
//   });
// }

// export async function getStudentReportCard(
//   scope: VerifiedAcademicScope,
//   studentId: string,
//   input: ReportCardQueryInput,
// ): Promise<StudentReportCard> {
//   try {
//     const context = await resolvePeriod(scope, input);
//     return await getStudentReportCardRepository(scope, context, studentId);
//   } catch (error) {
//     if (error instanceof AcademicContextError) {
//       throw new ReportCardsServiceError(error.message, error.statusCode);
//     }
//     translateError(error);
//   }
// }

// export async function getClassReportCards(
//   scope: VerifiedAcademicScope,
//   classId: string,
//   input: ClassReportExportQueryInput,
// ): Promise<ReportCardExportResult> {
//   try {
//     const context = await resolvePeriod(scope, input);
//     return await getClassReportCardsRepository(scope, context, { ...input, classId });
//   } catch (error) {
//     if (error instanceof AcademicContextError) {
//       throw new ReportCardsServiceError(error.message, error.statusCode);
//     }
//     translateError(error);
//   }
// }

// export async function saveReportCardDetails(
//   scope: VerifiedAcademicScope,
//   studentId: string,
//   actorUserId: string,
//   input: UpdateReportCardDetailsInput & { academicSessionId?: string; termId?: string },
// ) {
//   try {
//     const context = await resolvePeriod(scope, input);
//     assertAcademicContextWritable(context, { requireTerm: true });
//     return await saveReportCardDetailsRepository(scope, context, studentId, actorUserId, input);
//   } catch (error) {
//     if (error instanceof AcademicContextError) {
//       throw new ReportCardsServiceError(error.message, error.statusCode);
//     }
//     translateError(error);
//   }
// }

// export async function finalizeReportCardDetails(
//   scope: VerifiedAcademicScope,
//   studentId: string,
//   actorUserId: string,
//   input: { academicSessionId?: string; termId?: string },
// ) {
//   try {
//     const context = await resolvePeriod(scope, input);
//     assertAcademicContextWritable(context, { requireTerm: true });
//     return await finalizeReportCardDetailsRepository(scope, context, studentId, actorUserId);
//   } catch (error) {
//     if (error instanceof AcademicContextError) {
//       throw new ReportCardsServiceError(error.message, error.statusCode);
//     }
//     translateError(error);
//   }
// }
import {
  AcademicContextError,
  assertAcademicContextWritable,
  resolveAcademicContext,
} from "../academics/academic-context/academic-context.service.js";
import {
  finalizeReportCardDetailsRepository,
  getClassReportCardsRepository,
  getStudentReportCardRepository,
  ReportCardsRepositoryError,
  saveReportCardDetailsRepository,
} from "./report-cards.respository.js";
import type {
  ClassReportExportQueryInput,
  ReportCardQueryInput,
  UpdateReportCardDetailsInput,
} from "./report-cards.schema.js";
import type {
  ReportCardExportResult,
  StudentReportCard,
  VerifiedAcademicScope,
  ReportCardAudience,
} from "./report-cards.types.js";

export class ReportCardsServiceError extends Error {
  constructor(
    message: string,
    public readonly statusCode = 400,
    public readonly code?: string,
    public readonly details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = "ReportCardsServiceError";
  }
}

function translateError(error: unknown): never {
  if (error instanceof ReportCardsRepositoryError) {
    throw new ReportCardsServiceError(
      error.message,
      error.statusCode,
      error.code,
      error.details,
    );
  }
  throw error;
}

async function resolvePeriod(
  scope: VerifiedAcademicScope,
  input: { academicSessionId?: string; termId?: string },
) {
  return resolveAcademicContext({
    schoolId: scope.schoolId,
    ...(scope.campusId ? { campusId: scope.campusId } : {}),
    ...(input.academicSessionId ? { academicSessionId: input.academicSessionId } : {}),
    ...(input.termId ? { termId: input.termId } : {}),
    requireTerm: true,
  });
}

export async function getStudentReportCard(
  scope: VerifiedAcademicScope,
  studentId: string,
  input: ReportCardQueryInput,
  audience: ReportCardAudience = "STAFF",
): Promise<StudentReportCard> {
  try {
    const context = await resolvePeriod(scope, input);
    return await getStudentReportCardRepository(scope, context, studentId, audience);
  } catch (error) {
    if (error instanceof AcademicContextError) {
      throw new ReportCardsServiceError(error.message, error.statusCode);
    }
    translateError(error);
  }
}

export async function getClassReportCards(
  scope: VerifiedAcademicScope,
  classId: string,
  input: ClassReportExportQueryInput,
): Promise<ReportCardExportResult> {
  try {
    const context = await resolvePeriod(scope, input);
    return await getClassReportCardsRepository(scope, context, { ...input, classId });
  } catch (error) {
    if (error instanceof AcademicContextError) {
      throw new ReportCardsServiceError(error.message, error.statusCode);
    }
    translateError(error);
  }
}

export async function saveReportCardDetails(
  scope: VerifiedAcademicScope,
  studentId: string,
  actorUserId: string,
  input: UpdateReportCardDetailsInput & { academicSessionId?: string; termId?: string },
) {
  try {
    const context = await resolvePeriod(scope, input);
    assertAcademicContextWritable(context, { requireTerm: true });
    return await saveReportCardDetailsRepository(scope, context, studentId, actorUserId, input);
  } catch (error) {
    if (error instanceof AcademicContextError) {
      throw new ReportCardsServiceError(error.message, error.statusCode);
    }
    translateError(error);
  }
}

export async function finalizeReportCardDetails(
  scope: VerifiedAcademicScope,
  studentId: string,
  actorUserId: string,
  input: { academicSessionId?: string; termId?: string },
) {
  try {
    const context = await resolvePeriod(scope, input);
    assertAcademicContextWritable(context, { requireTerm: true });
    return await finalizeReportCardDetailsRepository(scope, context, studentId, actorUserId);
  } catch (error) {
    if (error instanceof AcademicContextError) {
      throw new ReportCardsServiceError(error.message, error.statusCode);
    }
    translateError(error);
  }
}
