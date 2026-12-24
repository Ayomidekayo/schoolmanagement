import { Router, type RequestHandler } from "express";
import {
  createReportCardsController,
  type SchoolLogoResolver,
  type StudentPhotoResolver,
  type VerifiedAcademicScopeResolver,
} from "./report-cards.controller.js";
import {
  protectPrincipalRemarkForTeachers,
  requireTeacherReportCardAssignment,
} from "./report-cards.access.js";

/**
 * Mount behind authentication. Each permission middleware must enforce the
 * application's actual RBAC and row-level access rules. In particular,
 * student/guardian self-service access must be limited to linked students.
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
  const controller = createReportCardsController(resolveVerifiedScope, resolveSchoolLogo, resolveStudentPhoto);

  router.get("/students/:studentId", requireStudentReportViewPermission, requireTeacherReportCardAssignment, controller.getStudentReportCard);
  router.get("/students/:studentId/pdf", requireStudentReportViewPermission, requireTeacherReportCardAssignment, controller.downloadStudentPdf);

  router.get("/classes/:classId/export.xlsx", requireClassReportExportPermission, controller.exportClassXlsx);
  router.get("/classes/:classId/export.csv", requireClassReportExportPermission, controller.exportClassCsv);

  router.put(
    "/students/:studentId/details",
    requireDetailsManagePermission,
    requireTeacherReportCardAssignment,
    protectPrincipalRemarkForTeachers,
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
