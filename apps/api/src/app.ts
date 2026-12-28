
import express from "express";
import type { RequestHandler } from "express";
import type { ZodType } from "zod";
import cors from "cors";
import helmet from "helmet";

// Authentication
import authRoutes from "./modules/auth/auth.routes.js";
import platformAuthRoutes from "./modules/platform/platform-auth/platform-auth.routes.js";

// Platform
import platformRoutes from "./modules/platform/platform.routes.js";

// Schools
import schoolRoutes from "./modules/schools/school.routes.js";
import schoolOnboardingRoutes from "./modules/schools/onboarding/onboarding.routes.js";
import schoolConfigurationRoutes from "./modules/schools/configuration/school-configuration.routes.js";

// Academics
import academicSessionRoutes from "./modules/academics/academic-session/academic-session.routes.js";
import academicTermRoutes from "./modules/academics/academic-term/academic-term.routes.js";
import academicClassRoutes from "./modules/academics/academic-class/academic-class.routes.js";
import academicSectionRoutes from "./modules/academics/academic-section/academic-section.routes.js";
import academicLevelRoutes from "./modules/academics/academic-level/academic-level.routes.js";
import academicTemplateRoutes from "./modules/academic-templates/academic-template.routes.js";
import programsRoutes from "./modules/academics/program/program.routes.js";

// Students and People
import studentRoutes from "./modules/students/student.routes.js";
import studentPhotoRoutes from "./modules/students/student-photo/student-photo.routes.js";
import enrollmentRoutes from "./modules/students/enrollment/enrollment.routes.js";
import parentRoutes from "./modules/parents/parent.routes.js";
import staffRoutes from "./modules/staffs/staff.routes.js";
import invitationRoutes from "./modules/invitations/invitation.routes.js";

// Subjects and Timetable
import subjectRoutes from "./modules/academics/academic-subject/academic-subject.routes.js";
import classSubjectRoutes from "./modules/class-subjects/class-subject.routes.js";
import academicClassSubjectRoutes from "./modules/academics/academic-class-subject/academic-class-subject.routes.js";
import timetableConfigurationRoutes from "./modules/timetable-configuration/timetable-configuration.routes.js";
import timetableBuilderRoutes from "./modules/timetable-builder/timetable-builder.routes.js";
import timetableRoomRoutes from "./modules/timetable-rooms/timetable-rooms.routes.js";

// Examinations and Results
import examinationRoutes from "./modules/exams/exams.routes.js";
import assessmentRoutes from "./modules/assessments/assessment.routes.js";
import gradingRoutes from "./modules/grading/grading.routes.js";
import resultRoutes from "./modules/result/result.routes.js";
import studentExamsRouter from "./modules/studentexams/student-exams.routes.js";

// Attendance
import attendanceRoutes from "./modules/attendance/attendance.routes.js";

// Dashboard and Users
import dashboardRoutes from "./modules/dashboard/dashboard.routes.js";
import profileRoutes from "./modules/users/profile.routes.js";
import roleRoutes from "./modules/role/role.routes.js";
import teachingAssignmentRoutes from "./modules/teachers/teaching-assignment/teaching-assignment.router.js";
import teacherRoutes from "./modules/teachers/teacher.routes.js";
import examPublicationRoutes from "./modules/exam-publication/exam-publication.routes.js";

import  studentPortalRoutes  from  "./modules/portal/student-portal/student-portal.routes.js";
import { createGradingConfigurationsRouter } from "./modules/grading-configurations/grading-configurations.routes.js";
import { requirePermission } from "./middleware/rbac.middleware.js";
import { authenticate } from "./middleware/auth.middleware.js";
import { resolveVerifiedGradingScope } from "./modules/grading-configurations/grading-configurations.controller.js";
import { createResultEntryRouter } from "./modules/result-entry/result-entry.routes.js";
import { createResultCalculationRouter } from "./modules/result-calculation/result-calculation.routes.js";
import { createResultPublicationRouter } from "./modules/result-publication/result-publication.routes.js";
import { createReportCardsRouter } from "./modules/report-cards/report-cards.routes.js";
import { resolveSchoolLogoFromPrivateStorage, resolveStudentPhotoFromPrivateStorage } from "./modules/report-cards/report-cards.media.js";

import { createFeeCategoriesRouter } from "./modules/finance/finance-fee-categories/fee-categories.module.js";
import { createFeeStructuresRouter } from "./modules/finance/finance-fee-structures/fee-structures.module.js";
import { createFeeItemsRouter } from "./modules/finance/finance-fee-items/fee-items.module.js";
import { createResultAmendmentRouter } from "./modules/result-amendments/result-amendments.routes.js";


// ─────────────────────────────────────────────
// EXPRESS APPLICATION
// ─────────────────────────────────────────────

const app = express();

// Zod validation middleware used by Finance router factories.
// Finance controllers also parse their inputs, so validation remains enforced
// at the feature boundary and again at the controller boundary.
const validateBody = (schema: ZodType): RequestHandler => (req, res, next) => {
  const parsed = schema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({
      success: false,
      message: "Request validation failed",
      errors: parsed.error.flatten(),
    });
    return;
  }

  req.body = parsed.data;
  next();
};

const validateQuery = (schema: ZodType): RequestHandler => (req, res, next) => {
  const parsed = schema.safeParse(req.query);

  if (!parsed.success) {
    res.status(400).json({
      success: false,
      message: "Query validation failed",
      errors: parsed.error.flatten(),
    });
    return;
  }

  next();
};

// ─────────────────────────────────────────────
// CORS CONFIGURATION
// ─────────────────────────────────────────────

const allowedOrigins = new Set([
  "http://localhost:5173",
  "https://schoolsmanagement-theta.vercel.app",
  "https://schoolmanagements-phi.vercel.app",

  ...(process.env.CLIENT_URL ?? "")
    .split(",")
    .map((url) => url.trim().replace(/\/+$/, ""))
    .filter(Boolean),
]);

const corsOptions: cors.CorsOptions = {
  origin: (origin, callback) => {
    // Allow requests without an Origin header.
    if (!origin) {
      return callback(null, true);
    }

    const normalizedOrigin = origin.replace(/\/+$/, "");
    const isAllowed = allowedOrigins.has(normalizedOrigin);

    console.log("[CORS] Incoming origin:", normalizedOrigin);
    console.log("[CORS] Allowed:", isAllowed);

    // Rejected origins do not cause an Express 500.
    return callback(null, isAllowed);
  },

  credentials: true,

  methods: [
    "GET",
    "POST",
    "PUT",
    "PATCH",
    "DELETE",
    "OPTIONS",
  ],

  allowedHeaders: [
    "Content-Type",
    "Authorization",
  ],

  optionsSuccessStatus: 204,
};

// Register CORS exactly once, before all other middleware and routes.
// This also handles browser OPTIONS preflight requests.
app.use(cors(corsOptions));

// ─────────────────────────────────────────────
// GLOBAL MIDDLEWARE
// ─────────────────────────────────────────────

app.use(helmet());

app.use(express.json({ limit: "10mb" }));

app.use(
  express.urlencoded({
    extended: true,
    limit: "10mb",
  }),
);

// ─────────────────────────────────────────────
// ROOT AND HEALTH CHECKS
// ─────────────────────────────────────────────

app.get("/", (_req, res) => {
  return res.status(200).json({
    success: true,
    message: "School Platform API is running",
    health: "/api/v1/health",
  });
});

app.get("/api/v1/health", (_req, res) => {
  return res.status(200).json({
    success: true,
    message: "School Platform API is running",
  });
});

// ─────────────────────────────────────────────
// AUTHENTICATION
// ─────────────────────────────────────────────

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/platform/auth", platformAuthRoutes);

// ─────────────────────────────────────────────
// PLATFORM ADMINISTRATION
// ─────────────────────────────────────────────

app.use("/api/v1/platform", platformRoutes);

// ─────────────────────────────────────────────
// SCHOOLS
// ─────────────────────────────────────────────

app.use("/api/v1/schools", schoolRoutes);

app.use(
  "/api/v1/schools/onboarding",
  schoolOnboardingRoutes,
);

app.use(
  "/api/v1/school/configuration",
  schoolConfigurationRoutes,
);

// ─────────────────────────────────────────────
// ACADEMICS
// ─────────────────────────────────────────────

app.use(
  "/api/v1/academic-sessions",
  academicSessionRoutes,
);

app.use(
  "/api/v1/academic-terms",
  academicTermRoutes,
);

app.use(
  "/api/v1/academic-classes",
  academicClassRoutes,
);

app.use("/api/v1/programs", programsRoutes);

app.use("/api/v1/sections", academicSectionRoutes);

app.use(
  "/api/v1/academic-levels",
  academicLevelRoutes,
);

app.use(
  "/api/v1/academic-templates",
  academicTemplateRoutes,
);

// ─────────────────────────────────────────────
// STUDENTS AND PEOPLE
// ─────────────────────────────────────────────

// app.use(
//   "/api/v1/students/enrollments",
//   enrollmentRoutes,
// );
// ─────────────────────────────────────────────
// STUDENTS AND PEOPLE
// ─────────────────────────────────────────────

app.use(
  "/api/v1/enrollments",
  enrollmentRoutes,
);

app.use(
  "/api/v1/students",
  studentPhotoRoutes,
);

app.use(
  "/api/v1/students",
  studentRoutes,
);

app.use("/api/v1/parents", parentRoutes);

app.use("/api/v1/staff", staffRoutes);

app.use("/api/v1/invitations", invitationRoutes);

app.use("/api/v1/roles", roleRoutes);

app.use("/api/v1/teachers", teacherRoutes);

app.use(
  "/api/v1/teaching-assignments",
  teachingAssignmentRoutes,
);

// ─────────────────────────────────────────────
// SUBJECTS AND TIMETABLE
// ─────────────────────────────────────────────

app.use(
  "/api/v1/class-subjects",
  classSubjectRoutes,
);

app.use(
  "/api/v1/academic-subjects",
  subjectRoutes,
);

app.use(
  "/api/v1/academic-class-subjects",
  academicClassSubjectRoutes,
);

app.use(
  "/api/v1/timetable",
  timetableConfigurationRoutes,
);

app.use(
  "/api/v1/timetable",
  timetableBuilderRoutes,
);

app.use(
  "/api/v1/timetable",
  timetableRoomRoutes,
);

// ─────────────────────────────────────────────
// EXAMINATIONS AND RESULTS
// ─────────────────────────────────────────────

app.use("/api/v1/exams", examinationRoutes);

app.use(
  "/api/v1/student-exams",
  studentExamsRouter,
);

app.use(
  "/api/v1/assessments",
  assessmentRoutes,
);

app.use("/api/v1/results", resultRoutes);
app.use(
  "/api/v1/results/entry",
  authenticate,
  createResultEntryRouter(
    requirePermission("SCHOOL.RESULTS.VIEW"),
    requirePermission("SCHOOL.RESULTS.ENTER"),
    resolveVerifiedGradingScope,
  ),
);
app.use(
  "/api/v1/grading-configurations",
  authenticate,
  createGradingConfigurationsRouter(
    requirePermission("SCHOOL.ACADEMICS.VIEW"),
    requirePermission("SCHOOL.ACADEMICS.MANAGE"),
    resolveVerifiedGradingScope,
  ),
);

app.use(
  "/api/v1/results/calculations",
  authenticate,
  createResultCalculationRouter(
    requirePermission("SCHOOL.RESULTS.EDIT_DRAFT"),
    resolveVerifiedGradingScope,
  ),
);

app.use(
  "/api/v1/results/publication",
  authenticate,
  createResultPublicationRouter(
    requirePermission("SCHOOL.RESULTS.VIEW"),
    requirePermission("SCHOOL.RESULTS.EDIT_DRAFT"),
    requirePermission("SCHOOL.RESULTS.APPROVE"),
    requirePermission("SCHOOL.RESULTS.PUBLISH"),
    resolveVerifiedGradingScope,
  ),
);



app.use(
  "/api/v1/report-cards",
  authenticate,
  createReportCardsRouter(
    requirePermission("SCHOOL.RESULTS.VIEW"),
    requirePermission("SCHOOL.RESULTS.EDIT_DRAFT"),
    requirePermission("SCHOOL.RESULTS.APPROVE"),
    requirePermission("SCHOOL.RESULTS.PUBLISH"),
    resolveVerifiedGradingScope,
    resolveSchoolLogoFromPrivateStorage,
    resolveStudentPhotoFromPrivateStorage,
  ),
);

// ─────────────────────────────────────────────
// ATTENDANCE
// ─────────────────────────────────────────────

app.use(
  "/api/v1/attendance",
  attendanceRoutes,
);

// ─────────────────────────────────────────────
// SCHOOL DASHBOARD
// ─────────────────────────────────────────────

app.use(
  "/api/v1/dashboard",
  dashboardRoutes,
);

// ─────────────────────────────────────────────
// USERS AND PROFILE
// ─────────────────────────────────────────────

app.use(
  "/api/v1/users",
  profileRoutes,
);

// ─────────────────────────────────────────────
// FINANCE AND BURSARY
// ─────────────────────────────────────────────

app.use(
  "/api/v1/finance/fee-categories",
  createFeeCategoriesRouter({
    authenticate,
    requirePermission,
    validateBody,
    validateQuery,
  }),
);

app.use(
  "/api/v1/finance/fee-items",
  createFeeItemsRouter({
    authenticate,
    requirePermission,
    validateBody,
    validateQuery,
  }),
);

app.use(
  "/api/v1/finance/fee-structures",
  createFeeStructuresRouter({
    authenticate,
    requirePermission,
    validateBody,
    validateQuery,
  }),
);


// ─────────────────────────────────────────────
// RESULT AMENDMENTS
// ─────────────────────────────────────────────

app.use(
  "/api/v1/results/amendments",
  authenticate,
  createResultAmendmentRouter(
    requirePermission("SCHOOL.RESULTS.VIEW"),
    requirePermission("SCHOOL.RESULTS.AMEND"),
    requirePermission("SCHOOL.RESULTS.APPROVE"),
    resolveVerifiedGradingScope,
  ),
);
// ─────────────────────────────────────────────
// EXPORT APPLICATION
// ─────────────────────────────────────────────

app.use(
  "/api/v1/exam-publication",
  examPublicationRoutes,
);
//student portal 

app.use(
  "/api/v1/student-portal",
  studentPortalRoutes,
);
export default app;
