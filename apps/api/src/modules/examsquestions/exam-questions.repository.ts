import { prisma } from "../../database/prisma.js";
import type { Prisma } from "../../generated/prisma/client.js";
import { assertTeacherCanManageClassSubject } from "../exams/exam-access-policy.repository.js";
import { lockExamRow } from "../exams/exam-lock.repository.js";

import type {
  CreateExamQuestionInput,
  UpdateExamQuestionInput,
} from "./exam-questions.types.js"
import { isQuestionImageKeyOwnedBySubject } from "./question-image.storage.js";


type Tx = Prisma.TransactionClient

const questionSelect = {
  id: true,
  examSubjectId: true,
  questionType: true,
  questionText: true,
  marks: true,
  order: true,
  correctOption: true,
  explanation: true,
  imageKey: true,
  imageFormat: true,
  imageAltText: true,
  createdAt: true,
  updatedAt: true,
  options: {
    where: { isDeleted: false },
    orderBy: { option: "asc" },
    select: { id: true, option: true, text: true },
  },
} satisfies Prisma.ExamQuestionSelect;

async function getExamSubjectContext(
  tx: Tx,
  schoolId: string,
  examId: string,
  examSubjectId: string,
) {
  const subject = await tx.examSubject.findFirst({
    where: {
      id: examSubjectId,
      examId,
      isDeleted: false,
      exam: { is: { id: examId, schoolId, isDeleted: false } },
    },
    select: {
      id: true,
      totalMarks: true,
      classSubjectId: true,
      classSubject: { select: { id: true, teacherId: true } },
      exam: { select: { id: true, status: true, classId: true, academicSessionId: true } },
      _count: { select: { attempts: true } },
    },
  })
  if (!subject) throw new Error('The examination subject could not be found.')
  return subject
}

async function assertDraftAndUnstarted(
  subject: Awaited<ReturnType<typeof getExamSubjectContext>>,
) {
  if (subject.exam.status !== 'DRAFT') {
    throw new Error(
      'Questions can only be changed while the examination is a draft.',
    )
  }
  if (subject._count.attempts > 0) {
    throw new Error(
      'Questions are locked because students have already started this paper.',
    )
  }
}

function assertImageBelongsToSubject(
  imageKey: string | null | undefined,
  schoolId: string,
  examId: string,
  examSubjectId: string,
) {
  if (
    imageKey &&
    !isQuestionImageKeyOwnedBySubject(imageKey, schoolId, examId, examSubjectId)
  ) {
    throw new Error(
      'The selected image does not belong to this examination subject.',
    )
  }
}

function validateCorrectOption(
  input: CreateExamQuestionInput | UpdateExamQuestionInput,
) {
  const options = input.options ?? []
  if (
    input.questionType === 'MULTIPLE_CHOICE' ||
    input.questionType === 'TRUE_FALSE'
  ) {
    if (
      !input.correctOption ||
      !options.some((option) => option.option === input.correctOption)
    ) {
      throw new Error('Select a correct answer from the supplied options.')
    }
  }
}

async function assertMarksFit(
  tx: Tx,
  examSubjectId: string,
  totalMarks: number | string | { toString(): string },
  questionId?: string,
  incomingMarks?: number,
) {
  const aggregate = await tx.examQuestion.aggregate({
    where: {
      examSubjectId,
      isDeleted: false,
      ...(questionId ? { id: { not: questionId } } : {}),
    },
    _sum: { marks: true },
  })
  const alreadyAllocated = Number(aggregate._sum.marks ?? 0)
  const nextTotal = alreadyAllocated + (incomingMarks ?? 0)
  if (nextTotal > Number(totalMarks)) {
    throw new Error(
      `Question marks exceed this paper's ${Number(totalMarks)}-mark allocation. ${alreadyAllocated} marks are already allocated.`,
    )
  }
}

export async function assertQuestionManagementAccess(
  schoolId: string,
  userId: string,
  examId: string,
  examSubjectId: string,
) {
  const subject = await getExamSubjectContext(
    prisma,
    schoolId,
    examId,
    examSubjectId,
  )
  await assertTeacherCanManageClassSubject(prisma, schoolId, userId, subject.exam.classId ?? "", subject.exam.academicSessionId, subject.classSubjectId)
  await assertDraftAndUnstarted(subject)
  return subject
}

export async function listExamQuestions(
  schoolId: string,
  userId: string,
  examId: string,
  examSubjectId: string,
) {
  const subject = await getExamSubjectContext(
    prisma,
    schoolId,
    examId,
    examSubjectId,
  )
  await assertTeacherCanManageClassSubject(prisma, schoolId, userId, subject.exam.classId ?? "", subject.exam.academicSessionId, subject.classSubjectId)
  const [items, aggregate] = await Promise.all([
    prisma.examQuestion.findMany({
      where: { examSubjectId: subject.id, isDeleted: false },
      orderBy: [{ order: 'asc' }],
      select: questionSelect,
    }),
    prisma.examQuestion.aggregate({
      where: { examSubjectId: subject.id, isDeleted: false },
      _sum: { marks: true },
      _count: { _all: true },
    }),
  ])
  return {
    items,
    summary: {
      questionCount: aggregate._count._all,
      allocatedMarks: Number(aggregate._sum.marks ?? 0),
      totalMarks: Number(subject.totalMarks),
      remainingMarks: Math.max(
        0,
        Number(subject.totalMarks) - Number(aggregate._sum.marks ?? 0),
      ),
    },
  }
}

export async function createExamQuestion(
  schoolId: string,
  userId: string,
  examId: string,
  examSubjectId: string,
  input: CreateExamQuestionInput,
) {
  return prisma.$transaction(async (tx) => {
    await lockExamRow(tx, schoolId, examId);
    const subject = await getExamSubjectContext(
      tx,
      schoolId,
      examId,
      examSubjectId,
    )
    await assertTeacherCanManageClassSubject(tx, schoolId, userId, subject.exam.classId ?? "", subject.exam.academicSessionId, subject.classSubjectId)
    await assertDraftAndUnstarted(subject)
    validateCorrectOption(input)
    assertImageBelongsToSubject(input.imageKey, schoolId, examId, examSubjectId)
    await assertMarksFit(
      tx,
      subject.id,
      subject.totalMarks,
      undefined,
      input.marks,
    )

    const lastQuestion = await tx.examQuestion.aggregate({
      where: { examSubjectId: subject.id },
      _max: { order: true },
    })
    const nextOrder = (lastQuestion._max.order ?? 0) + 1

    return tx.examQuestion.create({
      data: {
        examSubjectId: subject.id,
        questionType: input.questionType,
        questionText: input.questionText,
        marks: input.marks,
        order: nextOrder,
        correctOption: input.correctOption ?? null,
        explanation: input.explanation ?? null,
        imageKey: input.imageKey ?? null,
        imageFormat: input.imageKey ? (input.imageFormat ?? null) : null,
        imageAltText: input.imageKey ? (input.imageAltText ?? null) : null,
        options: input.options?.length
          ? {
              create: input.options.map((option) => ({
                option: option.option,
                text: option.text,
              })),
            }
          : undefined,
      },
      select: questionSelect,
    })
  })
}

export async function updateExamQuestion(
  schoolId: string,
  userId: string,
  examId: string,
  examSubjectId: string,
  questionId: string,
  input: UpdateExamQuestionInput,
) {
  return prisma.$transaction(async (tx) => {
    await lockExamRow(tx, schoolId, examId);
    const subject = await getExamSubjectContext(
      tx,
      schoolId,
      examId,
      examSubjectId,
    )
    await assertTeacherCanManageClassSubject(tx, schoolId, userId, subject.exam.classId ?? "", subject.exam.academicSessionId, subject.classSubjectId)
    await assertDraftAndUnstarted(subject)

    const question = await tx.examQuestion.findFirst({
      where: { id: questionId, examSubjectId: subject.id, isDeleted: false },
      select: { id: true, imageKey: true },
    })
    if (!question) throw new Error('Question not found.')

    validateCorrectOption(input)
    assertImageBelongsToSubject(input.imageKey, schoolId, examId, examSubjectId)
    await assertMarksFit(
      tx,
      subject.id,
      subject.totalMarks,
      question.id,
      input.marks,
    )

    await tx.examQuestionOption.deleteMany({
      where: { questionId: question.id },
    })
    const updatedQuestion = await tx.examQuestion.update({
      where: { id: question.id },
      data: {
        questionType: input.questionType,
        questionText: input.questionText,
        marks: input.marks,
        correctOption: input.correctOption ?? null,
        explanation: input.explanation ?? null,
        imageKey: input.imageKey ?? null,
        imageFormat: input.imageKey ? (input.imageFormat ?? null) : null,
        imageAltText: input.imageKey ? (input.imageAltText ?? null) : null,
        options: input.options?.length
          ? {
              create: input.options.map((option) => ({
                option: option.option,
                text: option.text,
              })),
            }
          : undefined,
      },
      select: questionSelect,
    })

    return {
      question: updatedQuestion,
      previousImageKey:
        question.imageKey && question.imageKey !== updatedQuestion.imageKey
          ? question.imageKey
          : null,
    }
  })
}

export async function deleteExamQuestion(
  schoolId: string,
  userId: string,
  examId: string,
  examSubjectId: string,
  questionId: string,
) {
  return prisma.$transaction(async (tx) => {
    await lockExamRow(tx, schoolId, examId);
    const subject = await getExamSubjectContext(
      tx,
      schoolId,
      examId,
      examSubjectId,
    )
    await assertTeacherCanManageClassSubject(tx, schoolId, userId, subject.exam.classId ?? "", subject.exam.academicSessionId, subject.classSubjectId)
    await assertDraftAndUnstarted(subject)
    const question = await tx.examQuestion.findFirst({
      where: { id: questionId, examSubjectId: subject.id, isDeleted: false },
      select: { id: true, imageKey: true },
    })
    if (!question) throw new Error('Question not found.')
    await tx.examQuestion.update({
      where: { id: question.id },
      data: { isDeleted: true },
    })
    return { id: question.id, isDeleted: true, imageKey: question.imageKey }
  })
}
