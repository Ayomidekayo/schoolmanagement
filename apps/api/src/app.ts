import express from "express";
import cors from "cors";
import helmet from "helmet";

// ─────────────────────────────────────────────
// Authentication
// ─────────────────────────────────────────────
import authRoutes from "./modules/auth/auth.routes";
import platformAuthRoutes from "./modules/platform/platform-auth/platform-auth.routes";

// ─────────────────────────────────────────────
// Platform
// ─────────────────────────────────────────────
import platformRoutes from "./modules/platform/platform.routes";

// ─────────────────────────────────────────────
// Schools
// ─────────────────────────────────────────────
import schoolRoutes from "./modules/schools/school.routes";
import schoolOnboardingRoutes from "./modules/schools/onboarding/onboarding.routes";
import schoolConfigurationRoutes from "./modules/schools/configuration/school-configuration.routes";

// ─────────────────────────────────────────────
// Academics
// ─────────────────────────────────────────────
import academicSessionRoutes from "./modules/academics/academic-session/academic-session.routes";
import academicTermRoutes from "./modules/academics/academic-term/academic-term.routes";
import academicClassRoutes from "./modules/academics/academic-class/academic-class.routes";
import academicSectionRoutes from "./modules/academics/academic-section/academic-section.routes";
import academiclevelRoutes  from "./modules/academics/academic-level/academic-level.routes"
import academicTemplateRoutes from "./modules/academic-templates/academic-template.routes";

// ─────────────────────────────────────────────
// Students & People
// ─────────────────────────────────────────────
import studentRoutes from "./modules/students/student.routes";
import studentPhotoRoutes from "./modules/students/student-photo/student-photo.routes";
import enrollmentRoutes from "./modules/students/enrollment/enrollment.routes";
import parentRoutes from "./modules/parents/parent.routes";
import staffRoutes from "./modules/staffs/staff.routes";
import invitationRoutes from "./modules/invitations/invitation.routes";

// ─────────────────────────────────────────────
// Subjects & Timetable
// ─────────────────────────────────────────────
import subjectRoutes from "./modules/academics/academic-subject/academic-subject.routes";
import classSubjectRoutes from "./modules/class-subjects/class-subject.routes";


// ─────────────────────────────────────────────
// Examinations & Results
// ─────────────────────────────────────────────
import examinationRoutes from "./modules/exams/exams.routes";
import assessmentRoutes from "./modules/assessments/assessment.routes";
import gradingRoutes from "./modules/grading/grading.routes";
import resultRoutes from "./modules/result/result.routes";

// ─────────────────────────────────────────────
// Attendance & AI
// ─────────────────────────────────────────────
import attendanceRoutes from "./modules/attendance/attendance.routes";
import aiRoutes from "./modules/ai/ai.routes";

// ─────────────────────────────────────────────
// Dashboard & Users
// ─────────────────────────────────────────────
import dashboardRoutes from "./modules/dashboard/dashboard.routes";
import profileRoutes from "./modules/users/profile.routes";
import roleRoutes from "./modules/role/role.routes";
import teachingAssignmentRoutes from "./modules/teachers/teaching-assignment/teaching-assignment.router";
import teacherRoutes from "./modules/teachers/teacher.routes";
import academicClassSubjectRoutes from "./modules/academics/academic-class-subject/academic-class-subject.routes";
import  timetableConfigurationRoutes  from "./modules/timetable-configuration/timetable-configuration.routes"
import  timetableBuilderRoutes   from  "./modules/timetable-builder/timetable-builder.routes"
import timetableRoomRoutes from "./modules/timetable-rooms/timetable-rooms.routes";
import studentExamsRouter from "./modules/studentexams/student-exams.routes";
import  programsRoutes   from  "./modules/academics/program/program.routes"
const app = express();

// ─────────────────────────────────────────────
// Global Middleware
// ─────────────────────────────────────────────
app.use(helmet());

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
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
app.use(
  "/api/v1/ai",
  aiRoutes,
);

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