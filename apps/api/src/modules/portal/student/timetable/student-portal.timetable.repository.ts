// import { prisma } from "../../../../database/prisma.js";

import { prisma } from "../../../../database/prisma.js";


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


type StudentTimetableEnrollment = {
  academicSessionId: string;
  termId: string | null;
  classId: string;
  sectionId: string | null;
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
        ...(enrollment.sectionId
          ? [
              {
                scope: "SECTION" as const,
                classId: enrollment.classId,
                sectionId: enrollment.sectionId,
              },
            ]
          : []),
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