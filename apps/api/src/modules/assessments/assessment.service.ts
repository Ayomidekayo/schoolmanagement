import { prisma } from "../../database/prisma.js";

export async function createAssessment(
  schoolId: string,
  data: {
    academicSessionId: string;
    termId?: string;
    classSubjectId: string;
    name: string;
    type:
      | "TEST"
      | "ASSIGNMENT"
      | "QUIZ"
      | "PROJECT"
      | "CLASSWORK"
      | "CONTINUOUS_ASSESSMENT"
      | "OTHER";
    totalMarks: number;
  },
) {
  const classSubject =
    await prisma.classSubject.findFirst({
      where: {
        id: data.classSubjectId,
        class: {
          schoolId,
        },
      },
    });

  if (!classSubject) {
    throw new Error(
      "Class subject not found in this school",
    );
  }

  const session =
    await prisma.academicSession.findFirst({
      where: {
        id: data.academicSessionId,
        schoolId,
      },
    });

  if (!session) {
    throw new Error(
      "Academic session not found in this school",
    );
  }

  if (data.termId) {
    const term = await prisma.term.findFirst({
      where: {
        id: data.termId,
        academicSessionId:
          data.academicSessionId,
      },
    });

    if (!term) {
      throw new Error(
        "Term does not belong to the academic session",
      );
    }
  }

  return prisma.assessment.create({
    data: {
      schoolId,
      academicSessionId:
        data.academicSessionId,
      termId: data.termId,
      classSubjectId:
        data.classSubjectId,
      name: data.name,
      type: data.type,
      totalMarks: data.totalMarks,
    },
  });
}

export async function getAssessments(
  schoolId: string,
  academicSessionId?: string,
  termId?: string,
) {
  return prisma.assessment.findMany({
    where: {
      schoolId,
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
      academicSession: true,
      term: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function getAssessmentById(
  schoolId: string,
  assessmentId: string,
) {
  const assessment =
    await prisma.assessment.findFirst({
      where: {
        id: assessmentId,
        schoolId,
      },
      include: {
        classSubject: {
          include: {
            subject: true,
            class: true,
          },
        },
        academicSession: true,
        term: true,
        scores: {
          include: {
            student: true,
          },
        },
      },
    });

  if (!assessment) {
    throw new Error("Assessment not found");
  }

  return assessment;
}

export async function submitAssessmentScore(
  schoolId: string,
  userId: string,
  assessmentId: string,
  studentId: string,
  score: number,
  feedback?: string,
) {
  const assessment = await prisma.assessment.findFirst({
    where: {
      id: assessmentId,
      schoolId,
    },
    include: {
      classSubject: true,
    },
  });

  if (!assessment) {
    throw new Error("Assessment not found");
  }

  if (assessment.status !== "OPEN") {
    throw new Error("Assessment is not open");
  }

  // Teachers can only score their own subject.
  await verifyTeacherOwnsClassSubject(
    schoolId,
    userId,
    assessment.classSubjectId,
  );

  if (score > Number(assessment.totalMarks)) {
    throw new Error(
      `Score cannot exceed ${assessment.totalMarks}`,
    );
  }

  const enrollment = await prisma.enrollment.findFirst({
    where: {
      studentId,
      academicSessionId: assessment.academicSessionId,
      classId: assessment.classSubject.classId,
      status: "ACTIVE",
    },
  });

  if (!enrollment) {
    throw new Error(
      "Student is not actively enrolled in this class",
    );
  }

  return prisma.assessmentScore.upsert({
    where: {
      assessmentId_studentId: {
        assessmentId,
        studentId,
      },
    },
    update: {
      score,
      feedback,
    },
    create: {
      assessmentId,
      studentId,
      score,
      feedback,
    },
  });
}


export async function openAssessment(
  schoolId: string,
  assessmentId: string,
) {
  const assessment =
    await prisma.assessment.findFirst({
      where: {
        id: assessmentId,
        schoolId,
      },
    });

  if (!assessment) {
    throw new Error("Assessment not found");
  }

  if (assessment.status !== "DRAFT") {
    throw new Error(
      "Only draft assessments can be opened",
    );
  }

  return prisma.assessment.update({
    where: {
      id: assessment.id,
    },
    data: {
      status: "OPEN",
    },
  });
}

export async function verifyTeacherOwnsClassSubject(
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
    throw new Error("Authenticated teacher profile not found");
  }

  const classSubject = await prisma.classSubject.findFirst({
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

export async function closeAssessment(
  schoolId: string,
  assessmentId: string,
) {
  const assessment =
    await prisma.assessment.findFirst({
      where: {
        id: assessmentId,
        schoolId,
      },
    });

  if (!assessment) {
    throw new Error("Assessment not found");
  }

  if (assessment.status !== "OPEN") {
    throw new Error(
      "Only open assessments can be closed",
    );
  }

  return prisma.assessment.update({
    where: {
      id: assessment.id,
    },
    data: {
      status: "CLOSED",
    },
  });
}


export async function publishAssessment(
  schoolId: string,
  assessmentId: string,
) {
  const assessment = await prisma.assessment.findFirst({
    where: {
      id: assessmentId,
      schoolId,
    },
    include: {
      classSubject: true,
      scores: true,
    },
  });

  if (!assessment) {
    throw new Error("Assessment not found");
  }

  if (assessment.status !== "CLOSED") {
    throw new Error(
      "Only closed assessments can be published",
    );
  }

  return prisma.assessment.update({
    where: {
      id: assessment.id,
    },
    data: {
      status: "PUBLISHED",
    },
  });
}


