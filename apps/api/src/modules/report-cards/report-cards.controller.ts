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

import { buildStudentReportCardPdf } from "./report-cards.pdf.js";
import type { VerifiedAcademicScope } from "./report-cards.types.js";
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
  auth?: { userId?: string };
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

        const data = await service.getStudentReportCard(
          scope,
          studentId,
          parsed.data,
        );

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

        const parsed = reportCardQuerySchema.safeParse(req.query);
        if (!parsed.success) {
          return res.status(400).json({
            success: false,
            message: "Invalid report-card filters.",
            errors: parsed.error.flatten(),
          });
        }

        const scope = await resolveVerifiedScope(req, parsed.data.campusId);
        const report = await service.getStudentReportCard(
          scope,
          studentId,
          parsed.data,
        );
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

        const pdf = await buildStudentReportCardPdf(report, logo, studentPhoto);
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
