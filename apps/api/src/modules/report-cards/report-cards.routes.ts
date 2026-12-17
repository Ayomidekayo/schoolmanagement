import { Router, type RequestHandler } from "express";
import {
  createReportCardsController,
  type SchoolLogoResolver,
  type StudentPhotoResolver,
  type VerifiedAcademicScopeResolver,
} from "./report-cards.controller.js";
import {
  requireTeacherReportCardAssignment,
} from "./report-cards.access.js";

/**
 * Mount this router behind authenticate. The injected permission middleware
 * checks each user's SCHOOL.REPORTS.* permission; the assignment middleware
 * additionally limits teachers to their assigned class/subjects.
 */
export function createReportCardsRouter(
  requireStudentReportViewPermission: RequestHandler,
  requireClassReportExportPermission: RequestHandler,
  requireDetailsManagePermission: RequestHandler,
  requireDetailsFinalizePermission: RequestHandler,
  resolveVerifiedScope: VerifiedAcademicScopeResolver,
  resolveSchoolLogo?: SchoolLogoResolver,
  resolveStudentPhoto?: StudentPhotoResolver,
) {
  const router = Router();
  const controller = createReportCardsController(
    resolveVerifiedScope,
    resolveSchoolLogo,
    resolveStudentPhoto,
  );

  router.get(
    "/students/:studentId",
    requireStudentReportViewPermission,
    requireTeacherReportCardAssignment,
    controller.getStudentReportCard,
  );
  router.get(
    "/students/:studentId/pdf",
    requireStudentReportViewPermission,
    requireTeacherReportCardAssignment,
    controller.downloadStudentPdf,
  );

  router.get("/classes/:classId/export.xlsx", requireClassReportExportPermission, controller.exportClassXlsx);
  router.get("/classes/:classId/export.csv", requireClassReportExportPermission, controller.exportClassCsv);

  router.put(
    "/students/:studentId/details",
    requireDetailsManagePermission,
    requireTeacherReportCardAssignment,
    // protectPrincipalRemarkForNonAdministrators,
    controller.updateDetails,
  );
  router.post(
    "/students/:studentId/details/finalize",
    requireDetailsFinalizePermission,
    requireTeacherReportCardAssignment,
    controller.finalizeDetails,
  );

  return router;
}
