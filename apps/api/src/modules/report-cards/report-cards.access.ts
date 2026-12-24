// import type { NextFunction, Request, Response } from "express";
// import { prisma } from "../../database/prisma.js";

// type SchoolAuth = {
//   userId?: string;
//   schoolId?: string;
//   roles?: string[];
// };

// type AuthenticatedRequest = Request & { auth?: SchoolAuth };

// function singleValue(value: unknown): string | null {
//   return typeof value === "string" && value.trim() ? value.trim() : null;
// }

// function roleSet(req: Request): Set<string> {
//   const roles = (req as AuthenticatedRequest).auth?.roles ?? [];
//   return new Set(roles.map((role) => role.toUpperCase()));
// }

// function isSchoolWideAdministrator(req: Request): boolean {
//   const roles = roleSet(req);
//   return roles.has("SCHOOL_OWNER") || roles.has("SCHOOL_ADMIN");
// }

// /**
//  * School Owner/Admin may access school-wide report cards.
//  * Non-administrator staff must be assigned to the student's class or at least
//  * one subject in that class for the selected academic session. This check is repeated for
//  * JSON preview, PDF preview/download and details updates; do not rely on the
//  * React page's class/student filters as authorization.
//  */
// export async function requireTeacherReportCardAssignment(
//   req: Request,
//   res: Response,
//   next: NextFunction,
// ) {
//   try {
//     if (isSchoolWideAdministrator(req)) return next();

//     const auth = (req as AuthenticatedRequest).auth;

//     // Every non-owner/non-admin staff member must have a staff profile and
//     // a period-specific assignment. The permission middleware still runs first.
//     const schoolId = auth?.schoolId?.trim();
//     const userId = auth?.userId?.trim();
//     const studentId = singleValue(req.params.studentId);
//     const academicSessionId = singleValue(req.query.academicSessionId);
//     const termId = singleValue(req.query.termId);

//     if (!schoolId || !userId || !studentId || !academicSessionId || !termId) {
//       return res.status(400).json({
//         success: false,
//         message: "Student, academic session and term are required to verify teacher report-card access.",
//       });
//     }

//     // Prefer a term-specific enrolment; fall back to session-wide placement.
//     const exactEnrollment = await prisma.enrollment.findFirst({
//       where: {
//         studentId,
//         academicSessionId,
//         termId,
//         isDeleted: false,
//         student: { is: { schoolId, isDeleted: false } },
//       },
//       select: { classId: true },
//     });
//     const enrollment = exactEnrollment ?? await prisma.enrollment.findFirst({
//       where: {
//         studentId,
//         academicSessionId,
//         termId: null,
//         isDeleted: false,
//         student: { is: { schoolId, isDeleted: false } },
//       },
//       select: { classId: true },
//     });

//     if (!enrollment) {
//       return res.status(403).json({
//         success: false,
//         message: "You do not have access to this student's report card for the selected academic period.",
//       });
//     }

//     const staff = await prisma.staff.findFirst({
//       where: {
//         schoolId,
//         userId,
//         status: "ACTIVE",
//         isDeleted: false,
//       },
//       select: { id: true },
//     });

//     if (!staff) {
//       return res.status(403).json({
//         success: false,
//         message: "An active teacher profile is required to access assigned-class report cards.",
//       });
//     }

//     const now = new Date();
//     const validityWindow = {
//       validFrom: { lte: now },
//       AND: [{ OR: [{ validUntil: null }, { validUntil: { gte: now } }] }],
//     };

//     const [classAssignment, subjectAssignment, legacySubjectAssignment] = await Promise.all([
//       prisma.staffClassAssignment.findFirst({
//         where: {
//           schoolId,
//           staffId: staff.id,
//           academicSessionId,
//           classId: enrollment.classId,
//           isActive: true,
//           ...validityWindow,
//         },
//         select: { id: true },
//       }),
//       prisma.staffSubjectAssignment.findFirst({
//         where: {
//           schoolId,
//           staffId: staff.id,
//           academicSessionId,
//           isActive: true,
//           ...validityWindow,
//           classSubject: {
//             is: {
//               schoolId,
//               classId: enrollment.classId,
//               isDeleted: false,
//               isActive: true,
//             },
//           },
//         },
//         select: { id: true },
//       }),
//       // Compatibility with older records that assigned a teacher directly
//       // through ClassSubject.teacherId before StaffSubjectAssignment existed.
//       prisma.classSubject.findFirst({
//         where: {
//           schoolId,
//           classId: enrollment.classId,
//           isDeleted: false,
//           isActive: true,
//           teacher: {
//             is: {
//               id: staff.id,
//               schoolId,
//               status: "ACTIVE",
//               isDeleted: false,
//             },
//           },
//         },
//         select: { id: true },
//       }),
//     ]);

//     if (!classAssignment && !subjectAssignment && !legacySubjectAssignment) {
//       return res.status(403).json({
//         success: false,
//         message: "You can only access report cards for classes or subjects assigned to you.",
//       });
//     }

//     return next();
//   } catch (error) {
//     return next(error);
//   }
// }

// /** Teachers may prepare the class-teacher remark and behavioural ratings, but
//  * cannot overwrite the principal's remark. Owner/Admin can update both. */
// export function protectPrincipalRemarkForTeachers(
//   req: Request,
//   _res: Response,
//   next: NextFunction,
// ) {
//   if (isSchoolWideAdministrator(req)) return next();

//   if (req.body && typeof req.body === "object") {
//     const body = req.body as Record<string, unknown>;
//     delete body.principalRemark;
//   }

//   return next();
// }

import type { NextFunction, Request, RequestHandler, Response } from "express";
import { prisma } from "../../database/prisma.js";

type SchoolAuth = {
  userId?: string;
  schoolId?: string;
  roles?: string[];
};

type AuthenticatedRequest = Request & { auth?: SchoolAuth };

function singleValue(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function roleSet(req: Request): Set<string> {
  const roles = (req as AuthenticatedRequest).auth?.roles ?? [];
  return new Set(roles.map((role) => role.toUpperCase()));
}

function isSchoolWideAdministrator(req: Request): boolean {
  const roles = roleSet(req);
  return roles.has("SCHOOL_OWNER") || roles.has("SCHOOL_ADMIN");
}

function isParentOrStudent(req: Request): boolean {
  const roles = roleSet(req);
  return [
    "PARENT",
    "GUARDIAN",
    "SCHOOL_PARENT",
    "PARENT_GUARDIAN",
    "STUDENT_GUARDIAN",
    "STUDENT",
    "SCHOOL_STUDENT",
    "LEARNER",
  ].some((role) => roles.has(role));
}

/**
 * Owners and administrators may access school-wide reports. Parents and
 * students pass through to the dedicated self-service permission guard, which
 * must verify linked-child / own-student access. Other staff need a live class
 * or subject assignment for the selected academic period.
 */
export const requireTeacherReportCardAssignment: RequestHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (isSchoolWideAdministrator(req) || isParentOrStudent(req)) return next();

    const auth = (req as AuthenticatedRequest).auth;
    const schoolId = auth?.schoolId?.trim();
    const userId = auth?.userId?.trim();
    const studentId = singleValue(req.params.studentId);
    const academicSessionId = singleValue(req.query.academicSessionId);
    const termId = singleValue(req.query.termId);

    if (!schoolId || !userId || !studentId || !academicSessionId || !termId) {
      return res.status(400).json({
        success: false,
        message: "Student, academic session and term are required to verify teacher report-card access.",
      });
    }

    const exactEnrollment = await prisma.enrollment.findFirst({
      where: {
        studentId,
        academicSessionId,
        termId,
        isDeleted: false,
        student: { is: { schoolId, isDeleted: false } },
      },
      select: { classId: true },
    });
    const enrollment = exactEnrollment ?? await prisma.enrollment.findFirst({
      where: {
        studentId,
        academicSessionId,
        termId: null,
        isDeleted: false,
        student: { is: { schoolId, isDeleted: false } },
      },
      select: { classId: true },
    });

    if (!enrollment) {
      return res.status(403).json({
        success: false,
        message: "You do not have access to this student's report card for the selected academic period.",
      });
    }

    const staff = await prisma.staff.findFirst({
      where: { schoolId, userId, status: "ACTIVE", isDeleted: false },
      select: { id: true },
    });
    if (!staff) {
      return res.status(403).json({
        success: false,
        message: "An active teacher profile is required to access assigned-class report cards.",
      });
    }

    const now = new Date();
    const validityWindow = {
      validFrom: { lte: now },
      AND: [{ OR: [{ validUntil: null }, { validUntil: { gte: now } }] }],
    };

    const [classAssignment, subjectAssignment, legacySubjectAssignment] = await Promise.all([
      prisma.staffClassAssignment.findFirst({
        where: {
          schoolId,
          staffId: staff.id,
          academicSessionId,
          classId: enrollment.classId,
          isActive: true,
          ...validityWindow,
        },
        select: { id: true },
      }),
      prisma.staffSubjectAssignment.findFirst({
        where: {
          schoolId,
          staffId: staff.id,
          academicSessionId,
          isActive: true,
          ...validityWindow,
          classSubject: {
            is: {
              schoolId,
              classId: enrollment.classId,
              isDeleted: false,
              isActive: true,
            },
          },
        },
        select: { id: true },
      }),
      prisma.classSubject.findFirst({
        where: {
          schoolId,
          classId: enrollment.classId,
          isDeleted: false,
          isActive: true,
          teacher: {
            is: {
              id: staff.id,
              schoolId,
              status: "ACTIVE",
              isDeleted: false,
            },
          },
        },
        select: { id: true },
      }),
    ]);

    if (!classAssignment && !subjectAssignment && !legacySubjectAssignment) {
      return res.status(403).json({
        success: false,
        message: "You can only access report cards for classes or subjects assigned to you.",
      });
    }

    return next();
  } catch (error) {
    return next(error);
  }
};

/** Teachers may prepare class-teacher remarks and ratings, but cannot replace
 * the principal's remark. Owner/Admin may update both fields. */
export const protectPrincipalRemarkForTeachers: RequestHandler = (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  if (isSchoolWideAdministrator(req)) return next();
  if (req.body && typeof req.body === "object") {
    delete (req.body as Record<string, unknown>).principalRemark;
  }
  return next();
};

