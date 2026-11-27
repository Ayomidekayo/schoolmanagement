import { prisma } from "../../database/prisma.js";
import { calculateGrade, calculateOverallGrade } from "./result.utils.js";

export async function calculateSubjectResult(
  schoolId: string,
  studentId: string,
  classSubjectId: string,
  academicSessionId: string,
  termId: string,
) {
  // 1. Verify student belongs to this school
  const student = await prisma.student.findFirst({
    where: {
      id: studentId,
      schoolId,
      status: "ACTIVE",
    },
  });

  if (!student) {
    throw new Error("Student not found");
  }

  // 2. Verify class subject belongs to this school
  const classSubject = await prisma.classSubject.findFirst({
    where: {
      id: classSubjectId,
      class: {
        schoolId,
      },
    },
    include: {
      subject: true,
    },
  });

  if (!classSubject) {
    throw new Error("Class subject not found");
  }

  // 3. Get the active grading configuration
  // IMPORTANT: components must be explicitly included
  const configuration =
    await prisma.gradingConfiguration.findFirst({
      where: {
        schoolId,
        academicSessionId,
        termId,
        status: "ACTIVE",
      },
      include: {
        components: true,
      },
    });

  if (!configuration) {
    throw new Error(
      "No active grading configuration found for this term",
    );
  }

  // 4. Find the assessment component
  const assessmentComponent =
    configuration.components.find(
      (component) =>
        component.type === "ASSESSMENT",
    );

  // 5. Find the exam component
  const examComponent =
    configuration.components.find(
      (component) =>
        component.type === "EXAM",
    );

  // 6. Get published assessments for this subject
  const assessments =
    await prisma.assessment.findMany({
      where: {
        schoolId,
        academicSessionId,
        termId,
        classSubjectId,
        status: "PUBLISHED",
      },
      include: {
        scores: {
          where: {
            studentId,
          },
        },
      },
    });

  // 7. Calculate assessment percentage
  let assessmentPercentage = 0;

  if (assessmentComponent) {
    let totalScore = 0;
    let totalMarks = 0;

    for (const assessment of assessments) {
      const score = assessment.scores[0];

      // If the student has no score for this assessment,
      // don't include it in the calculation.
      if (!score) {
        continue;
      }

      totalScore += Number(score.score);
      totalMarks += Number(assessment.totalMarks);
    }

    if (totalMarks > 0) {
      assessmentPercentage =
        (totalScore / totalMarks) * 100;
    }
  }

  // 8. Get published examination results
  const examResults =
    await prisma.resultItem.findMany({
      where: {
        studentId,

        examSubject: {
          classSubjectId,

          exam: {
            schoolId,
            academicSessionId,
            termId,
          },
        },

        attempt: {
          status: "PUBLISHED",
        },
      },

      include: {
        examSubject: {
          include: {
            exam: true,
          },
        },
      },
    });

  // 9. Calculate examination percentage
  let examPercentage = 0;

  if (
    examComponent &&
    examResults.length > 0
  ) {
    /*
     * Currently, if there are multiple published exams
     * for the same subject, we use the first result.
     *
     * This can later be changed to explicitly identify
     * the FINAL exam or aggregate multiple exams according
     * to the school's grading configuration.
     */
    const examResult = examResults[0];

    examPercentage = Number(
      examResult.percentage,
    );
  }

  // 10. Calculate weighted assessment contribution
  const assessmentContribution =
    assessmentComponent
      ? (assessmentPercentage *
          Number(assessmentComponent.weight)) /
        100
      : 0;

  // 11. Calculate weighted examination contribution
  const examContribution =
    examComponent
      ? (examPercentage *
          Number(examComponent.weight)) /
        100
      : 0;

  // 12. Calculate final percentage
  const finalPercentage =
    assessmentContribution +
    examContribution;

  // 13. Calculate grade and remark
  const { grade, remark } =
    calculateGrade(finalPercentage);

  // 14. Return calculated subject result
  return {
    studentId,
    classSubjectId,

    subject: classSubject.subject.name,

    assessmentPercentage,
    assessmentWeight:
      assessmentComponent
        ? Number(
            assessmentComponent.weight,
          )
        : 0,

    assessmentContribution,

    examPercentage,

    examWeight:
      examComponent
        ? Number(examComponent.weight)
        : 0,

    examContribution,

    finalPercentage,

    grade,
    remark,
  };
}

export async function generateSubjectResult(
  schoolId: string,
  studentId: string,
  classSubjectId: string,
  academicSessionId: string,
  termId: string,
) {
  // Check whether this result already exists
  const existing = await prisma.subjectResult.findUnique({
    where: {
      studentId_academicSessionId_termId_classSubjectId: {
        studentId,
        academicSessionId,
        termId,
        classSubjectId,
      },
    },
  });

  // Do not allow an already-published result to be recalculated
  if (existing?.status === "PUBLISHED") {
    throw new Error(
      "This subject result has already been published",
    );
  }

  // Calculate the current result
  const calculated = await calculateSubjectResult(
    schoolId,
    studentId,
    classSubjectId,
    academicSessionId,
    termId,
  );

  // Continue with the rest of your existing code...


  const configuration =
    await prisma.gradingConfiguration.findFirst({
      where: {
        schoolId,
        academicSessionId,
        termId,
        status: "ACTIVE",
      },
      include: {
        components: true,
      },
    });

  if (!configuration) {
    throw new Error(
      "No active grading configuration found",
    );
  }

  const assessmentComponent =
    configuration.components.find(
      (component) =>
        component.type === "ASSESSMENT",
    );

  const examComponent =
    configuration.components.find(
      (component) =>
        component.type === "EXAM",
    );

  const result = await prisma.subjectResult.upsert({
    where: {
      studentId_academicSessionId_termId_classSubjectId: {
        studentId,
        academicSessionId,
        termId,
        classSubjectId,
      },
    },

    update: {
      assessmentPercentage:
        calculated.assessmentPercentage,

      assessmentContribution:
        assessmentComponent
          ? (calculated.assessmentPercentage *
              Number(assessmentComponent.weight)) /
            100
          : 0,

      examPercentage:
        calculated.examPercentage,

      examContribution:
        examComponent
          ? (calculated.examPercentage *
              Number(examComponent.weight)) /
            100
          : 0,

      finalPercentage:
        calculated.finalPercentage,

      grade: calculated.grade,
      remark: calculated.remark,
    },

    create: {
      schoolId,
      studentId,
      academicSessionId,
      termId,
      classSubjectId,

      assessmentPercentage:
        calculated.assessmentPercentage,

      assessmentContribution:
        assessmentComponent
          ? (calculated.assessmentPercentage *
              Number(assessmentComponent.weight)) /
            100
          : 0,

      examPercentage:
        calculated.examPercentage,

      examContribution:
        examComponent
          ? (calculated.examPercentage *
              Number(examComponent.weight)) /
            100
          : 0,

      finalPercentage:
        calculated.finalPercentage,

      grade: calculated.grade,
      remark: calculated.remark,
    },
  });

  return result;
}

export async function getStudentSubjectResults(
  schoolId: string,
  studentId: string,
  academicSessionId: string,
  termId: string,
) {
  return prisma.subjectResult.findMany({
    where: {
      schoolId,
      studentId,
      academicSessionId,
      termId,
    },

    include: {
      classSubject: {
        include: {
          subject: true,
          class: true,
        },
      },
    },

    orderBy: {
      classSubject: {
        subject: {
          name: "asc",
        },
      },
    },
  });
}


export async function generateTermResult(
  schoolId: string,
  studentId: string,
  academicSessionId: string,
  termId: string,
) {
  const student = await prisma.student.findFirst({
    where: {
      id: studentId,
      schoolId,
      status: "ACTIVE",
    },
  });

  if (!student) {
    throw new Error("Student not found");
  }

  const enrollment = await prisma.enrollment.findFirst({
    where: {
      studentId,
      academicSessionId,
      termId,
      status: "ACTIVE",
    },
  });

  if (!enrollment) {
    throw new Error(
      "Student is not enrolled for this term",
    );
  }

  const existing = await prisma.termResult.findUnique({
    where: {
      studentId_academicSessionId_termId: {
        studentId,
        academicSessionId,
        termId,
      },
    },
  });

  if (existing?.status === "PUBLISHED") {
    throw new Error(
      "This term result has already been published",
    );
  }

  const subjectResults =
    await prisma.subjectResult.findMany({
      where: {
        schoolId,
        studentId,
        academicSessionId,
        termId,
        status: "PUBLISHED",
      },
    });

  if (subjectResults.length === 0) {
    throw new Error(
      "No published subject results found",
    );
  }

  const totalScore = subjectResults.reduce(
    (total, result) =>
      total + Number(result.finalPercentage),
    0,
  );

  const totalSubjects = subjectResults.length;

  const averageScore =
    totalScore / totalSubjects;

  const passedSubjects =
    subjectResults.filter(
      (result) =>
        Number(result.finalPercentage) >= 40,
    ).length;

  const failedSubjects =
    totalSubjects - passedSubjects;

  const grade = calculateOverallGrade(
    averageScore,
  );

  const result = await prisma.termResult.upsert({
    where: {
      studentId_academicSessionId_termId: {
        studentId,
        academicSessionId,
        termId,
      },
    },

    update: {
      classId: enrollment.classId,
      sectionId: enrollment.sectionId,

      totalScore,
      averageScore,
      totalSubjects,
      passedSubjects,
      failedSubjects,
      grade: grade.grade,
      remark: grade.remark,
    },

    create: {
      schoolId,
      studentId,
      academicSessionId,
      termId,

      classId: enrollment.classId,
      sectionId: enrollment.sectionId,

      totalScore,
      averageScore,
      totalSubjects,
      passedSubjects,
      failedSubjects,
      grade: grade.grade,
      remark: grade.remark,
    },
  });

  return result;
}

export async function calculateTermPositions(
  schoolId: string,
  academicSessionId: string,
  termId: string,
  classId: string,
) {
  const termResults =
    await prisma.termResult.findMany({
      where: {
        schoolId,
        academicSessionId,
        termId,
        classId,
        status: "DRAFT",
      },
      orderBy: [
        {
          averageScore: "desc",
        },
        {
          student: {
            lastName: "asc",
          },
        },
        {
          student: {
            firstName: "asc",
          },
        },
      ],
      include: {
        student: true,
      },
    });

  if (termResults.length === 0) {
    throw new Error(
      "No draft term results found for this class",
    );
  }

  let currentPosition = 0;
  let previousAverage: number | null = null;

  await prisma.$transaction(
    async (tx) => {
      for (
        let index = 0;
        index < termResults.length;
        index++
      ) {
        const result =
          termResults[index];

        const average =
          Number(result.averageScore);

        if (
          previousAverage === null ||
          average !== previousAverage
        ) {
          currentPosition =
            index + 1;
        }

        await tx.termResult.update({
          where: {
            id: result.id,
          },
          data: {
            position: currentPosition,
          },
        });

        previousAverage = average;
      }
    },
  );

  return prisma.termResult.findMany({
    where: {
      schoolId,
      academicSessionId,
      termId,
      classId,
    },
    orderBy: {
      position: "asc",
    },
    include: {
      student: true,
    },
  });
}


export async function publishTermResult(
  schoolId: string,
  studentId: string,
  academicSessionId: string,
  termId: string,
) {
  const termResult = await prisma.termResult.findFirst({
    where: {
      schoolId,
      studentId,
      academicSessionId,
      termId,
    },
  });

  if (!termResult) {
    throw new Error("Term result not found");
  }

  if (termResult.status === "PUBLISHED") {
    return termResult;
  }

  if (termResult.position === null) {
    throw new Error(
      "Term position must be calculated before publishing",
    );
  }

  const subjectResults =
    await prisma.subjectResult.findMany({
      where: {
        schoolId,
        studentId,
        academicSessionId,
        termId,
        status: "PUBLISHED",
      },
    });

  if (subjectResults.length === 0) {
    throw new Error(
      "No published subject results found",
    );
  }

  return prisma.termResult.update({
    where: {
      id: termResult.id,
    },

    data: {
      status: "PUBLISHED",
      publishedAt: new Date(),
    },
  });
}

/**
 * Verify that an authenticated teacher actually owns
 * the ClassSubject they are trying to manage.
 */
async function verifyTeacherOwnsClassSubject(
  schoolId: string,
  userId: string,
  classSubjectId: string,
) {
  const staff = await prisma.staff.findFirst({
    where: {
      schoolId,
      userId,
      status: "ACTIVE",
    },
  });

  if (!staff) {
    throw new Error(
      "Authenticated teacher profile not found",
    );
  }

  const classSubject =
    await prisma.classSubject.findFirst({
      where: {
        id: classSubjectId,
        teacherId: staff.id,
        class: {
          schoolId,
        },
      },
    });

  if (!classSubject) {
    throw new Error(
      "You are not authorized to manage this subject",
    );
  }

  return classSubject;
}

/**
 * Generate SubjectResults for every active student
 * offering a particular ClassSubject in a class/term.
 *
 * SCHOOL_ADMIN:
 *   Can generate results for any ClassSubject in the school.
 *
 * TEACHER:
 *   Can only generate results for a ClassSubject
 *   assigned to them.
 */
export async function generateClassSubjectResults(
  schoolId: string,
  userId: string,
  roles: string[],
  academicSessionId: string,
  termId: string,
  classId: string,
  classSubjectId: string,
) {
  // --------------------------------------------------
  // 1. Verify the class belongs to this school
  // --------------------------------------------------

  const academicClass =
    await prisma.academicClass.findFirst({
      where: {
        id: classId,
        schoolId,
      },
    });

  if (!academicClass) {
    throw new Error("Class not found");
  }

  // --------------------------------------------------
  // 2. Verify the ClassSubject belongs to this class
  // --------------------------------------------------

  const classSubject =
    await prisma.classSubject.findFirst({
      where: {
        id: classSubjectId,
        classId,
      },
      include: {
        subject: true,
      },
    });

  if (!classSubject) {
    throw new Error(
      "Class subject not found",
    );
  }

  // --------------------------------------------------
  // 3. Teacher authorization
  // --------------------------------------------------

  const isTeacher = roles.includes("TEACHER");

  const isSchoolAdmin =
    roles.includes("SCHOOL_ADMIN");

  if (isTeacher && !isSchoolAdmin) {
    await verifyTeacherOwnsClassSubject(
      schoolId,
      userId,
      classSubjectId,
    );
  }

  // --------------------------------------------------
  // 4. Verify academic session belongs to school
  // --------------------------------------------------

  const academicSession =
    await prisma.academicSession.findFirst({
      where: {
        id: academicSessionId,
        schoolId,
      },
    });

  if (!academicSession) {
    throw new Error(
      "Academic session not found",
    );
  }

  // --------------------------------------------------
  // 5. Verify term belongs to academic session
  // --------------------------------------------------

  const term = await prisma.term.findFirst({
    where: {
      id: termId,
      academicSessionId,
    },
  });

  if (!term) {
    throw new Error(
      "Term does not belong to this academic session",
    );
  }

  // --------------------------------------------------
  // 6. Get all active students enrolled
  //    in this class for this term
  // --------------------------------------------------

  const enrollments =
    await prisma.enrollment.findMany({
      where: {
        schoolId,
        classId,
        academicSessionId,
        termId,
        status: "ACTIVE",
      },
      include: {
        student: true,
      },
      orderBy: {
        student: {
          lastName: "asc",
        },
      },
    });

  if (enrollments.length === 0) {
    throw new Error(
      "No active students found in this class for this term",
    );
  }

  // --------------------------------------------------
  // 7. Generate results
  // --------------------------------------------------

  const results = [];

  let generatedCount = 0;
  let skippedPublishedCount = 0;

  for (const enrollment of enrollments) {
    const student = enrollment.student;

    // ------------------------------------------------
    // 7a. Check for an existing SubjectResult
    // ------------------------------------------------

    const existing =
      await prisma.subjectResult.findUnique({
        where: {
          studentId_academicSessionId_termId_classSubjectId:
            {
              studentId: student.id,
              academicSessionId,
              termId,
              classSubjectId,
            },
        },
      });

    // ------------------------------------------------
    // 7b. Never overwrite a published result
    // ------------------------------------------------

    if (existing?.status === "PUBLISHED") {
      results.push(existing);
      skippedPublishedCount++;
      continue;
    }

    // ------------------------------------------------
    // 7c. Calculate the subject result
    // ------------------------------------------------

    const calculated =
      await calculateSubjectResult(
        schoolId,
        student.id,
        classSubjectId,
        academicSessionId,
        termId,
      );

    // ------------------------------------------------
    // 7d. Save calculated result
    // ------------------------------------------------

    const result =
      await prisma.subjectResult.upsert({
        where: {
          studentId_academicSessionId_termId_classSubjectId:
            {
              studentId: student.id,
              academicSessionId,
              termId,
              classSubjectId,
            },
        },

        update: {
          assessmentPercentage:
            calculated.assessmentPercentage,

          assessmentContribution:
            calculated.assessmentContribution,

          examPercentage:
            calculated.examPercentage,

          examContribution:
            calculated.examContribution,

          finalPercentage:
            calculated.finalPercentage,

          grade: calculated.grade,

          remark: calculated.remark,

          status: "DRAFT",

          publishedAt: null,
        },

        create: {
          schoolId,

          // FIXED:
          // studentId does not exist in this scope.
          // We use the student's actual ID.
          studentId: student.id,

          academicSessionId,

          termId,

          classSubjectId,

          assessmentPercentage:
            calculated.assessmentPercentage,

          assessmentContribution:
            calculated.assessmentContribution,

          examPercentage:
            calculated.examPercentage,

          examContribution:
            calculated.examContribution,

          finalPercentage:
            calculated.finalPercentage,

          grade: calculated.grade,

          remark: calculated.remark,

          status: "DRAFT",
        },
      });

    results.push(result);
    generatedCount++;
  }

  // --------------------------------------------------
  // 8. Return generation summary
  // --------------------------------------------------

  return {
    classId,

    className: academicClass.name,

    classSubjectId,

    subject: classSubject.subject.name,

    academicSessionId,

    termId,

    totalStudents: enrollments.length,

    generated: generatedCount,

    skippedPublished: skippedPublishedCount,

    results,
  };
}

export async function generateClassTermResults(
  schoolId: string,
  academicSessionId: string,
  termId: string,
  classId: string,
) {
  // --------------------------------------------------
  // 1. Verify class
  // --------------------------------------------------

  const academicClass =
    await prisma.academicClass.findFirst({
      where: {
        id: classId,
        schoolId,
      },
      include: {
        sections: true,
        classSubjects: {
          include: {
            subject: true,
          },
        },
      },
    });

  if (!academicClass) {
    throw new Error("Class not found");
  }

  // --------------------------------------------------
  // 2. Verify academic session
  // --------------------------------------------------

  const academicSession =
    await prisma.academicSession.findFirst({
      where: {
        id: academicSessionId,
        schoolId,
      },
    });

  if (!academicSession) {
    throw new Error(
      "Academic session not found",
    );
  }

  // --------------------------------------------------
  // 3. Verify term
  // --------------------------------------------------

  const term = await prisma.term.findFirst({
    where: {
      id: termId,
      academicSessionId,
    },
  });

  if (!term) {
    throw new Error(
      "Term does not belong to this academic session",
    );
  }

  // --------------------------------------------------
  // 4. Make sure the class has subjects
  // --------------------------------------------------

  if (academicClass.classSubjects.length === 0) {
    throw new Error(
      "No subjects have been assigned to this class",
    );
  }

  // --------------------------------------------------
  // 5. Get active student enrollments
  // --------------------------------------------------

  const enrollments =
    await prisma.enrollment.findMany({
      where: {
        schoolId,
        classId,
        academicSessionId,
        termId,
        status: "ACTIVE",
      },
      include: {
        student: true,
      },
      orderBy: {
        student: {
          lastName: "asc",
        },
      },
    });

  if (enrollments.length === 0) {
    throw new Error(
      "No active students found in this class for this term",
    );
  }

  // --------------------------------------------------
  // 6. Validate that every student has all
  //    required published SubjectResults
  // --------------------------------------------------

  const incompleteStudents: Array<{
    studentId: string;
    studentName: string;
    missingSubjects: string[];
  }> = [];

  for (const enrollment of enrollments) {
    const student = enrollment.student;

    const subjectResults =
      await prisma.subjectResult.findMany({
        where: {
          schoolId,
          studentId: student.id,
          academicSessionId,
          termId,
          status: "PUBLISHED",
          classSubjectId: {
            in: academicClass.classSubjects.map(
              (classSubject) =>
                classSubject.id,
            ),
          },
        },
        select: {
          classSubjectId: true,
        },
      });

    const completedSubjectIds =
      new Set(
        subjectResults.map(
          (result) =>
            result.classSubjectId,
        ),
      );

    const missingSubjects =
      academicClass.classSubjects
        .filter(
          (classSubject) =>
            !completedSubjectIds.has(
              classSubject.id,
            ),
        )
        .map(
          (classSubject) =>
            classSubject.subject.name,
        );

    if (missingSubjects.length > 0) {
      incompleteStudents.push({
        studentId: student.id,
        studentName:
          `${student.firstName} ${student.lastName}`,
        missingSubjects,
      });
    }
  }

  // --------------------------------------------------
  // 7. Stop if any student is incomplete
  // --------------------------------------------------

  if (incompleteStudents.length > 0) {
    throw new Error(
      JSON.stringify({
        message:
          "Cannot generate term results because some students have incomplete subject results",
        incompleteStudents,
      }),
    );
  }

  // --------------------------------------------------
  // 8. Generate TermResults
  // --------------------------------------------------

  const termResults = [];

  for (const enrollment of enrollments) {
    const student = enrollment.student;

    // -----------------------------------------------
    // Get all published subject results for student
    // -----------------------------------------------

    const subjectResults =
      await prisma.subjectResult.findMany({
        where: {
          schoolId,
          studentId: student.id,
          academicSessionId,
          termId,
          status: "PUBLISHED",
          classSubjectId: {
            in: academicClass.classSubjects.map(
              (classSubject) =>
                classSubject.id,
            ),
          },
        },
      });

    if (
      subjectResults.length !==
      academicClass.classSubjects.length
    ) {
      throw new Error(
        `Incomplete subject results for ${student.firstName} ${student.lastName}`,
      );
    }

    // -----------------------------------------------
    // Calculate total score
    // -----------------------------------------------

    const totalScore =
      subjectResults.reduce(
        (total, result) =>
          total +
          Number(
            result.finalPercentage,
          ),
        0,
      );

    // -----------------------------------------------
    // Calculate average
    // -----------------------------------------------

    const totalSubjects =
      subjectResults.length;

    const averageScore =
      totalSubjects > 0
        ? totalScore / totalSubjects
        : 0;

    // -----------------------------------------------
    // Calculate passed subjects
    // -----------------------------------------------

    const passedSubjects =
      subjectResults.filter(
        (result) =>
          Number(
            result.finalPercentage,
          ) >= 40,
      ).length;

    // -----------------------------------------------
    // Calculate failed subjects
    // -----------------------------------------------

    const failedSubjects =
      totalSubjects - passedSubjects;

    // -----------------------------------------------
    // Calculate overall grade
    // -----------------------------------------------

    const {
      grade,
      remark,
    } = calculateOverallGrade(
      averageScore,
    );

    // -----------------------------------------------
    // Save TermResult
    // -----------------------------------------------

    const termResult =
      await prisma.termResult.upsert({
        where: {
          studentId_academicSessionId_termId:
            {
              studentId: student.id,
              academicSessionId,
              termId,
            },
        },

        update: {
          classId: enrollment.classId,

          sectionId:
            enrollment.sectionId,

          totalScore,

          averageScore,

          totalSubjects,

          passedSubjects,

          failedSubjects,

          grade,

          remark,

          status: "DRAFT",

          publishedAt: null,
        },

        create: {
          schoolId,

          studentId: student.id,

          academicSessionId,

          termId,

          classId:
            enrollment.classId,

          sectionId:
            enrollment.sectionId,

          totalScore,

          averageScore,

          totalSubjects,

          passedSubjects,

          failedSubjects,

          grade,

          remark,

          status: "DRAFT",
        },
      });

    termResults.push(termResult);
  }

  return {
    classId,

    className:
      academicClass.name,

    academicSessionId,

    termId,

    totalStudents:
      enrollments.length,

    generated:
      termResults.length,

    termResults,
  };
}


export async function publishClassTermResults(
  schoolId: string,
  academicSessionId: string,
  termId: string,
  classId: string,
) {
  // --------------------------------------------------
  // 1. Verify class belongs to school
  // --------------------------------------------------

  const academicClass =
    await prisma.academicClass.findFirst({
      where: {
        id: classId,
        schoolId,
      },
    });

  if (!academicClass) {
    throw new Error("Class not found");
  }

  // --------------------------------------------------
  // 2. Verify academic session
  // --------------------------------------------------

  const academicSession =
    await prisma.academicSession.findFirst({
      where: {
        id: academicSessionId,
        schoolId,
      },
    });

  if (!academicSession) {
    throw new Error(
      "Academic session not found",
    );
  }

  // --------------------------------------------------
  // 3. Verify term
  // --------------------------------------------------

  const term = await prisma.term.findFirst({
    where: {
      id: termId,
      academicSessionId,
    },
  });

  if (!term) {
    throw new Error(
      "Term does not belong to this academic session",
    );
  }

  // --------------------------------------------------
  // 4. Get all term results for the class
  // --------------------------------------------------

  const termResults =
    await prisma.termResult.findMany({
      where: {
        schoolId,
        academicSessionId,
        termId,
        classId,
      },
    });

  if (termResults.length === 0) {
    throw new Error(
      "No term results found for this class",
    );
  }

  // --------------------------------------------------
  // 5. Make sure every result has a position
  // --------------------------------------------------

  const withoutPosition =
    termResults.filter(
      (result) =>
        result.position === null,
    );

  if (withoutPosition.length > 0) {
    throw new Error(
      "Cannot publish results before class positions are calculated",
    );
  }

  // --------------------------------------------------
  // 6. Verify all students have complete
  //    published SubjectResults
  // --------------------------------------------------

  const enrollments =
    await prisma.enrollment.findMany({
      where: {
        schoolId,
        classId,
        academicSessionId,
        termId,
        status: "ACTIVE",
      },
    });

  if (
    enrollments.length !==
    termResults.length
  ) {
    throw new Error(
      "Not every active student has a term result",
    );
  }

  const classSubjects =
    await prisma.classSubject.findMany({
      where: {
        classId,
      },
    });

  if (classSubjects.length === 0) {
    throw new Error(
      "No subjects found for this class",
    );
  }

  for (const enrollment of enrollments) {
    const subjectResultCount =
      await prisma.subjectResult.count({
        where: {
          schoolId,
          studentId: enrollment.studentId,
          academicSessionId,
          termId,
          status: "PUBLISHED",
          classSubjectId: {
            in: classSubjects.map(
              (subject) => subject.id,
            ),
          },
        },
      });

    if (
      subjectResultCount !==
      classSubjects.length
    ) {
      throw new Error(
        `Student ${enrollment.studentId} does not have complete published subject results`,
      );
    }
  }

  // --------------------------------------------------
  // 7. Publish everything atomically
  // --------------------------------------------------

  const publishedAt = new Date();

  await prisma.$transaction(
    async (tx) => {
      await tx.termResult.updateMany({
        where: {
          schoolId,
          academicSessionId,
          termId,
          classId,
          status: "DRAFT",
        },
        data: {
          status: "PUBLISHED",
          publishedAt,
        },
      });
    },
  );

  // --------------------------------------------------
  // 8. Return published results
  // --------------------------------------------------

  const publishedResults =
    await prisma.termResult.findMany({
      where: {
        schoolId,
        academicSessionId,
        termId,
        classId,
        status: "PUBLISHED",
      },
      include: {
        student: true,
      },
      orderBy: {
        position: "asc",
      },
    });

  return {
    classId,
    className: academicClass.name,
    academicSessionId,
    termId,
    publishedAt,
    totalStudents:
      publishedResults.length,
    results: publishedResults,
  };
}


export async function getStudentTermResult(
  schoolId: string,
  studentId: string,
  academicSessionId: string,
  termId: string,
) {
  // --------------------------------------------------
  // 1. Verify student belongs to this school
  // --------------------------------------------------

  const student =
    await prisma.student.findFirst({
      where: {
        id: studentId,
        schoolId,
      },
    });

  if (!student) {
    throw new Error("Student not found");
  }

  // --------------------------------------------------
  // 2. Get published term result
  // --------------------------------------------------

  const termResult =
    await prisma.termResult.findFirst({
      where: {
        schoolId,
        studentId,
        academicSessionId,
        termId,
        status: "PUBLISHED",
      },
    });

  if (!termResult) {
    throw new Error(
      "Published term result not found",
    );
  }

  // --------------------------------------------------
  // 3. Get academic session
  // --------------------------------------------------

  const academicSession =
    await prisma.academicSession.findFirst({
      where: {
        id: academicSessionId,
        schoolId,
      },
      select: {
        id: true,
        name: true,
        startDate: true,
        endDate: true,
      },
    });

  if (!academicSession) {
    throw new Error(
      "Academic session not found",
    );
  }

  // --------------------------------------------------
  // 4. Get term
  // --------------------------------------------------

  const term =
    await prisma.term.findFirst({
      where: {
        id: termId,
        academicSessionId,
      },
      select: {
        id: true,
        name: true,
        startDate: true,
        endDate: true,
      },
    });

  if (!term) {
    throw new Error("Term not found");
  }

  // --------------------------------------------------
  // 5. Get class
  // --------------------------------------------------

  const academicClass =
    await prisma.academicClass.findFirst({
      where: {
        id: termResult.classId,
        schoolId,
      },
      select: {
        id: true,
        name: true,
      },
    });

  if (!academicClass) {
    throw new Error(
      "Class associated with result not found",
    );
  }

  // --------------------------------------------------
  // 6. Get section if available
  // --------------------------------------------------

  let section: {
    id: string;
    name: string;
  } | null = null;

  if (termResult.sectionId) {
    const foundSection =
      await prisma.section.findFirst({
        where: {
          id: termResult.sectionId,
          classId: termResult.classId,
        },
        select: {
          id: true,
          name: true,
        },
      });

    if (foundSection) {
      section = foundSection;
    }
  }

  // --------------------------------------------------
  // 7. Get published subject results
  // --------------------------------------------------

  const subjectResults =
    await prisma.subjectResult.findMany({
      where: {
        schoolId,
        studentId,
        academicSessionId,
        termId,
        status: "PUBLISHED",
      },
      include: {
        classSubject: {
          include: {
            subject: true,
          },
        },
      },
      orderBy: {
        classSubject: {
          subject: {
            name: "asc",
          },
        },
      },
    });

  // --------------------------------------------------
  // 8. Build response
  // --------------------------------------------------

  return {
    student: {
      id: student.id,
      firstName: student.firstName,
      lastName: student.lastName,
      admissionNumber:
        student.admissionNumber,
    },

    academicSession: {
      id: academicSession.id,
      name: academicSession.name,
      startDate:
        academicSession.startDate,
      endDate:
        academicSession.endDate,
    },

    term: {
      id: term.id,
      name: term.name,
      startDate: term.startDate,
      endDate: term.endDate,
    },

    class: {
      id: academicClass.id,
      name: academicClass.name,
    },

    section,

    summary: {
      totalScore:
        Number(termResult.totalScore),

      averageScore:
        Number(termResult.averageScore),

      totalSubjects:
        termResult.totalSubjects,

      passedSubjects:
        termResult.passedSubjects,

      failedSubjects:
        termResult.failedSubjects,

      grade: termResult.grade,

      remark: termResult.remark,

      position:
        termResult.position,
    },

    subjects: subjectResults.map(
      (result) => ({
        id: result.id,

        subjectId:
          result.classSubject.subject.id,

        subject:
          result.classSubject.subject.name,

        assessmentPercentage:
          Number(
            result.assessmentPercentage,
          ),

        assessmentContribution:
          Number(
            result.assessmentContribution,
          ),

        examPercentage:
          Number(result.examPercentage),

        examContribution:
          Number(
            result.examContribution,
          ),

        finalPercentage:
          Number(
            result.finalPercentage,
          ),

        grade: result.grade,

        remark: result.remark,
      }),
    ),
  };
}

export async function getStudentResultHistory(
  schoolId: string,
  studentId: string,
) {
  // --------------------------------------------------
  // 1. Verify student belongs to this school
  // --------------------------------------------------

  const student =
    await prisma.student.findFirst({
      where: {
        id: studentId,
        schoolId,
      },
    });

  if (!student) {
    throw new Error("Student not found");
  }

  // --------------------------------------------------
  // 2. Get published term results
  // --------------------------------------------------

  const results =
    await prisma.termResult.findMany({
      where: {
        schoolId,
        studentId,
        status: "PUBLISHED",
      },
      orderBy: {
        publishedAt: "desc",
      },
    });

  // --------------------------------------------------
  // 3. Return empty history if there are no results
  // --------------------------------------------------

  if (results.length === 0) {
    return {
      student: {
        id: student.id,
        firstName: student.firstName,
        lastName: student.lastName,
        admissionNumber:
          student.admissionNumber,
      },

      results: [],
    };
  }

  // --------------------------------------------------
  // 4. Collect unique IDs
  // --------------------------------------------------

  const academicSessionIds = [
    ...new Set(
      results.map(
        (result) =>
          result.academicSessionId,
      ),
    ),
  ];

  const termIds = [
    ...new Set(
      results.map(
        (result) => result.termId,
      ),
    ),
  ];

  const classIds = [
    ...new Set(
      results.map(
        (result) => result.classId,
      ),
    ),
  ];

  const sectionIds = [
    ...new Set(
      results
        .map(
          (result) =>
            result.sectionId,
        )
        .filter(
          (
            id,
          ): id is string =>
            id !== null,
        ),
    ),
  ];

  // --------------------------------------------------
  // 5. Fetch related academic sessions
  // --------------------------------------------------

  const academicSessions =
    await prisma.academicSession.findMany({
      where: {
        schoolId,
        id: {
          in: academicSessionIds,
        },
      },
      select: {
        id: true,
        name: true,
        startDate: true,
        endDate: true,
      },
    });

  // --------------------------------------------------
  // 6. Fetch related terms
  // --------------------------------------------------

  const terms =
    await prisma.term.findMany({
      where: {
        id: {
          in: termIds,
        },
      },
      select: {
        id: true,
        name: true,
        startDate: true,
        endDate: true,
      },
    });

  // --------------------------------------------------
  // 7. Fetch related classes
  // --------------------------------------------------

  const classes =
    await prisma.academicClass.findMany({
      where: {
        schoolId,
        id: {
          in: classIds,
        },
      },
      select: {
        id: true,
        name: true,
      },
    });

  // --------------------------------------------------
  // 8. Fetch related sections
  // --------------------------------------------------

  const sections =
    sectionIds.length > 0
      ? await prisma.section.findMany({
          where: {
            id: {
              in: sectionIds,
            },
          },
          select: {
            id: true,
            name: true,
          },
        })
      : [];

  // --------------------------------------------------
  // 9. Create lookup maps
  // --------------------------------------------------

  const academicSessionMap =
    new Map(
      academicSessions.map(
        (session) => [
          session.id,
          session,
        ],
      ),
    );

  const termMap = new Map(
    terms.map((term) => [
      term.id,
      term,
    ]),
  );

  const classMap = new Map(
    classes.map((academicClass) => [
      academicClass.id,
      academicClass,
    ]),
  );

  const sectionMap = new Map(
    sections.map((section) => [
      section.id,
      section,
    ]),
  );

  // --------------------------------------------------
  // 10. Build result history
  // --------------------------------------------------

  return {
    student: {
      id: student.id,

      firstName:
        student.firstName,

      lastName:
        student.lastName,

      admissionNumber:
        student.admissionNumber,
    },

    results: results.map(
      (result) => {
        const academicSession =
          academicSessionMap.get(
            result.academicSessionId,
          );

        const term =
          termMap.get(result.termId);

        const academicClass =
          classMap.get(
            result.classId,
          );

        const section =
          result.sectionId
            ? sectionMap.get(
                result.sectionId,
              )
            : null;

        return {
          id: result.id,

          academicSession: academicSession
            ? {
                id: academicSession.id,
                name: academicSession.name,
              }
            : {
                id: result.academicSessionId,
                name: "Unknown session",
              },

          term: term
            ? {
                id: term.id,
                name: term.name,
              }
            : {
                id: result.termId,
                name: "Unknown term",
              },

          class: academicClass
            ? {
                id: academicClass.id,
                name: academicClass.name,
              }
            : {
                id: result.classId,
                name: "Unknown class",
              },

          section: section
            ? {
                id: section.id,
                name: section.name,
              }
            : null,

          totalScore:
            Number(
              result.totalScore,
            ),

          averageScore:
            Number(
              result.averageScore,
            ),

          totalSubjects:
            result.totalSubjects,

          passedSubjects:
            result.passedSubjects,

          failedSubjects:
            result.failedSubjects,

          grade: result.grade,

          remark: result.remark,

          position:
            result.position,

          publishedAt:
            result.publishedAt,
        };
      },
    ),
  };
}

export async function getClassTermResults(
  schoolId: string,
  classId: string,
  academicSessionId: string,
  termId: string,
) {
  // ---------------------------------------------
  // Verify class
  // ---------------------------------------------

  const academicClass =
    await prisma.academicClass.findFirst({
      where: {
        id: classId,
        schoolId,
      },
    });

  if (!academicClass) {
    throw new Error("Class not found");
  }

  // ---------------------------------------------
  // Get published term results
  // ---------------------------------------------

  const results =
    await prisma.termResult.findMany({
      where: {
        schoolId,
        classId,
        academicSessionId,
        termId,
        status: "PUBLISHED",
      },
      include: {
        student: true,
        section: true,
      },
      orderBy: [
        {
          position: "asc",
        },
        {
          student: {
            lastName: "asc",
          },
        },
      ],
    });

  if (results.length === 0) {
    throw new Error(
      "No published results found for this class",
    );
  }

  return {
    class: {
      id: academicClass.id,
      name: academicClass.name,
    },

    academicSessionId,

    termId,

    totalStudents:
      results.length,

    results: results.map(
      (result) => ({
        student: {
          id: result.student.id,

          firstName:
            result.student.firstName,

          lastName:
            result.student.lastName,

          admissionNumber:
            result.student.admissionNumber,
        },

        section: result.section
          ? {
              id: result.section.id,
              name: result.section.name,
            }
          : null,

        totalScore:
          Number(result.totalScore),

        averageScore:
          Number(result.averageScore),

        totalSubjects:
          result.totalSubjects,

        passedSubjects:
          result.passedSubjects,

        failedSubjects:
          result.failedSubjects,

        grade: result.grade,

        remark: result.remark,

        position: result.position,

        publishedAt:
          result.publishedAt,
      }),
    ),
  };
}