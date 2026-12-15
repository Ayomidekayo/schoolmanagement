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
      section: {
        is: {
          isDeleted: false,
          class: {
            is: { schoolId },
          },
        },
      },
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
  sectionId: string;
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



// type StudentTimetableEnrollment = {
//   academicSessionId: string;
//   termId: string | null;
//   classId: string;
//   sectionId: string;
//   programId: string | null;
// };

// /**
//  * Reads only published schedules matching the student's own current
//  * enrollment. The school-wide schedule is independent of the class/section
//  * timetable, as defined by the timetable builder.
//  *
//  * The active timetable schema stores scope/classId/sectionId on
//  * TimetableSchedule; TimetableEntry has no classId or sectionId fields.
//  */
// export async function findPublishedTimetablesForStudent(
//   schoolId: string,
//   enrollment: StudentTimetableEnrollment,
// ) {
//   return prisma.timetableSchedule.findMany({
//     where: {
//       schoolId,
//       isDeleted: false,
//       status: "PUBLISHED",
//       academicSessionId: enrollment.academicSessionId,
//       // A timetable is either term-specific or session-wide. Match the
//       // enrollment's exact term scope; do not silently mix periods.
//       termId: enrollment.termId,
//       OR: [
//         {
//           scope: "SCHOOL",
//           classId: null,
//           sectionId: null,
//         },
//         {
//           scope: "CLASS",
//           classId: enrollment.classId,
//           sectionId: null,
//         },
//         {
//           scope: "SECTION",
//           classId: enrollment.classId,
//           sectionId: enrollment.sectionId,
//         },
//       ],
//     },
//     orderBy: [
//       { scope: "asc" },
//       { version: "desc" },
//       { publishedAt: "desc" },
//     ],
//     select: {
//       id: true,
//       scope: true,
//       name: true,
//       version: true,
//       classId: true,
//       sectionId: true,
//       configurationId: true,
//       publishedAt: true,
//       configuration: {
//         select: {
//           id: true,
//           name: true,
//           workingDays: true,
//           periods: {
//             where: { isDeleted: false },
//             orderBy: { sequence: "asc" },
//             select: {
//               id: true,
//               name: true,
//               startTime: true,
//               endTime: true,
//               sequence: true,
//             },
//           },
//           breaks: {
//             where: { isDeleted: false },
//             orderBy: [{ afterPeriod: "asc" }, { name: "asc" }],
//             select: {
//               id: true,
//               name: true,
//               afterPeriod: true,
//               durationMinutes: true,
//               type: true,
//             },
//           },
//         },
//       },
//       entries: {
//         where: {
//           schoolId,
//           academicSessionId: enrollment.academicSessionId,
//           termId: enrollment.termId,
//           isDeleted: false,
//           isActive: true,
//           OR: [
//             // Manually entered school/class activities have no ClassSubject.
//             { classSubjectId: null },
//             {
//               classSubject: {
//                 is: {
//                   schoolId,
//                   OR: enrollment.programId
//                     ? [{ programId: null }, { programId: enrollment.programId }]
//                     : [{ programId: null }],
//                   subject: {
//                     is: { schoolId },
//                   },
//                 },
//               },
//             },
//           ],
//         },
//         orderBy: [{ dayOfWeek: "asc" }, { createdAt: "asc" }],
//         select: {
//           id: true,
//           dayOfWeek: true,
//           customSubjectName: true,
//           teacherId: true,
//           period: {
//             select: {
//               id: true,
//               name: true,
//               startTime: true,
//               endTime: true,
//               sequence: true,
//             },
//           },
//           classSubject: {
//             select: {
//               id: true,
//               programId: true,
//               subject: {
//                 select: {
//                   id: true,
//                   name: true,
//                   code: true,
//                 },
//               },
//               teacher: {
//                 select: {
//                   id: true,
//                   firstName: true,
//                   lastName: true,
//                 },
//               },
//             },
//           },
//           teacher: {
//             select: {
//               id: true,
//               firstName: true,
//               lastName: true,
//             },
//           },
//           room: {
//             select: {
//               id: true,
//               name: true,
//             },
//           },
//         },
//       },
//     },
//   });
// }


type StudentTimetableEnrollment = {
  academicSessionId: string;
  termId: string | null;
  classId: string;
  sectionId: string;
  programId: string | null;
};

/**
 * Reads only published schedules matching the student's own current
 * enrollment. The school-wide schedule is independent of the class/section
 * timetable, as defined by the timetable builder.
 *
 * The active timetable schema stores scope/classId/sectionId on
 * TimetableSchedule; TimetableEntry has no classId or sectionId fields.
 */
export async function findPublishedTimetablesForStudent(
  schoolId: string,
  enrollment: StudentTimetableEnrollment,
) {
  return prisma.timetableSchedule.findMany({
    where: {
      schoolId,
      isDeleted: false,
      status: "PUBLISHED",
      academicSessionId: enrollment.academicSessionId,
      // A timetable is either term-specific or session-wide. Match the
      // enrollment's exact term scope; do not silently mix periods.
      termId: enrollment.termId,
      OR: [
        {
          scope: "SCHOOL",
          classId: null,
          sectionId: null,
        },
        {
          scope: "CLASS",
          classId: enrollment.classId,
          sectionId: null,
        },
        {
          scope: "SECTION",
          classId: enrollment.classId,
          sectionId: enrollment.sectionId,
        },
      ],
    },
    orderBy: [
      { scope: "asc" },
      { version: "desc" },
      { publishedAt: "desc" },
    ],
    select: {
      id: true,
      scope: true,
      name: true,
      version: true,
      classId: true,
      sectionId: true,
      configurationId: true,
      publishedAt: true,
      configuration: {
        select: {
          id: true,
          name: true,
          workingDays: true,
          periods: {
            where: { isDeleted: false },
            orderBy: { sequence: "asc" },
            select: {
              id: true,
              name: true,
              startTime: true,
              endTime: true,
              sequence: true,
            },
          },
          breaks: {
            where: { isDeleted: false },
            orderBy: [{ afterPeriod: "asc" }, { name: "asc" }],
            select: {
              id: true,
              name: true,
              afterPeriod: true,
              durationMinutes: true,
              type: true,
            },
          },
        },
      },
      entries: {
        where: {
          schoolId,
          academicSessionId: enrollment.academicSessionId,
          termId: enrollment.termId,
          isDeleted: false,
          isActive: true,
          OR: [
            // Manually entered school/class activities have no ClassSubject.
            { classSubjectId: null },
            {
              classSubject: {
                is: {
                  schoolId,
                  OR: enrollment.programId
                    ? [{ programId: null }, { programId: enrollment.programId }]
                    : [{ programId: null }],
                  subject: {
                    is: { schoolId },
                  },
                },
              },
            },
          ],
        },
        orderBy: [{ dayOfWeek: "asc" }, { createdAt: "asc" }],
        select: {
          id: true,
          dayOfWeek: true,
          customSubjectName: true,
          teacherId: true,
          period: {
            select: {
              id: true,
              name: true,
              startTime: true,
              endTime: true,
              sequence: true,
            },
          },
          classSubject: {
            select: {
              id: true,
              programId: true,
              subject: {
                select: {
                  id: true,
                  name: true,
                  code: true,
                },
              },
              teacher: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                },
              },
            },
          },
          teacher: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
            },
          },
          room: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
    },
  });
}