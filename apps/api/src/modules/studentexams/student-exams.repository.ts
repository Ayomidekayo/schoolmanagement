// import { randomUUID } from "node:crypto";
// import { prisma } from "../../database/prisma.js";
// import { Prisma } from "../../generated/prisma/client.js";
// import type { StudentAnswerInput } from "./student-exams.types.js";
// import { buildAttemptQuestionOrder, calculateAttemptExpiry } from "../exam-attempts/question-order.js";

// type Tx = Prisma.TransactionClient;

// type AttemptDeadlineSource = {
//   startedAt: Date;
//   expiresAt: Date | null;
//   exam: { durationMinutes: number | null; endDate: Date | null };
//   examSubject: {
//     durationMinutes: number | null;
//     scheduledEndAt: Date | null;
//   };
// };

// export class StudentExamError extends Error {
//   constructor(message: string, public readonly statusCode: number = 400) {
//     super(message);
//     this.name = "StudentExamError";
//   }
// }

// function decimalNumber(value: unknown): number {
//   return Number(value ?? 0);
// }

// function roundMarks(value: number): number {
//   return Number(value.toFixed(2));
// }

// function attemptDeadline(source: AttemptDeadlineSource): Date | null {
//   // New attempts have an immutable, persisted deadline. The fallback supports
//   // attempts created before expiresAt was introduced.
//   if (source.expiresAt) return source.expiresAt;
//   const candidates: Date[] = [];
//   const durationMinutes =
//     source.examSubject.durationMinutes ?? source.exam.durationMinutes;
//   const endDate =
//     source.examSubject.scheduledEndAt ?? source.exam.endDate;

//   if (durationMinutes && durationMinutes > 0) {
//     candidates.push(
//       new Date(source.startedAt.getTime() + durationMinutes * 60_000),
//     );
//   }
//   if (endDate) candidates.push(endDate);
//   return candidates.length
//     ? new Date(Math.min(...candidates.map((date) => date.getTime())))
//     : null;
// }

// async function findStudent(schoolId: string, userId: string) {
//   const student = await prisma.student.findFirst({
//     where: { schoolId, userId, isDeleted: false, status: "ACTIVE" },
//     select: { id: true, admissionNumber: true, firstName: true, lastName: true },
//   });
//   if (!student) throw new StudentExamError("Your active student profile could not be found.", 403);
//   return student;
// }

// /**
//  * Serializes new attempt creation against publication/withdrawal and question
//  * mutations. Publication and question-editing code must take this same Exam
//  * row lock before changing the published paper.
//  */
// async function lockExamRow(tx: Tx, schoolId: string, examId: string): Promise<void> {
//   const rows = await tx.$queryRaw<Array<{ id: string }>>(Prisma.sql`
//     SELECT "id"
//     FROM "Exam"
//     WHERE "id" = ${examId}
//       AND "schoolId" = ${schoolId}
//       AND "isDeleted" = false
//     FOR UPDATE
//   `);
//   if (rows.length === 0) throw new StudentExamError("The examination could not be found.", 404);
// }

// export async function listAvailableStudentExams(schoolId: string, userId: string) {
//   const student = await findStudent(schoolId, userId);
//   const now = new Date();

//   const [enrollments, schoolConfiguration] = await Promise.all([
//     prisma.enrollment.findMany({
//       where: { studentId: student.id, isDeleted: false, status: "ACTIVE" },
//       select: {
//         academicSessionId: true,
//         termId: true,
//         classId: true,
//         sectionId: true,
//         programId: true,
//       },
//     }),
//     prisma.schoolConfiguration.findFirst({
//       where: { schoolId, isDeleted: false },
//       select: { programEnabled: true, programLabel: true },
//     }),
//   ]);
//   if (!enrollments.length) return { student, items: [] };

//   const programEnabled = schoolConfiguration?.programEnabled ?? false;
//   const programLabel = schoolConfiguration?.programLabel?.trim() || "Program";
//   const classIds = [...new Set(enrollments.map((item) => item.classId))];

//   // Existing exam papers are evaluated against the student's enrollment
//   // snapshot. We do not re-check the current ProgramClass mapping here:
//   // deactivating a mapping later must not invalidate a paper already published.
//   const examSubjects = await prisma.examSubject.findMany({
//     where: {
//       isDeleted: false,
//       exam: {
//         is: {
//           schoolId,
//           isDeleted: false,
//           status: { in: ["OPEN", "SCHEDULED", "CLOSED", "CANCELLED", "PUBLISHED"] },
//           classId: { in: classIds },
//         },
//       },
//       classSubject: { is: { isDeleted: false, isActive: true } },
//     },
//     orderBy: { createdAt: "desc" },
//     select: {
//       id: true,
//       totalMarks: true,
//       passMark: true,
//       publicationStatus: true,
//       publishedAt: true,
//       withdrawnAt: true,
//       withdrawalReason: true,
//       durationMinutes: true,
//       scheduledStartAt: true,
//       scheduledEndAt: true,
//       classSubject: {
//         select: {
//           classId: true,
//           programId: true,
//           program: { select: { id: true, name: true, code: true } },
//           subject: { select: { id: true, name: true, code: true } },
//         },
//       },
//       exam: {
//         select: {
//           id: true,
//           name: true,
//           type: true,
//           status: true,
//           publicationStatus: true,
//           academicSessionId: true,
//           termId: true,
//           classId: true,
//           sectionId: true,
//           startDate: true,
//           endDate: true,
//           durationMinutes: true,
//           academicClass: { select: { name: true } },
//           section: { select: { name: true } },
//           academicSession: { select: { name: true } },
//           term: { select: { name: true } },
//         },
//       },
//       _count: { select: { questions: { where: { isDeleted: false } } } },
//       attempts: {
//         where: { studentId: student.id, isDeleted: false },
//         select: { id: true, status: true, startedAt: true, submittedAt: true, expiresAt: true },
//         take: 1,
//       },
//     },
//   });

//   const items = examSubjects.flatMap((item) => {
//     const exam = item.exam;

//     // Subject-specific scheduling overrides the parent examination window.
//     // Existing papers with null overrides continue to inherit the parent dates.
//     const paperStartAt = item.scheduledStartAt ?? exam.startDate;
//     const paperEndAt = item.scheduledEndAt ?? exam.endDate;
//     const paperDurationMinutes =
//       item.durationMinutes ?? exam.durationMinutes;

//     const matchingEnrollments = enrollments.filter((enrollment) =>
//       enrollment.academicSessionId === exam.academicSessionId &&
//       enrollment.classId === exam.classId &&
//       (!exam.sectionId || enrollment.sectionId === exam.sectionId) &&
//       (!exam.termId || enrollment.termId === exam.termId),
//     );

//     const allocationProgramId = item.classSubject.programId;
//     const matchingEnrollment = allocationProgramId
//       ? matchingEnrollments.find((enrollment) => enrollment.programId === allocationProgramId)
//       : matchingEnrollments[0];

//     const attempt = item.attempts[0] ?? null;
//     const canContinue = attempt?.status === "IN_PROGRESS";

//     const allocationMatchesEnrollment = !allocationProgramId ||
//       matchingEnrollment?.programId === allocationProgramId;

//     // Existing in-progress attempts remain resumable after an enrollment or
//     // mapping change. New attempts must match the current active enrollment.
//     if ((!matchingEnrollment || !allocationMatchesEnrollment) && !canContinue) return [];

//     // A withdrawn/unpublished examination is hidden from new candidates, but
//     // a candidate with an existing active attempt must still be able to resume.
//     if (item.publicationStatus !== "PUBLISHED" && !canContinue) return [];

//     const examEnded = exam.status === "CLOSED" || exam.status === "CANCELLED";
//     if (examEnded && !canContinue) return [];

//     // Exam.status is a lifecycle snapshot set at publication. A scheduled
//     // examination must become startable when its parent startDate is reached,
//     // even if no background job has refreshed the cached status to OPEN.
//     const parentWindowHasOpened =
//       exam.status === "OPEN" ||
//       exam.status === "PUBLISHED" ||
//       (exam.status === "SCHEDULED" &&
//         exam.startDate !== null &&
//         now >= exam.startDate);

//     const inWindow =
//       (!paperStartAt || now >= paperStartAt) &&
//       (!paperEndAt || now < paperEndAt);
//     const canStart = Boolean(canContinue) || (
//       item.publicationStatus === "PUBLISHED" &&
//       parentWindowHasOpened &&
//       inWindow &&
//       Boolean(paperDurationMinutes && paperDurationMinutes >= 1) &&
//       item._count.questions > 0 &&
//       !attempt
//     );

//     return [{
//       id: item.id,
//       examId: exam.id,
//       examName: exam.name,
//       examType: exam.type,
//       examStatus: exam.status,
//       publicationStatus: item.publicationStatus,
//       publishedAt: item.publishedAt?.toISOString() ?? null,
//       withdrawnAt: item.withdrawnAt?.toISOString() ?? null,
//       subject: item.classSubject.subject,
//       program: item.classSubject.program,
//       programLabel,
//       programEnabled,
//       className: exam.academicClass?.name ?? "Class",
//       sectionName: exam.section?.name ?? null,
//       academicSessionName: exam.academicSession.name,
//       termName: exam.term?.name ?? null,
//       totalMarks: decimalNumber(item.totalMarks),
//       questionCount: item._count.questions,
//       startDate: paperStartAt?.toISOString() ?? null,
//       endDate: paperEndAt?.toISOString() ?? null,
//       scheduledStartAt: paperStartAt?.toISOString() ?? null,
//       scheduledEndAt: paperEndAt?.toISOString() ?? null,
//       durationMinutes: paperDurationMinutes,
//       attempt: attempt ? {
//         id: attempt.id,
//         status: attempt.status,
//         startedAt: attempt.startedAt.toISOString(),
//         submittedAt: attempt.submittedAt?.toISOString() ?? null,
//       } : null,
//       canStart,
//       availabilityMessage: canContinue
//         ? (item.publicationStatus === "WITHDRAWN"
//             ? "This subject paper has been withdrawn. You may continue your existing attempt."
//             : null)
//         : !item._count.questions
//           ? "The question paper is not ready yet."
//           : paperStartAt && now < paperStartAt
//             ? "This subject paper has not started yet."
//             : paperEndAt && now >= paperEndAt
//               ? "The subject paper's submission window has closed."
//               : attempt && attempt.status !== "IN_PROGRESS"
//                 ? "You have already submitted this paper."
//                 : item.publicationStatus !== "PUBLISHED"
//                   ? "This subject paper has not been published yet."
//                   : !parentWindowHasOpened
//                     ? "This examination is not open yet."
//                     : !paperDurationMinutes
//                       ? "This subject paper has no valid duration. Contact your school."
//                       : null,
//     }];
//   });

//   return { student, items };
// }

// async function getStartContext(
//   tx: Tx,
//   schoolId: string,
//   userId: string,
//   examId: string,
//   examSubjectId: string,
// ) {
//   const student = await tx.student.findFirst({
//     where: { schoolId, userId, isDeleted: false, status: "ACTIVE" },
//     select: { id: true },
//   });
//   if (!student) throw new StudentExamError("Your active student profile could not be found.", 403);

//   const subject = await tx.examSubject.findFirst({
//     where: {
//       id: examSubjectId,
//       examId,
//       isDeleted: false,
//       exam: { is: { id: examId, schoolId, isDeleted: false } },
//       classSubject: { is: { isDeleted: false, isActive: true } },
//     },
//     select: {
//       id: true,
//       totalMarks: true,
//       shuffleQuestions: true,
//       publicationStatus: true,
//       durationMinutes: true,
//       scheduledStartAt: true,
//       scheduledEndAt: true,
//       classSubject: {
//         select: {
//           classId: true,
//           programId: true,
//           program: { select: { id: true, name: true, code: true } },
//           subject: { select: { name: true } },
//         },
//       },
//       exam: {
//         select: {
//           id: true,
//           name: true,
//           status: true,
//           publicationStatus: true,
//           academicSessionId: true,
//           termId: true,
//           classId: true,
//           sectionId: true,
//           startDate: true,
//           endDate: true,
//           durationMinutes: true,
//         },
//       },
//       _count: { select: { questions: { where: { isDeleted: false } } } },
//     },
//   });
//   if (!subject) throw new StudentExamError("The examination paper could not be found.", 404);
//   if (!subject.exam.classId || subject.classSubject.classId !== subject.exam.classId) {
//     throw new StudentExamError("This paper is not assigned to a valid class.", 409);
//   }
//   if (subject.publicationStatus !== "PUBLISHED") {
//     throw new StudentExamError("This subject paper has not been published for students.", 409);
//   }
//   const now = new Date();
//   const parentWindowHasOpened =
//     subject.exam.status === "OPEN" ||
//     subject.exam.status === "PUBLISHED" ||
//     (subject.exam.status === "SCHEDULED" &&
//       subject.exam.startDate !== null &&
//       now >= subject.exam.startDate);

//   if (!parentWindowHasOpened) {
//     throw new StudentExamError("This examination has not started yet.", 409);
//   }

//   const paperStartAt = subject.scheduledStartAt ?? subject.exam.startDate;
//   const paperEndAt = subject.scheduledEndAt ?? subject.exam.endDate;
//   const paperDurationMinutes =
//     subject.durationMinutes ?? subject.exam.durationMinutes;

//   if (paperStartAt && now < paperStartAt) {
//     throw new StudentExamError("This subject paper has not started yet.", 409);
//   }
//   if (paperEndAt && now >= paperEndAt) {
//     throw new StudentExamError("The subject paper submission window has closed.", 409);
//   }
//   if (!paperDurationMinutes || paperDurationMinutes < 1) {
//     throw new StudentExamError(
//       "This subject paper does not have a valid duration. Please contact your school.",
//       409,
//     );
//   }
//   if (subject._count.questions < 1) {
//     throw new StudentExamError("The question paper is not ready yet.", 409);
//   }

//   const enrollments = await tx.enrollment.findMany({
//     where: {
//       studentId: student.id,
//       academicSessionId: subject.exam.academicSessionId,
//       classId: subject.exam.classId,
//       ...(subject.exam.sectionId ? { sectionId: subject.exam.sectionId } : {}),
//       ...(subject.exam.termId ? { termId: subject.exam.termId } : {}),
//       status: "ACTIVE",
//       isDeleted: false,
//     },
//     select: { id: true, programId: true },
//   });
//   if (!enrollments.length) {
//     throw new StudentExamError("You are not enrolled in the class and academic period assigned to this examination.", 403);
//   }

//   if (subject.classSubject.programId) {
//     const schoolConfiguration = await tx.schoolConfiguration.findFirst({
//       where: { schoolId, isDeleted: false },
//       select: { programLabel: true },
//     });
//     const label = schoolConfiguration?.programLabel?.trim() || "Program";

//     const matchingProgramEnrollment = enrollments.find(
//       (enrollment) => enrollment.programId === subject.classSubject.programId,
//     );
//     if (!matchingProgramEnrollment) {
//       throw new StudentExamError(
//         `This examination paper is only available to students enrolled in the matching ${label.toLowerCase()}.`,
//         403,
//       );
//     }

//     // Eligibility is bound to the enrollment and ClassSubject allocation
//     // captured for this paper. Current ProgramClass mappings may change after
//     // publication and must not invalidate an existing published examination.
//   }

//   return { student, subject };
// }

// export async function findExistingStudentAttempt(schoolId: string, userId: string, examSubjectId: string) {
//   const student = await findStudent(schoolId, userId);
//   return prisma.examAttempt.findFirst({
//     where: {
//       examSubjectId,
//       studentId: student.id,
//       isDeleted: false,
//       examSubject: { is: { exam: { is: { schoolId, isDeleted: false } } } },
//     },
//     select: { id: true, status: true },
//   });
// }

// export async function startStudentAttempt(
//   schoolId: string,
//   userId: string,
//   examId: string,
//   examSubjectId: string,
// ) {
//   return prisma.$transaction(async (tx) => {
//     // Lock the examination row first. Withdrawal/publication code must use the
//     // same lock, closing the race between publication changes and new starts.
//     await lockExamRow(tx, schoolId, examId);

//     const student = await tx.student.findFirst({
//       where: { schoolId, userId, isDeleted: false, status: "ACTIVE" },
//       select: { id: true },
//     });
//     if (!student) throw new StudentExamError("Your active student profile could not be found.", 403);

//     const existing = await tx.examAttempt.findFirst({
//       where: {
//         examSubjectId,
//         studentId: student.id,
//         isDeleted: false,
//         examSubject: { is: { exam: { is: { id: examId, schoolId, isDeleted: false } } } },
//       },
//       select: { id: true, status: true },
//     });
//     if (existing) {
//       if (existing.status === "IN_PROGRESS") return { id: existing.id, resumed: true };
//       throw new StudentExamError("You have already submitted this examination and cannot start another attempt.", 409);
//     }

//     const { subject } = await getStartContext(tx, schoolId, userId, examId, examSubjectId);
//     const questions = await tx.examQuestion.findMany({
//       where: { examSubjectId: subject.id, isDeleted: false },
//       orderBy: { order: "asc" },
//       select: { id: true },
//     });
//     if (!questions.length) throw new StudentExamError("The question paper is not ready yet.", 409);

//     const startedAt = new Date();
//     const paperStartAt =
//       subject.scheduledStartAt ?? subject.exam.startDate;
//     if (paperStartAt && startedAt < paperStartAt) {
//       throw new StudentExamError("This subject paper has not started yet.", 409);
//     }

//     const questionOrderIds = buildAttemptQuestionOrder(
//       questions.map((question) => question.id),
//       subject.shuffleQuestions,
//     );
//     const paperDurationMinutes =
//       subject.durationMinutes ?? subject.exam.durationMinutes;

//     const paperEndAt =
//       subject.scheduledEndAt ?? subject.exam.endDate;

//     if (!paperDurationMinutes || paperDurationMinutes < 1) {
//       throw new StudentExamError(
//         "This subject paper does not have a valid duration. Please contact your school administrator.",
//         409,
//       );
//     }
//     if (paperEndAt && startedAt >= paperEndAt) {
//       throw new StudentExamError(
//         "The subject paper submission window has closed.",
//         409,
//       );
//     }

//     const expiresAt = calculateAttemptExpiry(
//       startedAt,
//       paperDurationMinutes,
//       paperEndAt,
//     );

//     const created = await tx.examAttempt.create({
//       data: {
//         examId: subject.exam.id,
//         examSubjectId: subject.id,
//         studentId: student.id,
//         status: "IN_PROGRESS",
//         startedAt,
//         expiresAt,
//         questionOrderIds,
//       },
//       select: { id: true },
//     });
//     return { id: created.id, resumed: false };
//   }, { isolationLevel: "ReadCommitted" });
// }

// async function loadRawAttempt(schoolId: string, studentId: string, attemptId: string) {
//   return prisma.examAttempt.findFirst({
//     where: {
//       id: attemptId,
//       studentId,
//       isDeleted: false,
//       examSubject: { is: { isDeleted: false, exam: { is: { schoolId, isDeleted: false } } } },
//     },
//     select: {
//       id: true,
//       examId: true,
//       examSubjectId: true,
//       studentId: true,
//       status: true,
//       startedAt: true,
//       expiresAt: true,
//       questionOrderIds: true,
//       submittedAt: true,
//       score: true,
//       percentage: true,
//       examSubject: {
//         select: {
//           totalMarks: true,
//           durationMinutes: true,
//           scheduledEndAt: true,
//           classSubject: { select: { subject: { select: { name: true } } } },
//           exam: {
//             select: {
//               id: true,
//               name: true,
//               status: true,
//               publicationStatus: true,
//               durationMinutes: true,
//               endDate: true,
//             },
//           },
//           questions: {
//             where: { isDeleted: false },
//             orderBy: { order: "asc" },
//             select: {
//               id: true,
//               order: true,
//               questionType: true,
//               questionText: true,
//               marks: true,
//               correctOption: true,
//               imageKey: true,
//               imageFormat: true,
//               imageAltText: true,
//               options: {
//                 where: { isDeleted: false },
//                 orderBy: { option: "asc" },
//                 select: { id: true, option: true, text: true },
//               },
//             },
//           },
//         },
//       },
//       answers: {
//         where: { isDeleted: false },
//         select: {
//           questionId: true,
//           selectedOption: true,
//           answerText: true,
//           marksAwarded: true,
//           isCorrect: true,
//           version: true,
//           updatedAt: true,
//         },
//       },
//     },
//   });
// }

// export async function getStudentAttempt(schoolId: string, userId: string, attemptId: string) {
//   const student = await findStudent(schoolId, userId);
//   const attempt = await loadRawAttempt(schoolId, student.id, attemptId);
//   if (!attempt) throw new StudentExamError("Examination attempt not found.", 404);
//   return attempt;
// }

// async function getAttemptForTransaction(tx: Tx, schoolId: string, studentId: string, attemptId: string) {
//   const attempt = await tx.examAttempt.findFirst({
//     where: {
//       id: attemptId,
//       studentId,
//       isDeleted: false,
//       examSubject: { is: { isDeleted: false, exam: { is: { schoolId, isDeleted: false } } } },
//     },
//     select: {
//       id: true,
//       examId: true,
//       examSubjectId: true,
//       studentId: true,
//       status: true,
//       startedAt: true,
//       expiresAt: true,
//       submittedAt: true,
//       examSubject: {
//         select: {
//           totalMarks: true,
//           durationMinutes: true,
//           scheduledEndAt: true,
//           exam: { select: { durationMinutes: true, endDate: true } },
//         },
//       },
//     },
//   });
//   if (!attempt) throw new StudentExamError("Examination attempt not found.", 404);
//   return attempt;
// }

// /** Lock an attempt row to serialize saves against submission for that student. */
// async function lockAttemptForTransaction(tx: Tx, schoolId: string, studentId: string, attemptId: string) {
//   const initial = await getAttemptForTransaction(tx, schoolId, studentId, attemptId);
//   await tx.$queryRaw<Array<{ id: string }>>(Prisma.sql`
//     SELECT "id" FROM "ExamAttempt"
//     WHERE "id" = ${initial.id} AND "studentId" = ${studentId} AND "isDeleted" = false
//     FOR UPDATE
//   `);
//   // Re-read after obtaining the lock so a concurrent submit is observed.
//   return getAttemptForTransaction(tx, schoolId, studentId, attemptId);
// }

// async function finalizeAttemptInTransaction(
//   tx: Tx,
//   attempt: Awaited<ReturnType<typeof getAttemptForTransaction>>,
//   autoSubmitted: boolean,
// ) {
//   if (attempt.status !== "IN_PROGRESS") return;

//   const questions = await tx.examQuestion.findMany({
//     where: { examSubjectId: attempt.examSubjectId, isDeleted: false },
//     select: { id: true },
//   });
//   if (!questions.length) throw new StudentExamError("The examination paper no longer contains active questions.", 409);

//   // Create missing unanswered rows in one batch rather than one upsert per
//   // question. This keeps submission query count nearly constant per attempt.
//   const existing = await tx.examAnswer.findMany({
//     where: { attemptId: attempt.id, isDeleted: false },
//     select: { questionId: true },
//   });
//   const existingIds = new Set(existing.map((answer) => answer.questionId));
//   const missingAnswers = questions
//     .filter((question) => !existingIds.has(question.id))
//     .map((question) => ({
//       id: randomUUID(),
//       attemptId: attempt.id,
//       questionId: question.id,
//       selectedOption: null,
//       answerText: null,
//       marksAwarded: null,
//       isCorrect: null,
//       version: 1,
//       isDeleted: false,
//     }));
//   if (missingAnswers.length) {
//     await tx.examAnswer.createMany({ data: missingAnswers, skipDuplicates: true });
//   }

//   // Grade objective answers and initialise unanswered written answers in one
//   // SQL update. Non-empty written responses remain pending for manual review.
//   await tx.$executeRaw(Prisma.sql`
//     UPDATE "ExamAnswer" AS answer
//     SET
//       "marksAwarded" = CASE
//         WHEN question."questionType" IN ('MULTIPLE_CHOICE', 'TRUE_FALSE') THEN
//           CASE
//             WHEN answer."selectedOption" IS NOT NULL
//               AND question."correctOption" IS NOT NULL
//               AND answer."selectedOption" = question."correctOption"
//             THEN question."marks"
//             ELSE 0
//           END
//         WHEN NULLIF(BTRIM(COALESCE(answer."answerText", '')), '') IS NOT NULL THEN NULL
//         ELSE 0
//       END,
//       "isCorrect" = CASE
//         WHEN question."questionType" IN ('MULTIPLE_CHOICE', 'TRUE_FALSE') THEN
//           (answer."selectedOption" IS NOT NULL
//             AND question."correctOption" IS NOT NULL
//             AND answer."selectedOption" = question."correctOption")
//         ELSE NULL
//       END,
//       "updatedAt" = CURRENT_TIMESTAMP
//     FROM "ExamQuestion" AS question
//     WHERE answer."attemptId" = ${attempt.id}
//       AND answer."questionId" = question."id"
//       AND answer."isDeleted" = false
//       AND question."isDeleted" = false
//   `);

//   const scoreRows = await tx.$queryRaw<Array<{ autoScore: string | number; pendingCount: number }>>(Prisma.sql`
//     SELECT
//       COALESCE(SUM("marksAwarded"), 0)::text AS "autoScore",
//       COUNT(*) FILTER (
//         WHERE "marksAwarded" IS NULL
//           AND NULLIF(BTRIM(COALESCE("answerText", '')), '') IS NOT NULL
//       )::int AS "pendingCount"
//     FROM "ExamAnswer"
//     WHERE "attemptId" = ${attempt.id} AND "isDeleted" = false
//   `);

//   const autoScore = roundMarks(decimalNumber(scoreRows[0]?.autoScore));
//   const hasPendingManualReview = Number(scoreRows[0]?.pendingCount ?? 0) > 0;
//   const totalMarks = decimalNumber(attempt.examSubject.totalMarks);
//   const fullyGraded = !hasPendingManualReview;
//   const status = fullyGraded
//     ? (autoSubmitted ? "AUTO_SUBMITTED" : "GRADED")
//     : (autoSubmitted ? "AUTO_SUBMITTED" : "SUBMITTED");
//   const percentage = fullyGraded && totalMarks > 0
//     ? roundMarks((autoScore / totalMarks) * 100)
//     : null;

//   await tx.examAttempt.update({
//     where: { id: attempt.id },
//     data: { status, submittedAt: new Date(), score: autoScore, percentage },
//   });

//   if (fullyGraded) {
//     await tx.resultItem.upsert({
//       where: {
//         studentId_examSubjectId: {
//           studentId: attempt.studentId,
//           examSubjectId: attempt.examSubjectId,
//         },
//       },
//       create: {
//         studentId: attempt.studentId,
//         examSubjectId: attempt.examSubjectId,
//         attemptId: attempt.id,
//         score: autoScore,
//         totalMarks,
//         percentage: percentage ?? 0,
//         grade: null,
//         remark: null,
//         isDeleted: false,
//       },
//       update: {
//         attemptId: attempt.id,
//         score: autoScore,
//         totalMarks,
//         percentage: percentage ?? 0,
//         isDeleted: false,
//       },
//     });
//   }
// }

// export async function saveStudentAnswer(
//   schoolId: string,
//   userId: string,
//   attemptId: string,
//   questionId: string,
//   input: StudentAnswerInput,
// ) {
//   const student = await findStudent(schoolId, userId);

//   return prisma.$transaction(async (tx) => {
//     const attempt = await lockAttemptForTransaction(tx, schoolId, student.id, attemptId);
//     if (attempt.status !== "IN_PROGRESS") {
//       throw new StudentExamError("This examination has already been submitted.", 409);
//     }

//     const deadlineAt = attemptDeadline({
//       startedAt: attempt.startedAt,
//       expiresAt: attempt.expiresAt,
//       exam: attempt.examSubject.exam,
//       examSubject: attempt.examSubject,
//     });
//     if (deadlineAt && new Date() >= deadlineAt) {
//       await finalizeAttemptInTransaction(tx, attempt, true);
//       return { expired: true as const };
//     }

//     const question = await tx.examQuestion.findFirst({
//       where: { id: questionId, examSubjectId: attempt.examSubjectId, isDeleted: false },
//       select: { id: true, questionType: true },
//     });
//     if (!question) {
//       throw new StudentExamError("This question does not belong to your examination paper.", 404);
//     }

//     const selectedOption = input.selectedOption ?? null;
//     const answerText = input.answerText ?? null;
//     const isObjective = question.questionType === "MULTIPLE_CHOICE" || question.questionType === "TRUE_FALSE";

//     if (isObjective && answerText?.trim()) {
//       throw new StudentExamError("Select an answer option for this question.", 400);
//     }
//     if (!isObjective && selectedOption) {
//       throw new StudentExamError("Written-response questions must be answered in the text field.", 400);
//     }

//     if (selectedOption) {
//       const option = await tx.examQuestionOption.findFirst({
//         where: { questionId, option: selectedOption, isDeleted: false },
//         select: { id: true },
//       });
//       if (!option) throw new StudentExamError("That answer option is not available for this question.", 400);
//     }

//     // Atomic compare-and-swap. expectedVersion=0 creates the first answer as
//     // version 1; later saves must present the last version returned by API.
//     const savedRows = await tx.$queryRaw<Array<{
//       questionId: string;
//       selectedOption: "A" | "B" | "C" | "D" | "E" | null;
//       answerText: string | null;
//       updatedAt: Date;
//       version: number;
//     }>>(Prisma.sql`
//       INSERT INTO "ExamAnswer" (
//         "id", "attemptId", "questionId", "selectedOption", "answerText",
//         "marksAwarded", "isCorrect", "version", "isDeleted", "createdAt", "updatedAt"
//       ) VALUES (
//         ${randomUUID()}, ${attempt.id}, ${questionId}, ${selectedOption}::"QuestionOption",
//         ${answerText}, NULL, NULL, 1, false, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
//       )
//       ON CONFLICT ("attemptId", "questionId") DO UPDATE SET
//         "selectedOption" = EXCLUDED."selectedOption",
//         "answerText" = EXCLUDED."answerText",
//         "marksAwarded" = NULL,
//         "isCorrect" = NULL,
//         "version" = "ExamAnswer"."version" + 1,
//         "isDeleted" = false,
//         "updatedAt" = CURRENT_TIMESTAMP
//       WHERE "ExamAnswer"."version" = ${input.expectedVersion}
//       RETURNING "questionId", "selectedOption", "answerText", "updatedAt", "version"
//     `);

//     const saved = savedRows[0];
//     if (!saved) {
//       throw new StudentExamError(
//         "Your answer was updated by another request. Refresh the saved answer before trying again.",
//         409,
//       );
//     }

//     return {
//       expired: false as const,
//       answer: {
//         questionId: saved.questionId,
//         selectedOption: saved.selectedOption,
//         answerText: saved.answerText,
//         updatedAt: saved.updatedAt.toISOString(),
//         version: saved.version,
//       },
//     };
//   }, { isolationLevel: "ReadCommitted" });
// }

// export async function submitStudentAttempt(
//   schoolId: string,
//   userId: string,
//   attemptId: string,
//   autoSubmitted = false,
// ) {
//   const student = await findStudent(schoolId, userId);

//   await prisma.$transaction(async (tx) => {
//     const attempt = await lockAttemptForTransaction(tx, schoolId, student.id, attemptId);
//     if (attempt.status !== "IN_PROGRESS") return;

//     const deadlineAt = attemptDeadline({
//       startedAt: attempt.startedAt,
//       expiresAt: attempt.expiresAt,
//       exam: attempt.examSubject.exam,
//       examSubject: attempt.examSubject,
//     });
//     const timedOut = deadlineAt !== null && new Date() >= deadlineAt;
//     await finalizeAttemptInTransaction(tx, attempt, autoSubmitted || timedOut);
//   }, { isolationLevel: "ReadCommitted" });

//   return getStudentAttempt(schoolId, userId, attemptId);
// }
import { randomUUID } from "node:crypto";
import { prisma } from "../../database/prisma.js";
import { Prisma } from "../../generated/prisma/client.js";
import type { StudentAnswerInput } from "./student-exams.types.js";
import { buildAttemptQuestionOrder, calculateAttemptExpiry } from "../exam-attempts/question-order.js";

type Tx = Prisma.TransactionClient;

type AttemptDeadlineSource = {
  startedAt: Date;
  expiresAt: Date | null;
  exam: { durationMinutes: number | null; endDate: Date | null };
  examSubject: {
    durationMinutes: number | null;
    scheduledEndAt: Date | null;
  };
};

export class StudentExamError extends Error {
  constructor(message: string, public readonly statusCode: number = 400) {
    super(message);
    this.name = "StudentExamError";
  }
}

function decimalNumber(value: unknown): number {
  return Number(value ?? 0);
}

function roundMarks(value: number): number {
  return Number(value.toFixed(2));
}

function attemptDeadline(source: AttemptDeadlineSource): Date | null {
  // New attempts have an immutable, persisted deadline. The fallback supports
  // attempts created before expiresAt was introduced.
  if (source.expiresAt) return source.expiresAt;
  const candidates: Date[] = [];
  const durationMinutes =
    source.examSubject.durationMinutes ?? source.exam.durationMinutes;
  const endDate =
    source.examSubject.scheduledEndAt ?? source.exam.endDate;

  if (durationMinutes && durationMinutes > 0) {
    candidates.push(
      new Date(source.startedAt.getTime() + durationMinutes * 60_000),
    );
  }
  if (endDate) candidates.push(endDate);
  return candidates.length
    ? new Date(Math.min(...candidates.map((date) => date.getTime())))
    : null;
}

async function findStudent(schoolId: string, userId: string) {
  const student = await prisma.student.findFirst({
    where: { schoolId, userId, isDeleted: false, status: "ACTIVE" },
    select: { id: true, admissionNumber: true, firstName: true, lastName: true },
  });
  if (!student) throw new StudentExamError("Your active student profile could not be found.", 403);
  return student;
}

/**
 * Serializes new attempt creation against publication/withdrawal and question
 * mutations. Publication and question-editing code must take this same Exam
 * row lock before changing the published paper.
 */
async function lockExamRow(tx: Tx, schoolId: string, examId: string): Promise<void> {
  const rows = await tx.$queryRaw<Array<{ id: string }>>(Prisma.sql`
    SELECT "id"
    FROM "Exam"
    WHERE "id" = ${examId}
      AND "schoolId" = ${schoolId}
      AND "isDeleted" = false
    FOR UPDATE
  `);
  if (rows.length === 0) throw new StudentExamError("The examination could not be found.", 404);
}

export async function listAvailableStudentExams(schoolId: string, userId: string) {
  const student = await findStudent(schoolId, userId);
  const now = new Date();

  const [enrollments, schoolConfiguration] = await Promise.all([
    prisma.enrollment.findMany({
      where: { studentId: student.id, isDeleted: false, status: "ACTIVE" },
      select: {
        academicSessionId: true,
        termId: true,
        classId: true,
        sectionId: true,
        programId: true,
      },
    }),
    prisma.schoolConfiguration.findFirst({
      where: { schoolId, isDeleted: false },
      select: { programEnabled: true, programLabel: true },
    }),
  ]);
  if (!enrollments.length) return { student, items: [] };

  const programEnabled = schoolConfiguration?.programEnabled ?? false;
  const programLabel = schoolConfiguration?.programLabel?.trim() || "Program";
  const classIds = [...new Set(enrollments.map((item) => item.classId))];

  // Existing exam papers are evaluated against the student's enrollment
  // snapshot. We do not re-check the current ProgramClass mapping here:
  // deactivating a mapping later must not invalidate a paper already published.
  const examSubjects = await prisma.examSubject.findMany({
    where: {
      isDeleted: false,
      exam: {
        is: {
          schoolId,
          isDeleted: false,
          status: { in: ["OPEN", "SCHEDULED", "CLOSED", "CANCELLED"] },
          classId: { in: classIds },
        },
      },
      classSubject: { is: { isDeleted: false, isActive: true } },
    },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      sectionId: true,
      section: { select: { id: true, name: true, code: true } },
      publicationStatus: true,
      totalMarks: true,
      passMark: true,
      durationMinutes: true,
      scheduledStartAt: true,
      scheduledEndAt: true,
      classSubject: {
        select: {
          classId: true,
          programId: true,
          program: { select: { id: true, name: true, code: true } },
          subject: { select: { id: true, name: true, code: true } },
        },
      },
      exam: {
        select: {
          id: true,
          name: true,
          type: true,
          status: true,
          publicationStatus: true,
          academicSessionId: true,
          termId: true,
          classId: true,
          sectionId: true,
          startDate: true,
          endDate: true,
          durationMinutes: true,
          academicClass: { select: { name: true } },
          section: { select: { name: true } },
          academicSession: { select: { name: true } },
          term: { select: { name: true } },
        },
      },
      _count: { select: { questions: { where: { isDeleted: false } } } },
      attempts: {
        where: { studentId: student.id, isDeleted: false },
        select: { id: true, status: true, startedAt: true, submittedAt: true, expiresAt: true },
        take: 1,
      },
    },
  });

  const items = examSubjects.flatMap((item) => {
    const exam = item.exam;

    // Subject-specific scheduling overrides the parent examination window.
    // Existing papers with null overrides continue to inherit the parent dates.
    const paperStartAt = item.scheduledStartAt ?? exam.startDate;
    const paperEndAt = item.scheduledEndAt ?? exam.endDate;
    const paperDurationMinutes =
      item.durationMinutes ?? exam.durationMinutes;

    // Prefer the new subject-paper scope. The parent exam section remains a
    // compatibility fallback for legacy rows until every old paper is migrated.
    const targetSectionId = item.sectionId ?? exam.sectionId;
    const matchingEnrollments = enrollments.filter((enrollment) =>
      enrollment.academicSessionId === exam.academicSessionId &&
      enrollment.classId === exam.classId &&
      (!targetSectionId || enrollment.sectionId === targetSectionId) &&
      (!exam.termId || enrollment.termId === exam.termId),
    );

    const allocationProgramId = item.classSubject.programId;
    const matchingEnrollment = allocationProgramId
      ? matchingEnrollments.find((enrollment) => enrollment.programId === allocationProgramId)
      : matchingEnrollments[0];

    const attempt = item.attempts[0] ?? null;
    const canContinue = attempt?.status === "IN_PROGRESS";

    const allocationMatchesEnrollment = !allocationProgramId ||
      matchingEnrollment?.programId === allocationProgramId;

    // Existing in-progress attempts remain resumable after an enrollment or
    // mapping change. New attempts must match the current active enrollment.
    if ((!matchingEnrollment || !allocationMatchesEnrollment) && !canContinue) return [];

    // Availability is controlled by this individual paper, not the parent
    // examination's aggregate publication snapshot. Existing attempts remain
    // resumable after a withdrawal.
    if (item.publicationStatus !== "PUBLISHED" && !canContinue) return [];

    const examEnded = exam.status === "CLOSED" || exam.status === "CANCELLED";
    if (examEnded && !canContinue) return [];

    // Exam.status is a lifecycle snapshot set at publication. A scheduled
    // examination must become startable when its parent startDate is reached,
    // even if no background job has refreshed the cached status to OPEN.
    const parentWindowHasOpened =
      exam.status === "OPEN" ||
      (exam.status === "SCHEDULED" &&
        exam.startDate !== null &&
        now >= exam.startDate);

    const inWindow =
      (!paperStartAt || now >= paperStartAt) &&
      (!paperEndAt || now < paperEndAt);
    const canStart = Boolean(canContinue) || (
      item.publicationStatus === "PUBLISHED" &&
      parentWindowHasOpened &&
      inWindow &&
      Boolean(paperDurationMinutes && paperDurationMinutes >= 1) &&
      item._count.questions > 0 &&
      !attempt
    );

    return [{
      id: item.id,
      examId: exam.id,
      examName: exam.name,
      examType: exam.type,
      examStatus: exam.status,
      subject: item.classSubject.subject,
      program: item.classSubject.program,
      programLabel,
      programEnabled,
      className: exam.academicClass?.name ?? "Class",
      sectionName: item.section?.name ?? exam.section?.name ?? null,
      academicSessionName: exam.academicSession.name,
      termName: exam.term?.name ?? null,
      totalMarks: decimalNumber(item.totalMarks),
      questionCount: item._count.questions,
      startDate: paperStartAt?.toISOString() ?? null,
      endDate: paperEndAt?.toISOString() ?? null,
      scheduledStartAt: paperStartAt?.toISOString() ?? null,
      scheduledEndAt: paperEndAt?.toISOString() ?? null,
      durationMinutes: paperDurationMinutes,
      attempt: attempt ? {
        id: attempt.id,
        status: attempt.status,
        startedAt: attempt.startedAt.toISOString(),
        submittedAt: attempt.submittedAt?.toISOString() ?? null,
      } : null,
      canStart,
      availabilityMessage: canContinue
        ? (item.publicationStatus === "WITHDRAWN"
            ? "This subject paper has been withdrawn. You may continue your existing attempt."
            : null)
        : !item._count.questions
          ? "The question paper is not ready yet."
          : paperStartAt && now < paperStartAt
            ? "This subject paper has not started yet."
            : paperEndAt && now >= paperEndAt
              ? "The subject paper's submission window has closed."
              : attempt && attempt.status !== "IN_PROGRESS"
                ? "You have already submitted this paper."
                : item.publicationStatus !== "PUBLISHED"
                  ? "This subject paper is not currently available."
                  : exam.status !== "OPEN"
                    ? "This examination is not open yet."
                    : !paperDurationMinutes
                      ? "This subject paper has no valid duration. Contact your school."
                      : null,
    }];
  });

  return { student, items };
}

async function getStartContext(
  tx: Tx,
  schoolId: string,
  userId: string,
  examId: string,
  examSubjectId: string,
) {
  const student = await tx.student.findFirst({
    where: { schoolId, userId, isDeleted: false, status: "ACTIVE" },
    select: { id: true },
  });
  if (!student) throw new StudentExamError("Your active student profile could not be found.", 403);

  const subject = await tx.examSubject.findFirst({
    where: {
      id: examSubjectId,
      examId,
      isDeleted: false,
      exam: { is: { id: examId, schoolId, isDeleted: false } },
      classSubject: { is: { isDeleted: false, isActive: true } },
    },
    select: {
      id: true,
      sectionId: true,
      publicationStatus: true,
      totalMarks: true,
      shuffleQuestions: true,
      durationMinutes: true,
      scheduledStartAt: true,
      scheduledEndAt: true,
      classSubject: {
        select: {
          classId: true,
          programId: true,
          program: { select: { id: true, name: true, code: true } },
          subject: { select: { name: true } },
        },
      },
      exam: {
        select: {
          id: true,
          name: true,
          status: true,
          publicationStatus: true,
          academicSessionId: true,
          termId: true,
          classId: true,
          sectionId: true,
          startDate: true,
          endDate: true,
          durationMinutes: true,
        },
      },
      _count: { select: { questions: { where: { isDeleted: false } } } },
    },
  });
  if (!subject) throw new StudentExamError("The examination paper could not be found.", 404);
  if (!subject.exam.classId || subject.classSubject.classId !== subject.exam.classId) {
    throw new StudentExamError("This paper is not assigned to a valid class.", 409);
  }
  if (subject.publicationStatus !== "PUBLISHED") {
    throw new StudentExamError("This subject paper is not published for students.", 409);
  }
  const now = new Date();
  const parentWindowHasOpened =
    subject.exam.status === "OPEN" ||
    (subject.exam.status === "SCHEDULED" &&
      subject.exam.startDate !== null &&
      now >= subject.exam.startDate);

  if (!parentWindowHasOpened) {
    throw new StudentExamError("This examination has not started yet.", 409);
  }

  const paperStartAt = subject.scheduledStartAt ?? subject.exam.startDate;
  const paperEndAt = subject.scheduledEndAt ?? subject.exam.endDate;
  const paperDurationMinutes =
    subject.durationMinutes ?? subject.exam.durationMinutes;

  if (paperStartAt && now < paperStartAt) {
    throw new StudentExamError("This subject paper has not started yet.", 409);
  }
  if (paperEndAt && now >= paperEndAt) {
    throw new StudentExamError("The subject paper submission window has closed.", 409);
  }
  if (!paperDurationMinutes || paperDurationMinutes < 1) {
    throw new StudentExamError(
      "This subject paper does not have a valid duration. Please contact your school.",
      409,
    );
  }
  if (subject._count.questions < 1) {
    throw new StudentExamError("The question paper is not ready yet.", 409);
  }

  const targetSectionId = subject.sectionId ?? subject.exam.sectionId;
  const enrollments = await tx.enrollment.findMany({
    where: {
      studentId: student.id,
      academicSessionId: subject.exam.academicSessionId,
      classId: subject.exam.classId,
      ...(targetSectionId ? { sectionId: targetSectionId } : {}),
      ...(subject.exam.termId ? { termId: subject.exam.termId } : {}),
      status: "ACTIVE",
      isDeleted: false,
    },
    select: { id: true, programId: true },
  });
  if (!enrollments.length) {
    throw new StudentExamError("You are not enrolled in the class and academic period assigned to this examination.", 403);
  }

  if (subject.classSubject.programId) {
    const schoolConfiguration = await tx.schoolConfiguration.findFirst({
      where: { schoolId, isDeleted: false },
      select: { programLabel: true },
    });
    const label = schoolConfiguration?.programLabel?.trim() || "Program";

    const matchingProgramEnrollment = enrollments.find(
      (enrollment) => enrollment.programId === subject.classSubject.programId,
    );
    if (!matchingProgramEnrollment) {
      throw new StudentExamError(
        `This examination paper is only available to students enrolled in the matching ${label.toLowerCase()}.`,
        403,
      );
    }

    // Eligibility is bound to the enrollment and ClassSubject allocation
    // captured for this paper. Current ProgramClass mappings may change after
    // publication and must not invalidate an existing published examination.
  }

  return { student, subject };
}

export async function findExistingStudentAttempt(schoolId: string, userId: string, examSubjectId: string) {
  const student = await findStudent(schoolId, userId);
  return prisma.examAttempt.findFirst({
    where: {
      examSubjectId,
      studentId: student.id,
      isDeleted: false,
      examSubject: { is: { exam: { is: { schoolId, isDeleted: false } } } },
    },
    select: { id: true, status: true },
  });
}

export async function startStudentAttempt(
  schoolId: string,
  userId: string,
  examId: string,
  examSubjectId: string,
) {
  return prisma.$transaction(async (tx) => {
    // Lock the examination row first. Withdrawal/publication code must use the
    // same lock, closing the race between publication changes and new starts.
    await lockExamRow(tx, schoolId, examId);

    const student = await tx.student.findFirst({
      where: { schoolId, userId, isDeleted: false, status: "ACTIVE" },
      select: { id: true },
    });
    if (!student) throw new StudentExamError("Your active student profile could not be found.", 403);

    const existing = await tx.examAttempt.findFirst({
      where: {
        examSubjectId,
        studentId: student.id,
        isDeleted: false,
        examSubject: { is: { exam: { is: { id: examId, schoolId, isDeleted: false } } } },
      },
      select: { id: true, status: true },
    });
    if (existing) {
      if (existing.status === "IN_PROGRESS") return { id: existing.id, resumed: true };
      throw new StudentExamError("You have already submitted this examination and cannot start another attempt.", 409);
    }

    const { subject } = await getStartContext(tx, schoolId, userId, examId, examSubjectId);
    const questions = await tx.examQuestion.findMany({
      where: { examSubjectId: subject.id, isDeleted: false },
      orderBy: { order: "asc" },
      select: { id: true },
    });
    if (!questions.length) throw new StudentExamError("The question paper is not ready yet.", 409);

    const startedAt = new Date();
    const paperStartAt =
      subject.scheduledStartAt ?? subject.exam.startDate;
    if (paperStartAt && startedAt < paperStartAt) {
      throw new StudentExamError("This subject paper has not started yet.", 409);
    }

    const questionOrderIds = buildAttemptQuestionOrder(
      questions.map((question) => question.id),
      subject.shuffleQuestions,
    );
    const paperDurationMinutes =
      subject.durationMinutes ?? subject.exam.durationMinutes;

    const paperEndAt =
      subject.scheduledEndAt ?? subject.exam.endDate;

    if (!paperDurationMinutes || paperDurationMinutes < 1) {
      throw new StudentExamError(
        "This subject paper does not have a valid duration. Please contact your school administrator.",
        409,
      );
    }
    if (paperEndAt && startedAt >= paperEndAt) {
      throw new StudentExamError(
        "The subject paper submission window has closed.",
        409,
      );
    }

    const expiresAt = calculateAttemptExpiry(
      startedAt,
      paperDurationMinutes,
      paperEndAt,
    );

    const created = await tx.examAttempt.create({
      data: {
        examId: subject.exam.id,
        examSubjectId: subject.id,
        studentId: student.id,
        status: "IN_PROGRESS",
        startedAt,
        expiresAt,
        questionOrderIds,
      },
      select: { id: true },
    });
    return { id: created.id, resumed: false };
  }, { isolationLevel: "ReadCommitted" });
}

async function loadRawAttempt(schoolId: string, studentId: string, attemptId: string) {
  return prisma.examAttempt.findFirst({
    where: {
      id: attemptId,
      studentId,
      isDeleted: false,
      examSubject: { is: { isDeleted: false, exam: { is: { schoolId, isDeleted: false } } } },
    },
    select: {
      id: true,
      examId: true,
      examSubjectId: true,
      studentId: true,
      status: true,
      startedAt: true,
      expiresAt: true,
      questionOrderIds: true,
      submittedAt: true,
      score: true,
      percentage: true,
      examSubject: {
        select: {
          totalMarks: true,
          durationMinutes: true,
          scheduledEndAt: true,
          classSubject: { select: { subject: { select: { name: true } } } },
          exam: {
            select: {
              id: true,
              name: true,
              status: true,
              publicationStatus: true,
              durationMinutes: true,
              endDate: true,
            },
          },
          questions: {
            where: { isDeleted: false },
            orderBy: { order: "asc" },
            select: {
              id: true,
              order: true,
              questionType: true,
              questionText: true,
              marks: true,
              correctOption: true,
              imageKey: true,
              imageFormat: true,
              imageAltText: true,
              options: {
                where: { isDeleted: false },
                orderBy: { option: "asc" },
                select: { id: true, option: true, text: true },
              },
            },
          },
        },
      },
      answers: {
        where: { isDeleted: false },
        select: {
          questionId: true,
          selectedOption: true,
          answerText: true,
          marksAwarded: true,
          isCorrect: true,
          version: true,
          updatedAt: true,
        },
      },
    },
  });
}

export async function getStudentAttempt(schoolId: string, userId: string, attemptId: string) {
  const student = await findStudent(schoolId, userId);
  const attempt = await loadRawAttempt(schoolId, student.id, attemptId);
  if (!attempt) throw new StudentExamError("Examination attempt not found.", 404);
  return attempt;
}

async function getAttemptForTransaction(tx: Tx, schoolId: string, studentId: string, attemptId: string) {
  const attempt = await tx.examAttempt.findFirst({
    where: {
      id: attemptId,
      studentId,
      isDeleted: false,
      examSubject: { is: { isDeleted: false, exam: { is: { schoolId, isDeleted: false } } } },
    },
    select: {
      id: true,
      examId: true,
      examSubjectId: true,
      studentId: true,
      status: true,
      startedAt: true,
      expiresAt: true,
      submittedAt: true,
      examSubject: {
        select: {
          totalMarks: true,
          durationMinutes: true,
          scheduledEndAt: true,
          exam: { select: { durationMinutes: true, endDate: true } },
        },
      },
    },
  });
  if (!attempt) throw new StudentExamError("Examination attempt not found.", 404);
  return attempt;
}

/** Lock an attempt row to serialize saves against submission for that student. */
async function lockAttemptForTransaction(tx: Tx, schoolId: string, studentId: string, attemptId: string) {
  const initial = await getAttemptForTransaction(tx, schoolId, studentId, attemptId);
  await tx.$queryRaw<Array<{ id: string }>>(Prisma.sql`
    SELECT "id" FROM "ExamAttempt"
    WHERE "id" = ${initial.id} AND "studentId" = ${studentId} AND "isDeleted" = false
    FOR UPDATE
  `);
  // Re-read after obtaining the lock so a concurrent submit is observed.
  return getAttemptForTransaction(tx, schoolId, studentId, attemptId);
}

async function finalizeAttemptInTransaction(
  tx: Tx,
  attempt: Awaited<ReturnType<typeof getAttemptForTransaction>>,
  autoSubmitted: boolean,
) {
  if (attempt.status !== "IN_PROGRESS") return;

  const questions = await tx.examQuestion.findMany({
    where: { examSubjectId: attempt.examSubjectId, isDeleted: false },
    select: { id: true },
  });
  if (!questions.length) throw new StudentExamError("The examination paper no longer contains active questions.", 409);

  // Create missing unanswered rows in one batch rather than one upsert per
  // question. This keeps submission query count nearly constant per attempt.
  const existing = await tx.examAnswer.findMany({
    where: { attemptId: attempt.id, isDeleted: false },
    select: { questionId: true },
  });
  const existingIds = new Set(existing.map((answer) => answer.questionId));
  const missingAnswers = questions
    .filter((question) => !existingIds.has(question.id))
    .map((question) => ({
      id: randomUUID(),
      attemptId: attempt.id,
      questionId: question.id,
      selectedOption: null,
      answerText: null,
      marksAwarded: null,
      isCorrect: null,
      version: 1,
      isDeleted: false,
    }));
  if (missingAnswers.length) {
    await tx.examAnswer.createMany({ data: missingAnswers, skipDuplicates: true });
  }

  // Grade objective answers and initialise unanswered written answers in one
  // SQL update. Non-empty written responses remain pending for manual review.
  await tx.$executeRaw(Prisma.sql`
    UPDATE "ExamAnswer" AS answer
    SET
      "marksAwarded" = CASE
        WHEN question."questionType" IN ('MULTIPLE_CHOICE', 'TRUE_FALSE') THEN
          CASE
            WHEN answer."selectedOption" IS NOT NULL
              AND question."correctOption" IS NOT NULL
              AND answer."selectedOption" = question."correctOption"
            THEN question."marks"
            ELSE 0
          END
        WHEN NULLIF(BTRIM(COALESCE(answer."answerText", '')), '') IS NOT NULL THEN NULL
        ELSE 0
      END,
      "isCorrect" = CASE
        WHEN question."questionType" IN ('MULTIPLE_CHOICE', 'TRUE_FALSE') THEN
          (answer."selectedOption" IS NOT NULL
            AND question."correctOption" IS NOT NULL
            AND answer."selectedOption" = question."correctOption")
        ELSE NULL
      END,
      "updatedAt" = CURRENT_TIMESTAMP
    FROM "ExamQuestion" AS question
    WHERE answer."attemptId" = ${attempt.id}
      AND answer."questionId" = question."id"
      AND answer."isDeleted" = false
      AND question."isDeleted" = false
  `);

  const scoreRows = await tx.$queryRaw<Array<{ autoScore: string | number; pendingCount: number }>>(Prisma.sql`
    SELECT
      COALESCE(SUM("marksAwarded"), 0)::text AS "autoScore",
      COUNT(*) FILTER (
        WHERE "marksAwarded" IS NULL
          AND NULLIF(BTRIM(COALESCE("answerText", '')), '') IS NOT NULL
      )::int AS "pendingCount"
    FROM "ExamAnswer"
    WHERE "attemptId" = ${attempt.id} AND "isDeleted" = false
  `);

  const autoScore = roundMarks(decimalNumber(scoreRows[0]?.autoScore));
  const hasPendingManualReview = Number(scoreRows[0]?.pendingCount ?? 0) > 0;
  const totalMarks = decimalNumber(attempt.examSubject.totalMarks);
  const fullyGraded = !hasPendingManualReview;
  const status = fullyGraded
    ? (autoSubmitted ? "AUTO_SUBMITTED" : "GRADED")
    : (autoSubmitted ? "AUTO_SUBMITTED" : "SUBMITTED");
  const percentage = fullyGraded && totalMarks > 0
    ? roundMarks((autoScore / totalMarks) * 100)
    : null;

  await tx.examAttempt.update({
    where: { id: attempt.id },
    data: { status, submittedAt: new Date(), score: autoScore, percentage },
  });

  if (fullyGraded) {
    await tx.resultItem.upsert({
      where: {
        studentId_examSubjectId: {
          studentId: attempt.studentId,
          examSubjectId: attempt.examSubjectId,
        },
      },
      create: {
        studentId: attempt.studentId,
        examSubjectId: attempt.examSubjectId,
        attemptId: attempt.id,
        score: autoScore,
        totalMarks,
        percentage: percentage ?? 0,
        grade: null,
        remark: null,
        isDeleted: false,
      },
      update: {
        attemptId: attempt.id,
        score: autoScore,
        totalMarks,
        percentage: percentage ?? 0,
        isDeleted: false,
      },
    });
  }
}

export async function saveStudentAnswer(
  schoolId: string,
  userId: string,
  attemptId: string,
  questionId: string,
  input: StudentAnswerInput,
) {
  const student = await findStudent(schoolId, userId);

  return prisma.$transaction(async (tx) => {
    const attempt = await lockAttemptForTransaction(tx, schoolId, student.id, attemptId);
    if (attempt.status !== "IN_PROGRESS") {
      throw new StudentExamError("This examination has already been submitted.", 409);
    }

    const deadlineAt = attemptDeadline({
      startedAt: attempt.startedAt,
      expiresAt: attempt.expiresAt,
      exam: attempt.examSubject.exam,
      examSubject: attempt.examSubject,
    });
    if (deadlineAt && new Date() >= deadlineAt) {
      await finalizeAttemptInTransaction(tx, attempt, true);
      return { expired: true as const };
    }

    const question = await tx.examQuestion.findFirst({
      where: { id: questionId, examSubjectId: attempt.examSubjectId, isDeleted: false },
      select: { id: true, questionType: true },
    });
    if (!question) {
      throw new StudentExamError("This question does not belong to your examination paper.", 404);
    }

    const selectedOption = input.selectedOption ?? null;
    const answerText = input.answerText ?? null;
    const isObjective = question.questionType === "MULTIPLE_CHOICE" || question.questionType === "TRUE_FALSE";

    if (isObjective && answerText?.trim()) {
      throw new StudentExamError("Select an answer option for this question.", 400);
    }
    if (!isObjective && selectedOption) {
      throw new StudentExamError("Written-response questions must be answered in the text field.", 400);
    }

    if (selectedOption) {
      const option = await tx.examQuestionOption.findFirst({
        where: { questionId, option: selectedOption, isDeleted: false },
        select: { id: true },
      });
      if (!option) throw new StudentExamError("That answer option is not available for this question.", 400);
    }

    // Atomic compare-and-swap. expectedVersion=0 creates the first answer as
    // version 1; later saves must present the last version returned by API.
    const savedRows = await tx.$queryRaw<Array<{
      questionId: string;
      selectedOption: "A" | "B" | "C" | "D" | "E" | null;
      answerText: string | null;
      updatedAt: Date;
      version: number;
    }>>(Prisma.sql`
      INSERT INTO "ExamAnswer" (
        "id", "attemptId", "questionId", "selectedOption", "answerText",
        "marksAwarded", "isCorrect", "version", "isDeleted", "createdAt", "updatedAt"
      ) VALUES (
        ${randomUUID()}, ${attempt.id}, ${questionId}, ${selectedOption}::"QuestionOption",
        ${answerText}, NULL, NULL, 1, false, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
      )
      ON CONFLICT ("attemptId", "questionId") DO UPDATE SET
        "selectedOption" = EXCLUDED."selectedOption",
        "answerText" = EXCLUDED."answerText",
        "marksAwarded" = NULL,
        "isCorrect" = NULL,
        "version" = "ExamAnswer"."version" + 1,
        "isDeleted" = false,
        "updatedAt" = CURRENT_TIMESTAMP
      WHERE "ExamAnswer"."version" = ${input.expectedVersion}
      RETURNING "questionId", "selectedOption", "answerText", "updatedAt", "version"
    `);

    const saved = savedRows[0];
    if (!saved) {
      throw new StudentExamError(
        "Your answer was updated by another request. Refresh the saved answer before trying again.",
        409,
      );
    }

    return {
      expired: false as const,
      answer: {
        questionId: saved.questionId,
        selectedOption: saved.selectedOption,
        answerText: saved.answerText,
        updatedAt: saved.updatedAt.toISOString(),
        version: saved.version,
      },
    };
  }, { isolationLevel: "ReadCommitted" });
}

export async function submitStudentAttempt(
  schoolId: string,
  userId: string,
  attemptId: string,
  autoSubmitted = false,
) {
  const student = await findStudent(schoolId, userId);

  await prisma.$transaction(async (tx) => {
    const attempt = await lockAttemptForTransaction(tx, schoolId, student.id, attemptId);
    if (attempt.status !== "IN_PROGRESS") return;

    const deadlineAt = attemptDeadline({
      startedAt: attempt.startedAt,
      expiresAt: attempt.expiresAt,
      exam: attempt.examSubject.exam,
      examSubject: attempt.examSubject,
    });
    const timedOut = deadlineAt !== null && new Date() >= deadlineAt;
    await finalizeAttemptInTransaction(tx, attempt, autoSubmitted || timedOut);
  }, { isolationLevel: "ReadCommitted" });

  return getStudentAttempt(schoolId, userId, attemptId);
}
