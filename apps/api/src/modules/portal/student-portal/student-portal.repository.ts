import { prisma } from "../../../database/prisma.js";


/**
 * Resolve the student's school-specific profile from the authenticated account.
 * A Student row with userId = null is intentionally not eligible for portal access.
 */
export async function findStudentByUser(schoolId: string, userId: string) {
  return prisma.student.findFirst({
    where: {
      schoolId,
      userId,
      isDeleted: false,
      status: "ACTIVE",
    },
    select: {
      id: true,
      schoolId: true,
      userId: true,
      admissionNumber: true,
      firstName: true,
      middleName: true,
      lastName: true,
      dateOfBirth: true,
      gender: true,
      email: true,
      phone: true,
      address: true,
      status: true,
      profilePhotoUrl: true,
      createdAt: true,
      updatedAt: true,
      user: {
        select: {
          email: true,
          profilePhotoUrl: true,
        },
      },
      parents: {
        where: {
          isDeleted: false,
          parent: {
            is: {
              schoolId,
              isDeleted: false,
              isActive: true,
            },
          },
        },
        orderBy: [
          { isPrimary: "desc" },
          { createdAt: "asc" },
        ],
        select: {
          relationship: true,
          isPrimary: true,
          isEmergency: true,
          receivesAlerts: true,
          parent: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              phone: true,
            },
          },
        },
      },
    },
  });
}

/**
 * Load only enrolments connected to this student's profile and school.
 * Historical and inactive enrolments are included for read-only history.
 */
export async function findStudentEnrollments(schoolId: string, studentId: string) {
  return prisma.enrollment.findMany({
    where: {
      studentId,
      isDeleted: false,
      student: {
        is: {
          schoolId,
          isDeleted: false,
        },
      },
      academicSession: {
        is: {
          schoolId,
          isDeleted: false,
        },
      },
      class: {
        is: {
          schoolId,
          isDeleted: false,
        },
      },
      OR: [
        // Null section is valid for schools that manage attendance/enrollment class-wide.
        { sectionId: null },
        {
          section: {
            is: {
              isDeleted: false,
              class: {
                is: { schoolId },
              },
            },
          },
        },
      ],
    },
    orderBy: [
      { enrolledAt: "desc" },
      { createdAt: "desc" },
    ],
    select: {
      id: true,
      studentId: true,
      academicSessionId: true,
      termId: true,
      classId: true,
      sectionId: true,
      programId: true,
      status: true,
      enrolledAt: true,
      completedAt: true,
      academicSession: {
        select: {
          id: true,
          name: true,
          campusId: true,
          startDate: true,
          endDate: true,
          isCurrent: true,
          isActive: true,
          campus: {
            select: {
              id: true,
              name: true,
              isActive: true,
            },
          },
        },
      },
      term: {
        select: {
          id: true,
          name: true,
          startDate: true,
          endDate: true,
          sequence: true,
          isCurrent: true,
          isActive: true,
        },
      },
      class: {
        select: {
          id: true,
          name: true,
          code: true,
          level: {
            select: {
              id: true,
              name: true,
              code: true,
              sequence: true,
            },
          },
        },
      },
      section: {
        select: {
          id: true,
          name: true,
          code: true,
        },
      },
      program: {
        select: {
          id: true,
          name: true,
          code: true,
        },
      },
    },
  });
}

/**
 * Resolve the subject allocations attached to the student's current class.
 * Common subjects and the student's own programme subjects are included.
 */
export async function findSubjectsForEnrollment(input: {
  schoolId: string;
  classId: string;
  programId: string | null;
}) {
  return prisma.classSubject.findMany({
    where: {
      schoolId: input.schoolId,
      classId: input.classId,
      isDeleted: false,
      isActive: true,
      subject: {
        is: {
          schoolId: input.schoolId,
          isDeleted: false,
          isActive: true,
        },
      },
      ...(input.programId
        ? { OR: [{ programId: null }, { programId: input.programId }] }
        : { programId: null }),
    },
    orderBy: [{ createdAt: "asc" }],
    select: {
      id: true,
      isCompulsory: true,
      programId: true,
      subject: {
        select: {
          id: true,
          name: true,
          code: true,
          description: true,
          isCompulsory: true,
        },
      },
      teacher: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          staffNumber: true,
        },
      },
    },
  });
}

/**
 * Returns the authenticated student's finalized attendance records for one
 * exact enrolment. Open registers are deliberately excluded so provisional
 * marks never appear as confirmed attendance.
 */
export async function findStudentAttendanceRecords(input: {
  schoolId: string;
  studentId: string;
  academicSessionId: string;
  termId: string | null;
  classId: string;
  sectionId: string | null;
}) {
  return prisma.attendanceRecord.findMany({
    where: {
      studentId: input.studentId,
      isDeleted: false,
      student: {
        is: {
          schoolId: input.schoolId,
          isDeleted: false,
        },
      },
      session: {
        is: {
          schoolId: input.schoolId,
          isDeleted: false,
          status: "CLOSED",
          academicSessionId: input.academicSessionId,
          termId: input.termId,
          classId: input.classId,
          sectionId: input.sectionId,
        },
      },
    },
    orderBy: [
      { session: { attendanceDate: "desc" } },
      { createdAt: "desc" },
    ],
    select: {
      id: true,
      status: true,
      method: true,
      checkInTime: true,
      session: {
        select: {
          id: true,
          attendanceDate: true,
        },
      },
    },
  });
}
