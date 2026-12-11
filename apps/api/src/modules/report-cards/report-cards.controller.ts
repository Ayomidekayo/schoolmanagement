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
import { buildClassReportCsv } from "./report-cards.exporter.js";

export type VerifiedAcademicScopeResolver = (
  req: Request,
  requestedCampusId?: string,
) => Promise<VerifiedAcademicScope>;

export type SchoolLogoResolver = (
  schoolId: string,
  storedLogoReference: string | null,
) => Promise<Buffer | null>;

type AuthenticatedRequest = Request & {
  auth?: { userId?: string };
};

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
    return res.status(statusCode).json({
      success: false,
      message: error instanceof ZodError ? "Validation failed." : error.message,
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
) {
  return {
    async getStudentReportCard(req: Request, res: Response, next: NextFunction) {
      try {
        if (!req.auth) return res.status(401).json({ success: false, message: "Authentication required." });
        const path = reportCardStudentPathSchema.safeParse({ studentId: req.params.studentId });
        if (!path.success) return res.status(400).json({ success: false, message: "Invalid student ID." });
        const parsed = reportCardQuerySchema.safeParse(req.query);
        if (!parsed.success) {
          return res.status(400).json({ success: false, message: "Invalid report-card filters.", errors: parsed.error.flatten() });
        }
        const scope = await resolveVerifiedScope(req, parsed.data.campusId);
        const data = await service.getStudentReportCard(scope, req.params.studentId!, parsed.data);
        return res.status(200).json({ success: true, message: "Published report card retrieved successfully.", data });
      } catch (error) {
        return handleError(error, res, next);
      }
    },

    async downloadStudentPdf(req: Request, res: Response, next: NextFunction) {
      try {
        if (!req.auth) return res.status(401).json({ success: false, message: "Authentication required." });
        const path = reportCardStudentPathSchema.safeParse({ studentId: req.params.studentId });
        if (!path.success) return res.status(400).json({ success: false, message: "Invalid student ID." });
        const parsed = reportCardQuerySchema.safeParse(req.query);
        if (!parsed.success) {
          return res.status(400).json({ success: false, message: "Invalid report-card filters.", errors: parsed.error.flatten() });
        }
        const scope = await resolveVerifiedScope(req, parsed.data.campusId);
        const report = await service.getStudentReportCard(scope, req.params.studentId!, parsed.data);
        const logo = resolveSchoolLogo
          ? await resolveSchoolLogo(scope.schoolId, report.school.logoUrl)
          : null;
        const pdf = await buildStudentReportCardPdf(report, logo);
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
        if (!req.auth) return res.status(401).json({ success: false, message: "Authentication required." });
        const path = reportCardClassPathSchema.safeParse({ classId: req.params.classId });
        if (!path.success) return res.status(400).json({ success: false, message: "Invalid class ID." });
        const parsed = classReportExportQuerySchema.safeParse(req.query);
        if (!parsed.success) {
          return res.status(400).json({ success: false, message: "Invalid class export filters.", errors: parsed.error.flatten() });
        }
        const scope = await resolveVerifiedScope(req, parsed.data.campusId);
        const result = await service.getClassReportCards(scope, req.params.classId!, parsed.data);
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
        if (!req.auth) return res.status(401).json({ success: false, message: "Authentication required." });
        const path = reportCardClassPathSchema.safeParse({ classId: req.params.classId });
        if (!path.success) return res.status(400).json({ success: false, message: "Invalid class ID." });
        const parsed = classReportExportQuerySchema.safeParse(req.query);
        if (!parsed.success) {
          return res.status(400).json({ success: false, message: "Invalid class export filters.", errors: parsed.error.flatten() });
        }
        const scope = await resolveVerifiedScope(req, parsed.data.campusId);
        const result = await service.getClassReportCards(scope, req.params.classId!, parsed.data);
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
        if (!req.auth) return res.status(401).json({ success: false, message: "Authentication required." });
        const path = reportCardStudentPathSchema.safeParse({ studentId: req.params.studentId });
        if (!path.success) return res.status(400).json({ success: false, message: "Invalid student ID." });
        const userId = actorUserId(req);
        if (!userId) return res.status(401).json({ success: false, message: "Authenticated user ID is missing." });
        const parsed = updateReportCardDetailsSchema.safeParse(req.body);
        if (!parsed.success) {
          return res.status(400).json({ success: false, message: "Invalid report-card details.", errors: parsed.error.flatten() });
        }
        const query = reportCardQuerySchema.safeParse(req.query);
        if (!query.success) {
          return res.status(400).json({ success: false, message: "Invalid academic-period filters.", errors: query.error.flatten() });
        }
        const scope = await resolveVerifiedScope(req, query.data.campusId);
        const data = await service.saveReportCardDetails(scope, req.params.studentId!, userId, {
          ...parsed.data,
          ...(query.data.academicSessionId ? { academicSessionId: query.data.academicSessionId } : {}),
          ...(query.data.termId ? { termId: query.data.termId } : {}),
        });
        return res.status(200).json({ success: true, message: "Report-card details saved successfully.", data });
      } catch (error) {
        return handleError(error, res, next);
      }
    },

    async finalizeDetails(req: Request, res: Response, next: NextFunction) {
      try {
        if (!req.auth) return res.status(401).json({ success: false, message: "Authentication required." });
        const path = reportCardStudentPathSchema.safeParse({ studentId: req.params.studentId });
        if (!path.success) return res.status(400).json({ success: false, message: "Invalid student ID." });
        const userId = actorUserId(req);
        if (!userId) return res.status(401).json({ success: false, message: "Authenticated user ID is missing." });
        const parsed = reportCardQuerySchema.safeParse(req.query);
        if (!parsed.success) {
          return res.status(400).json({ success: false, message: "Invalid report-card filters.", errors: parsed.error.flatten() });
        }
        const scope = await resolveVerifiedScope(req, parsed.data.campusId);
        const data = await service.finalizeReportCardDetails(scope, req.params.studentId!, userId, parsed.data);
        return res.status(200).json({ success: true, message: "Report-card details finalized successfully.", data });
      } catch (error) {
        return handleError(error, res, next);
      }
    },
  };
}
