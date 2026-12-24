// import type { NextFunction, Request, Response } from "express";
// import { Buffer } from "node:buffer";
// import { ZodError } from "zod";

// import {
//   classReportExportQuerySchema,
//   reportCardClassPathSchema,
//   reportCardQuerySchema,
//   reportCardStudentPathSchema,
//   updateReportCardDetailsSchema,
// } from "./report-cards.schema.js";

// import {
//   buildStudentReportCardPdf,
//   type ReportCardPdfOptions,
// } from "./report-cards.pdf.js";
// import type { VerifiedAcademicScope } from "./report-cards.types.js";
// import { ReportCardsServiceError } from "./report-cards.services.js";
// import { AcademicContextError } from "../academics/academic-context/academic-context.service.js";

// import * as service from "./report-cards.services.js";
// import {
//   buildClassReportCsv,
//   buildClassReportWorkbook,
// } from "./report-cards.exporter.js";

// export type VerifiedAcademicScopeResolver = (
//   req: Request,
//   requestedCampusId?: string,
// ) => Promise<VerifiedAcademicScope>;

// export type SchoolLogoResolver = (
//   schoolId: string,
//   storedLogoReference: string | null,
// ) => Promise<Buffer | null>;

// /** Resolve a student image from the school-owned private media store.
//  * Do not fetch arbitrary profilePhotoUrl values directly from the network.
//  */
// export type StudentPhotoResolver = (
//   schoolId: string,
//   storedPhotoReference: string | null,
//   studentId: string,
// ) => Promise<Buffer | null>;

// type AuthenticatedRequest = Request & {
//   auth?: { userId?: string };
// };


// /** Express 5 / newer @types/express can type route params as string | string[].
//  * Accept exactly one non-empty segment before passing it to Zod or services.
//  */
// function getSingleRouteParam(req: Request, key: string): string | null {
//   const value = req.params[key];
//   return typeof value === "string" && value.trim() ? value.trim() : null;
// }

// function actorUserId(req: Request): string | null {
//   return (req as AuthenticatedRequest).auth?.userId?.trim() || null;
// }

// function handleError(error: unknown, res: Response, next: NextFunction) {
//   if (
//     error instanceof ZodError ||
//     error instanceof ReportCardsServiceError ||
//     error instanceof AcademicContextError
//   ) {
//     const statusCode = error instanceof ZodError ? 400 : error.statusCode;

//     if (error instanceof ReportCardsServiceError) {
//       console.warn("[REPORT_CARDS][REQUEST_FAILED]", {
//         statusCode: error.statusCode,
//         code: error.code ?? null,
//         message: error.message,
//         details: error.details ?? null,
//       });
//     }

//     return res.status(statusCode).json({
//       success: false,
//       message: error instanceof ZodError ? "Validation failed." : error.message,
//       ...(error instanceof ReportCardsServiceError && error.code
//         ? { code: error.code }
//         : {}),
//       ...(error instanceof ReportCardsServiceError && error.details
//         ? { details: error.details }
//         : {}),
//       ...(error instanceof ZodError ? { errors: error.flatten() } : {}),
//     });
//   }

//   return next(error);
// }


// function readSingleQueryString(req: Request, key: string): string | undefined {
//   const value = req.query[key];
//   return typeof value === "string" ? value.trim() : undefined;
// }

// function parseReportCardPdfOptions(
//   req: Request,
// ): { success: true; data: ReportCardPdfOptions } | { success: false; message: string } {
//   const paperSize = (readSingleQueryString(req, "paperSize") || "A4").toUpperCase();
//   const orientation = (readSingleQueryString(req, "orientation") || "portrait").toLowerCase();
//   const layout = (readSingleQueryString(req, "layout") || "standard").toLowerCase();
//   const fitToPageValue = (readSingleQueryString(req, "fitToPage") || "true").toLowerCase();

//   if (!["A4", "A5", "LETTER"].includes(paperSize)) {
//     return { success: false, message: "paperSize must be A4, A5, or LETTER." };
//   }
//   if (!["portrait", "landscape"].includes(orientation)) {
//     return { success: false, message: "orientation must be portrait or landscape." };
//   }
//   if (!["standard", "compact"].includes(layout)) {
//     return { success: false, message: "layout must be standard or compact." };
//   }
//   if (!["true", "false"].includes(fitToPageValue)) {
//     return { success: false, message: "fitToPage must be true or false." };
//   }

//   return {
//     success: true,
//     data: {
//       paperSize: paperSize as ReportCardPdfOptions["paperSize"],
//       orientation: orientation as ReportCardPdfOptions["orientation"],
//       layout: layout as ReportCardPdfOptions["layout"],
//       fitToPage: fitToPageValue === "true",
//     },
//   };
// }

// function reportCardFiltersFromQuery(req: Request): Record<string, unknown> {
//   const query: Record<string, unknown> = { ...req.query };
//   delete query.paperSize;
//   delete query.orientation;
//   delete query.layout;
//   delete query.fitToPage;
//   return query;
// }

// function safeFilePart(value: string): string {
//   return value
//     .normalize("NFKD")
//     .replace(/[^a-zA-Z0-9_-]+/g, "-")
//     .replace(/^-+|-+$/g, "")
//     .slice(0, 80) || "report";
// }

// export function createReportCardsController(
//   resolveVerifiedScope: VerifiedAcademicScopeResolver,
//   resolveSchoolLogo?: SchoolLogoResolver,
//   resolveStudentPhoto?: StudentPhotoResolver,
// ) {
//   return {
//     async getStudentReportCard(req: Request, res: Response, next: NextFunction) {
//       try {
//         if (!req.auth) {
//           return res.status(401).json({ success: false, message: "Authentication required." });
//         }

//         const studentId = getSingleRouteParam(req, "studentId");
//         const path = reportCardStudentPathSchema.safeParse({ studentId });
//         if (!studentId || !path.success) {
//           return res.status(400).json({ success: false, message: "Invalid student ID." });
//         }

//         const parsed = reportCardQuerySchema.safeParse(req.query);
//         if (!parsed.success) {
//           return res.status(400).json({
//             success: false,
//             message: "Invalid report-card filters.",
//             errors: parsed.error.flatten(),
//           });
//         }

//         const scope = await resolveVerifiedScope(req, parsed.data.campusId);

//         console.info("[REPORT_CARDS][REQUEST]", {
//           userId: (req as AuthenticatedRequest).auth?.userId ?? null,
//           studentId,
//           schoolId: scope.schoolId,
//           campusId: scope.campusId ?? null,
//           academicSessionId: parsed.data.academicSessionId ?? null,
//           termId: parsed.data.termId ?? null,
//         });

//         const data = await service.getStudentReportCard(
//           scope,
//           studentId,
//           parsed.data,
//         );

//         return res.status(200).json({
//           success: true,
//           message: "Report card retrieved successfully.",
//           data,
//         });
//       } catch (error) {
//         return handleError(error, res, next);
//       }
//     },

//     async downloadStudentPdf(req: Request, res: Response, next: NextFunction) {
//       try {
//         if (!req.auth) {
//           return res.status(401).json({ success: false, message: "Authentication required." });
//         }

//         const studentId = getSingleRouteParam(req, "studentId");
//         const path = reportCardStudentPathSchema.safeParse({ studentId });
//         if (!studentId || !path.success) {
//           return res.status(400).json({ success: false, message: "Invalid student ID." });
//         }

//         const pdfOptions = parseReportCardPdfOptions(req);
//         if (!pdfOptions.success) {
//           return res.status(400).json({ success: false, message: pdfOptions.message });
//         }

//         const parsed = reportCardQuerySchema.safeParse(reportCardFiltersFromQuery(req));
//         if (!parsed.success) {
//           return res.status(400).json({
//             success: false,
//             message: "Invalid report-card filters.",
//             errors: parsed.error.flatten(),
//           });
//         }

//         const scope = await resolveVerifiedScope(req, parsed.data.campusId);
//         const report = await service.getStudentReportCard(
//           scope,
//           studentId,
//           parsed.data,
//         );
//         const [logo, studentPhoto] = await Promise.all([
//           resolveSchoolLogo
//             ? resolveSchoolLogo(scope.schoolId, report.school.logoUrl)
//             : Promise.resolve(null),
//           resolveStudentPhoto
//             ? resolveStudentPhoto(
//                 scope.schoolId,
//                 report.student.profilePhotoKey ?? report.student.profilePhotoUrl,
//                 report.student.id,
//               )
//             : Promise.resolve(null),
//         ]);
//         console.info("[REPORT_CARDS][PDF_MEDIA]", {
//           schoolId: scope.schoolId,
//           studentId: report.student.id,
//           schoolLogoLoaded: Boolean(logo),
//           studentPhotoLoaded: Boolean(studentPhoto),
//         });

//         const pdf = await buildStudentReportCardPdf(report, logo, studentPhoto, pdfOptions.data);
//         const filename = `${safeFilePart(report.student.admissionNumber)}-${safeFilePart(report.term.name)}-report-card.pdf`;

//         res.setHeader("Content-Type", "application/pdf");
//         res.setHeader("Content-Length", String(pdf.byteLength));
//         res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
//         res.setHeader("Cache-Control", "private, no-store");
//         return res.status(200).send(pdf);
//       } catch (error) {
//         return handleError(error, res, next);
//       }
//     },

//     async exportClassXlsx(req: Request, res: Response, next: NextFunction) {
//       try {
//         if (!req.auth) {
//           return res.status(401).json({ success: false, message: "Authentication required." });
//         }

//         const classId = getSingleRouteParam(req, "classId");
//         const path = reportCardClassPathSchema.safeParse({ classId });
//         if (!classId || !path.success) {
//           return res.status(400).json({ success: false, message: "Invalid class ID." });
//         }

//         const parsed = classReportExportQuerySchema.safeParse(req.query);
//         if (!parsed.success) {
//           return res.status(400).json({
//             success: false,
//             message: "Invalid class export filters.",
//             errors: parsed.error.flatten(),
//           });
//         }

//         const scope = await resolveVerifiedScope(req, parsed.data.campusId);
//         const result = await service.getClassReportCards(
//           scope,
//           classId,
//           parsed.data,
//         );
//         const workbook = await buildClassReportWorkbook(result);
//         const filename = `${safeFilePart(result.class.code || result.class.name)}-${safeFilePart(result.term.name)}-results.xlsx`;

//         res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
//         res.setHeader("Content-Length", String(workbook.byteLength));
//         res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
//         res.setHeader("Cache-Control", "private, no-store");
//         return res.status(200).send(workbook);
//       } catch (error) {
//         return handleError(error, res, next);
//       }
//     },

//     async exportClassCsv(req: Request, res: Response, next: NextFunction) {
//       try {
//         if (!req.auth) {
//           return res.status(401).json({ success: false, message: "Authentication required." });
//         }

//         const classId = getSingleRouteParam(req, "classId");
//         const path = reportCardClassPathSchema.safeParse({ classId });
//         if (!classId || !path.success) {
//           return res.status(400).json({ success: false, message: "Invalid class ID." });
//         }

//         const parsed = classReportExportQuerySchema.safeParse(req.query);
//         if (!parsed.success) {
//           return res.status(400).json({
//             success: false,
//             message: "Invalid class export filters.",
//             errors: parsed.error.flatten(),
//           });
//         }

//         const scope = await resolveVerifiedScope(req, parsed.data.campusId);
//         const result = await service.getClassReportCards(
//           scope,
//           classId,
//           parsed.data,
//         );
//         const csv = buildClassReportCsv(result);
//         const filename = `${safeFilePart(result.class.code || result.class.name)}-${safeFilePart(result.term.name)}-results.csv`;

//         res.setHeader("Content-Type", "text/csv; charset=utf-8");
//         res.setHeader("Content-Length", String(csv.byteLength));
//         res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
//         res.setHeader("Cache-Control", "private, no-store");
//         return res.status(200).send(csv);
//       } catch (error) {
//         return handleError(error, res, next);
//       }
//     },

//     async updateDetails(req: Request, res: Response, next: NextFunction) {
//       try {
//         if (!req.auth) {
//           return res.status(401).json({ success: false, message: "Authentication required." });
//         }

//         const studentId = getSingleRouteParam(req, "studentId");
//         const path = reportCardStudentPathSchema.safeParse({ studentId });
//         if (!studentId || !path.success) {
//           return res.status(400).json({ success: false, message: "Invalid student ID." });
//         }

//         const userId = actorUserId(req);
//         if (!userId) {
//           return res.status(401).json({
//             success: false,
//             message: "Authenticated user ID is missing.",
//           });
//         }

//         const parsed = updateReportCardDetailsSchema.safeParse(req.body);
//         if (!parsed.success) {
//           return res.status(400).json({
//             success: false,
//             message: "Invalid report-card details.",
//             errors: parsed.error.flatten(),
//           });
//         }

//         const query = reportCardQuerySchema.safeParse(req.query);
//         if (!query.success) {
//           return res.status(400).json({
//             success: false,
//             message: "Invalid academic-period filters.",
//             errors: query.error.flatten(),
//           });
//         }

//         const scope = await resolveVerifiedScope(req, query.data.campusId);
//         const data = await service.saveReportCardDetails(
//           scope,
//           studentId,
//           userId,
//           {
//             ...parsed.data,
//             ...(query.data.academicSessionId
//               ? { academicSessionId: query.data.academicSessionId }
//               : {}),
//             ...(query.data.termId ? { termId: query.data.termId } : {}),
//           },
//         );

//         return res.status(200).json({
//           success: true,
//           message: "Report-card details saved successfully.",
//           data,
//         });
//       } catch (error) {
//         return handleError(error, res, next);
//       }
//     },

//     async finalizeDetails(req: Request, res: Response, next: NextFunction) {
//       try {
//         if (!req.auth) {
//           return res.status(401).json({ success: false, message: "Authentication required." });
//         }

//         const studentId = getSingleRouteParam(req, "studentId");
//         const path = reportCardStudentPathSchema.safeParse({ studentId });
//         if (!studentId || !path.success) {
//           return res.status(400).json({ success: false, message: "Invalid student ID." });
//         }

//         const userId = actorUserId(req);
//         if (!userId) {
//           return res.status(401).json({
//             success: false,
//             message: "Authenticated user ID is missing.",
//           });
//         }

//         const parsed = reportCardQuerySchema.safeParse(req.query);
//         if (!parsed.success) {
//           return res.status(400).json({
//             success: false,
//             message: "Invalid report-card filters.",
//             errors: parsed.error.flatten(),
//           });
//         }

//         const scope = await resolveVerifiedScope(req, parsed.data.campusId);
//         const data = await service.finalizeReportCardDetails(
//           scope,
//           studentId,
//           userId,
//           parsed.data,
//         );

//         return res.status(200).json({
//           success: true,
//           message: "Report-card details finalized successfully.",
//           data,
//         });
//       } catch (error) {
//         return handleError(error, res, next);
//       }
//     },
//   };
// }
import type { NextFunction, Request, Response } from "express";
import { Buffer } from "node:buffer";
import { ZodError } from "zod";

import {
  classReportExportQuerySchema,
  reportCardClassPathSchema,
  reportCardQuerySchema,
  reportCardStudentPathSchema,
  updateReportCardDetailsSchema,
} from "./report-cards.schema.js";

import {
  buildStudentReportCardPdf,
  type ReportCardPdfOptions,
} from "./report-cards.pdf.js";
import type { VerifiedAcademicScope } from "./report-cards.types.js";
import { DEFAULT_REPORT_CARD_VISIBILITY } from "./report-cards.types.js";
import { ReportCardsServiceError } from "./report-cards.services.js";
import { AcademicContextError } from "../academics/academic-context/academic-context.service.js";

import * as service from "./report-cards.services.js";
import {
  buildClassReportCsv,
  buildClassReportWorkbook,
} from "./report-cards.exporter.js";

export type VerifiedAcademicScopeResolver = (
  req: Request,
  requestedCampusId?: string,
) => Promise<VerifiedAcademicScope>;

export type SchoolLogoResolver = (
  schoolId: string,
  storedLogoReference: string | null,
) => Promise<Buffer | null>;

/** Resolve a student image from the school-owned private media store.
 * Do not fetch arbitrary profilePhotoUrl values directly from the network.
 */
export type StudentPhotoResolver = (
  schoolId: string,
  storedPhotoReference: string | null,
  studentId: string,
) => Promise<Buffer | null>;

type AuthenticatedRequest = Request & {
  auth?: { userId?: string; roles?: string[] };
};


/** Express 5 / newer @types/express can type route params as string | string[].
 * Accept exactly one non-empty segment before passing it to Zod or services.
 */
function getSingleRouteParam(req: Request, key: string): string | null {
  const value = req.params[key];
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function actorUserId(req: Request): string | null {
  return (req as AuthenticatedRequest).auth?.userId?.trim() || null;
}

function reportCardAudience(req: Request): "STAFF" | "PARENT" | "STUDENT" {
  const roles = ((req as AuthenticatedRequest).auth?.roles ?? [])
    .map((role) => role.trim().toUpperCase());
  const staffRoles = new Set([
    "SCHOOL_OWNER",
    "SCHOOL_ADMIN",
    "TEACHER",
    "PRINCIPAL",
    "VICE_PRINCIPAL",
    "SCHOOL_PRINCIPAL",
    "SCHOOL_STAFF",
    "STAFF",
    "FORM_TEACHER",
    "SUBJECT_TEACHER",
    "HEAD_TEACHER",
    "TEACHING_STAFF",
    "ACADEMIC_COORDINATOR",
    "ACADEMIC_HEAD",
    "EXAM_OFFICER",
    "BURSAR",
    "REGISTRAR",
  ]);
  if (roles.some((role) => staffRoles.has(role))) return "STAFF";
  if (roles.some((role) => ["STUDENT", "SCHOOL_STUDENT", "LEARNER"].includes(role))) return "STUDENT";
  if (roles.some((role) => ["PARENT", "GUARDIAN", "SCHOOL_PARENT", "PARENT_GUARDIAN", "STUDENT_GUARDIAN"].includes(role))) {
    return "PARENT";
  }
  // Fail closed: unrecognised roles receive the public report-card projection.
  // Staff roles must be explicit in the authenticated school membership.
  return "PARENT";
}

function applyPublicationVisibility<T extends {
  visibility: import("./report-cards.types.js").ReportCardVisibility;
  overall: {
    position: number | null;
    classPosition: number | null;
    sectionPosition: number | null;
    passedSubjects: number | null;
    failedSubjects: number | null;
    isPassing: boolean | null;
  };
  subjects: Array<{
    position: number | null;
    isPassing: boolean | null;
  }>;
}>(report: T, audience: "STAFF" | "PARENT" | "STUDENT"): T {
  if (audience === "STAFF") return report;
  const visibility = report.visibility;
  const visibleOverallPosition = visibility.showClassPosition
    ? report.overall.classPosition
    : visibility.showSectionPosition
      ? report.overall.sectionPosition
      : null;

  return {
    ...report,
    overall: {
      ...report.overall,
      position: visibleOverallPosition,
      classPosition: visibility.showClassPosition ? report.overall.classPosition : null,
      sectionPosition: visibility.showSectionPosition ? report.overall.sectionPosition : null,
      passedSubjects: visibility.showPassedSubjectCount ? report.overall.passedSubjects : null,
      failedSubjects: visibility.showFailedSubjectCount ? report.overall.failedSubjects : null,
      isPassing: visibility.showOverallPassFail ? report.overall.isPassing : null,
    },
    subjects: report.subjects.map((subject) => ({
      ...subject,
      position: visibility.showSubjectPosition ? subject.position : null,
      isPassing: visibility.showSubjectPassFail ? subject.isPassing : null,
    })),
    details: (report as T & { details?: { status?: string } | null }).details?.status === "FINALIZED"
      ? (report as T & { details?: unknown }).details
      : null,
  } as T;
}

function handleError(error: unknown, res: Response, next: NextFunction) {
  if (
    error instanceof ZodError ||
    error instanceof ReportCardsServiceError ||
    error instanceof AcademicContextError
  ) {
    const statusCode = error instanceof ZodError ? 400 : error.statusCode;

    if (error instanceof ReportCardsServiceError) {
      console.warn("[REPORT_CARDS][REQUEST_FAILED]", {
        statusCode: error.statusCode,
        code: error.code ?? null,
        message: error.message,
        details: error.details ?? null,
      });
    }

    return res.status(statusCode).json({
      success: false,
      message: error instanceof ZodError ? "Validation failed." : error.message,
      ...(error instanceof ReportCardsServiceError && error.code
        ? { code: error.code }
        : {}),
      ...(error instanceof ReportCardsServiceError && error.details
        ? { details: error.details }
        : {}),
      ...(error instanceof ZodError ? { errors: error.flatten() } : {}),
    });
  }

  return next(error);
}


function readSingleQueryString(req: Request, key: string): string | undefined {
  const value = req.query[key];
  return typeof value === "string" ? value.trim() : undefined;
}

function parseReportCardPdfOptions(
  req: Request,
): { success: true; data: ReportCardPdfOptions } | { success: false; message: string } {
  const paperSize = (readSingleQueryString(req, "paperSize") || "A4").toUpperCase();
  const orientation = (readSingleQueryString(req, "orientation") || "portrait").toLowerCase();
  const layout = (readSingleQueryString(req, "layout") || "standard").toLowerCase();
  const fitToPageValue = (readSingleQueryString(req, "fitToPage") || "true").toLowerCase();

  if (!["A4", "A5", "LETTER"].includes(paperSize)) {
    return { success: false, message: "paperSize must be A4, A5, or LETTER." };
  }
  if (!["portrait", "landscape"].includes(orientation)) {
    return { success: false, message: "orientation must be portrait or landscape." };
  }
  if (!["standard", "compact"].includes(layout)) {
    return { success: false, message: "layout must be standard or compact." };
  }
  if (!["true", "false"].includes(fitToPageValue)) {
    return { success: false, message: "fitToPage must be true or false." };
  }

  return {
    success: true,
    data: {
      paperSize: paperSize as ReportCardPdfOptions["paperSize"],
      orientation: orientation as ReportCardPdfOptions["orientation"],
      layout: layout as ReportCardPdfOptions["layout"],
      fitToPage: fitToPageValue === "true",
    },
  };
}

function reportCardFiltersFromQuery(req: Request): Record<string, unknown> {
  const query: Record<string, unknown> = { ...req.query };
  delete query.paperSize;
  delete query.orientation;
  delete query.layout;
  delete query.fitToPage;
  delete query.previewAudience;
  return query;
}

function safeFilePart(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[^a-zA-Z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || "report";
}

export function createReportCardsController(
  resolveVerifiedScope: VerifiedAcademicScopeResolver,
  resolveSchoolLogo?: SchoolLogoResolver,
  resolveStudentPhoto?: StudentPhotoResolver,
) {
  return {
    async getStudentReportCard(req: Request, res: Response, next: NextFunction) {
      try {
        if (!req.auth) {
          return res.status(401).json({ success: false, message: "Authentication required." });
        }

        const studentId = getSingleRouteParam(req, "studentId");
        const path = reportCardStudentPathSchema.safeParse({ studentId });
        if (!studentId || !path.success) {
          return res.status(400).json({ success: false, message: "Invalid student ID." });
        }

        const parsed = reportCardQuerySchema.safeParse(req.query);
        if (!parsed.success) {
          return res.status(400).json({
            success: false,
            message: "Invalid report-card filters.",
            errors: parsed.error.flatten(),
          });
        }

        const scope = await resolveVerifiedScope(req, parsed.data.campusId);

        console.info("[REPORT_CARDS][REQUEST]", {
          userId: (req as AuthenticatedRequest).auth?.userId ?? null,
          studentId,
          schoolId: scope.schoolId,
          campusId: scope.campusId ?? null,
          academicSessionId: parsed.data.academicSessionId ?? null,
          termId: parsed.data.termId ?? null,
        });

        const audience = reportCardAudience(req);
        const report = await service.getStudentReportCard(
          scope,
          studentId,
          parsed.data,
          audience,
        );
        const data = applyPublicationVisibility(report, audience);

        return res.status(200).json({
          success: true,
          message: "Report card retrieved successfully.",
          data,
        });
      } catch (error) {
        return handleError(error, res, next);
      }
    },

    async downloadStudentPdf(req: Request, res: Response, next: NextFunction) {
      try {
        if (!req.auth) {
          return res.status(401).json({ success: false, message: "Authentication required." });
        }

        const studentId = getSingleRouteParam(req, "studentId");
        const path = reportCardStudentPathSchema.safeParse({ studentId });
        if (!studentId || !path.success) {
          return res.status(400).json({ success: false, message: "Invalid student ID." });
        }

        const pdfOptions = parseReportCardPdfOptions(req);
        if (!pdfOptions.success) {
          return res.status(400).json({ success: false, message: pdfOptions.message });
        }

        const parsed = reportCardQuerySchema.safeParse(reportCardFiltersFromQuery(req));
        if (!parsed.success) {
          return res.status(400).json({
            success: false,
            message: "Invalid report-card filters.",
            errors: parsed.error.flatten(),
          });
        }

        const scope = await resolveVerifiedScope(req, parsed.data.campusId);
        const audience = reportCardAudience(req);
        const fullReport = await service.getStudentReportCard(
          scope,
          studentId,
          parsed.data,
          audience,
        );
        const requestedPreviewAudience = readSingleQueryString(req, "previewAudience")?.toUpperCase();
        const effectiveAudience = audience === "STAFF" && requestedPreviewAudience === "FAMILY"
          ? "PARENT"
          : audience;
        const visibilityFilteredReport = applyPublicationVisibility(fullReport, effectiveAudience);
        const report = audience === "STAFF" && effectiveAudience === "STAFF"
          ? { ...visibilityFilteredReport, visibility: { ...DEFAULT_REPORT_CARD_VISIBILITY } }
          : visibilityFilteredReport;
        const [logo, studentPhoto] = await Promise.all([
          resolveSchoolLogo
            ? resolveSchoolLogo(scope.schoolId, report.school.logoUrl)
            : Promise.resolve(null),
          resolveStudentPhoto
            ? resolveStudentPhoto(
                scope.schoolId,
                report.student.profilePhotoKey ?? report.student.profilePhotoUrl,
                report.student.id,
              )
            : Promise.resolve(null),
        ]);
        console.info("[REPORT_CARDS][PDF_MEDIA]", {
          schoolId: scope.schoolId,
          studentId: report.student.id,
          schoolLogoLoaded: Boolean(logo),
          studentPhotoLoaded: Boolean(studentPhoto),
        });

        const pdf = await buildStudentReportCardPdf(report, logo, studentPhoto, pdfOptions.data);
        const filename = `${safeFilePart(report.student.admissionNumber)}-${safeFilePart(report.term.name)}-report-card.pdf`;

        res.setHeader("Content-Type", "application/pdf");
        res.setHeader("Content-Length", String(pdf.byteLength));
        res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
        res.setHeader("Cache-Control", "private, no-store");
        return res.status(200).send(pdf);
      } catch (error) {
        return handleError(error, res, next);
      }
    },

    async exportClassXlsx(req: Request, res: Response, next: NextFunction) {
      try {
        if (!req.auth) {
          return res.status(401).json({ success: false, message: "Authentication required." });
        }

        const classId = getSingleRouteParam(req, "classId");
        const path = reportCardClassPathSchema.safeParse({ classId });
        if (!classId || !path.success) {
          return res.status(400).json({ success: false, message: "Invalid class ID." });
        }

        const parsed = classReportExportQuerySchema.safeParse(req.query);
        if (!parsed.success) {
          return res.status(400).json({
            success: false,
            message: "Invalid class export filters.",
            errors: parsed.error.flatten(),
          });
        }

        const scope = await resolveVerifiedScope(req, parsed.data.campusId);
        const result = await service.getClassReportCards(
          scope,
          classId,
          parsed.data,
        );
        const workbook = await buildClassReportWorkbook(result);
        const filename = `${safeFilePart(result.class.code || result.class.name)}-${safeFilePart(result.term.name)}-results.xlsx`;

        res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
        res.setHeader("Content-Length", String(workbook.byteLength));
        res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
        res.setHeader("Cache-Control", "private, no-store");
        return res.status(200).send(workbook);
      } catch (error) {
        return handleError(error, res, next);
      }
    },

    async exportClassCsv(req: Request, res: Response, next: NextFunction) {
      try {
        if (!req.auth) {
          return res.status(401).json({ success: false, message: "Authentication required." });
        }

        const classId = getSingleRouteParam(req, "classId");
        const path = reportCardClassPathSchema.safeParse({ classId });
        if (!classId || !path.success) {
          return res.status(400).json({ success: false, message: "Invalid class ID." });
        }

        const parsed = classReportExportQuerySchema.safeParse(req.query);
        if (!parsed.success) {
          return res.status(400).json({
            success: false,
            message: "Invalid class export filters.",
            errors: parsed.error.flatten(),
          });
        }

        const scope = await resolveVerifiedScope(req, parsed.data.campusId);
        const result = await service.getClassReportCards(
          scope,
          classId,
          parsed.data,
        );
        const csv = buildClassReportCsv(result);
        const filename = `${safeFilePart(result.class.code || result.class.name)}-${safeFilePart(result.term.name)}-results.csv`;

        res.setHeader("Content-Type", "text/csv; charset=utf-8");
        res.setHeader("Content-Length", String(csv.byteLength));
        res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
        res.setHeader("Cache-Control", "private, no-store");
        return res.status(200).send(csv);
      } catch (error) {
        return handleError(error, res, next);
      }
    },

    async updateDetails(req: Request, res: Response, next: NextFunction) {
      try {
        if (!req.auth) {
          return res.status(401).json({ success: false, message: "Authentication required." });
        }

        const studentId = getSingleRouteParam(req, "studentId");
        const path = reportCardStudentPathSchema.safeParse({ studentId });
        if (!studentId || !path.success) {
          return res.status(400).json({ success: false, message: "Invalid student ID." });
        }

        const userId = actorUserId(req);
        if (!userId) {
          return res.status(401).json({
            success: false,
            message: "Authenticated user ID is missing.",
          });
        }

        const parsed = updateReportCardDetailsSchema.safeParse(req.body);
        if (!parsed.success) {
          return res.status(400).json({
            success: false,
            message: "Invalid report-card details.",
            errors: parsed.error.flatten(),
          });
        }

        const query = reportCardQuerySchema.safeParse(req.query);
        if (!query.success) {
          return res.status(400).json({
            success: false,
            message: "Invalid academic-period filters.",
            errors: query.error.flatten(),
          });
        }

        const scope = await resolveVerifiedScope(req, query.data.campusId);
        const data = await service.saveReportCardDetails(
          scope,
          studentId,
          userId,
          {
            ...parsed.data,
            ...(query.data.academicSessionId
              ? { academicSessionId: query.data.academicSessionId }
              : {}),
            ...(query.data.termId ? { termId: query.data.termId } : {}),
          },
        );

        return res.status(200).json({
          success: true,
          message: "Report-card details saved successfully.",
          data,
        });
      } catch (error) {
        return handleError(error, res, next);
      }
    },

    async finalizeDetails(req: Request, res: Response, next: NextFunction) {
      try {
        if (!req.auth) {
          return res.status(401).json({ success: false, message: "Authentication required." });
        }

        const studentId = getSingleRouteParam(req, "studentId");
        const path = reportCardStudentPathSchema.safeParse({ studentId });
        if (!studentId || !path.success) {
          return res.status(400).json({ success: false, message: "Invalid student ID." });
        }

        const userId = actorUserId(req);
        if (!userId) {
          return res.status(401).json({
            success: false,
            message: "Authenticated user ID is missing.",
          });
        }

        const parsed = reportCardQuerySchema.safeParse(req.query);
        if (!parsed.success) {
          return res.status(400).json({
            success: false,
            message: "Invalid report-card filters.",
            errors: parsed.error.flatten(),
          });
        }

        const scope = await resolveVerifiedScope(req, parsed.data.campusId);
        const data = await service.finalizeReportCardDetails(
          scope,
          studentId,
          userId,
          parsed.data,
        );

        return res.status(200).json({
          success: true,
          message: "Report-card details finalized successfully.",
          data,
        });
      } catch (error) {
        return handleError(error, res, next);
      }
    },
  };
}
