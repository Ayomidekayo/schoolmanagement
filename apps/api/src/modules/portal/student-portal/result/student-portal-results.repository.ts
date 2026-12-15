import { prisma } from "../../../../database/prisma.js";



/**
 * The Student profile is always resolved through the authenticated account
 * and school. A browser-supplied studentId is never accepted.
 */
export async function findStudentForResults(schoolId: string, userId: string) {
  return prisma.student.findFirst({
    where: {
      schoolId,
      userId,
      isDeleted: false,
      status: "ACTIVE",
    },
    select: {
      id: true,
      admissionNumber: true,
      firstName: true,
      middleName: true,
      lastName: true,
    },
  });
}

/**
 * Draft results are deliberately excluded. Subject-result and term-result
 * publication are independent, so each collection is filtered separately.
 */
export async function findPublishedResultsForStudent(
  schoolId: string,
  studentId: string,
) {
  const [subjectResults, termResults] = await prisma.$transaction([
    prisma.subjectResult.findMany({
      where: {
        schoolId,
        studentId,
        isDeleted: false,
        status: "PUBLISHED",
        academicSession: {
          is: { schoolId, isDeleted: false },
        },
        term: {
          is: {
            isDeleted: false,
            academicSession: { is: { schoolId, isDeleted: false } },
          },
        },
        classSubject: {
          is: {
            schoolId,
            isDeleted: false,
            subject: { is: { schoolId, isDeleted: false } },
          },
        },
      },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      select: {
        id: true,
        academicSessionId: true,
        termId: true,
        classSubjectId: true,
        assessmentPercentage: true,
        assessmentContribution: true,
        examPercentage: true,
        examContribution: true,
        finalPercentage: true,
        grade: true,
        remark: true,
        position: true,
        publishedAt: true,
        academicSession: {
          select: {
            id: true,
            name: true,
            startDate: true,
            endDate: true,
            isCurrent: true,
          },
        },
        term: {
          select: {
            id: true,
            name: true,
            sequence: true,
            startDate: true,
            endDate: true,
            isCurrent: true,
          },
        },
        classSubject: {
          select: {
            id: true,
            class: {
              select: { id: true, name: true, code: true },
            },
            subject: {
              select: { id: true, name: true, code: true },
            },
          },
        },
      },
    }),
    prisma.termResult.findMany({
      where: {
        schoolId,
        studentId,
        isDeleted: false,
        status: "PUBLISHED",
        academicSession: {
          is: { schoolId, isDeleted: false },
        },
        term: {
          is: {
            isDeleted: false,
            academicSession: { is: { schoolId, isDeleted: false } },
          },
        },
        academicClass: {
          is: { schoolId, isDeleted: false },
        },
      },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      select: {
        id: true,
        academicSessionId: true,
        termId: true,
        totalScore: true,
        averageScore: true,
        totalSubjects: true,
        passedSubjects: true,
        failedSubjects: true,
        grade: true,
        remark: true,
        position: true,
        publishedAt: true,
        academicSession: {
          select: {
            id: true,
            name: true,
            startDate: true,
            endDate: true,
            isCurrent: true,
          },
        },
        term: {
          select: {
            id: true,
            name: true,
            sequence: true,
            startDate: true,
            endDate: true,
            isCurrent: true,
          },
        },
        academicClass: {
          select: { id: true, name: true, code: true },
        },
        section: {
          select: { id: true, name: true, code: true },
        },
      },
    }),
  ]);

  return { subjectResults, termResults };
}
