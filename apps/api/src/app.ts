import express from "express";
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
import   academiclevelRoutes from "./modules/academics/academic-level/academic-level.routes.js";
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

// Attendance and AI
import attendanceRoutes from "./modules/attendance/attendance.routes.js";


// Dashboard and Users
import dashboardRoutes from "./modules/dashboard/dashboard.routes.js";
import profileRoutes from "./modules/users/profile.routes.js";
import roleRoutes from "./modules/role/role.routes.js";
import teachingAssignmentRoutes from "./modules/teachers/teaching-assignment/teaching-assignment.router.js";
import teacherRoutes from "./modules/teachers/teacher.routes.js";

const app = express();

// ─────────────────────────────────────────────
// Global Middleware
// ─────────────────────────────────────────────

app.use(helmet());

const allowedOrigins = new Set([
  "http://localhost:5173",
  "https://schoolsmanagement-theta.vercel.app",

  // Additional frontend URLs can be configured in the environment.
  ...(process.env.CLIENT_URL
    ?.split(",")
    .map((url) => url.trim().replace(/\/$/, ""))
    .filter(Boolean) ?? []),
]);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header (e.g. Postman).
      if (!origin || allowedOrigins.has(origin)) {
        return callback(null, true);
      }

      return callback(new Error(`CORS blocked request from: ${origin}`));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);


app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─────────────────────────────────────────────
// Health Check
// ─────────────────────────────────────────────
app.get("/api/v1/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "School Platform API is running",
  });
});

// ─────────────────────────────────────────────
// Authentication
// ─────────────────────────────────────────────
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/platform/auth", platformAuthRoutes);

// ─────────────────────────────────────────────
// Platform Administration
// ─────────────────────────────────────────────
app.use("/api/v1/platform", platformRoutes);

// ─────────────────────────────────────────────
// School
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
// Academics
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


//by-class
app.use(
  "/api/v1/programs",
  programsRoutes,
);
app.use(
  "/api/v1/sections",
  academicSectionRoutes,
);

app.use(
  "/api/v1/academic-levels",
  academiclevelRoutes,
);

app.use(
  "/api/v1/academic-templates",
  academicTemplateRoutes,
);

// ─────────────────────────────────────────────
// Students & People
// ─────────────────────────────────────────────
app.use(
  "/api/v1/students/enrollments",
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

app.use(
  "/api/v1/parents",
  parentRoutes,
);

app.use(
  "/api/v1/staff",
  staffRoutes,
);

app.use(
  "/api/v1/invitations",
  invitationRoutes,
);
app.use(
  "/api/v1/roles",
  roleRoutes,
);



app.use(
  "/api/v1/teachers",
  teacherRoutes,
);
app.use(
  "/api/v1/teaching-assignments",
  teachingAssignmentRoutes,
);
// ─────────────────────────────────────────────
// Subjects & Timetable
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
app.use("/api/v1/timetable", timetableConfigurationRoutes);
app.use(
  "/api/v1/timetable",
 timetableBuilderRoutes,
);
app.use(
  "/api/v1/timetable",
  timetableRoomRoutes,
);

// ─────────────────────────────────────────────
// Examinations & Results
// ─────────────────────────────────────────────
app.use(
  "/api/v1/exams",
  examinationRoutes,
);
  app.use("/api/v1/student-exams", studentExamsRouter);
app.use(
  "/api/v1/assessments",
  assessmentRoutes,
);

app.use(
  "/api/v1/results",
  resultRoutes,
);

app.use(
  "/api/v1/grading-configurations",
  gradingRoutes,
);

// ─────────────────────────────────────────────
// Attendance
// ─────────────────────────────────────────────
app.use(
  "/api/v1/attendance",
  attendanceRoutes,
);

// ─────────────────────────────────────────────
// AI
// ─────────────────────────────────────────────


// ─────────────────────────────────────────────
// School Dashboard
// ─────────────────────────────────────────────
app.use(
  "/api/v1/dashboard",
  dashboardRoutes,
);

// ─────────────────────────────────────────────
// Users / Profile
// ─────────────────────────────────────────────
app.use(
  "/api/v1/users",
  profileRoutes,
);

export default app;