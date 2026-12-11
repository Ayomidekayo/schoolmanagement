// import { createRoutesFromElements, Route, Navigate } from 'react-router-dom'

// import AppLayout from '../layouts/AppLayout'
// import PortalRoute from './PortalRoute'
// import PermissionRoute from './PermissionRoute'

// import RoleRoute from './RoleRoute'

// // Dashboard
// import DashboardPage from '../pages/dashboard/DashboardPage'

// // Students
// import StudentsPage from '../features/students/pages/StudentsPage'
// import AddStudentPage from '../features/students/pages/AddStudentPage'
// import StudentDetailsPage from '../features/students/pages/StudentDetailsPage'
// import EditStudentPage from '../features/students/pages/EditStudentPage'
// import StudentEnrollmentPage from '../features/students/pages/StudentEnrollmentPage'

// // Staff
// import StaffPage from '../features/staff/pages/StaffPage'
// import StaffDetailsPage from '../features/staff/pages/StaffDetailsPage'
// import CreateStaffPage from '../features/staff/pages/CreateStaffPage'
// import EditStaffPage from '../features/staff/pages/EditStaffPage'

// // Teachers
// import TeachersPage from '../features/teachers/pages/TeachersPage'
// import TeacherDetailsPage from '../features/teachers/pages/TeacherDetailsPage'

// // Parents
// import ParentsPage from '../features/parents/pages/ParentsPage'
// import CreateParentPage from '../features/parents/pages/CreateParentPage'
// import ParentDetailsPage from '../features/parents/pages/ParentDetailsPage'
// import EditParentPage from '../features/parents/pages/EditParentPage'
// import LinkParentStudentPage from '../features/parents/pages/LinkParentStudentPage'

// // Invitations
// import InvitationsPage from '../features/invitations/page/InvitationsPage'

// // Continue moving the remaining academic, attendance,
// // timetable, examination, AI and finance imports
// // from your existing AppRoutes.tsx.

// import { ModulePlaceholder } from './routeComponents'
// import AcademicSubjectsPage from '../features/academics/pages/subject/AcademicSubjectsPage'
// import CreateAcademicSubjectPage from '../features/academics/pages/subject/CreateAcademicSubjectPage'
// import AcademicSubjectDetailsPage from '../features/academics/pages/subject/AcademicSubjectDetailsPage'
// import EditAcademicSubjectPage from '../features/academics/pages/subject/EditAcademicSubjectPage'
// import ClassSubjectsPage from '../features/academics/pages/ClassSubject/ClassSubjectsPage'
// import AssignAcademicClassSubjectPage from '../features/academics/pages/AcademicClassSubjects/AssignAcademicClassSubjectPage'
// import AcademicClassSubjectsPage from '../features/academics/pages/AcademicClassSubjects/AcademicClassSubjectsPage'
// import AcademicClassSubjectDetailsPage from '../features/academics/pages/AcademicClassSubjects/AcademicClassSubjectDetailsPage'
// import AcademicClassSubjectEditPage from '../features/academics/pages/AcademicClassSubjects/AcademicClassSubjectEditPage'
// import TimetableConfigurationPage from '../features/timetable/pages/TimetableConfigurationPage'
// import EditAcademicClassPage from '../features/academics/pages/class/EditAcademicClassPage'
// import AcademicClassDetailsPage from '../features/academics/pages/class/AcademicClassDetailsPage'
// import CreateAcademicClassPage from '../features/academics/pages/class/CreateAcademicClassPage'
// import { AcademicSectionsPage } from '../features/academics/pages/section/AcademicSectionsPage'
// import { CreateAcademicSectionPage } from '../features/academics/pages/section/CreateAcademicSectionPage'
// import { AcademicSectionDetailsPage } from '../features/academics/pages/section/AcademicSectionDetailsPage'
// import { EditAcademicSectionPage } from '../features/academics/pages/section/EditAcademicSectionPage'
// import TimetableBuilderPage from '../features/timetable/pages/TimetableBuilderPage'
// import TimetableRoomsPage from '../features/timetable/pages/TimetableRoomsPage'
// import AIUsageDashboardPage from '../features/ai/pages/AIUsageDashboardPage'
// import CreateAcademicLevelPage from '../features/academics/pages/level/CreateAcademicLevelPage'
// import AcademicLevelDetailsPage from '../features/academics/pages/level/AcademicLevelDetailsPage'
// import EditAcademicLevelPage from '../features/academics/pages/level/EditAcademicLevelPage'
// import { CreateAcademicSessionPage } from '../features/academics/pages/session/CreateAcademicSession'
// import AcademicSessionsPage from '../features/academics/pages/session/AcademicSessionsPage'
// import { EditAcademicSessionPage } from '../features/academics/pages/session/EditAcademicSessionPage'
// import { AcademicSessionDetailsPage } from '../features/academics/pages/session/AcademicSessionDetailsPage'
// import AcademicClassesPage from '../features/academics/pages/class/AcademicClassesPage'
// import AcademicLevelsPage from '../features/academics/pages/level/AcademicLevelsPage'
// import AttendanceCorrectionsPage from '../features/attendance/attendance/pages/AttendanceCorrectionsPage'
// import TeacherAttendanceTodayPage from '../features/attendance/todayAttendance/TeacherAttendanceTodayPage'
// import AttendanceSessionsPage from '../features/attendance/attendance/pages/AttendanceSessionsPage'
// import AttendanceSessionPage from '../features/attendance/attendance/pages/AttendanceSessionPage'

// export const schoolPortalRoutes = createRoutesFromElements(
//   <Route element={<PortalRoute allowedPortals={['SCHOOL']} />}>
//     <Route element={<AppLayout />}>
//       {/* MOVE YOUR EXISTING SCHOOL ROUTES HERE */}

//       {/* Dashboard */}
//       <Route
//         path="/dashboard/admin"
//         element={
//           <RoleRoute allowedRoles={['SCHOOL_OWNER', 'SCHOOL_ADMIN']}>
//             <DashboardPage />
//           </RoleRoute>
//         }
//       />
// {/* Invitation */}

//   <Route
//               path="/invitations"
//               element={
//                 <PermissionRoute permission="SCHOOL.INVITATIONS.VIEW">
//                   <InvitationsPage />
//                 </PermissionRoute>
//               }
//             />

//       {/* STAFF */}
//       {/* Move all existing staff routes here. */}
//       <Route
//         path="/staff"
//         element={
//           <PermissionRoute permission="SCHOOL.STAFF.VIEW">
//             <StaffPage />
//           </PermissionRoute>
//         }
//       />

//       <Route
//         path="/staff/new"
//         element={
//           <PermissionRoute permission="SCHOOL.STAFF.MANAGE">
//             <CreateStaffPage />
//           </PermissionRoute>
//         }
//       />

//       <Route
//         path="/staff/:id/edit"
//         element={
//           <PermissionRoute permission="SCHOOL.STAFF.MANAGE">
//             <EditStaffPage />
//           </PermissionRoute>
//         }
//       />

//       <Route
//         path="/staff/:id"
//         element={
//           <PermissionRoute permission="SCHOOL.STAFF.VIEW">
//             <StaffDetailsPage />
//           </PermissionRoute>
//         }
//       />
//       {/* STUDENTS */}
//       {/* Move all existing student management routes here. */}

//       <Route
//         path="/students"
//         element={
//           <PermissionRoute permission="SCHOOL.STUDENTS.VIEW">
//             <StudentsPage />
//           </PermissionRoute>
//         }
//       />

//       <Route
//         path="/students/new"
//         element={
//           <PermissionRoute permission="SCHOOL.STUDENTS.CREATE">
//             <AddStudentPage />
//           </PermissionRoute>
//         }
//       />

//       <Route
//         path="/students/:id/enrollment/new"
//         element={
//           <PermissionRoute permission="SCHOOL.STUDENTS.UPDATE">
//             <StudentEnrollmentPage />
//           </PermissionRoute>
//         }
//       />

//       <Route
//         path="/students/:id/edit"
//         element={
//           <PermissionRoute permission="SCHOOL.STUDENTS.UPDATE">
//             <EditStudentPage />
//           </PermissionRoute>
//         }
//       />

//       <Route
//         path="/students/:id"
//         element={
//           <PermissionRoute permission="SCHOOL.STUDENTS.VIEW">
//             <StudentDetailsPage />
//           </PermissionRoute>
//         }
//       />

//       {/* TEACHERS */}
//       {/* Move all existing teacher management routes here. */}
//       <Route
//         path="/teachers"
//         element={
//           <PermissionRoute permission="SCHOOL.STAFF.VIEW">
//             <TeachersPage />
//           </PermissionRoute>
//         }
//       />

//       <Route
//         path="/teachers/:id"
//         element={
//           <PermissionRoute permission="SCHOOL.STAFF.VIEW">
//             <TeacherDetailsPage />
//           </PermissionRoute>
//         }
//       />

//       {/* PARENTS */}
//       {/* Move all existing parent management routes here. */}

//       <Route
//         path="/parents"
//         element={
//           <PermissionRoute permission="SCHOOL.PARENTS.VIEW">
//             <ParentsPage />
//           </PermissionRoute>
//         }
//       />

//       <Route
//         path="/parents/new"
//         element={
//           <PermissionRoute permission="SCHOOL.PARENTS.CREATE">
//             <CreateParentPage />
//           </PermissionRoute>
//         }
//       />

//       <Route
//         path="/parents/:id"
//         element={
//           <PermissionRoute permission="SCHOOL.PARENTS.VIEW">
//             <ParentDetailsPage />
//           </PermissionRoute>
//         }
//       />

//       <Route
//         path="/parents/:id/edit"
//         element={
//           <PermissionRoute permission="SCHOOL.PARENTS.UPDATE">
//             <EditParentPage />
//           </PermissionRoute>
//         }
//       />

//       <Route
//         path="/parents/:id/link-student"
//         element={
//           <PermissionRoute permission="SCHOOL.PARENTS.UPDATE">
//             <LinkParentStudentPage />
//           </PermissionRoute>
//         }
//       />

//       {/* ACADEMICS */}
//       {/* Move all existing academic routes here. */}

//       <Route
//         path="/academics"
//         element={
//           <PermissionRoute permission="SCHOOL.ACADEMICS.VIEW">
//             <ModulePlaceholder
//               title="Academics"
//               description="Manage academic sessions, terms, levels, classes and sections."
//             />
//           </PermissionRoute>
//         }
//       />

//       <Route
//         path="/academics/levels"
//         element={
//           <PermissionRoute permission="SCHOOL.ACADEMICS.VIEW">
//             <AcademicLevelsPage />
//           </PermissionRoute>
//         }
//       />

//       <Route
//         path="/academics/levels/new"
//         element={
//           <PermissionRoute permission="SCHOOL.ACADEMICS.MANAGE">
//             <CreateAcademicLevelPage />
//           </PermissionRoute>
//         }
//       />

//       <Route
//         path="/academics/levels/:id"
//         element={
//           <PermissionRoute permission="SCHOOL.ACADEMICS.VIEW">
//             <AcademicLevelDetailsPage />
//           </PermissionRoute>
//         }
//       />

//       <Route
//         path="/academics/levels/:id/edit"
//         element={
//           <PermissionRoute permission="SCHOOL.ACADEMICS.MANAGE">
//             <EditAcademicLevelPage />
//           </PermissionRoute>
//         }
//       />

//       <Route
//         path="/academics/sessions"
//         element={
//           <PermissionRoute permission="SCHOOL.ACADEMICS.VIEW">
//             <AcademicSessionsPage />
//           </PermissionRoute>
//         }
//       />

//       <Route
//         path="/academics/sessions/new"
//         element={
//           <PermissionRoute permission="SCHOOL.ACADEMICS.MANAGE">
//             <CreateAcademicSessionPage />
//           </PermissionRoute>
//         }
//       />

//       <Route
//         path="/academics/sessions/:id/edit"
//         element={
//           <PermissionRoute permission="SCHOOL.ACADEMICS.MANAGE">
//             <EditAcademicSessionPage />
//           </PermissionRoute>
//         }
//       />

//       <Route
//         path="/academics/sessions/:id"
//         element={
//           <PermissionRoute permission="SCHOOL.ACADEMICS.VIEW">
//             <AcademicSessionDetailsPage />
//           </PermissionRoute>
//         }
//       />

//       {/* acadenmicSubjectclass */}
//       {/* Move all existing class routes here. */}
//       <Route
//         path="/subjects"
//         element={
//           <PermissionRoute permission="SCHOOL.SUBJECTS.VIEW">
//             <AcademicSubjectsPage />
//           </PermissionRoute>
//         }
//       />

//       <Route
//         path="/subjects/new"
//         element={
//           <PermissionRoute permission="SCHOOL.SUBJECTS.MANAGE">
//             <CreateAcademicSubjectPage />
//           </PermissionRoute>
//         }
//       />

//       <Route
//         path="/subjects/:id"
//         element={
//           <PermissionRoute permission="SCHOOL.SUBJECTS.VIEW">
//             <AcademicSubjectDetailsPage />
//           </PermissionRoute>
//         }
//       />

//       <Route
//         path="/subjects/:id/edit"
//         element={
//           <PermissionRoute permission="SCHOOL.SUBJECTS.MANAGE">
//             <EditAcademicSubjectPage />
//           </PermissionRoute>
//         }
//       />

//       <Route
//         path="/classes/:classId/subjects"
//         element={
//           <PermissionRoute permission="SCHOOL.CLASSES.VIEW">
//             <ClassSubjectsPage />
//           </PermissionRoute>
//         }
//       />

//       <Route
//         path="/classes/:classId/subjects/new"
//         element={
//           // <PermissionRoute permission="SCHOOL.CLASSES.MANAGE">
//           <AssignAcademicClassSubjectPage />
//           //  </PermissionRoute>
//         }
//       />

//       <Route
//         path="/academic/class-subjects/new"
//         element={
//           <PermissionRoute permission="SCHOOL.CLASS_SUBJECTS.MANAGE">
//             <AssignAcademicClassSubjectPage />
//           </PermissionRoute>
//         }
//       />

//  <Route
//     path="/academic/class-subjects"
//     element={
//       <PermissionRoute permission="SCHOOL.CLASS_SUBJECTS.VIEW">
//         <AcademicClassSubjectsPage />
//       </PermissionRoute>
//     }
//   />
//   <Route
//     path="/academic/class-subjects/:id"
//     element={
//       <PermissionRoute permission="SCHOOL.CLASS_SUBJECTS.VIEW">
//         <AcademicClassSubjectDetailsPage />
//       </PermissionRoute>
//     }
//   />
//   <Route
//     path="/academic/class-subjects/:id/edit"
//     element={
//       <PermissionRoute permission="SCHOOL.CLASS_SUBJECTS.MANAGE">
//         <AcademicClassSubjectEditPage />
//       </PermissionRoute>
//     }
//   />

//   {/*
//   classes */}

//   <Route
//     path="/classes"
//     element={
//       <PermissionRoute permission="SCHOOL.CLASSES.VIEW">
//         <AcademicClassesPage />
//       </PermissionRoute>
//     }
//   />

//   <Route
//     path="/classes/new"
//     element={
//       <PermissionRoute permission="SCHOOL.CLASSES.MANAGE">
//         <CreateAcademicClassPage />
//       </PermissionRoute>
//     }
//   />
//   <Route
//     path="/classes/:id"
//     element={
//       <PermissionRoute permission="SCHOOL.CLASSES.VIEW">
//         <AcademicClassDetailsPage />
//       </PermissionRoute>
//     }
//   />

//   <Route
//     path="/classes/:id/edit"
//     element={
//       <PermissionRoute permission="SCHOOL.CLASSES.MANAGE">
//         <EditAcademicClassPage />
//       </PermissionRoute>
//     }
//   />

//   {/* classs Section */}

//   <Route
//     path="/classes/sections"
//     element={
//       <PermissionRoute permission="SCHOOL.CLASSES.VIEW">
//         <AcademicSectionsPage />
//       </PermissionRoute>
//     }
//   />

//   <Route
//     path="/classes/sections/new"
//     element={
//       <PermissionRoute permission="SCHOOL.CLASSES.MANAGE">
//         <CreateAcademicSectionPage />
//       </PermissionRoute>
//     }
//   />

//   <Route
//     path="/classes/sections/:id"
//     element={
//       <PermissionRoute permission="SCHOOL.CLASSES.VIEW">
//         <AcademicSectionDetailsPage />
//       </PermissionRoute>
//     }
//   />

//   <Route
//     path="/classes/sections/:id/edit"
//     element={
//       <PermissionRoute permission="SCHOOL.CLASSES.MANAGE">
//         <EditAcademicSectionPage />
//       </PermissionRoute>
//     }
//   />

//       {/* ATTENDANCE */}
//       {/* Move all existing attendance routes here. */}

//       <Route
//         path="/attendance"
//         element={<Navigate to="/academic/attendance" replace />}
//       />

//       <Route
//         path="/academic/attendance"
//         element={
//           <PermissionRoute permission="SCHOOL.ATTENDANCE.VIEW">
//             <AttendanceSessionsPage />
//           </PermissionRoute>
//         }
//       />

//       <Route
//         path="/academic/attendance/sessions/:sessionId"
//         element={
//           <PermissionRoute permission="SCHOOL.ATTENDANCE.VIEW">
//             <AttendanceSessionPage />
//           </PermissionRoute>
//         }
//       />

//       <Route
//         path="/academic/attendance/today"
//         element={
//           <PermissionRoute permission="SCHOOL.ATTENDANCE.MANAGE">
//             <TeacherAttendanceTodayPage />
//           </PermissionRoute>
//         }
//       />

//       <Route
//         path="/academic/attendance/corrections"
//         element={
//           <PermissionRoute permission="SCHOOL.ATTENDANCE.APPROVE_CORRECTION">
//             <AttendanceCorrectionsPage />
//           </PermissionRoute>
//         }
//       />
//       {/* TIMETABLE */}
//       {/* Move all existing timetable routes here. */}
// {/* TIMETABLE */}

// <Route
//   path="/academic/timetable"
//   element={
//     <PermissionRoute permission="SCHOOL.TIMETABLE.VIEW">
//       <TimetableConfigurationPage />
//     </PermissionRoute>
//   }
// />

// <Route
//   path="/academic/timetable/rooms"
//   element={
//     <PermissionRoute permission="SCHOOL.TIMETABLE.MANAGE">
//       <TimetableRoomsPage />
//     </PermissionRoute>
//   }
// />

// <Route
//   path="/academic/timetable/builder"
//   element={
//     <PermissionRoute permission="SCHOOL.TIMETABLE.MANAGE">
//       <TimetableBuilderPage />
//     </PermissionRoute>
//   }
// />

// <Route
//   path="/academic/timetable/configuration"
//   element={
//     <PermissionRoute permission="SCHOOL.TIMETABLE.MANAGE">
//       <TimetableConfigurationPage />
//     </PermissionRoute>
//   }
// />
//       <Route
//         path="/academic/timetable/rooms"
//         element={
//           <PermissionRoute permission="SCHOOL.TIMETABLE.MANAGE">
//             <TimetableRoomsPage />
//           </PermissionRoute>
//         }
//       />

//       <Route
//         path="/academic/timetable/builder"
//         element={
//           <PermissionRoute permission="SCHOOL.TIMETABLE.MANAGE">
//             <TimetableBuilderPage />
//           </PermissionRoute>
//         }
//       />
//       <Route
//         path="/academic/timetable/configuration"
//         element={
//           <PermissionRoute permission="SCHOOL.TIMETABLE.MANAGE">
//             <TimetableConfigurationPage />
//           </PermissionRoute>
//         }
//       />

//       <Route
//         path="/announcements"
//         element={
//           <PermissionRoute permission="SCHOOL.ANNOUNCEMENTS.VIEW">
//             <ModulePlaceholder
//               title="Announcements"
//               description="Create and manage school-wide and targeted announcements."
//             />
//           </PermissionRoute>
//         }
//       />

//       {/* EXAMINATIONS */}
//       {/* Move all existing examination management routes here. */}

//       <Route
//         path="/examinations"
//         element={
//           <PermissionRoute permission="SCHOOL.EXAMINATIONS.VIEW">
//             <ModulePlaceholder
//               title="Examinations"
//               description="Create examinations, schedules, questions, CBT attempts and grading."
//             />
//           </PermissionRoute>
//         }
//       />

//       {/* RESULTS */}
//       {/* Move all existing result management routes here. */}
//       <Route
//         path="/results"
//         element={
//           <PermissionRoute permission="SCHOOL.RESULTS.VIEW">
//             <ModulePlaceholder
//               title="Results"
//               description="Manage subject results, term results, grading configurations and publishing."
//             />
//           </PermissionRoute>
//         }
//       />

//       {/* FINANCE */}
//       {/* Move all existing finance routes here. */}

//       <Route
//         path="/finance"
//         element={
//           <PermissionRoute permission="SCHOOL.FINANCE.VIEW">
//             <ModulePlaceholder
//               title="Finance"
//               description="Manage school fees, payments, invoices, expenses and financial records."
//             />
//           </PermissionRoute>
//         }
//       />

//       {/* =================================================
//                       AI
//                   ================================================= */}

//       <Route
//         path="/admin/ai"
//         element={
//           <PermissionRoute permission="SCHOOL.AI.VIEW">
//             <AIUsageDashboardPage />
//           </PermissionRoute>
//         }
//       />

//       {/* =================================================
//                       SETTINGS
//                   ================================================= */}

//       {/* ANNOUNCEMENTS */}
//       {/* Move all existing announcement routes here. */}

//       {/* CALENDAR */}
//       {/* Move all existing calendar routes here. */}
//       <Route
//         path="/calendar"
//         element={
//           <PermissionRoute permission="SCHOOL.CALENDAR.VIEW">
//             <ModulePlaceholder
//               title="Calendar & Events"
//               description="Manage school events, academic dates, meetings, holidays and reminders."
//             />
//           </PermissionRoute>
//         }
//       />

//       {/* SETTINGS */}
//       {/* Move your existing settings routes here. */}

//       <Route
//         path="/settings"
//         element={
//           <PermissionRoute permission="SCHOOL.SETTINGS.VIEW">
//             <ModulePlaceholder
//               title="Settings"
//               description="Configure your school's profile, branding, preferences, users and system settings."
//             />
//           </PermissionRoute>
//         }
//       />
//     </Route>
//   </Route>,
// )

import { createRoutesFromElements, Route, Navigate } from 'react-router-dom'

import AppLayout from '../layouts/AppLayout'
import PortalRoute from './PortalRoute'
import PermissionRoute from './PermissionRoute'

import RoleRoute from './RoleRoute'

// Dashboard
import DashboardPage from '../pages/dashboard/DashboardPage'

// Students
import StudentsPage from '../features/students/pages/StudentsPage'
import AddStudentPage from '../features/students/pages/AddStudentPage'
import StudentDetailsPage from '../features/students/pages/StudentDetailsPage'
import EditStudentPage from '../features/students/pages/EditStudentPage'
import StudentEnrollmentPage from '../features/students/pages/StudentEnrollmentPage'

// Staff
import StaffPage from '../features/staff/pages/StaffPage'
import StaffDetailsPage from '../features/staff/pages/StaffDetailsPage'
import CreateStaffPage from '../features/staff/pages/CreateStaffPage'
import EditStaffPage from '../features/staff/pages/EditStaffPage'

// Teachers
import TeachersPage from '../features/teachers/pages/TeachersPage'
import TeacherDetailsPage from '../features/teachers/pages/TeacherDetailsPage'

// Parents
import ParentsPage from '../features/parents/pages/ParentsPage'
import CreateParentPage from '../features/parents/pages/CreateParentPage'
import ParentDetailsPage from '../features/parents/pages/ParentDetailsPage'
import EditParentPage from '../features/parents/pages/EditParentPage'
import LinkParentStudentPage from '../features/students/pages/LinkParentStudentPage'

// Invitations
import InvitationsPage from '../features/invitations/page/InvitationsPage'

// Continue moving the remaining academic, attendance,
// timetable, examination, AI and finance imports
// from your existing AppRoutes.tsx.

import { ModulePlaceholder } from './routeComponents'
import AcademicSubjectsPage from '../features/academics/pages/subject/AcademicSubjectsPage'
import CreateAcademicSubjectPage from '../features/academics/pages/subject/CreateAcademicSubjectPage'
import AcademicSubjectDetailsPage from '../features/academics/pages/subject/AcademicSubjectDetailsPage'
import EditAcademicSubjectPage from '../features/academics/pages/subject/EditAcademicSubjectPage'
import ClassSubjectsPage from '../features/academics/pages/ClassSubject/ClassSubjectsPage'
import AssignAcademicClassSubjectPage from '../features/academics/pages/AcademicClassSubjects/AssignAcademicClassSubjectPage'
import AcademicClassSubjectsPage from '../features/academics/pages/AcademicClassSubjects/AcademicClassSubjectsPage'
import AcademicClassSubjectDetailsPage from '../features/academics/pages/AcademicClassSubjects/AcademicClassSubjectDetailsPage'
import AcademicClassSubjectEditPage from '../features/academics/pages/AcademicClassSubjects/AcademicClassSubjectEditPage'
import TimetableConfigurationPage from '../features/timetable/pages/TimetableConfigurationPage'
import EditAcademicClassPage from '../features/academics/pages/class/EditAcademicClassPage'
import AcademicClassDetailsPage from '../features/academics/pages/class/AcademicClassDetailsPage'
import CreateAcademicClassPage from '../features/academics/pages/class/CreateAcademicClassPage'
import { AcademicSectionsPage } from '../features/academics/pages/section/AcademicSectionsPage'
import { CreateAcademicSectionPage } from '../features/academics/pages/section/CreateAcademicSectionPage'
import { AcademicSectionDetailsPage } from '../features/academics/pages/section/AcademicSectionDetailsPage'
import { EditAcademicSectionPage } from '../features/academics/pages/section/EditAcademicSectionPage'
import TimetableBuilderPage from '../features/timetable/pages/TimetableBuilderPage'
import TimetableRoomsPage from '../features/timetable/pages/TimetableRoomsPage'
import AIUsageDashboardPage from '../features/ai/pages/AIUsageDashboardPage'
import CreateAcademicLevelPage from '../features/academics/pages/level/CreateAcademicLevelPage'
import AcademicLevelDetailsPage from '../features/academics/pages/level/AcademicLevelDetailsPage'
import EditAcademicLevelPage from '../features/academics/pages/level/EditAcademicLevelPage'
import { CreateAcademicSessionPage } from '../features/academics/pages/session/CreateAcademicSession'
import AcademicSessionsPage from '../features/academics/pages/session/AcademicSessionsPage'
import { EditAcademicSessionPage } from '../features/academics/pages/session/EditAcademicSessionPage'
import { AcademicSessionDetailsPage } from '../features/academics/pages/session/AcademicSessionDetailsPage'
import AcademicClassesPage from '../features/academics/pages/class/AcademicClassesPage'
import AcademicLevelsPage from '../features/academics/pages/level/AcademicLevelsPage'
import AttendanceCorrectionsPage from '../features/attendance/attendance/pages/AttendanceCorrectionsPage'
import TeacherAttendanceTodayPage from '../features/attendance/todayAttendance/TeacherAttendanceTodayPage'
import AttendanceSessionsPage from '../features/attendance/attendance/pages/AttendanceSessionsPage'
import AttendanceSessionPage from '../features/attendance/attendance/pages/AttendanceSessionPage'
import ClassTeachersPage from '../features/teachers/pages/ClassTeachersPage'
import ExamsPage from '../features/examinations/pages/ExamsPage'
import ExamDetailsPage from '../features/examinations/pages/ExamDetailsPage'
import ExamSubjectQuestionsPage from '../features/examinations/pages/ExamSubjectQuestionsPage'
import ClassAttendancePage from '../features/attendance/attendance/pages/ClassAttendancePage'
import AcademicProgramsPage from '../features/program/pages/programs/AcademicProgramsPage'
import AcademicProgramFormPage from '../features/program/pages/programs/AcademicProgramFormPage'
import AcademicProgramDetailsPage from '../features/program/pages/programs/AcademicProgramDetailsPage'
import AcademicOverviewPage from '../features/academics/pages/AcademicOverviewPage'
import ResultsDashboardPage from '../features/results/dashboard/ResultsDashboardPage'
export const schoolPortalRoutes = createRoutesFromElements(
  <Route element={<PortalRoute allowedPortals={['SCHOOL']} />}>
    <Route element={<AppLayout />}>
      <Route
        path="/academics/overview"
        element={
          <PermissionRoute permission="SCHOOL.ACADEMICS.VIEW">
            <AcademicOverviewPage />
          </PermissionRoute>
        }
      />
      {/* MOVE YOUR EXISTING SCHOOL ROUTES HERE */}

      {/* Dashboard */}
      <Route
        path="/dashboard/admin"
        element={
          <RoleRoute allowedRoles={['SCHOOL_OWNER', 'SCHOOL_ADMIN']}>
            <DashboardPage />
          </RoleRoute>
        }
      />
      {/* Invitation */}

      <Route
        path="/invitations"
        element={
          <PermissionRoute permission="SCHOOL.INVITATIONS.VIEW">
            <InvitationsPage />
          </PermissionRoute>
        }
      />

      {/* STAFF */}
      {/* Move all existing staff routes here. */}
      <Route
        path="/staff"
        element={
          <PermissionRoute permission="SCHOOL.STAFF.VIEW">
            <StaffPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/staff/new"
        element={
          <PermissionRoute permission="SCHOOL.STAFF.CREATE">
            <CreateStaffPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/staff/:id/edit"
        element={
          <PermissionRoute permission="SCHOOL.STAFF.UPDATE">
            <EditStaffPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/staff/:id"
        element={
          <PermissionRoute permission="SCHOOL.STAFF.VIEW">
            <StaffDetailsPage />
          </PermissionRoute>
        }
      />
      {/* STUDENTS */}
      {/* Move all existing student management routes here. */}

      {/* // `/classes/sections/${section.id}/students`, */}
      {/* <Route
  path="/classes/sections/:classId/students"
  element={
    <PermissionRoute permission="SCHOOL.STUDENTS.DIRECTORY.VIEW">
      <StudentsPage />
    </PermissionRoute>
  }
/> */}


<Route
  path="/results"
  element={
    <PermissionRoute permission="SCHOOL.RESULTS.VIEW">
      <ResultsDashboardPage/>
    </PermissionRoute>
  }
/>

      <Route
        path="/classes/sections/:sectionId/students"
        element={
          <PermissionRoute permission="SCHOOL.STUDENTS.DIRECTORY.VIEW">
            <StudentsPage />
          </PermissionRoute>
        }
      />
      <Route
        path="/students"
        element={
          <PermissionRoute permission="SCHOOL.STUDENTS.DIRECTORY.VIEW">
            <StudentsPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/students/new"
        element={
          <PermissionRoute permission="SCHOOL.STUDENTS.CREATE">
            <AddStudentPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/students/:id/enrollment/new"
        element={
          <PermissionRoute permission="SCHOOL.ENROLLMENTS.CREATE">
            <StudentEnrollmentPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/students/:id/edit"
        element={
          <PermissionRoute permission="SCHOOL.STUDENTS.UPDATE">
            <EditStudentPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/students/:id"
        element={
          <PermissionRoute permission="SCHOOL.STUDENTS.PROFILE.VIEW">
            <StudentDetailsPage />
          </PermissionRoute>
        }
      />

      {/* TEACHERS */}
      {/* Move all existing teacher management routes here. */}
      <Route
        path="/teachers"
        element={
          <PermissionRoute permission="SCHOOL.STAFF.VIEW">
            <TeachersPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/teachers/:id"
        element={
          <PermissionRoute permission="SCHOOL.STAFF.VIEW">
            <TeacherDetailsPage />
          </PermissionRoute>
        }
      />

      {/* PARENTS */}
      {/* Move all existing parent management routes here. */}

      <Route
        path="/parents"
        element={
          <PermissionRoute permission="SCHOOL.PARENTS.VIEW">
            <ParentsPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/parents/new"
        element={
          <PermissionRoute permission="SCHOOL.PARENTS.CREATE">
            <CreateParentPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/parents/:id"
        element={
          <PermissionRoute permission="SCHOOL.PARENTS.VIEW">
            <ParentDetailsPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/parents/:id/edit"
        element={
          <PermissionRoute permission="SCHOOL.PARENTS.UPDATE">
            <EditParentPage />
          </PermissionRoute>
        }
      />
      <Route
        path="/students/:id/parents/link"
        element={
          <PermissionRoute permission="SCHOOL.PARENTS.UPDATE">
            <LinkParentStudentPage />
          </PermissionRoute>
        }
      />

      {/* ACADEMICS */}
      {/* Move all existing academic routes here. */}

      <Route
        path="/academics"
        element={
          <PermissionRoute permission="SCHOOL.ACADEMICS.VIEW">
            <ModulePlaceholder
              title="Academics"
              description="Manage academic sessions, terms, levels, classes and sections."
            />
          </PermissionRoute>
        }
      />

      <Route
        path="/academics/levels"
        element={
          <PermissionRoute permission="SCHOOL.ACADEMICS.VIEW">
            <AcademicLevelsPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/academics/levels/new"
        element={
          <PermissionRoute permission="SCHOOL.ACADEMICS.MANAGE">
            <CreateAcademicLevelPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/academics/levels/:id"
        element={
          <PermissionRoute permission="SCHOOL.ACADEMICS.VIEW">
            <AcademicLevelDetailsPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/academics/levels/:id/edit"
        element={
          <PermissionRoute permission="SCHOOL.ACADEMICS.MANAGE">
            <EditAcademicLevelPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/academic/class-subjects"
        element={
          <PermissionRoute permission="SCHOOL.CLASS_SUBJECTS.VIEW">
            <AcademicClassSubjectsPage />
          </PermissionRoute>
        }
      />
      <Route
        path="/academic/class-subjects/:id"
        element={
          <PermissionRoute permission="SCHOOL.CLASS_SUBJECTS.VIEW">
            <AcademicClassSubjectDetailsPage />
          </PermissionRoute>
        }
      />
      <Route
        path="/academic/class-subjects/:id/edit"
        element={
          <PermissionRoute permission="SCHOOL.CLASS_SUBJECTS.MANAGE">
            <AcademicClassSubjectEditPage />
          </PermissionRoute>
        }
      />

      {/*       
      classes */}

      <Route
        path="/classes"
        element={
          <PermissionRoute permission="SCHOOL.CLASSES.VIEW">
            <AcademicClassesPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/classes/new"
        element={
          <PermissionRoute permission="SCHOOL.CLASSES.MANAGE">
            <CreateAcademicClassPage />
          </PermissionRoute>
        }
      />
      <Route
        path="/classes/:id"
        element={
          <PermissionRoute permission="SCHOOL.CLASSES.VIEW">
            <AcademicClassDetailsPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/classes/:id/edit"
        element={
          <PermissionRoute permission="SCHOOL.CLASSES.MANAGE">
            <EditAcademicClassPage />
          </PermissionRoute>
        }
      />

      {/* classs Section */}

      <Route
        path="/classes/sections"
        element={
          <PermissionRoute permission="SCHOOL.CLASSES.VIEW">
            <AcademicSectionsPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/classes/sections/new"
        element={
          <PermissionRoute permission="SCHOOL.CLASSES.MANAGE">
            <CreateAcademicSectionPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/classes/sections/:id"
        element={
          <PermissionRoute permission="SCHOOL.CLASSES.VIEW">
            <AcademicSectionDetailsPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/classes/sections/:id/edit"
        element={
          <PermissionRoute permission="SCHOOL.CLASSES.MANAGE">
            <EditAcademicSectionPage />
          </PermissionRoute>
        }
      />
      <Route
        path="/academics/sessions"
        element={
          <PermissionRoute permission="SCHOOL.ACADEMICS.VIEW">
            <AcademicSessionsPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/academics/sessions/new"
        element={
          <PermissionRoute permission="SCHOOL.ACADEMICS.MANAGE">
            <CreateAcademicSessionPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/academics/sessions/:id/edit"
        element={
          <PermissionRoute permission="SCHOOL.ACADEMICS.MANAGE">
            <EditAcademicSessionPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/academics/sessions/:id"
        element={
          <PermissionRoute permission="SCHOOL.ACADEMICS.VIEW">
            <AcademicSessionDetailsPage />
          </PermissionRoute>
        }
      />

      {/* acadenmicSubjectclass */}
      {/* Move all existing class routes here. */}
      <Route
        path="/subjects"
        element={
          <PermissionRoute permission="SCHOOL.SUBJECTS.VIEW">
            <AcademicSubjectsPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/subjects/new"
        element={
          <PermissionRoute permission="SCHOOL.SUBJECTS.MANAGE">
            <CreateAcademicSubjectPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/subjects/:id"
        element={
          <PermissionRoute permission="SCHOOL.SUBJECTS.VIEW">
            <AcademicSubjectDetailsPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/subjects/:id/edit"
        element={
          <PermissionRoute permission="SCHOOL.SUBJECTS.MANAGE">
            <EditAcademicSubjectPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/classes/:classId/subjects"
        element={
          <PermissionRoute permission="SCHOOL.CLASSES.VIEW">
            <ClassSubjectsPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/classes/:classId/subjects/new"
        element={
          <PermissionRoute permission="SCHOOL.CLASS_SUBJECTS.MANAGE">
            <AssignAcademicClassSubjectPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/academic/class-subjects/new"
        element={
          <PermissionRoute permission="SCHOOL.CLASS_SUBJECTS.MANAGE">
            <AssignAcademicClassSubjectPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/academic/class-subjects"
        element={
          <PermissionRoute permission="SCHOOL.CLASS_SUBJECTS.VIEW">
            <AcademicClassSubjectsPage />
          </PermissionRoute>
        }
      />
      <Route
        path="/academic/class-subjects/:id"
        element={
          <PermissionRoute permission="SCHOOL.CLASS_SUBJECTS.VIEW">
            <AcademicClassSubjectDetailsPage />
          </PermissionRoute>
        }
      />
      <Route
        path="/academic/class-subjects/:id/edit"
        element={
          <PermissionRoute permission="SCHOOL.CLASS_SUBJECTS.MANAGE">
            <AcademicClassSubjectEditPage />
          </PermissionRoute>
        }
      />
      {/* CLASS SUBJECT DETAILS - ALIAS */}
      <Route
        path="/classes/subjects/:id"
        element={
          <PermissionRoute permission="SCHOOL.CLASS_SUBJECTS.VIEW">
            <AcademicClassSubjectDetailsPage />
          </PermissionRoute>
        }
      />

      {/* CLASS SUBJECT EDIT - ALIAS */}
      <Route
        path="/classes/subjects/:id/edit"
        element={
          <PermissionRoute permission="SCHOOL.CLASS_SUBJECTS.MANAGE">
            <AcademicClassSubjectEditPage />
          </PermissionRoute>
        }
      />
      {/*       
      classes */}

      <Route
        path="/classes"
        element={
          <PermissionRoute permission="SCHOOL.CLASSES.VIEW">
            <AcademicClassesPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/classes/new"
        element={
          <PermissionRoute permission="SCHOOL.CLASSES.MANAGE">
            <CreateAcademicClassPage />
          </PermissionRoute>
        }
      />
      <Route
        path="/classes/:id"
        element={
          <PermissionRoute permission="SCHOOL.CLASSES.VIEW">
            <AcademicClassDetailsPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/classes/:id/edit"
        element={
          <PermissionRoute permission="SCHOOL.CLASSES.MANAGE">
            <EditAcademicClassPage />
          </PermissionRoute>
        }
      />

      {/* classs Section */}

      <Route
        path="/classes/sections"
        element={
          <PermissionRoute permission="SCHOOL.CLASSES.VIEW">
            <AcademicSectionsPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/classes/sections/new"
        element={
          <PermissionRoute permission="SCHOOL.CLASSES.MANAGE">
            <CreateAcademicSectionPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/classes/sections/:id"
        element={
          <PermissionRoute permission="SCHOOL.CLASSES.VIEW">
            <AcademicSectionDetailsPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/classes/sections/:id/edit"
        element={
          <PermissionRoute permission="SCHOOL.CLASSES.MANAGE">
            <EditAcademicSectionPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/classes/:classId/teachers"
        element={
          <PermissionRoute permission="SCHOOL.TEACHING_ASSIGNMENTS.VIEW">
            <ClassTeachersPage />
          </PermissionRoute>
        }
      />
      {/* <Route
  path="/classes/sections/:classId/teachers"
  element={
    <PermissionRoute permission="SCHOOL.TEACHING_ASSIGNMENTS.VIEW">
      <ClassTeachersPage />
    </PermissionRoute>
  }
/> */}
      {/* Program */}
      <Route
        path="/academics/departments"
        element={
          <PermissionRoute permission="SCHOOL.ACADEMICS.VIEW">
            <AcademicProgramsPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/academics/departments/new"
        element={
          <PermissionRoute permission="SCHOOL.ACADEMICS.MANAGE">
            <AcademicProgramFormPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/academics/departments/:id/edit"
        element={
          <PermissionRoute permission="SCHOOL.ACADEMICS.MANAGE">
            <AcademicProgramFormPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/academics/departments/:id"
        element={
          <PermissionRoute permission="SCHOOL.ACADEMICS.VIEW">
            <AcademicProgramDetailsPage />
          </PermissionRoute>
        }
      />

      {/* ATTENDANCE */}
      {/* Move all existing attendance routes here. */}

      <Route
        path="/attendance"
        element={<Navigate to="/academic/attendance" replace />}
      />
      <Route
        path="/classes/:id/attendance"
        element={
          <PermissionRoute permission="SCHOOL.ATTENDANCE.MARK">
            <ClassAttendancePage />
          </PermissionRoute>
        }
      />
      <Route
        path="/academic/attendance"
        element={
          <PermissionRoute permission="SCHOOL.ATTENDANCE.VIEW">
            <AttendanceSessionsPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/academic/attendance/sessions/:sessionId"
        element={
          <PermissionRoute permission="SCHOOL.ATTENDANCE.VIEW">
            <AttendanceSessionPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/academic/attendance/today"
        element={
          <PermissionRoute permission="SCHOOL.ATTENDANCE.MARK">
            <TeacherAttendanceTodayPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/academic/attendance/corrections"
        element={
          <PermissionRoute permission="SCHOOL.ATTENDANCE.CORRECT">
            <AttendanceCorrectionsPage />
          </PermissionRoute>
        }
      />
      {/* TIMETABLE */}
      {/* Move all existing timetable routes here. */}
      {/* TIMETABLE */}

      <Route
        path="/academic/timetable"
        element={
          <PermissionRoute permission="SCHOOL.TIMETABLE.VIEW">
            <TimetableConfigurationPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/academic/timetable/rooms"
        element={
          <PermissionRoute permission="SCHOOL.TIMETABLE.MANAGE">
            <TimetableRoomsPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/academic/timetable/builder"
        element={
          <PermissionRoute permission="SCHOOL.TIMETABLE.MANAGE">
            <TimetableBuilderPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/academic/timetable/configuration"
        element={
          <PermissionRoute permission="SCHOOL.TIMETABLE.MANAGE">
            <TimetableConfigurationPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/announcements"
        element={
          <PermissionRoute permission="SCHOOL.ANNOUNCEMENTS.VIEW">
            <ModulePlaceholder
              title="Announcements"
              description="Create and manage school-wide and targeted announcements."
            />
          </PermissionRoute>
        }
      />

      {/* EXAMINATIONS */}
      {/* Move all existing examination management routes here. */}

      {/* EXAMINATIONS */}
      <Route
        path="/academic/examinations"
        element={
          <PermissionRoute permission="SCHOOL.EXAMINATIONS.VIEW">
            <ExamsPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/academic/examinations/:examId"
        element={
          <PermissionRoute permission="SCHOOL.EXAMINATIONS.VIEW">
            <ExamDetailsPage />
          </PermissionRoute>
        }
      />

      <Route
        path="/academic/examinations/:examId/subjects/:examSubjectId/questions"
        element={
          <PermissionRoute permission="SCHOOL.EXAMINATIONS.MANAGE">
            <ExamSubjectQuestionsPage />
          </PermissionRoute>
        }
      />

      {/* Backwards-compatible URL for the sidebar's existing link. */}
      <Route
        path="/examinations"
        element={<Navigate to="/academic/examinations" replace />}
      />

      {/* RESULTS */}
      {/* Move all existing result management routes here. */}
      <Route
        path="/results"
        element={
          <PermissionRoute permission="SCHOOL.RESULTS.VIEW">
            <ModulePlaceholder
              title="Results"
              description="Manage subject results, term results, grading configurations and publishing."
            />
          </PermissionRoute>
        }
      />

      {/* FINANCE */}
      {/* Move all existing finance routes here. */}

      <Route
        path="/finance"
        element={
          <PermissionRoute permission="SCHOOL.FINANCE.DASHBOARD.VIEW">
            <ModulePlaceholder
              title="Finance"
              description="Manage school fees, payments, invoices, expenses and financial records."
            />
          </PermissionRoute>
        }
      />

      {/* =================================================
                      AI
                  ================================================= */}

      <Route
        path="/admin/ai"
        element={
          <PermissionRoute permission="SCHOOL.AI.VIEW">
            <AIUsageDashboardPage />
          </PermissionRoute>
        }
      />

      {/* =================================================
                      SETTINGS
                  ================================================= */}

      {/* ANNOUNCEMENTS */}
      {/* Move all existing announcement routes here. */}

      {/* CALENDAR */}
      {/* Move all existing calendar routes here. */}
      <Route
        path="/calendar"
        element={
          <PermissionRoute permission="SCHOOL.CALENDAR.VIEW">
            <ModulePlaceholder
              title="Calendar & Events"
              description="Manage school events, academic dates, meetings, holidays and reminders."
            />
          </PermissionRoute>
        }
      />

      {/* SETTINGS */}
      {/* Move your existing settings routes here. */}

      <Route
        path="/settings"
        element={
          <PermissionRoute permission="SCHOOL.SETTINGS.VIEW">
            <ModulePlaceholder
              title="Settings"
              description="Configure your school's profile, branding, preferences, users and system settings."
            />
          </PermissionRoute>
        }
      />
    </Route>
  </Route>,
)
