
// import { prisma } from "../../database/prisma.js";
// import type { Prisma } from "../../generated/prisma/client.js";
// import type {
//   AssignExamSubjectInput,
//   CreateExamInput,
//   ExamListQuery,
//   UpdateExamInput,
//   UpdateExamSubjectInput,
// } from "./exams.types.js";
// import { lockExamRow } from "./exam-lock.repository.js";
// import {
//   assertTeacherCanAccessClass,
//   assertTeacherCanManageClassSubject,
//   getExamTeacherAccessPolicy,
//   getTeacherExamOptionScope,
//   resolveExamAccessActor,
// } from "./exam-access-policy.repository.js";

// type Tx = Prisma.TransactionClient;

// const examListSelect = {
//   id: true,
//   schoolId: true,
//   academicSessionId: true,
//   termId: true,
//   classId: true,
//   sectionId: true,
//   name: true,
//   type: true,
//   status: true,
//   publicationStatus: true,
//   revisionGroupId: true,
//   revisionNumber: true,
//   revisionOfId: true,
//   description: true,
//   startDate: true,
//   endDate: true,
//   durationMinutes: true,
//   createdAt: true,
//   updatedAt: true,
//   academicSession: { select: { id: true, name: true } },
//   term: { select: { id: true, name: true, sequence: true } },
//   academicClass: { select: { id: true, name: true, code: true } },
//   section: { select: { id: true, name: true, code: true } },
//   _count: { select: { examSubjects: true, attempts: true } },
// } satisfies Prisma.ExamSelect;

// const examDetailSelect = {
//   ...examListSelect,
//   examSubjects: {
//     where: { isDeleted: false },
//     orderBy: { createdAt: "asc" },
//     select: {
//       id: true,
//       classSubjectId: true,
//       totalMarks: true,
//       passMark: true,
//       publicationStatus: true,
//       publishedAt: true,
//       withdrawnAt: true,
//       withdrawalReason: true,
//       durationMinutes: true,
//       scheduledStartAt: true,
//       scheduledEndAt: true,
//       shuffleQuestions: true,
//       createdAt: true,
//       classSubject: {
//         select: {
//           id: true,
//           programId: true,
//           program: {
//             select: { id: true, name: true, code: true },
//           },
//           subject: { select: { id: true, name: true, code: true } },
//           teacher: {
//             select: {
//               id: true,
//               firstName: true,
//               lastName: true,
//               staffNumber: true,
//             },
//           },
//         },
//       },
//       _count: { select: { questions: true, attempts: true, resultItems: true } },
//     },
//   },
// } satisfies Prisma.ExamSelect;

// function buildExamWhere(schoolId: string, query: ExamListQuery): Prisma.ExamWhereInput {
//   return {
//     schoolId,
//     isDeleted: false,
//     ...(query.search ? { name: { contains: query.search, mode: "insensitive" } } : {}),
//     ...(query.academicSessionId ? { academicSessionId: query.academicSessionId } : {}),
//     ...(query.termId ? { termId: query.termId } : {}),
//     ...(query.classId ? { classId: query.classId } : {}),
//     ...(query.sectionId ? { sectionId: query.sectionId } : {}),
//     ...(query.status ? { status: query.status } : {}),
//   };
// }

// export async function listExams(schoolId: string, query: ExamListQuery) {
//   const where = buildExamWhere(schoolId, query);
//   const skip = (query.page - 1) * query.limit;
//   const [items, total] = await prisma.$transaction([
//     prisma.exam.findMany({
//       where,
//       select: examListSelect,
//       orderBy: [{ createdAt: "desc" }],
//       skip,
//       take: query.limit,
//     }),
//     prisma.exam.count({ where }),
//   ]);
//   return {
//     items,
//     pagination: {
//       page: query.page,
//       limit: query.limit,
//       total,
//       totalPages: Math.ceil(total / query.limit),
//     },
//   };
// }

// export async function getExamOptions(schoolId: string, userId: string, classId?: string) {
//   const [actor, policy, sessions, schoolConfiguration] = await Promise.all([
//     resolveExamAccessActor(prisma, schoolId, userId),
//     getExamTeacherAccessPolicy(prisma, schoolId),
//     prisma.academicSession.findMany({
//       where: { schoolId, isDeleted: false, isActive: true },
//       orderBy: [{ isCurrent: "desc" }, { createdAt: "desc" }],
//       select: {
//         id: true,
//         name: true,
//         isCurrent: true,
//         terms: {
//           where: { isDeleted: false, isActive: true },
//           orderBy: [{ sequence: "asc" }],
//           select: { id: true, name: true, sequence: true, isCurrent: true },
//         },
//       },
//     }),
//     prisma.schoolConfiguration.findFirst({
//       where: { schoolId, isDeleted: false },
//       select: { programEnabled: true, programLabel: true },
//     }),
//   ]);

//   const programEnabled = schoolConfiguration?.programEnabled ?? false;
//   const programLabel = schoolConfiguration?.programLabel?.trim() || "Program";

//   const sessionIds = sessions.map((session) => session.id);
//   if (!actor.isSchoolAdministrator && !actor.teacherId) {
//     throw new Error("An active teacher profile or school administrator account is required.");
//   }

//   const unrestricted =
//     actor.isSchoolAdministrator ||
//     policy === "ALL_ACTIVE_TEACHERS";

//   const teacherScope = !unrestricted && actor.teacherId
//     ? await getTeacherExamOptionScope(prisma, schoolId, actor.teacherId, sessionIds)
//     : null;

//   const classes = await prisma.academicClass.findMany({
//     where: {
//       schoolId,
//       isDeleted: false,
//       isActive: true,
//       ...(!unrestricted
//         ? { id: { in: teacherScope?.classIds ?? [] } }
//         : {}),
//     },
//     orderBy: [{ sequence: "asc" }, { name: "asc" }],
//     select: {
//       id: true,
//       name: true,
//       code: true,
//       sections: {
//         where: { isDeleted: false, isActive: true },
//         orderBy: [{ name: "asc" }],
//         select: { id: true, name: true, code: true },
//       },
//     },
//   });

//   let classSubjects: Array<{
//     id: string;
//     teacherId: string | null;
//     programId: string | null;
//     program: { id: string; name: string; code: string } | null;
//     subject: { id: string; name: string; code: string };
//     teacher: { id: string; firstName: string; lastName: string; staffNumber: string } | null;
//   }> = [];

//   if (classId) {
//     const selectedClass = await prisma.academicClass.findFirst({
//       where: {
//         id: classId,
//         schoolId,
//         isDeleted: false,
//         isActive: true,
//         ...(!unrestricted
//           ? { AND: [{ id: { in: teacherScope?.classIds ?? [] } }] }
//           : {}),
//       },
//       select: {
//         id: true,
//         classSubjects: {
//           where: {
//             isDeleted: false,
//             isActive: true,
//             subject: { is: { isDeleted: false, isActive: true } },
//             ...(programEnabled
//               ? {
//                   OR: [
//                     { programId: null },
//                     {
//                       program: {
//                         is: {
//                           schoolId,
//                           isDeleted: false,
//                           isActive: true,
//                           programClasses: {
//                             some: {
//                               schoolId,
//                               classId,
//                               isActive: true,
//                             },
//                           },
//                         },
//                       },
//                     },
//                   ],
//                 }
//               : { programId: null }),
//           },
//           orderBy: [
//             { subject: { name: "asc" } },
//             { program: { name: "asc" } },
//           ],
//           select: {
//             id: true,
//             teacherId: true,
//             programId: true,
//             program: {
//               select: { id: true, name: true, code: true },
//             },
//             subject: { select: { id: true, name: true, code: true } },
//             teacher: { select: { id: true, firstName: true, lastName: true, staffNumber: true } },
//           },
//         },
//       },
//     });

//     if (selectedClass) {
//       const isClassTeacher = Boolean(
//         actor.teacherId &&
//         policy === "CLASS_AND_SUBJECT_TEACHERS" &&
//         teacherScope?.classTeacherClassIds.includes(classId),
//       );

//       classSubjects = unrestricted || isClassTeacher
//         ? selectedClass.classSubjects
//         : selectedClass.classSubjects.filter((item) =>
//             teacherScope?.classSubjectIds.includes(item.id),
//           );
//     }
//   }

//   return {
//     sessions,
//     classes,
//     classSubjects,
//     programConfiguration: {
//       enabled: programEnabled,
//       label: programLabel,
//     },
//   };
// }

// export async function findExamById(schoolId: string, examId: string) {
//   return prisma.exam.findFirst({
//     where: { id: examId, schoolId, isDeleted: false },
//     select: examDetailSelect,
//   });
// }

// export async function createExam(schoolId: string, userId: string, input: CreateExamInput) {
//   return prisma.$transaction(async (tx) => {
//     const session = await tx.academicSession.findFirst({
//       where: { id: input.academicSessionId, schoolId, isDeleted: false, isActive: true },
//       select: { id: true },
//     });
//     if (!session) throw new Error("Select a valid active academic session.");

//     if (input.termId) {
//       const term = await tx.term.findFirst({
//         where: { id: input.termId, academicSessionId: session.id, isDeleted: false, isActive: true },
//         select: { id: true },
//       });
//       if (!term) throw new Error("The selected term does not belong to the selected academic session.");
//     }

//     const academicClass = await tx.academicClass.findFirst({
//       where: { id: input.classId, schoolId, isDeleted: false, isActive: true },
//       select: { id: true },
//     });
//     if (!academicClass) throw new Error("Select a valid active class.");

//     if (input.sectionId) {
//       const section = await tx.section.findFirst({
//         where: { id: input.sectionId, classId: academicClass.id, isDeleted: false, isActive: true },
//         select: { id: true },
//       });
//       if (!section) throw new Error("The selected section does not belong to the selected class.");
//     }

//     await assertTeacherCanAccessClass(tx, schoolId, userId, academicClass.id, session.id);

//     const duplicate = await tx.exam.findFirst({
//       where: {
//         schoolId,
//         academicSessionId: input.academicSessionId,
//         termId: input.termId ?? null,
//         classId: academicClass.id,
//         sectionId: input.sectionId ?? null,
//         name: { equals: input.name, mode: "insensitive" },
//         isDeleted: false,
//       },
//       select: { id: true },
//     });
//     if (duplicate) throw new Error("An examination with this name already exists for the selected class and period.");

//     return tx.exam.create({
//       data: {
//         schoolId,
//         academicSessionId: input.academicSessionId,
//         termId: input.termId ?? null,
//         classId: academicClass.id,
//         sectionId: input.sectionId ?? null,
//         name: input.name,
//         type: input.type,
//         description: input.description ?? null,
//         startDate: input.startDate ? new Date(input.startDate) : null,
//         endDate: input.endDate ? new Date(input.endDate) : null,
//         durationMinutes: input.durationMinutes ?? null,
//         createdById: userId,
//         status: "DRAFT",
//       },
//       select: { id: true },
//     });
//   });
// }

// export async function updateExam(schoolId: string, userId: string, examId: string, input: UpdateExamInput) {
//   return prisma.$transaction(async (tx) => {
//     await lockExamRow(tx, schoolId, examId);
//     const exam = await tx.exam.findFirst({
//       where: { id: examId, schoolId, isDeleted: false },
//       select: { id: true, status: true, academicSessionId: true, classId: true, startDate: true, endDate: true },
//     });
//     if (!exam) throw new Error("Examination not found.");
//     if (exam.status !== "DRAFT") throw new Error("Only draft examinations can be edited.");

//     await assertTeacherCanAccessClass(tx, schoolId, userId, exam.classId ?? "", exam.academicSessionId);

//     if (input.termId !== undefined && input.termId) {
//       const term = await tx.term.findFirst({
//         where: { id: input.termId, academicSessionId: exam.academicSessionId, isDeleted: false, isActive: true },
//         select: { id: true },
//       });
//       if (!term) throw new Error("The selected term does not belong to this examination's academic session.");
//     }

//     if (input.sectionId !== undefined) {
//       if (input.sectionId) {
//         const section = await tx.section.findFirst({
//           where: { id: input.sectionId, classId: exam.classId ?? "", isDeleted: false, isActive: true },
//           select: { id: true },
//         });
//         if (!section) throw new Error("The selected section does not belong to this examination's class.");
//       }
//     }

//     const nextStart = input.startDate !== undefined ? (input.startDate ? new Date(input.startDate) : null) : exam.startDate;
//     const nextEnd = input.endDate !== undefined ? (input.endDate ? new Date(input.endDate) : null) : exam.endDate;
//     if (nextStart && nextEnd && nextEnd < nextStart) {
//       throw new Error("End date/time must be after start date/time.");
//     }

//     const data: Prisma.ExamUpdateInput = {
//       ...(input.termId !== undefined ? { term: input.termId ? { connect: { id: input.termId } } : { disconnect: true } } : {}),
//       ...(input.sectionId !== undefined ? { section: input.sectionId ? { connect: { id: input.sectionId } } : { disconnect: true } } : {}),
//       ...(input.name !== undefined ? { name: input.name } : {}),
//       ...(input.type !== undefined ? { type: input.type } : {}),
//       ...(input.description !== undefined ? { description: input.description } : {}),
//       ...(input.startDate !== undefined ? { startDate: input.startDate ? new Date(input.startDate) : null } : {}),
//       ...(input.endDate !== undefined ? { endDate: input.endDate ? new Date(input.endDate) : null } : {}),
//       ...(input.durationMinutes !== undefined ? { durationMinutes: input.durationMinutes } : {}),
//     };
//     await tx.exam.update({ where: { id: exam.id }, data });
//     return { id: exam.id };
//   });
// }

// export async function deleteExam(schoolId: string, userId: string, examId: string) {
//   return prisma.$transaction(async (tx) => {
//     await lockExamRow(tx, schoolId, examId);
//     const exam = await tx.exam.findFirst({
//       where: { id: examId, schoolId, isDeleted: false },
//       select: { id: true, status: true, classId: true, academicSessionId: true },
//     });
//     if (!exam) throw new Error("Examination not found.");
//     if (exam.status !== "DRAFT") throw new Error("Only draft examinations can be deleted. Cancel or archive examinations that have progressed.");
//     await assertTeacherCanAccessClass(tx, schoolId, userId, exam.classId ?? "", exam.academicSessionId);
//     const examSubjects = await tx.examSubject.findMany({
//       where: { examId: exam.id, isDeleted: false },
//       select: { _count: { select: { attempts: true, resultItems: true } } },
//     });
//     const hasStudentActivity = examSubjects.some((item) => item._count.attempts > 0 || item._count.resultItems > 0);
//     const directAttempts = await tx.examAttempt.count({ where: { examId: exam.id, isDeleted: false } });
//     if (directAttempts > 0 || hasStudentActivity) {
//       throw new Error("This examination already has student attempts or results and cannot be deleted.");
//     }

//     await tx.examSubject.updateMany({ where: { examId: exam.id, isDeleted: false }, data: { isDeleted: true } });
//     await tx.exam.update({ where: { id: exam.id }, data: { isDeleted: true } });
//     return { id: exam.id, isDeleted: true };
//   });
// }

// export async function assignExamSubject(schoolId: string, userId: string, examId: string, input: AssignExamSubjectInput) {
//   return prisma.$transaction(async (tx) => {
//     await lockExamRow(tx, schoolId, examId);
//     const exam = await tx.exam.findFirst({
//       where: { id: examId, schoolId, isDeleted: false },
//       select: {
//         id: true,
//         classId: true,
//         academicSessionId: true,
//         status: true,
//         durationMinutes: true,
//       },
//     });
//     if (!exam) throw new Error("Examination not found.");
//     if (exam.status !== "DRAFT") throw new Error("Subjects can only be added to a draft examination.");

//     const classSubject = await tx.classSubject.findFirst({
//       where: {
//         id: input.classSubjectId,
//         schoolId,
//         classId: exam.classId ?? "",
//         isDeleted: false,
//         isActive: true,
//         subject: { is: { schoolId, isDeleted: false, isActive: true } },
//       },
//       select: {
//         id: true,
//         programId: true,
//       },
//     });
//     if (!classSubject) throw new Error("Select an active subject allocation assigned to the examination's class.");

//     if (classSubject.programId) {
//       const programConfiguration = await tx.schoolConfiguration.findFirst({
//         where: { schoolId, isDeleted: false },
//         select: { programEnabled: true, programLabel: true },
//       });

//       const label = programConfiguration?.programLabel?.trim() || "Program";
//       if (!programConfiguration?.programEnabled) {
//         throw new Error(`${label}-specific subject allocations are disabled for this school.`);
//       }

//       const programMapping = await tx.programClass.findFirst({
//         where: {
//           schoolId,
//           classId: exam.classId ?? "",
//           programId: classSubject.programId,
//           isActive: true,
//           program: {
//             is: {
//               schoolId,
//               isDeleted: false,
//               isActive: true,
//             },
//           },
//         },
//         select: { id: true },
//       });

//       if (!programMapping) {
//         throw new Error(`The selected ${label.toLowerCase()} is inactive or is not mapped to this examination's class.`);
//       }
//     }

//     await assertTeacherCanManageClassSubject(
//       tx,
//       schoolId,
//       userId,
//       exam.classId ?? "",
//       exam.academicSessionId,
//       classSubject.id,
//     );

//     const existing = await tx.examSubject.findFirst({
//       where: { examId: exam.id, classSubjectId: classSubject.id, isDeleted: false },
//       select: { id: true },
//     });
//     if (existing) throw new Error("This subject has already been added to the examination.");

//     const created = await tx.examSubject.create({
//       data: {
//         examId: exam.id,
//         classSubjectId: classSubject.id,
//         totalMarks: input.totalMarks,
//         passMark: input.passMark,
//         // The parent duration is only a default. Each subject can override it.
//         durationMinutes: exam.durationMinutes,
//       },
//       select: { id: true },
//     });
//     return created;
//   });
// }

// export async function updateExamSubject(
//   schoolId: string,
//   userId: string,
//   examId: string,
//   examSubjectId: string,
//   input: UpdateExamSubjectInput,
// ) {
//   return prisma.$transaction(async (tx) => {
//     // This lock serializes schedule changes against new student attempts.
//     await lockExamRow(tx, schoolId, examId);

//     const exam = await tx.exam.findFirst({
//       where: {
//         id: examId,
//         schoolId,
//         isDeleted: false,
//       },
//       select: {
//         id: true,
//         classId: true,
//         academicSessionId: true,
//         status: true,
//         publicationStatus: true,
//         startDate: true,
//         endDate: true,
//         durationMinutes: true,
//       },
//     });

//     if (!exam) throw new Error("Examination not found.");

//     if (exam.status === "CANCELLED" || exam.status === "CLOSED") {
//       throw new Error("A cancelled or closed examination cannot be edited.");
//     }

//     await assertTeacherCanAccessClass(
//       tx,
//       schoolId,
//       userId,
//       exam.classId ?? "",
//       exam.academicSessionId,
//     );

//     const subject = await tx.examSubject.findFirst({
//       where: {
//         id: examSubjectId,
//         examId: exam.id,
//         isDeleted: false,
//       },
//       select: {
//         id: true,
//         classSubjectId: true,
//         totalMarks: true,
//         passMark: true,
//         durationMinutes: true,
//         scheduledStartAt: true,
//         scheduledEndAt: true,
//         publicationStatus: true,
//         _count: {
//           select: {
//             attempts: true,
//             resultItems: true,
//           },
//         },
//       },
//     });

//     if (!subject) throw new Error("Examination subject not found.");

//     await assertTeacherCanManageClassSubject(
//       tx,
//       schoolId,
//       userId,
//       exam.classId ?? "",
//       exam.academicSessionId,
//       subject.classSubjectId,
//     );

//     // Publication is per subject. An unpublished sibling remains editable
//     // even when another paper has already been released to students.
//     if (
//       (input.totalMarks !== undefined || input.passMark !== undefined) &&
//       subject.publicationStatus !== "UNPUBLISHED"
//     ) {
//       throw new Error(
//         "Marks can only be changed before this individual subject paper is published.",
//       );
//     }

//     // Do not alter a paper after a student has started it or a result exists.
//     // The saved attempt deadline and historical marks must remain immutable.
//     if (subject._count.attempts > 0 || subject._count.resultItems > 0) {
//       throw new Error(
//         "This subject already has student attempts or results. Its paper settings are locked. Create a new examination revision to make changes.",
//       );
//     }

//     const totalMarks =
//       input.totalMarks !== undefined
//         ? input.totalMarks
//         : Number(subject.totalMarks);

//     const passMark =
//       input.passMark !== undefined
//         ? input.passMark
//         : Number(subject.passMark);

//     if (!Number.isFinite(totalMarks) || totalMarks <= 0) {
//       throw new Error("Total marks must be greater than zero.");
//     }

//     if (!Number.isFinite(passMark) || passMark < 0 || passMark > totalMarks) {
//       throw new Error("Pass mark must be between zero and total marks.");
//     }

//     const durationMinutes =
//       input.durationMinutes === undefined
//         ? subject.durationMinutes
//         : input.durationMinutes;

//     if (
//       durationMinutes !== null &&
//       durationMinutes !== undefined &&
//       (!Number.isInteger(durationMinutes) ||
//         durationMinutes < 1 ||
//         durationMinutes > 600)
//     ) {
//       throw new Error("Subject duration must be between 1 and 600 minutes.");
//     }

//     const scheduledStartAt =
//       input.scheduledStartAt === undefined
//         ? subject.scheduledStartAt
//         : input.scheduledStartAt
//           ? new Date(input.scheduledStartAt)
//           : null;

//     const scheduledEndAt =
//       input.scheduledEndAt === undefined
//         ? subject.scheduledEndAt
//         : input.scheduledEndAt
//           ? new Date(input.scheduledEndAt)
//           : null;

//     if (Boolean(scheduledStartAt) !== Boolean(scheduledEndAt)) {
//       throw new Error(
//         "Provide both the subject start date/time and end date/time, or clear both.",
//       );
//     }

//     if (scheduledStartAt && scheduledEndAt) {
//       if (scheduledEndAt <= scheduledStartAt) {
//         throw new Error("The subject paper end time must be after its start time.");
//       }

//       if (exam.startDate && scheduledStartAt < exam.startDate) {
//         throw new Error(
//           "The subject paper cannot start before the overall examination period.",
//         );
//       }

//       if (exam.endDate && scheduledEndAt > exam.endDate) {
//         throw new Error(
//           "The subject paper cannot end after the overall examination period.",
//         );
//       }

//       const effectiveDuration =
//         durationMinutes ?? exam.durationMinutes;

//       if (
//         effectiveDuration &&
//         scheduledEndAt.getTime() - scheduledStartAt.getTime() <
//           effectiveDuration * 60_000
//       ) {
//         throw new Error(
//           "The subject's scheduled window must be at least as long as its configured duration.",
//         );
//       }

//       if (exam.status !== "DRAFT" && scheduledEndAt <= new Date()) {
//         throw new Error(
//           "A published subject paper must have a future end time when its schedule is changed.",
//         );
//       }

//       // Prevent two explicitly scheduled papers in the same examination from
//       // overlapping. Unscheduled legacy papers continue using the parent window.
//       const overlappingPaper = await tx.examSubject.findFirst({
//         where: {
//           examId: exam.id,
//           isDeleted: false,
//           id: { not: subject.id },
//           scheduledStartAt: { lt: scheduledEndAt },
//           scheduledEndAt: { gt: scheduledStartAt },
//         },
//         select: { id: true },
//       });

//       if (overlappingPaper) {
//         throw new Error(
//           "This time conflicts with another subject paper in the same examination.",
//         );
//       }
//     }

//     const updated = await tx.examSubject.update({
//       where: { id: subject.id },
//       data: {
//         ...(input.totalMarks !== undefined
//           ? { totalMarks: input.totalMarks }
//           : {}),
//         ...(input.passMark !== undefined
//           ? { passMark: input.passMark }
//           : {}),
//         ...(input.durationMinutes !== undefined
//           ? { durationMinutes: input.durationMinutes }
//           : {}),
//         ...(input.scheduledStartAt !== undefined
//           ? { scheduledStartAt }
//           : {}),
//         ...(input.scheduledEndAt !== undefined
//           ? { scheduledEndAt }
//           : {}),
//       },
//       select: {
//         id: true,
//         totalMarks: true,
//         passMark: true,
//         durationMinutes: true,
//         scheduledStartAt: true,
//         scheduledEndAt: true,
//       },
//     });

//     return updated;
//   });
// }

// export async function deleteExamSubject(schoolId: string, userId: string, examId: string, examSubjectId: string) {
//   return prisma.$transaction(async (tx) => {
//     await lockExamRow(tx, schoolId, examId);
//     const exam = await tx.exam.findFirst({
//       where: { id: examId, schoolId, isDeleted: false },
//       select: { id: true, classId: true, academicSessionId: true, status: true },
//     });
//     if (!exam) throw new Error("Examination not found.");
//     if (exam.status === "CANCELLED" || exam.status === "CLOSED") {
//       throw new Error("Subjects cannot be removed from a cancelled or closed examination.");
//     }
//     await assertTeacherCanAccessClass(tx, schoolId, userId, exam.classId ?? "", exam.academicSessionId);

//     const subject = await tx.examSubject.findFirst({
//       where: { id: examSubjectId, examId: exam.id, isDeleted: false },
//       select: { id: true, classSubjectId: true, publicationStatus: true, _count: { select: { attempts: true, resultItems: true } } },
//     });
//     if (!subject) throw new Error("Examination subject not found.");
//     await assertTeacherCanManageClassSubject(tx, schoolId, userId, exam.classId ?? "", exam.academicSessionId, subject.classSubjectId);
//     if (subject.publicationStatus !== "UNPUBLISHED") {
//       throw new Error("A published or withdrawn subject paper cannot be removed. Withdraw it or create a new revision.");
//     }
//     if (subject._count.attempts > 0 || subject._count.resultItems > 0) {
//       throw new Error("This subject already has student attempts or results and cannot be removed.");
//     }
//     await tx.examSubject.update({ where: { id: subject.id }, data: { isDeleted: true } });
//     return { id: subject.id, isDeleted: true };
//   });
// }

import { prisma } from "../../database/prisma.js";
import type { Prisma } from "../../generated/prisma/client.js";
import type {
  AssignExamSubjectInput,
  CreateExamInput,
  ExamListQuery,
  UpdateExamInput,
  UpdateExamSubjectInput,
} from "./exams.types.js";
import { lockExamRow } from "./exam-lock.repository.js";
import {
  assertTeacherCanAccessClass,
  assertTeacherCanManageClassSubject,
  getExamTeacherAccessPolicy,
  getTeacherExamOptionScope,
  resolveExamAccessActor,
} from "./exam-access-policy.repository.js";

type Tx = Prisma.TransactionClient;

const examListSelect = {
  id: true,
  schoolId: true,
  academicSessionId: true,
  termId: true,
  classId: true,
  sectionId: true,
  name: true,
  type: true,
  status: true,
  publicationStatus: true,
  revisionGroupId: true,
  revisionNumber: true,
  revisionOfId: true,
  description: true,
  startDate: true,
  endDate: true,
  durationMinutes: true,
  createdAt: true,
  updatedAt: true,
  academicSession: { select: { id: true, name: true } },
  term: { select: { id: true, name: true, sequence: true } },
  academicClass: { select: { id: true, name: true, code: true } },
  section: { select: { id: true, name: true, code: true } },
  _count: { select: { examSubjects: true, attempts: true } },
} satisfies Prisma.ExamSelect;

const examDetailSelect = {
  ...examListSelect,
  examSubjects: {
    where: { isDeleted: false },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      classSubjectId: true,
      sectionId: true,
      section: { select: { id: true, name: true, code: true } },
      totalMarks: true,
      passMark: true,
      publicationStatus: true,
      publishedAt: true,
      withdrawnAt: true,
      withdrawalReason: true,
      durationMinutes: true,
      scheduledStartAt: true,
      scheduledEndAt: true,
      shuffleQuestions: true,
      createdAt: true,
      classSubject: {
        select: {
          id: true,
          programId: true,
          program: {
            select: { id: true, name: true, code: true },
          },
          subject: { select: { id: true, name: true, code: true } },
          teacher: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              staffNumber: true,
            },
          },
        },
      },
      _count: { select: { questions: true, attempts: true, resultItems: true } },
    },
  },
} satisfies Prisma.ExamSelect;

function buildExamWhere(schoolId: string, query: ExamListQuery): Prisma.ExamWhereInput {
  return {
    schoolId,
    isDeleted: false,
    ...(query.search ? { name: { contains: query.search, mode: "insensitive" } } : {}),
    ...(query.academicSessionId ? { academicSessionId: query.academicSessionId } : {}),
    ...(query.termId ? { termId: query.termId } : {}),
    ...(query.classId ? { classId: query.classId } : {}),
    ...(query.sectionId ? {
      OR: [
        { sectionId: query.sectionId },
        {
          examSubjects: {
            some: {
              isDeleted: false,
              OR: [{ sectionId: query.sectionId }, { sectionId: null }],
            },
          },
        },
      ],
    } : {}),
    ...(query.status ? { status: query.status } : {}),
  };
}

export async function listExams(schoolId: string, query: ExamListQuery) {
  const where = buildExamWhere(schoolId, query);
  const skip = (query.page - 1) * query.limit;
  const [items, total] = await prisma.$transaction([
    prisma.exam.findMany({
      where,
      select: examListSelect,
      orderBy: [{ createdAt: "desc" }],
      skip,
      take: query.limit,
    }),
    prisma.exam.count({ where }),
  ]);
  return {
    items,
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    },
  };
}

export async function getExamOptions(schoolId: string, userId: string, classId?: string) {
  const [actor, policy, sessions, schoolConfiguration] = await Promise.all([
    resolveExamAccessActor(prisma, schoolId, userId),
    getExamTeacherAccessPolicy(prisma, schoolId),
    prisma.academicSession.findMany({
      where: { schoolId, isDeleted: false, isActive: true },
      orderBy: [{ isCurrent: "desc" }, { createdAt: "desc" }],
      select: {
        id: true,
        name: true,
        isCurrent: true,
        terms: {
          where: { isDeleted: false, isActive: true },
          orderBy: [{ sequence: "asc" }],
          select: { id: true, name: true, sequence: true, isCurrent: true },
        },
      },
    }),
    prisma.schoolConfiguration.findFirst({
      where: { schoolId, isDeleted: false },
      select: { programEnabled: true, programLabel: true },
    }),
  ]);

  const programEnabled = schoolConfiguration?.programEnabled ?? false;
  const programLabel = schoolConfiguration?.programLabel?.trim() || "Program";

  const sessionIds = sessions.map((session) => session.id);
  if (!actor.isSchoolAdministrator && !actor.teacherId) {
    throw new Error("An active teacher profile or school administrator account is required.");
  }

  const unrestricted =
    actor.isSchoolAdministrator ||
    policy === "ALL_ACTIVE_TEACHERS";

  const teacherScope = !unrestricted && actor.teacherId
    ? await getTeacherExamOptionScope(prisma, schoolId, actor.teacherId, sessionIds)
    : null;

  const classes = await prisma.academicClass.findMany({
    where: {
      schoolId,
      isDeleted: false,
      isActive: true,
      ...(!unrestricted
        ? { id: { in: teacherScope?.classIds ?? [] } }
        : {}),
    },
    orderBy: [{ sequence: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      code: true,
      sections: {
        where: { isDeleted: false, isActive: true },
        orderBy: [{ name: "asc" }],
        select: { id: true, name: true, code: true },
      },
    },
  });

  let classSubjects: Array<{
    id: string;
    teacherId: string | null;
    programId: string | null;
    program: { id: string; name: string; code: string } | null;
    subject: { id: string; name: string; code: string };
    teacher: { id: string; firstName: string; lastName: string; staffNumber: string } | null;
  }> = [];

  if (classId) {
    const selectedClass = await prisma.academicClass.findFirst({
      where: {
        id: classId,
        schoolId,
        isDeleted: false,
        isActive: true,
        ...(!unrestricted
          ? { AND: [{ id: { in: teacherScope?.classIds ?? [] } }] }
          : {}),
      },
      select: {
        id: true,
        classSubjects: {
          where: {
            isDeleted: false,
            isActive: true,
            subject: { is: { isDeleted: false, isActive: true } },
            ...(programEnabled
              ? {
                  OR: [
                    { programId: null },
                    {
                      program: {
                        is: {
                          schoolId,
                          isDeleted: false,
                          isActive: true,
                          programClasses: {
                            some: {
                              schoolId,
                              classId,
                              isActive: true,
                            },
                          },
                        },
                      },
                    },
                  ],
                }
              : { programId: null }),
          },
          orderBy: [
            { subject: { name: "asc" } },
            { program: { name: "asc" } },
          ],
          select: {
            id: true,
            teacherId: true,
            programId: true,
            program: {
              select: { id: true, name: true, code: true },
            },
            subject: { select: { id: true, name: true, code: true } },
            teacher: { select: { id: true, firstName: true, lastName: true, staffNumber: true } },
          },
        },
      },
    });

    if (selectedClass) {
      const isClassTeacher = Boolean(
        actor.teacherId &&
        policy === "CLASS_AND_SUBJECT_TEACHERS" &&
        teacherScope?.classTeacherClassIds.includes(classId),
      );

      classSubjects = unrestricted || isClassTeacher
        ? selectedClass.classSubjects
        : selectedClass.classSubjects.filter((item) =>
            teacherScope?.classSubjectIds.includes(item.id),
          );
    }
  }

  return {
    sessions,
    classes,
    classSubjects,
    programConfiguration: {
      enabled: programEnabled,
      label: programLabel,
    },
  };
}

export async function findExamById(schoolId: string, examId: string) {
  return prisma.exam.findFirst({
    where: { id: examId, schoolId, isDeleted: false },
    select: examDetailSelect,
  });
}

export async function createExam(schoolId: string, userId: string, input: CreateExamInput) {
  return prisma.$transaction(async (tx) => {
    const session = await tx.academicSession.findFirst({
      where: { id: input.academicSessionId, schoolId, isDeleted: false, isActive: true },
      select: { id: true },
    });
    if (!session) throw new Error("Select a valid active academic session.");

    if (input.termId) {
      const term = await tx.term.findFirst({
        where: { id: input.termId, academicSessionId: session.id, isDeleted: false, isActive: true },
        select: { id: true },
      });
      if (!term) throw new Error("The selected term does not belong to the selected academic session.");
    }

    const academicClass = await tx.academicClass.findFirst({
      where: { id: input.classId, schoolId, isDeleted: false, isActive: true },
      select: { id: true },
    });
    if (!academicClass) throw new Error("Select a valid active class.");

    await assertTeacherCanAccessClass(tx, schoolId, userId, academicClass.id, session.id);

    const duplicate = await tx.exam.findFirst({
      where: {
        schoolId,
        academicSessionId: input.academicSessionId,
        termId: input.termId ?? null,
        classId: academicClass.id,
        name: { equals: input.name, mode: "insensitive" },
        isDeleted: false,
      },
      select: { id: true },
    });
    if (duplicate) throw new Error("An examination with this name already exists for the selected class and period.");

    return tx.exam.create({
      data: {
        schoolId,
        academicSessionId: input.academicSessionId,
        termId: input.termId ?? null,
        classId: academicClass.id,
        sectionId: null,
        name: input.name,
        type: input.type,
        description: input.description ?? null,
        startDate: input.startDate ? new Date(input.startDate) : null,
        endDate: input.endDate ? new Date(input.endDate) : null,
        durationMinutes: input.durationMinutes ?? null,
        createdById: userId,
        status: "DRAFT",
      },
      select: { id: true },
    });
  });
}

export async function updateExam(schoolId: string, userId: string, examId: string, input: UpdateExamInput) {
  return prisma.$transaction(async (tx) => {
    await lockExamRow(tx, schoolId, examId);
    const exam = await tx.exam.findFirst({
      where: { id: examId, schoolId, isDeleted: false },
      select: { id: true, status: true, academicSessionId: true, classId: true, startDate: true, endDate: true },
    });
    if (!exam) throw new Error("Examination not found.");
    if (exam.status !== "DRAFT") throw new Error("Only draft examinations can be edited.");

    await assertTeacherCanAccessClass(tx, schoolId, userId, exam.classId ?? "", exam.academicSessionId);

    if (input.termId !== undefined && input.termId) {
      const term = await tx.term.findFirst({
        where: { id: input.termId, academicSessionId: exam.academicSessionId, isDeleted: false, isActive: true },
        select: { id: true },
      });
      if (!term) throw new Error("The selected term does not belong to this examination's academic session.");
    }

    const nextStart = input.startDate !== undefined ? (input.startDate ? new Date(input.startDate) : null) : exam.startDate;
    const nextEnd = input.endDate !== undefined ? (input.endDate ? new Date(input.endDate) : null) : exam.endDate;
    if (nextStart && nextEnd && nextEnd < nextStart) {
      throw new Error("End date/time must be after start date/time.");
    }

    const data: Prisma.ExamUpdateInput = {
      ...(input.termId !== undefined ? { term: input.termId ? { connect: { id: input.termId } } : { disconnect: true } } : {}),
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.type !== undefined ? { type: input.type } : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
      ...(input.startDate !== undefined ? { startDate: input.startDate ? new Date(input.startDate) : null } : {}),
      ...(input.endDate !== undefined ? { endDate: input.endDate ? new Date(input.endDate) : null } : {}),
      ...(input.durationMinutes !== undefined ? { durationMinutes: input.durationMinutes } : {}),
    };
    await tx.exam.update({ where: { id: exam.id }, data });
    return { id: exam.id };
  });
}

export async function deleteExam(schoolId: string, userId: string, examId: string) {
  return prisma.$transaction(async (tx) => {
    await lockExamRow(tx, schoolId, examId);
    const exam = await tx.exam.findFirst({
      where: { id: examId, schoolId, isDeleted: false },
      select: { id: true, status: true, classId: true, academicSessionId: true },
    });
    if (!exam) throw new Error("Examination not found.");
    if (exam.status !== "DRAFT") throw new Error("Only draft examinations can be deleted. Cancel or archive examinations that have progressed.");
    await assertTeacherCanAccessClass(tx, schoolId, userId, exam.classId ?? "", exam.academicSessionId);
    const examSubjects = await tx.examSubject.findMany({
      where: { examId: exam.id, isDeleted: false },
      select: { _count: { select: { attempts: true, resultItems: true } } },
    });
    const hasStudentActivity = examSubjects.some((item) => item._count.attempts > 0 || item._count.resultItems > 0);
    const directAttempts = await tx.examAttempt.count({ where: { examId: exam.id, isDeleted: false } });
    if (directAttempts > 0 || hasStudentActivity) {
      throw new Error("This examination already has student attempts or results and cannot be deleted.");
    }

    await tx.examSubject.updateMany({ where: { examId: exam.id, isDeleted: false }, data: { isDeleted: true } });
    await tx.exam.update({ where: { id: exam.id }, data: { isDeleted: true } });
    return { id: exam.id, isDeleted: true };
  });
}

export async function assignExamSubject(schoolId: string, userId: string, examId: string, input: AssignExamSubjectInput) {
  return prisma.$transaction(async (tx) => {
    await lockExamRow(tx, schoolId, examId);
    const exam = await tx.exam.findFirst({
      where: { id: examId, schoolId, isDeleted: false },
      select: {
        id: true,
        classId: true,
        academicSessionId: true,
        status: true,
        durationMinutes: true,
      },
    });
    if (!exam) throw new Error("Examination not found.");
    if (exam.status !== "DRAFT") throw new Error("Subjects can only be added to a draft examination.");

    const classSubject = await tx.classSubject.findFirst({
      where: {
        id: input.classSubjectId,
        schoolId,
        classId: exam.classId ?? "",
        isDeleted: false,
        isActive: true,
        subject: { is: { schoolId, isDeleted: false, isActive: true } },
      },
      select: { id: true, programId: true },
    });
    if (!classSubject) throw new Error("Select an active subject allocation assigned to the examination's class.");

    if (classSubject.programId) {
      const programConfiguration = await tx.schoolConfiguration.findFirst({
        where: { schoolId, isDeleted: false },
        select: { programEnabled: true, programLabel: true },
      });
      const label = programConfiguration?.programLabel?.trim() || "Program";
      if (!programConfiguration?.programEnabled) {
        throw new Error(`${label}-specific subject allocations are disabled for this school.`);
      }
      const programMapping = await tx.programClass.findFirst({
        where: {
          schoolId,
          classId: exam.classId ?? "",
          programId: classSubject.programId,
          isActive: true,
          program: { is: { schoolId, isDeleted: false, isActive: true } },
        },
        select: { id: true },
      });
      if (!programMapping) {
        throw new Error(`The selected ${label.toLowerCase()} is inactive or is not mapped to this examination's class.`);
      }
    }

    await assertTeacherCanManageClassSubject(
      tx, schoolId, userId, exam.classId ?? "", exam.academicSessionId, classSubject.id,
    );

    const sectionIds = [...new Set(input.sectionIds ?? [])];
    if (input.sectionIds && sectionIds.length !== input.sectionIds.length) {
      throw new Error("A section can only be selected once.");
    }

    if (sectionIds.length > 0) {
      const validSections = await tx.section.findMany({
        where: {
          id: { in: sectionIds },
          classId: exam.classId ?? "",
          isDeleted: false,
          isActive: true,
        },
        select: { id: true },
      });
      if (validSections.length !== sectionIds.length) {
        throw new Error("One or more selected sections are inactive or do not belong to this examination's class.");
      }
    }

    // A class-wide paper conflicts with every section-specific paper for the
    // same subject. Separate papers may coexist only for different sections.
    const existingPaper = await tx.examSubject.findFirst({
      where: {
        examId: exam.id,
        classSubjectId: classSubject.id,
        isDeleted: false,
        ...(sectionIds.length > 0
          ? { OR: [{ sectionId: null }, { sectionId: { in: sectionIds } }] }
          : {}),
      },
      select: { sectionId: true },
    });
    if (existingPaper) {
      if (existingPaper.sectionId === null && sectionIds.length > 0) {
        throw new Error("A shared paper already exists for this subject. Remove it before creating section-specific papers.");
      }
      throw new Error(sectionIds.length > 0
        ? "This subject already has a paper for one or more selected sections."
        : "This subject already has a paper in this examination.");
    }

    const targetSectionIds: Array<string | null> = sectionIds.length > 0 ? sectionIds : [null];
    const createdIds: string[] = [];
    for (const sectionId of targetSectionIds) {
      const created = await tx.examSubject.create({
        data: {
          examId: exam.id,
          classSubjectId: classSubject.id,
          sectionId,
          totalMarks: input.totalMarks,
          passMark: input.passMark,
          durationMinutes: exam.durationMinutes,
          shuffleQuestions: input.shuffleQuestions ?? false,
        },
        select: { id: true },
      });
      createdIds.push(created.id);
    }

    return { id: createdIds[0], ids: createdIds };
  });
}

export async function updateExamSubject(
  schoolId: string,
  userId: string,
  examId: string,
  examSubjectId: string,
  input: UpdateExamSubjectInput,
) {
  return prisma.$transaction(async (tx) => {
    // This lock serializes schedule changes against new student attempts.
    await lockExamRow(tx, schoolId, examId);

    const exam = await tx.exam.findFirst({
      where: {
        id: examId,
        schoolId,
        isDeleted: false,
      },
      select: {
        id: true,
        classId: true,
        academicSessionId: true,
        status: true,
        publicationStatus: true,
        startDate: true,
        endDate: true,
        durationMinutes: true,
      },
    });

    if (!exam) throw new Error("Examination not found.");

    if (exam.status === "CANCELLED" || exam.status === "CLOSED") {
      throw new Error("A cancelled or closed examination cannot be edited.");
    }

    await assertTeacherCanAccessClass(
      tx,
      schoolId,
      userId,
      exam.classId ?? "",
      exam.academicSessionId,
    );

    const subject = await tx.examSubject.findFirst({
      where: {
        id: examSubjectId,
        examId: exam.id,
        isDeleted: false,
      },
      select: {
        id: true,
        classSubjectId: true,
        sectionId: true,
        totalMarks: true,
        passMark: true,
        durationMinutes: true,
        scheduledStartAt: true,
        scheduledEndAt: true,
        shuffleQuestions: true,
        publicationStatus: true,
        _count: {
          select: {
            attempts: true,
            resultItems: true,
          },
        },
      },
    });

    if (!subject) throw new Error("Examination subject not found.");

    await assertTeacherCanManageClassSubject(
      tx,
      schoolId,
      userId,
      exam.classId ?? "",
      exam.academicSessionId,
      subject.classSubjectId,
    );

    // Publication is per subject. An unpublished sibling remains editable
    // even when another paper has already been released to students.
    if (
      (input.totalMarks !== undefined || input.passMark !== undefined || input.shuffleQuestions !== undefined) &&
      subject.publicationStatus !== "UNPUBLISHED"
    ) {
      throw new Error(
        "Marks and question-order settings can only be changed before this individual subject paper is published.",
      );
    }

    // Do not alter a paper after a student has started it or a result exists.
    // The saved attempt deadline and historical marks must remain immutable.
    if (subject._count.attempts > 0 || subject._count.resultItems > 0) {
      throw new Error(
        "This subject already has student attempts or results. Its paper settings are locked. Create a new examination revision to make changes.",
      );
    }

    const totalMarks =
      input.totalMarks !== undefined
        ? input.totalMarks
        : Number(subject.totalMarks);

    const passMark =
      input.passMark !== undefined
        ? input.passMark
        : Number(subject.passMark);

    if (!Number.isFinite(totalMarks) || totalMarks <= 0) {
      throw new Error("Total marks must be greater than zero.");
    }

    if (!Number.isFinite(passMark) || passMark < 0 || passMark > totalMarks) {
      throw new Error("Pass mark must be between zero and total marks.");
    }

    const durationMinutes =
      input.durationMinutes === undefined
        ? subject.durationMinutes
        : input.durationMinutes;

    if (
      durationMinutes !== null &&
      durationMinutes !== undefined &&
      (!Number.isInteger(durationMinutes) ||
        durationMinutes < 1 ||
        durationMinutes > 600)
    ) {
      throw new Error("Subject duration must be between 1 and 600 minutes.");
    }

    const scheduledStartAt =
      input.scheduledStartAt === undefined
        ? subject.scheduledStartAt
        : input.scheduledStartAt
          ? new Date(input.scheduledStartAt)
          : null;

    const scheduledEndAt =
      input.scheduledEndAt === undefined
        ? subject.scheduledEndAt
        : input.scheduledEndAt
          ? new Date(input.scheduledEndAt)
          : null;

    if (Boolean(scheduledStartAt) !== Boolean(scheduledEndAt)) {
      throw new Error(
        "Provide both the subject start date/time and end date/time, or clear both.",
      );
    }

    if (scheduledStartAt && scheduledEndAt) {
      if (scheduledEndAt <= scheduledStartAt) {
        throw new Error("The subject paper end time must be after its start time.");
      }

      if (exam.startDate && scheduledStartAt < exam.startDate) {
        throw new Error(
          "The subject paper cannot start before the overall examination period.",
        );
      }

      if (exam.endDate && scheduledEndAt > exam.endDate) {
        throw new Error(
          "The subject paper cannot end after the overall examination period.",
        );
      }

      const effectiveDuration =
        durationMinutes ?? exam.durationMinutes;

      if (
        effectiveDuration &&
        scheduledEndAt.getTime() - scheduledStartAt.getTime() <
          effectiveDuration * 60_000
      ) {
        throw new Error(
          "The subject's scheduled window must be at least as long as its configured duration.",
        );
      }

      if (exam.status !== "DRAFT" && scheduledEndAt <= new Date()) {
        throw new Error(
          "A published subject paper must have a future end time when its schedule is changed.",
        );
      }

      // Prevent two explicitly scheduled papers in the same examination from
      // overlapping. Unscheduled legacy papers continue using the parent window.
      const overlappingPaper = await tx.examSubject.findFirst({
        where: {
          examId: exam.id,
          isDeleted: false,
          id: { not: subject.id },
          // A shared paper overlaps every section. A section-specific paper
          // only overlaps a shared paper or another paper for the same arm.
          ...(subject.sectionId
            ? { OR: [{ sectionId: null }, { sectionId: subject.sectionId }] }
            : {}),
          scheduledStartAt: { lt: scheduledEndAt },
          scheduledEndAt: { gt: scheduledStartAt },
        },
        select: { id: true },
      });

      if (overlappingPaper) {
        throw new Error(
          "This time conflicts with another subject paper in the same examination.",
        );
      }
    }

    const updated = await tx.examSubject.update({
      where: { id: subject.id },
      data: {
        ...(input.totalMarks !== undefined
          ? { totalMarks: input.totalMarks }
          : {}),
        ...(input.passMark !== undefined
          ? { passMark: input.passMark }
          : {}),
        ...(input.durationMinutes !== undefined
          ? { durationMinutes: input.durationMinutes }
          : {}),
        ...(input.scheduledStartAt !== undefined
          ? { scheduledStartAt }
          : {}),
        ...(input.scheduledEndAt !== undefined
          ? { scheduledEndAt }
          : {}),
        ...(input.shuffleQuestions !== undefined
          ? { shuffleQuestions: input.shuffleQuestions }
          : {}),
      },
      select: {
        id: true,
        totalMarks: true,
        passMark: true,
        durationMinutes: true,
        scheduledStartAt: true,
        scheduledEndAt: true,
        shuffleQuestions: true,
      },
    });

    return updated;
  });
}

export async function deleteExamSubject(schoolId: string, userId: string, examId: string, examSubjectId: string) {
  return prisma.$transaction(async (tx) => {
    await lockExamRow(tx, schoolId, examId);
    const exam = await tx.exam.findFirst({
      where: { id: examId, schoolId, isDeleted: false },
      select: { id: true, classId: true, academicSessionId: true, status: true },
    });
    if (!exam) throw new Error("Examination not found.");
    if (exam.status === "CANCELLED" || exam.status === "CLOSED") {
      throw new Error("Subjects cannot be removed from a cancelled or closed examination.");
    }
    await assertTeacherCanAccessClass(tx, schoolId, userId, exam.classId ?? "", exam.academicSessionId);

    const subject = await tx.examSubject.findFirst({
      where: { id: examSubjectId, examId: exam.id, isDeleted: false },
      select: { id: true, classSubjectId: true, publicationStatus: true, _count: { select: { attempts: true, resultItems: true } } },
    });
    if (!subject) throw new Error("Examination subject not found.");
    await assertTeacherCanManageClassSubject(tx, schoolId, userId, exam.classId ?? "", exam.academicSessionId, subject.classSubjectId);
    if (subject.publicationStatus !== "UNPUBLISHED") {
      throw new Error("A published or withdrawn subject paper cannot be removed. Withdraw it or create a new revision.");
    }
    if (subject._count.attempts > 0 || subject._count.resultItems > 0) {
      throw new Error("This subject already has student attempts or results and cannot be removed.");
    }
    await tx.examSubject.update({ where: { id: subject.id }, data: { isDeleted: true } });
    return { id: subject.id, isDeleted: true };
  });
}
