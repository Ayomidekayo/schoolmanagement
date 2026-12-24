// import { prisma } from "../../database/prisma.js";
// import { Prisma } from "../../generated/prisma/client.js";
// import { AcademicContext } from "../academics/academic-context/academic-context.types.js";
// import type {
//   ClassReportExportQueryInput,
//   UpdateReportCardDetailsInput,
// } from "./report-cards.schema.js";
// import type {
//   ReportCardAttendance,
//   ReportCardDetails,
//   ReportCardExportResult,
//   ReportCardSubject,
//   ReportCardSubjectComponent,
//   StudentReportCard,
//   VerifiedAcademicScope,
// } from "./report-cards.types.js";

// type Db = typeof prisma;
// type DecimalLike = Prisma.Decimal | number | string;

// const termResultInclude = {
//   student: {
//     select: {
//       id: true,
//       admissionNumber: true,
//       firstName: true,
//       middleName: true,
//       lastName: true,
//       dateOfBirth: true,
//       gender: true,
//     profilePhotoUrl: true,
// profilePhotoKey: true,
//     },
//   },
//   academicSession: { select: { id: true, name: true } },
//   term: { select: { id: true, name: true, sequence: true } },
//   academicClass: { select: { id: true, name: true, code: true } },
//   section: { select: { id: true, name: true, code: true } },
//   program: { select: { id: true, name: true, code: true } },
// } satisfies Prisma.TermResultInclude;

// type TermResultRecord = Prisma.TermResultGetPayload<{
//   include: typeof termResultInclude;
// }>;

// const subjectResultInclude = {
//   classSubject: {
//     select: {
//       id: true,
//       classId: true,
//       programId: true,
//       subject: { select: { id: true, name: true, code: true } },
//     },
//   },
// } satisfies Prisma.SubjectResultInclude;

// type SubjectResultRecord = Prisma.SubjectResultGetPayload<{
//   include: typeof subjectResultInclude;
// }>;

// const componentScoreSelect = {
//   id: true,
//   studentId: true,
//   classSubjectId: true,
//   componentName: true,
//   score: true,
//   maximumMarks: true,
//   weight: true,
//   percentage: true,
//   contribution: true,
//   source: true,
//   gradingComponent: { select: { id: true, sequence: true, name: true } },
// } satisfies Prisma.SubjectComponentScoreSelect;

// type ComponentScoreRecord = Prisma.SubjectComponentScoreGetPayload<{
//   select: typeof componentScoreSelect;
// }>;

// const schoolSelect = {
//   id: true,
//   name: true,
//   logoUrl: true,
//   address: true,
//   city: true,
//   state: true,
//   country: true,
//   email: true,
//   phone: true,
//   primaryColor: true,
//   secondaryColor: true,
//   configuration: { select: { academicPeriodLabel: true } },
// } satisfies Prisma.SchoolSelect;

// type SchoolRecord = Prisma.SchoolGetPayload<{ select: typeof schoolSelect }>;

// export class ReportCardsRepositoryError extends Error {
//   constructor(
//     message: string,
//     public readonly statusCode = 400,
//     public readonly code?: string,
//     public readonly details?: Record<string, unknown>,
//   ) {
//     super(message);
//     this.name = "ReportCardsRepositoryError";
//   }
// }

// function numeric(value: DecimalLike | null | undefined): number {
//   if (value === null || value === undefined) return 0;
//   return typeof value === "number" ? value : Number(value.toString());
// }

// function attendanceSummary(records: Array<{ status: string }>): ReportCardAttendance {
//   const summary: ReportCardAttendance = {
//     present: 0,
//     absent: 0,
//     late: 0,
//     excused: 0,
//     totalMarkedDays: 0,
//   };
//   for (const record of records) {
//     if (record.status === "PRESENT") summary.present += 1;
//     else if (record.status === "ABSENT") summary.absent += 1;
//     else if (record.status === "LATE") summary.late += 1;
//     else if (record.status === "EXCUSED") summary.excused += 1;
//   }
//   summary.totalMarkedDays =
//     summary.present + summary.absent + summary.late + summary.excused;
//   return summary;
// }

// function toDetails(record: {
//   status: "DRAFT" | "FINALIZED";
//   teacherRemark: string | null;
//   principalRemark: string | null;
//   affectiveRatings: Prisma.JsonValue | null;
//   psychomotorRatings: Prisma.JsonValue | null;
//   nextTermBegins: Date | null;
//   finalizedAt: Date | null;
// } | null): ReportCardDetails | null {
//   if (!record) return null;
//   const toRatings = (value: Prisma.JsonValue | null): Record<string, number> | null => {
//     if (!value || typeof value !== "object" || Array.isArray(value)) return null;
//     const output: Record<string, number> = {};
//     for (const [key, raw] of Object.entries(value)) {
//       if (typeof raw === "number") output[key] = raw;
//     }
//     return output;
//   };
//   return {
//     status: record.status,
//     // This endpoint is the staff-facing preview. Show saved draft remarks and
//     // ratings so teachers can review the complete card before student release.
//     // Student-facing endpoints must continue to require published TermResults.
//     teacherRemark: record.teacherRemark,
//     principalRemark: record.principalRemark,
//     affectiveRatings: toRatings(record.affectiveRatings),
//     psychomotorRatings: toRatings(record.psychomotorRatings),
//     nextTermBegins: record.nextTermBegins,
//     finalizedAt: record.finalizedAt,
//   };
// }

// function mapSubjectComponents(scores: ComponentScoreRecord[]): ReportCardSubjectComponent[] {
//   return scores
//     .slice()
//     .sort((a, b) => a.gradingComponent.sequence - b.gradingComponent.sequence)
//     .map((score) => ({
//       id: score.gradingComponent.id,
//       name: score.componentName || score.gradingComponent.name,
//       sequence: score.gradingComponent.sequence,
//       score: numeric(score.score),
//       maximumMarks: numeric(score.maximumMarks),
//       weight: numeric(score.weight),
//       percentage: numeric(score.percentage),
//       contribution: numeric(score.contribution),
//       source: score.source,
//     }));
// }

// function effectiveProgramId(
//   termResult: TermResultRecord,
//   enrollmentProgramId: string | null,
//   subjectResults: SubjectResultRecord[],
// ): string | null {
//   if (termResult.programId) return termResult.programId;
//   if (enrollmentProgramId) return enrollmentProgramId;
//   const distinctProgramIds = new Set(
//     subjectResults
//       .map((item) => item.classSubject.programId)
//       .filter((id): id is string => id !== null),
//   );
//   // Safe compatibility fallback for pre-programId TermResult rows only when
//   // the saved subject-result set identifies exactly one programme.
//   return distinctProgramIds.size === 1 ? [...distinctProgramIds][0]! : null;
// }

// function mapSubjects(
//   termResult: TermResultRecord,
//   subjectResults: SubjectResultRecord[],
//   componentScores: ComponentScoreRecord[],
//   programId: string | null,
// ): ReportCardSubject[] {
//   const relevant = subjectResults
//     .filter((result) =>
//       result.classSubject.classId === termResult.classId &&
//       (result.classSubject.programId === null || result.classSubject.programId === programId),
//     )
//     .sort((a, b) => a.classSubject.subject.name.localeCompare(b.classSubject.subject.name));

//   if (relevant.length !== termResult.totalSubjects) {
//     throw new ReportCardsRepositoryError(
//       `The report card for ${termResult.student.admissionNumber} is incomplete: ${termResult.totalSubjects} subjects are recorded in the term result, but ${relevant.length} published subject results are available. Publish the missing subject results before downloading the report card.`,
//       409,
//     );
//   }

//   return relevant.map((result) => {
//     const subjectScores = componentScores.filter(
//       (score) =>
//         score.studentId === result.studentId &&
//         score.classSubjectId === result.classSubjectId,
//     );
//     return {
//       classSubjectId: result.classSubjectId,
//       subjectId: result.classSubject.subject.id,
//       subjectName: result.classSubject.subject.name,
//       subjectCode: result.classSubject.subject.code,
//       assessmentPercentage: numeric(result.assessmentPercentage),
//       assessmentContribution: numeric(result.assessmentContribution),
//       examPercentage: numeric(result.examPercentage),
//       examContribution: numeric(result.examContribution),
//       total: numeric(result.finalPercentage),
//       grade: result.grade,
//       remark: result.remark,
//       position: result.position,
//       components: mapSubjectComponents(subjectScores),
//       componentBreakdownAvailable: subjectScores.length > 0,
//     };
//   });
// }

// async function loadSchool(db: Db, schoolId: string): Promise<SchoolRecord> {
//   const school = await db.school.findFirst({
//     where: { id: schoolId, isDeleted: false },
//     select: schoolSelect,
//   });
//   if (!school) throw new ReportCardsRepositoryError("School not found.", 404);
//   return school;
// }

// function mapSchool(school: SchoolRecord): StudentReportCard["school"] {
//   return {
//     id: school.id,
//     name: school.name,
//     logoUrl: school.logoUrl,
//     address: school.address,
//     city: school.city,
//     state: school.state,
//     country: school.country,
//     email: school.email,
//     phone: school.phone,
//     primaryColor: school.primaryColor,
//     secondaryColor: school.secondaryColor,
//     academicPeriodLabel: school.configuration?.academicPeriodLabel?.trim() || "Term",
//   };
// }

// /**
//  * Validate the subject rows required by a report card and return a structured
//  * diagnostic naming the exact blockers. Published term results require every
//  * recorded subject result to be PUBLISHED. Staff previews of approved draft
//  * term results require every recorded subject result to be calculated, but may
//  * still display draft subject rows.
//  */
// async function assertReportCardSubjectsComplete(
//   db: Db,
//   scope: VerifiedAcademicScope,
//   context: AcademicContext,
//   termResult: TermResultRecord,
//   enrollmentProgramId: string | null,
// ): Promise<void> {
//   const termIsPublished = termResult.status === "PUBLISHED";

//   const classSubjects = await db.classSubject.findMany({
//     where: {
//       schoolId: scope.schoolId,
//       classId: termResult.classId,
//       isDeleted: false,
//       subject: {
//         is: {
//           schoolId: scope.schoolId,
//           isDeleted: false,
//         },
//       },
//       ...(enrollmentProgramId
//         ? { OR: [{ programId: null }, { programId: enrollmentProgramId }] }
//         : { programId: null }),
//     },
//     select: {
//       id: true,
//       isCompulsory: true,
//       subject: { select: { id: true, name: true, code: true } },
//     },
//     orderBy: [{ subject: { name: "asc" } }, { id: "asc" }],
//   });

//   const classSubjectIds = classSubjects.map((item) => item.id);
//   const allSubjectResults = classSubjectIds.length
//     ? await db.subjectResult.findMany({
//         where: {
//           schoolId: scope.schoolId,
//           studentId: termResult.studentId,
//           academicSessionId: context.academicSessionId,
//           termId: context.termId!,
//           classSubjectId: { in: classSubjectIds },
//           isDeleted: false,
//         },
//         select: { id: true, classSubjectId: true, status: true },
//       })
//     : [];

//   const resultByClassSubjectId = new Map(
//     allSubjectResults.map((result) => [result.classSubjectId, result]),
//   );
//   const subjectDiagnostics = classSubjects.map((classSubject) => {
//     const result = resultByClassSubjectId.get(classSubject.id);
//     return {
//       classSubjectId: classSubject.id,
//       subjectId: classSubject.subject.id,
//       subjectName: classSubject.subject.name,
//       subjectCode: classSubject.subject.code,
//       isCompulsory: classSubject.isCompulsory,
//       resultFound: Boolean(result),
//       resultStatus: result?.status ?? null,
//     };
//   });

//   const publishedSubjectResults = allSubjectResults.filter(
//     (result) => result.status === "PUBLISHED",
//   ).length;
//   const blockingSubjects = subjectDiagnostics.filter((subject) =>
//     termIsPublished
//       ? !subject.resultFound || subject.resultStatus !== "PUBLISHED"
//       : !subject.resultFound,
//   );
//   const availableSubjectCount = termIsPublished
//     ? publishedSubjectResults
//     : allSubjectResults.length;

//   if (availableSubjectCount >= termResult.totalSubjects) return;

//   const studentName = [
//     termResult.student.firstName,
//     termResult.student.middleName,
//     termResult.student.lastName,
//   ].filter(Boolean).join(" ");
//   const missingCalculationCount = blockingSubjects.filter(
//     (subject) => !subject.resultFound,
//   ).length;
//   const diagnosticCode = termIsPublished
//     ? "SUBJECT_RESULTS_NOT_PUBLISHED"
//     : "SUBJECT_RESULTS_INCOMPLETE";
//   const details = {
//     reason: diagnosticCode,
//     student: {
//       admissionNumber: termResult.student.admissionNumber,
//       name: studentName,
//     },
//     academicPeriod: {
//       academicSessionId: context.academicSessionId,
//       academicSessionName: termResult.academicSession.name,
//       termId: context.termId,
//       termName: termResult.term.name,
//     },
//     enrolment: {
//       class: termResult.academicClass,
//       section: termResult.section,
//       program: termResult.program,
//     },
//     subjectProgress: {
//       assignedSubjects: classSubjects.length,
//       recordedSubjects: termResult.totalSubjects,
//       calculatedSubjectResults: allSubjectResults.length,
//       publishedSubjectResults,
//       compulsorySubjects: classSubjects.filter((item) => item.isCompulsory).length,
//       blockingSubjects,
//       unpublishedSubjects: termIsPublished ? blockingSubjects : [],
//       missingCalculatedSubjects: termIsPublished ? [] : blockingSubjects,
//       subjects: subjectDiagnostics,
//       missingCompulsorySubjects: subjectDiagnostics
//         .filter((subject) => subject.isCompulsory && !subject.resultFound)
//         .map((subject) => ({
//           classSubjectId: subject.classSubjectId,
//           subjectId: subject.subjectId,
//           subjectName: subject.subjectName,
//           subjectCode: subject.subjectCode,
//         })),
//     },
//     nextActions: [
//       ...(missingCalculationCount > 0
//         ? [
//             "Open Result Entry for the subjects marked No calculated result, complete their component scores, and calculate those subject results.",
//           ]
//         : []),
//       ...(termIsPublished && blockingSubjects.some((subject) => subject.resultFound)
//         ? [
//             "Open Results → Result Publication and locate the listed calculated subject results that are still in DRAFT or another non-published state.",
//             "Submit the relevant subject publication batch, approve it, and publish it.",
//           ]
//         : []),
//       ...(termIsPublished
//         ? [
//             "Run the report-card preview again after every blocking subject has a PUBLISHED result.",
//           ]
//         : [
//             "Recalculate the overall term result after all required subject results have been calculated.",
//           ]),
//     ],
//   };

//   console.warn("[REPORT_CARDS][SUBJECT_PUBLICATION_DIAGNOSTIC]", details);

//   const errorMessage = termIsPublished
//     ? `This report card is not available yet. ${publishedSubjectResults} of ${termResult.totalSubjects} required subject results have been published. Publish the subject results listed below before generating or downloading the report card.`
//     : `This teacher preview is incomplete. ${allSubjectResults.length} of ${termResult.totalSubjects} required subject results have been calculated. Complete the subjects listed below before reviewing the report card.`;

//   throw new ReportCardsRepositoryError(
//     errorMessage,
//     409,
//     diagnosticCode,
//     details,
//   );
// }

// async function loadEnrollmentProgram(
//   db: Db,
//   schoolId: string,
//   studentId: string,
//   context: AcademicContext,
//   classId: string,
// ): Promise<string | null> {
//   const exact = await db.enrollment.findFirst({
//     where: {
//       studentId,
//       academicSessionId: context.academicSessionId,
//       termId: context.termId,
//       classId,
//       isDeleted: false,
//       student: { is: { schoolId, isDeleted: false } },
//     },
//     select: { programId: true },
//   });
//   if (exact) return exact.programId;

//   const sessionWide = await db.enrollment.findFirst({
//     where: {
//       studentId,
//       academicSessionId: context.academicSessionId,
//       termId: null,
//       classId,
//       isDeleted: false,
//       student: { is: { schoolId, isDeleted: false } },
//     },
//     select: { programId: true },
//   });
//   return sessionWide?.programId ?? null;
// }

// async function hasApprovedTermPublicationBatch(
//   db: Pick<Db, "resultPublicationBatchItem">,
//   scope: VerifiedAcademicScope,
//   context: AcademicContext,
//   termResult: { id: string; classId: string },
// ): Promise<boolean> {
//   const approvedItem = await db.resultPublicationBatchItem.findFirst({
//     where: {
//       schoolId: scope.schoolId,
//       termResultId: termResult.id,
//       batch: {
//         is: {
//           schoolId: scope.schoolId,
//           academicSessionId: context.academicSessionId,
//           termId: context.termId!,
//           classId: termResult.classId,
//           scope: "TERM",
//           status: "APPROVED",
//           isDeleted: false,
//           ...(scope.campusId
//             ? {
//                 academicSession: {
//                   is: {
//                     OR: [
//                       { campusId: scope.campusId },
//                       { campusId: null },
//                     ],
//                   },
//                 },
//               }
//             : {}),
//         },
//       },
//     },
//     select: { id: true },
//   });

//   return Boolean(approvedItem);
// }

// async function diagnoseMissingTermResult(
//   db: Db,
//   scope: VerifiedAcademicScope,
//   context: AcademicContext,
//   studentId: string,
// ) {
//   const campusSessionFilter = scope.campusId
//     ? {
//         academicSession: {
//           is: {
//             OR: [{ campusId: scope.campusId }, { campusId: null }],
//           },
//         },
//       }
//     : {};

//   const student = await db.student.findFirst({
//     where: {
//       id: studentId,
//       schoolId: scope.schoolId,
//       isDeleted: false,
//     },
//     select: {
//       id: true,
//       admissionNumber: true,
//       firstName: true,
//       middleName: true,
//       lastName: true,
//     },
//   });

//   if (!student) {
//     const details = {
//       reason: "STUDENT_NOT_FOUND_IN_SCHOOL",
//       studentId,
//       academicSessionId: context.academicSessionId,
//       termId: context.termId,
//       campusId: scope.campusId ?? null,
//       nextActions: [
//         "Confirm that the selected student belongs to the authenticated school.",
//         "Refresh the student list after confirming the school and academic context.",
//       ],
//     };

//     console.warn("[REPORT_CARDS][TERM_RESULT_DIAGNOSTIC]", details);
//     return {
//       code: "STUDENT_NOT_FOUND_IN_SCHOOL",
//       statusCode: 404,
//       message: "The selected student could not be found in this school.",
//       details,
//     };
//   }

//   // Prefer the term-specific enrolment. Fall back to the session-wide
//   // enrolment only when no term-specific placement exists, matching the
//   // calculation and report-card enrolment rules.
//   const enrollments = await db.enrollment.findMany({
//     where: {
//       studentId,
//       academicSessionId: context.academicSessionId,
//       isDeleted: false,
//       OR: [{ termId: context.termId }, { termId: null }],
//       student: {
//         is: {
//           schoolId: scope.schoolId,
//           isDeleted: false,
//         },
//       },
//       ...campusSessionFilter,
//     },
//     select: {
//       id: true,
//       termId: true,
//       classId: true,
//       sectionId: true,
//       programId: true,
//       class: { select: { id: true, name: true, code: true } },
//       section: { select: { id: true, name: true, code: true } },
//       program: { select: { id: true, name: true, code: true } },
//     },
//     orderBy: [{ termId: "desc" }],
//   });

//   const enrollment =
//     enrollments.find((item) => item.termId === context.termId) ??
//     enrollments.find((item) => item.termId === null) ??
//     null;

//   const studentLabel = [
//     student.firstName,
//     student.middleName,
//     student.lastName,
//   ].filter(Boolean).join(" ");

//   if (!enrollment) {
//     const details = {
//       reason: "NO_ENROLMENT_FOR_SELECTED_PERIOD",
//       student: {
//         id: student.id,
//         admissionNumber: student.admissionNumber,
//         name: studentLabel,
//       },
//       academicPeriod: {
//         academicSessionId: context.academicSessionId,
//         termId: context.termId,
//         campusId: scope.campusId ?? null,
//       },
//       enrolment: null,
//       subjectProgress: null,
//       nextActions: [
//         "Open Student Enrolment and confirm that this student is enrolled in a class and section for the selected academic session.",
//         "Confirm that the enrolment is either attached to the selected term or is a session-wide enrolment.",
//         "After correcting the enrolment, return to Calculations & Rankings and calculate the class term results.",
//       ],
//     };

//     console.warn("[REPORT_CARDS][TERM_RESULT_DIAGNOSTIC]", details);
//     return {
//       code: "NO_ENROLMENT_FOR_SELECTED_PERIOD",
//       statusCode: 409,
//       message:
//         "This student has no enrolment for the selected academic session and term. Check the student's class and section enrolment before calculating overall term results.",
//       details,
//     };
//   }

//   const classSubjects = await db.classSubject.findMany({
//     where: {
//       schoolId: scope.schoolId,
//       classId: enrollment.classId,
//       isDeleted: false,
//       isActive: true,
//       subject: {
//         is: {
//           schoolId: scope.schoolId,
//           isDeleted: false,
//           isActive: true,
//         },
//       },
//       ...(enrollment.programId
//         ? { OR: [{ programId: null }, { programId: enrollment.programId }] }
//         : { programId: null }),
//     },
//     select: {
//       id: true,
//       programId: true,
//       isCompulsory: true,
//       subject: {
//         select: {
//           id: true,
//           name: true,
//           code: true,
//         },
//       },
//     },
//     orderBy: [{ subject: { name: "asc" } }, { id: "asc" }],
//   });

//   const classSubjectIds = classSubjects.map((item) => item.id);
//   const subjectResults = classSubjectIds.length
//     ? await db.subjectResult.findMany({
//         where: {
//           schoolId: scope.schoolId,
//           studentId,
//           academicSessionId: context.academicSessionId,
//           termId: context.termId!,
//           classSubjectId: { in: classSubjectIds },
//           isDeleted: false,
//         },
//         select: {
//           id: true,
//           classSubjectId: true,
//           status: true,
//         },
//       })
//     : [];

//   const resultByClassSubject = new Map(
//     subjectResults.map((item) => [item.classSubjectId, item]),
//   );

//   const subjects = classSubjects.map((classSubject) => {
//     const result = resultByClassSubject.get(classSubject.id);
//     return {
//       classSubjectId: classSubject.id,
//       subjectId: classSubject.subject.id,
//       subjectName: classSubject.subject.name,
//       subjectCode: classSubject.subject.code,
//       isCompulsory: classSubject.isCompulsory,
//       resultFound: Boolean(result),
//       resultStatus: result?.status ?? null,
//       subjectResultId: result?.id ?? null,
//     };
//   });

//   const missingCompulsorySubjects = subjects
//     .filter((item) => item.isCompulsory && !item.resultFound)
//     .map((item) => ({
//       classSubjectId: item.classSubjectId,
//       subjectId: item.subjectId,
//       subjectName: item.subjectName,
//       subjectCode: item.subjectCode,
//     }));

//   const deletedTermResult = await db.termResult.findFirst({
//     where: {
//       schoolId: scope.schoolId,
//       studentId,
//       academicSessionId: context.academicSessionId,
//       termId: context.termId!,
//       isDeleted: true,
//       student: { is: { schoolId: scope.schoolId, isDeleted: false } },
//       ...campusSessionFilter,
//     },
//     select: { id: true, status: true, updatedAt: true },
//   });

//   let reason:
//     | "NO_ACTIVE_CLASS_SUBJECTS"
//     | "MISSING_COMPULSORY_SUBJECT_RESULTS"
//     | "NO_SUBJECT_RESULTS"
//     | "OVERALL_TERM_CALCULATION_NOT_RUN";

//   if (classSubjects.length === 0) {
//     reason = "NO_ACTIVE_CLASS_SUBJECTS";
//   } else if (missingCompulsorySubjects.length > 0) {
//     reason = "MISSING_COMPULSORY_SUBJECT_RESULTS";
//   } else if (subjectResults.length === 0) {
//     reason = "NO_SUBJECT_RESULTS";
//   } else {
//     reason = "OVERALL_TERM_CALCULATION_NOT_RUN";
//   }

//   const nextActions =
//     reason === "NO_ACTIVE_CLASS_SUBJECTS"
//       ? [
//           "Open Class Subjects and assign active subjects to this class and the student's programme.",
//           "Confirm that the compulsory subject assignments are active and not deleted.",
//           "Return to Result Entry, complete and calculate the subject results, then calculate the overall class term results.",
//         ]
//       : reason === "MISSING_COMPULSORY_SUBJECT_RESULTS"
//         ? [
//             "Open Result Entry and select the class, section and each missing compulsory subject listed in this diagnostic.",
//             "Complete the required component scores and calculate each missing subject result.",
//             "After all compulsory subjects have calculated results, open Calculations & Rankings and calculate Overall Term Results for the class.",
//           ]
//         : reason === "NO_SUBJECT_RESULTS"
//           ? [
//               "Open Result Entry and confirm that scores were saved for this student in the selected session and term.",
//               "Calculate the subject results for the student's assigned class subjects.",
//               "Then calculate Overall Term Results for the class.",
//             ]
//           : [
//               "The student's compulsory subject results exist, but no overall TermResult row was created.",
//               "Open Calculations & Rankings, select Overall Term Results, choose the student's class and the same academic session and term, and run the calculation.",
//               "Review the calculation response for incomplete students before submitting the TERM publication batch.",
//             ];

//   const details = {
//     reason,
//     student: {
//       id: student.id,
//       admissionNumber: student.admissionNumber,
//       name: studentLabel,
//     },
//     academicPeriod: {
//       academicSessionId: context.academicSessionId,
//       academicSessionName: context.academicSessionName,
//       termId: context.termId,
//       termName: context.termName,
//       campusId: scope.campusId ?? null,
//     },
//     enrolment: {
//       id: enrollment.id,
//       scope: enrollment.termId === context.termId ? "TERM" : "SESSION",
//       class: enrollment.class,
//       section: enrollment.section,
//       program: enrollment.program,
//     },
//     subjectProgress: {
//       assignedSubjects: classSubjects.length,
//       compulsorySubjects: classSubjects.filter((item) => item.isCompulsory).length,
//       calculatedSubjectResults: subjectResults.length,
//       missingCompulsorySubjects,
//       subjects,
//     },
//     deletedTermResult: deletedTermResult
//       ? {
//           id: deletedTermResult.id,
//           status: deletedTermResult.status,
//           updatedAt: deletedTermResult.updatedAt.toISOString(),
//         }
//       : null,
//     nextActions,
//   };

//   console.warn("[REPORT_CARDS][TERM_RESULT_DIAGNOSTIC]", details);

//   const message =
//     reason === "NO_ACTIVE_CLASS_SUBJECTS"
//       ? "No active subjects are assigned to this student's class and programme. Assign the class subjects before calculating the overall term result."
//       : reason === "MISSING_COMPULSORY_SUBJECT_RESULTS"
//         ? `The overall term result has not been calculated because ${missingCompulsorySubjects.length} compulsory subject calculation(s) are missing for this student. Check the diagnostic details for the exact subjects.`
//         : reason === "NO_SUBJECT_RESULTS"
//           ? "No subject results exist for this student in the selected academic session and term. Complete Result Entry and calculate the subject results first."
//           : "The student's subject results exist, but the overall term calculation has not created a TermResult for this student. Run Overall Term Results calculation for the student's class.";

//   return {
//     code: reason,
//     statusCode: 409,
//     message,
//     details,
//   };
// }

// async function loadStudentReportCardRecord(
//   db: Db,
//   scope: VerifiedAcademicScope,
//   context: AcademicContext,
//   studentId: string,
// ): Promise<TermResultRecord> {
//   // Keep school, period, student and campus isolation identical for both
//   // published reports and staff-only previews.
//   const baseWhere = {
//     schoolId: scope.schoolId,
//     studentId,
//     academicSessionId: context.academicSessionId,
//     termId: context.termId!,
//     isDeleted: false,
//     student: { is: { schoolId: scope.schoolId, isDeleted: false } },
//     ...(scope.campusId
//       ? {
//           academicSession: {
//             is: {
//               OR: [{ campusId: scope.campusId }, { campusId: null }],
//             },
//           },
//         }
//       : {}),
//   } satisfies Prisma.TermResultWhereInput;

//   // A published result is returned normally. This remains the only state that
//   // should be exposed by student/guardian-facing result APIs.
//   const publishedTermResult = await db.termResult.findFirst({
//     where: { ...baseWhere, status: "PUBLISHED" },
//     include: termResultInclude,
//   });

//   if (publishedTermResult) {
//     return publishedTermResult;
//   }

//   // Before publication, teachers may preview a calculated term result only
//   // after its TERM publication batch has been approved. Approval does not
//   // change TermResult.status, so students still cannot access this preview.
//   const draftTermResult = await db.termResult.findFirst({
//     where: { ...baseWhere, status: "DRAFT" },
//     include: termResultInclude,
//   });

//   if (!draftTermResult) {
//     const diagnostic = await diagnoseMissingTermResult(db, scope, context, studentId);
//     throw new ReportCardsRepositoryError(
//       diagnostic.message,
//       diagnostic.statusCode,
//       diagnostic.code,
//       diagnostic.details,
//     );
//   }

//   const approved = await hasApprovedTermPublicationBatch(
//     db,
//     scope,
//     context,
//     { id: draftTermResult.id, classId: draftTermResult.classId },
//   );

//   if (!approved) {
//     throw new ReportCardsRepositoryError(
//       "The student's term result has been calculated but is not yet approved. Submit the TERM results for approval. Teachers can review the report card after approval; students will only see it after publication.",
//       409,
//       "TERM_PUBLICATION_PENDING_APPROVAL",
//       {
//         studentId,
//         academicSessionId: context.academicSessionId,
//         termId: context.termId,
//         termResultId: draftTermResult.id,
//         nextActions: [
//           "Submit the TERM publication batch for the student's class.",
//           "Have a different authorized reviewer approve the batch.",
//           "Return to this report card after approval. Students will not see it until the TERM batch is published.",
//         ],
//       },
//     );
//   }

//   return draftTermResult;
// }

// async function loadSubjectsForStudents(
//   db: Db,
//   scope: VerifiedAcademicScope,
//   context: AcademicContext,
//   termResults: TermResultRecord[],
// ): Promise<SubjectResultRecord[]> {
//   const studentIds = termResults.map((item) => item.studentId);
//   if (!studentIds.length) return [];
//   return db.subjectResult.findMany({
//     where: {
//       schoolId: scope.schoolId,
//       studentId: { in: studentIds },
//       academicSessionId: context.academicSessionId,
//       termId: context.termId!,
//       // Teacher previews may contain draft subject results after the TERM
//       // batch is approved. Published TERM results still expose only published
//       // subject rows to student-facing report-card views.
//       status: termResults.some((item) => item.status === "DRAFT")
//         ? { in: ["DRAFT", "PUBLISHED"] }
//         : "PUBLISHED",
//       isDeleted: false,
//       classSubject: {
//         is: {
//           classId: termResults[0]!.classId,
//           isDeleted: false,
//         },
//       },
//     },
//     include: subjectResultInclude,
//   });
// }

// async function loadComponentScores(
//   db: Db,
//   scope: VerifiedAcademicScope,
//   context: AcademicContext,
//   subjectResults: SubjectResultRecord[],
// ): Promise<ComponentScoreRecord[]> {
//   if (!subjectResults.length) return [];
//   return db.subjectComponentScore.findMany({
//     where: {
//       schoolId: scope.schoolId,
//       studentId: { in: [...new Set(subjectResults.map((item) => item.studentId))] },
//       academicSessionId: context.academicSessionId,
//       termId: context.termId!,
//       classSubjectId: { in: [...new Set(subjectResults.map((item) => item.classSubjectId))] },
//       isDeleted: false,
//     },
//     select: componentScoreSelect,
//   });
// }

// async function loadAttendanceForStudents(
//   db: Db,
//   scope: VerifiedAcademicScope,
//   context: AcademicContext,
//   termResults: TermResultRecord[],
// ): Promise<Map<string, ReportCardAttendance>> {
//   const studentIds = termResults.map((item) => item.studentId);
//   if (!studentIds.length) return new Map();
//   const records = await db.attendanceRecord.findMany({
//     where: {
//       studentId: { in: studentIds },
//       isDeleted: false,
//       session: {
//         is: {
//           schoolId: scope.schoolId,
//           academicSessionId: context.academicSessionId,
//           classId: termResults[0]!.classId,
//           isDeleted: false,
//           OR: [{ termId: context.termId }, { termId: null }],
//         },
//       },
//     },
//     select: { studentId: true, status: true },
//   });
//   const byStudent = new Map<string, Array<{ status: string }>>();
//   for (const record of records) {
//     const list = byStudent.get(record.studentId) ?? [];
//     list.push({ status: record.status });
//     byStudent.set(record.studentId, list);
//   }
//   return new Map(
//     studentIds.map((id) => [id, attendanceSummary(byStudent.get(id) ?? [])]),
//   );
// }

// async function loadDetailsForStudents(
//   db: Db,
//   scope: VerifiedAcademicScope,
//   context: AcademicContext,
//   termResults: TermResultRecord[],
// ): Promise<Map<string, ReportCardDetails | null>> {
//   const studentIds = termResults.map((item) => item.studentId);
//   if (!studentIds.length) return new Map();
//   const records = await db.termReportCardDetails.findMany({
//     where: {
//       schoolId: scope.schoolId,
//       studentId: { in: studentIds },
//       academicSessionId: context.academicSessionId,
//       termId: context.termId!,
//       isDeleted: false,
//     },
//     select: {
//       studentId: true,
//       status: true,
//       teacherRemark: true,
//       principalRemark: true,
//       affectiveRatings: true,
//       psychomotorRatings: true,
//       nextTermBegins: true,
//       finalizedAt: true,
//     },
//   });
//   const byStudent = new Map(records.map((record) => [record.studentId, toDetails(record)]));
//   return new Map(studentIds.map((id) => [id, byStudent.get(id) ?? null]));
// }

// function buildReportCard(
//   school: SchoolRecord,
//   context: AcademicContext,
//   termResult: TermResultRecord,
//   subjectResults: SubjectResultRecord[],
//   componentScores: ComponentScoreRecord[],
//   attendance: ReportCardAttendance,
//   details: ReportCardDetails | null,
//   enrollmentProgramId: string | null,
//   fallbackProgram: { id: string; name: string; code: string } | null = null,
// ): StudentReportCard {
//   const programId = effectiveProgramId(termResult, enrollmentProgramId, subjectResults);
//   const subjects = mapSubjects(termResult, subjectResults, componentScores, programId);
//   return {
//     school: mapSchool(school),
//     academicSession: termResult.academicSession,
//     term: termResult.term,
//     student: termResult.student,
//     class: termResult.academicClass,
//     section: termResult.section,
//     program: termResult.program ?? fallbackProgram,
//     overall: {
//       totalScore: numeric(termResult.totalScore),
//       averageScore: numeric(termResult.averageScore),
//       totalSubjects: termResult.totalSubjects,
//       passedSubjects: termResult.passedSubjects,
//       failedSubjects: termResult.failedSubjects,
//       grade: termResult.grade,
//       remark: termResult.remark,
//       position: termResult.position,
//       publishedAt: termResult.publishedAt,
//     },
//     subjects,
//     attendance,
//     details,
//     generatedAt: new Date(),
//   };
// }

// export async function getStudentReportCardRepository(
//   scope: VerifiedAcademicScope,
//   context: AcademicContext,
//   studentId: string,
// ): Promise<StudentReportCard> {
//   const termResult = await loadStudentReportCardRecord(prisma, scope, context, studentId);
//   const school = await loadSchool(prisma, scope.schoolId);
//   const [enrollmentProgramId, subjectResults] = await Promise.all([
//     loadEnrollmentProgram(prisma, scope.schoolId, studentId, context, termResult.classId),
//     loadSubjectsForStudents(prisma, scope, context, [termResult]),
//   ]);

//   // Fail with a structured, subject-by-subject explanation rather than the
//   // former generic "published subject results available" count.
//   await assertReportCardSubjectsComplete(
//     prisma,
//     scope,
//     context,
//     termResult,
//     enrollmentProgramId,
//   );

//   const [componentScores, attendanceMap, detailsMap] = await Promise.all([
//     loadComponentScores(prisma, scope, context, subjectResults),
//     loadAttendanceForStudents(prisma, scope, context, [termResult]),
//     loadDetailsForStudents(prisma, scope, context, [termResult]),
//   ]);
//   const effectiveProgram = effectiveProgramId(termResult, enrollmentProgramId, subjectResults);
//   const fallbackProgram = !termResult.program && effectiveProgram
//     ? await prisma.program.findFirst({
//         where: { id: effectiveProgram, schoolId: scope.schoolId, isDeleted: false },
//         select: { id: true, name: true, code: true },
//       })
//     : null;
//   return buildReportCard(
//     school,
//     context,
//     termResult,
//     subjectResults,
//     componentScores,
//     attendanceMap.get(studentId) ?? attendanceSummary([]),
//     detailsMap.get(studentId) ?? null,
//     enrollmentProgramId,
//     fallbackProgram,
//   );
// }

// export async function getClassReportCardsRepository(
//   scope: VerifiedAcademicScope,
//   context: AcademicContext,
//   input: ClassReportExportQueryInput & { classId: string },
// ): Promise<ReportCardExportResult> {
//   const termResults = await prisma.termResult.findMany({
//     where: {
//       schoolId: scope.schoolId,
//       academicSessionId: context.academicSessionId,
//       termId: context.termId!,
//       classId: input.classId,
//       ...(input.sectionId ? { sectionId: input.sectionId } : {}),
//       ...(input.programId ? { OR: [{ programId: input.programId }, { programId: null }] } : {}),
//       status: "PUBLISHED",
//       isDeleted: false,
//       ...(scope.campusId
//         ? { academicSession: { is: { OR: [{ campusId: scope.campusId }, { campusId: null }] } } }
//         : {}),
//     },
//     include: termResultInclude,
//     orderBy: [
//       { section: { name: "asc" } },
//       { student: { lastName: "asc" } },
//       { student: { firstName: "asc" } },
//       { student: { admissionNumber: "asc" } },
//     ],
//   });
//   if (!termResults.length) {
//     throw new ReportCardsRepositoryError(
//       "No published term results were found for the selected class and academic period.",
//       404,
//     );
//   }

//   const school = await loadSchool(prisma, scope.schoolId);
//   const [subjectResults, attendanceMap, detailsMap] = await Promise.all([
//     loadSubjectsForStudents(prisma, scope, context, termResults),
//     loadAttendanceForStudents(prisma, scope, context, termResults),
//     loadDetailsForStudents(prisma, scope, context, termResults),
//   ]);
//   const componentScores = await loadComponentScores(prisma, scope, context, subjectResults);

//   const enrollmentRows = await prisma.enrollment.findMany({
//     where: {
//       studentId: { in: termResults.map((item) => item.studentId) },
//       academicSessionId: context.academicSessionId,
//       classId: input.classId,
//       isDeleted: false,
//       student: { is: { schoolId: scope.schoolId, isDeleted: false } },
//       OR: [{ termId: context.termId }, { termId: null }],
//     },
//     select: { studentId: true, termId: true, programId: true, classId: true },
//   });
//   const programByStudent = new Map<string, string | null>();
//   const exactEnrollmentStudentIds = new Set<string>();
//   // Prefer term-specific placement; use the session-wide enrollment only when
//   // no term-specific placement exists for that student.
//   for (const row of enrollmentRows) {
//     if (row.termId === context.termId) {
//       programByStudent.set(row.studentId, row.programId);
//       exactEnrollmentStudentIds.add(row.studentId);
//     } else if (!exactEnrollmentStudentIds.has(row.studentId) && !programByStudent.has(row.studentId)) {
//       programByStudent.set(row.studentId, row.programId);
//     }
//   }

//   const effectiveProgramByStudent = new Map<string, string | null>();
//   for (const termResult of termResults) {
//     const studentSubjects = subjectResults.filter((item) => item.studentId === termResult.studentId);
//     const effectiveProgram = effectiveProgramId(
//       termResult,
//       programByStudent.get(termResult.studentId) ?? null,
//       studentSubjects,
//     );
//     if (input.programId && effectiveProgram !== input.programId) continue;
//     effectiveProgramByStudent.set(termResult.studentId, effectiveProgram);
//   }
//   // Apply the same subject-publication diagnostics to class-wide report exports.
//   // This prevents bulk PDF/XLSX generation from returning only a generic count error.
//   for (const termResult of termResults) {
//     if (!effectiveProgramByStudent.has(termResult.studentId)) continue;
//     await assertReportCardSubjectsComplete(
//       prisma,
//       scope,
//       context,
//       termResult,
//       effectiveProgramByStudent.get(termResult.studentId) ?? null,
//     );
//   }

//   const fallbackProgramIds = [...new Set(
//     [...effectiveProgramByStudent.entries()]
//       .filter(([studentId, programId]) => {
//         const record = termResults.find((item) => item.studentId === studentId);
//         return Boolean(programId && !record?.program);
//       })
//       .map(([, programId]) => programId!),
//   )];
//   const fallbackPrograms = fallbackProgramIds.length
//     ? await prisma.program.findMany({
//         where: { schoolId: scope.schoolId, id: { in: fallbackProgramIds }, isDeleted: false },
//         select: { id: true, name: true, code: true },
//       })
//     : [];
//   const fallbackProgramById = new Map(fallbackPrograms.map((program) => [program.id, program]));

//   const reports = termResults
//     .filter((termResult) => effectiveProgramByStudent.has(termResult.studentId))
//     .map((termResult) => {
//       const studentSubjects = subjectResults.filter((item) => item.studentId === termResult.studentId);
//       const studentScores = componentScores.filter((item) => item.studentId === termResult.studentId);
//       const programId = effectiveProgramByStudent.get(termResult.studentId) ?? null;
//       return buildReportCard(
//         school,
//         context,
//         termResult,
//         studentSubjects,
//         studentScores,
//         attendanceMap.get(termResult.studentId) ?? attendanceSummary([]),
//         detailsMap.get(termResult.studentId) ?? null,
//         programId,
//         programId ? fallbackProgramById.get(programId) ?? null : null,
//       );
//     });

//   if (!reports.length) {
//     throw new ReportCardsRepositoryError("No published report cards match the selected class filters.", 404);
//   }

//   return {
//     academicSession: termResults[0]!.academicSession,
//     term: termResults[0]!.term,
//     class: termResults[0]!.academicClass,
//     reports,
//   };
// }

// export async function saveReportCardDetailsRepository(
//   scope: VerifiedAcademicScope,
//   context: AcademicContext,
//   studentId: string,
//   actorUserId: string,
//   input: UpdateReportCardDetailsInput,
// ): Promise<{ id: string; status: "DRAFT" | "FINALIZED"; updatedAt: Date }> {
//   return prisma.$transaction(async (tx) => {
//     const termResult = await tx.termResult.findFirst({
//       where: {
//         schoolId: scope.schoolId,
//         studentId,
//         academicSessionId: context.academicSessionId,
//         termId: context.termId!,
//         isDeleted: false,
//       },
//       select: { id: true, classId: true, sectionId: true, status: true },
//     });
//     if (!termResult) {
//       throw new ReportCardsRepositoryError(
//         "Calculate the student's term result before adding report-card remarks or ratings.",
//         409,
//       );
//     }
//     if (termResult.status === "DRAFT") {
//       const approved = await hasApprovedTermPublicationBatch(
//         tx,
//         scope,
//         context,
//         { id: termResult.id, classId: termResult.classId },
//       );
//       if (!approved) {
//         throw new ReportCardsRepositoryError(
//           "The TERM result must be approved before teachers can prepare its report-card details.",
//           409,
//         );
//       }
//     }

//     const existing = await tx.termReportCardDetails.findFirst({
//       where: {
//         schoolId: scope.schoolId,
//         studentId,
//         academicSessionId: context.academicSessionId,
//         termId: context.termId!,
//         isDeleted: false,
//       },
//       select: { id: true, status: true },
//     });
//     if (existing?.status === "FINALIZED") {
//       throw new ReportCardsRepositoryError(
//         "Finalized report-card details are locked. Use the approved correction process to change them.",
//         409,
//       );
//     }

//     const data: Prisma.TermReportCardDetailsUncheckedCreateInput = {
//       schoolId: scope.schoolId,
//       studentId,
//       academicSessionId: context.academicSessionId,
//       termId: context.termId!,
//       classId: termResult.classId,
//       sectionId: termResult.sectionId,
//       updatedById: actorUserId,
//       ...(input.teacherRemark !== undefined
//         ? { teacherRemark: input.teacherRemark, teacherRemarkById: actorUserId }
//         : {}),
//       ...(input.principalRemark !== undefined
//         ? { principalRemark: input.principalRemark, principalRemarkById: actorUserId }
//         : {}),
//       ...(input.affectiveRatings !== undefined
//         ? { affectiveRatings: input.affectiveRatings === null ? Prisma.DbNull : input.affectiveRatings as Prisma.InputJsonValue }
//         : {}),
//       ...(input.psychomotorRatings !== undefined
//         ? { psychomotorRatings: input.psychomotorRatings === null ? Prisma.DbNull : input.psychomotorRatings as Prisma.InputJsonValue }
//         : {}),
//       ...(input.affectiveRatings !== undefined || input.psychomotorRatings !== undefined
//         ? { ratingsUpdatedById: actorUserId }
//         : {}),
//       ...(input.nextTermBegins !== undefined
//         ? { nextTermBegins: input.nextTermBegins ? new Date(input.nextTermBegins) : null }
//         : {}),
//     };

//     const saved = existing
//       ? await tx.termReportCardDetails.update({
//           where: { id: existing.id },
//           data: {
//             ...data,
//             updatedById: actorUserId,
//           },
//           select: { id: true, status: true, updatedAt: true },
//         })
//       : await tx.termReportCardDetails.create({
//           data: { ...data, createdById: actorUserId },
//           select: { id: true, status: true, updatedAt: true },
//         });

//     return saved;
//   });
// }

// export async function finalizeReportCardDetailsRepository(
//   scope: VerifiedAcademicScope,
//   context: AcademicContext,
//   studentId: string,
//   actorUserId: string,
// ): Promise<{ id: string; status: "FINALIZED"; finalizedAt: Date }> {
//   return prisma.$transaction(async (tx) => {
//     const termResult = await tx.termResult.findFirst({
//       where: {
//         schoolId: scope.schoolId,
//         studentId,
//         academicSessionId: context.academicSessionId,
//         termId: context.termId!,
//         isDeleted: false,
//       },
//       select: { id: true, status: true, classId: true, totalSubjects: true, programId: true },
//     });
//     if (!termResult) {
//       throw new ReportCardsRepositoryError(
//         "Calculate the student's term result before finalizing report-card details.",
//         409,
//       );
//     }

//     if (termResult.status === "DRAFT") {
//       const approved = await hasApprovedTermPublicationBatch(
//         tx,
//         scope,
//         context,
//         { id: termResult.id, classId: termResult.classId },
//       );
//       if (!approved) {
//         throw new ReportCardsRepositoryError(
//           "The TERM result must be approved before its report-card details can be finalized.",
//           409,
//         );
//       }
//     }

//     let programmeId = termResult.programId;
//     if (!programmeId) {
//       const termEnrollment = await tx.enrollment.findFirst({
//         where: {
//           studentId,
//           academicSessionId: context.academicSessionId,
//           termId: context.termId,
//           classId: termResult.classId,
//           isDeleted: false,
//           student: { is: { schoolId: scope.schoolId, isDeleted: false } },
//         },
//         select: { programId: true },
//       });
//       const sessionEnrollment = termEnrollment
//         ? null
//         : await tx.enrollment.findFirst({
//             where: {
//               studentId,
//               academicSessionId: context.academicSessionId,
//               termId: null,
//               classId: termResult.classId,
//               isDeleted: false,
//               student: { is: { schoolId: scope.schoolId, isDeleted: false } },
//             },
//             select: { programId: true },
//           });
//       programmeId = termEnrollment?.programId ?? sessionEnrollment?.programId ?? null;
//     }
//     const publishedSubjectCount = await tx.subjectResult.count({
//       where: {
//         schoolId: scope.schoolId,
//         studentId,
//         academicSessionId: context.academicSessionId,
//         termId: context.termId!,
//         status: "PUBLISHED",
//         isDeleted: false,
//         classSubject: {
//           is: {
//             classId: termResult.classId,
//             isDeleted: false,
//             ...(programmeId ? { OR: [{ programId: null }, { programId: programmeId }] } : { programId: null }),
//           },
//         },
//       },
//     });
//     if (publishedSubjectCount !== termResult.totalSubjects) {
//       throw new ReportCardsRepositoryError(
//         "All subject results must be published before report-card details can be finalized.",
//         409,
//       );
//     }

//     const details = await tx.termReportCardDetails.findFirst({
//       where: {
//         schoolId: scope.schoolId,
//         studentId,
//         academicSessionId: context.academicSessionId,
//         termId: context.termId!,
//         isDeleted: false,
//       },
//       select: { id: true, status: true, teacherRemark: true },
//     });
//     if (!details) {
//       throw new ReportCardsRepositoryError("Save report-card remarks and ratings before finalizing.", 409);
//     }
//     if (details.status === "FINALIZED") {
//       throw new ReportCardsRepositoryError("Report-card details are already finalized.", 409);
//     }
//     if (!details.teacherRemark?.trim()) {
//       throw new ReportCardsRepositoryError(
//         "A class-teacher remark is required before finalizing report-card details.",
//         409,
//       );
//     }

//     const finalizedAt = new Date();
//     const saved = await tx.termReportCardDetails.update({
//       where: { id: details.id },
//       data: {
//         status: "FINALIZED",
//         finalizedAt,
//         finalizedById: actorUserId,
//         updatedById: actorUserId,
//       },
//       select: { id: true, status: true, finalizedAt: true },
//     });
//     return {
//       id: saved.id,
//       status: "FINALIZED",
//       finalizedAt: saved.finalizedAt ?? finalizedAt,
//     };
//   });
// }
import { prisma } from "../../database/prisma.js";
import { Prisma } from "../../generated/prisma/client.js";
import { AcademicContext } from "../academics/academic-context/academic-context.types.js";
import type {
  ClassReportExportQueryInput,
  UpdateReportCardDetailsInput,
} from "./report-cards.schema.js";
import type {
  ReportCardAttendance,
  ReportCardDetails,
  ReportCardExportResult,
  ReportCardSubject,
  ReportCardSubjectComponent,
  StudentReportCard,
  VerifiedAcademicScope,
  ReportCardVisibility,
  ReportCardAudience,
} from "./report-cards.types.js";
import { DEFAULT_REPORT_CARD_VISIBILITY } from "./report-cards.types.js";

type Db = typeof prisma;
type DecimalLike = Prisma.Decimal | number | string;

const termResultInclude = {
  student: {
    select: {
      id: true,
      admissionNumber: true,
      firstName: true,
      middleName: true,
      lastName: true,
      dateOfBirth: true,
      gender: true,
    profilePhotoUrl: true,
profilePhotoKey: true,
    },
  },
  academicSession: { select: { id: true, name: true } },
  term: { select: { id: true, name: true, sequence: true } },
  academicClass: { select: { id: true, name: true, code: true } },
  section: { select: { id: true, name: true, code: true } },
  program: { select: { id: true, name: true, code: true } },
  gradingConfiguration: {
    select: {
      gradeBands: {
        where: { isDeleted: false },
        select: { grade: true, isPassing: true },
      },
    },
  },
} satisfies Prisma.TermResultInclude;

type TermResultRecord = Prisma.TermResultGetPayload<{
  include: typeof termResultInclude;
}>;

const subjectResultInclude = {
  classSubject: {
    select: {
      id: true,
      classId: true,
      programId: true,
      subject: { select: { id: true, name: true, code: true } },
    },
  },
  gradingConfiguration: {
    select: {
      gradeBands: {
        where: { isDeleted: false },
        select: { grade: true, isPassing: true },
      },
    },
  },
} satisfies Prisma.SubjectResultInclude;

type SubjectResultRecord = Prisma.SubjectResultGetPayload<{
  include: typeof subjectResultInclude;
}>;

const componentScoreSelect = {
  id: true,
  studentId: true,
  classSubjectId: true,
  componentName: true,
  score: true,
  maximumMarks: true,
  weight: true,
  percentage: true,
  contribution: true,
  source: true,
  gradingComponent: { select: { id: true, sequence: true, name: true } },
} satisfies Prisma.SubjectComponentScoreSelect;

type ComponentScoreRecord = Prisma.SubjectComponentScoreGetPayload<{
  select: typeof componentScoreSelect;
}>;

const schoolSelect = {
  id: true,
  name: true,
  logoUrl: true,
  address: true,
  city: true,
  state: true,
  country: true,
  email: true,
  phone: true,
  primaryColor: true,
  secondaryColor: true,
  configuration: { select: { academicPeriodLabel: true } },
} satisfies Prisma.SchoolSelect;

type SchoolRecord = Prisma.SchoolGetPayload<{ select: typeof schoolSelect }>;

export class ReportCardsRepositoryError extends Error {
  constructor(
    message: string,
    public readonly statusCode = 400,
    public readonly code?: string,
    public readonly details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = "ReportCardsRepositoryError";
  }
}

function numeric(value: DecimalLike | null | undefined): number {
  if (value === null || value === undefined) return 0;
  return typeof value === "number" ? value : Number(value.toString());
}

function attendanceSummary(records: Array<{ status: string }>): ReportCardAttendance {
  const summary: ReportCardAttendance = {
    present: 0,
    absent: 0,
    late: 0,
    excused: 0,
    totalMarkedDays: 0,
  };
  for (const record of records) {
    if (record.status === "PRESENT") summary.present += 1;
    else if (record.status === "ABSENT") summary.absent += 1;
    else if (record.status === "LATE") summary.late += 1;
    else if (record.status === "EXCUSED") summary.excused += 1;
  }
  summary.totalMarkedDays =
    summary.present + summary.absent + summary.late + summary.excused;
  return summary;
}

function toDetails(record: {
  status: "DRAFT" | "FINALIZED";
  teacherRemark: string | null;
  principalRemark: string | null;
  affectiveRatings: Prisma.JsonValue | null;
  psychomotorRatings: Prisma.JsonValue | null;
  nextTermBegins: Date | null;
  finalizedAt: Date | null;
} | null): ReportCardDetails | null {
  if (!record) return null;
  const toRatings = (value: Prisma.JsonValue | null): Record<string, number> | null => {
    if (!value || typeof value !== "object" || Array.isArray(value)) return null;
    const output: Record<string, number> = {};
    for (const [key, raw] of Object.entries(value)) {
      if (typeof raw === "number") output[key] = raw;
    }
    return output;
  };
  return {
    status: record.status,
    // This endpoint is the staff-facing preview. Show saved draft remarks and
    // ratings so teachers can review the complete card before student release.
    // Student-facing endpoints must continue to require published TermResults.
    teacherRemark: record.teacherRemark,
    principalRemark: record.principalRemark,
    affectiveRatings: toRatings(record.affectiveRatings),
    psychomotorRatings: toRatings(record.psychomotorRatings),
    nextTermBegins: record.nextTermBegins,
    finalizedAt: record.finalizedAt,
  };
}

function mapSubjectComponents(scores: ComponentScoreRecord[]): ReportCardSubjectComponent[] {
  return scores
    .slice()
    .sort((a, b) => a.gradingComponent.sequence - b.gradingComponent.sequence)
    .map((score) => ({
      id: score.gradingComponent.id,
      name: score.componentName || score.gradingComponent.name,
      sequence: score.gradingComponent.sequence,
      score: numeric(score.score),
      maximumMarks: numeric(score.maximumMarks),
      weight: numeric(score.weight),
      percentage: numeric(score.percentage),
      contribution: numeric(score.contribution),
      source: score.source,
    }));
}

function effectiveProgramId(
  termResult: TermResultRecord,
  enrollmentProgramId: string | null,
  subjectResults: SubjectResultRecord[],
): string | null {
  if (termResult.programId) return termResult.programId;
  if (enrollmentProgramId) return enrollmentProgramId;
  const distinctProgramIds = new Set(
    subjectResults
      .map((item) => item.classSubject.programId)
      .filter((id): id is string => id !== null),
  );
  // Safe compatibility fallback for pre-programId TermResult rows only when
  // the saved subject-result set identifies exactly one programme.
  return distinctProgramIds.size === 1 ? [...distinctProgramIds][0]! : null;
}


function gradePassing(
  grade: string,
  configuration: { gradeBands: Array<{ grade: string; isPassing: boolean | null }> } | null,
): boolean | null {
  return configuration?.gradeBands.find((band) => band.grade === grade)?.isPassing ?? null;
}

function parseVisibility(value: Prisma.JsonValue | null | undefined): ReportCardVisibility {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { ...DEFAULT_REPORT_CARD_VISIBILITY };
  }
  const source = value as Record<string, unknown>;
  return {
    showSubjectPosition: typeof source.showSubjectPosition === "boolean" ? source.showSubjectPosition : true,
    showClassPosition: typeof source.showClassPosition === "boolean" ? source.showClassPosition : true,
    showSectionPosition: typeof source.showSectionPosition === "boolean" ? source.showSectionPosition : true,
    showSubjectPassFail: typeof source.showSubjectPassFail === "boolean" ? source.showSubjectPassFail : true,
    showPassedSubjectCount: typeof source.showPassedSubjectCount === "boolean" ? source.showPassedSubjectCount : true,
    showFailedSubjectCount: typeof source.showFailedSubjectCount === "boolean" ? source.showFailedSubjectCount : true,
    showOverallPassFail: typeof source.showOverallPassFail === "boolean" ? source.showOverallPassFail : true,
  };
}

function competitionPosition(
  records: Array<{ id: string; averageScore: DecimalLike }>,
  targetId: string,
): number | null {
  const sorted = [...records].sort((a, b) => numeric(b.averageScore) - numeric(a.averageScore));
  let previousScore: number | null = null;
  let previousPosition = 0;
  for (let index = 0; index < sorted.length; index += 1) {
    const item = sorted[index]!;
    const score = Math.round(numeric(item.averageScore) * 100);
    const position = score === previousScore ? previousPosition : index + 1;
    previousScore = score;
    previousPosition = position;
    if (item.id === targetId) return position;
  }
  return null;
}

async function loadOverallPositions(
  db: Db,
  scope: VerifiedAcademicScope,
  context: AcademicContext,
  termResult: TermResultRecord,
  programId: string | null,
): Promise<{ classPosition: number | null; sectionPosition: number | null }> {
  // Include legacy TermResult rows whose programId was not populated. Their
  // programme cohort is resolved from the term-specific enrollment first,
  // then the session-wide enrollment. Filtering by programId in SQL alone
  // would accidentally omit the target student and return no position.
  const peers = await db.termResult.findMany({
    where: {
      schoolId: scope.schoolId,
      academicSessionId: context.academicSessionId,
      termId: context.termId!,
      classId: termResult.classId,
      status: termResult.status,
      isDeleted: false,
      ...(scope.campusId
        ? { academicSession: { is: { OR: [{ campusId: scope.campusId }, { campusId: null }] } } }
        : {}),
    },
    select: { id: true, studentId: true, averageScore: true, sectionId: true, programId: true },
  });

  const unresolvedStudentIds = peers
    .filter((peer) => peer.programId === null)
    .map((peer) => peer.studentId);
  const enrollmentRows = unresolvedStudentIds.length
    ? await db.enrollment.findMany({
        where: {
          studentId: { in: [...new Set(unresolvedStudentIds)] },
          academicSessionId: context.academicSessionId,
          classId: termResult.classId,
          isDeleted: false,
          OR: [{ termId: context.termId }, { termId: null }],
          student: { is: { schoolId: scope.schoolId, isDeleted: false } },
        },
        select: { studentId: true, termId: true, programId: true },
      })
    : [];

  const enrollmentProgramByStudent = new Map<string, string | null>();
  const exactEnrollmentStudentIds = new Set<string>();
  for (const enrollment of enrollmentRows) {
    if (enrollment.termId === context.termId) {
      enrollmentProgramByStudent.set(enrollment.studentId, enrollment.programId);
      exactEnrollmentStudentIds.add(enrollment.studentId);
    } else if (
      enrollment.termId === null &&
      !exactEnrollmentStudentIds.has(enrollment.studentId) &&
      !enrollmentProgramByStudent.has(enrollment.studentId)
    ) {
      enrollmentProgramByStudent.set(enrollment.studentId, enrollment.programId);
    }
  }

  const cohortPeers = peers
    .filter((peer) => (peer.programId ?? enrollmentProgramByStudent.get(peer.studentId) ?? null) === programId)
    .map(({ id, averageScore, sectionId }) => ({ id, averageScore, sectionId }));
  const classPosition = competitionPosition(cohortPeers, termResult.id);
  const sectionPeers = termResult.sectionId
    ? cohortPeers.filter((peer) => peer.sectionId === termResult.sectionId)
    : [];
  return {
    classPosition,
    sectionPosition: termResult.sectionId
      ? competitionPosition(sectionPeers, termResult.id)
      : null,
  };
}

async function loadPublicationVisibility(
  db: Db,
  scope: VerifiedAcademicScope,
  context: AcademicContext,
  termResult: TermResultRecord,
): Promise<ReportCardVisibility> {
  // A publication batch stores an immutable visibility snapshot. For a staff
  // preview, also read the pending batch's snapshot so the preview matches the
  // exact version that will be published.
  const batch = await db.resultPublicationBatch.findFirst({
    where: {
      schoolId: scope.schoolId,
      academicSessionId: context.academicSessionId,
      termId: context.termId!,
      classId: termResult.classId,
      scope: "TERM",
      status: termResult.status === "PUBLISHED"
        ? "PUBLISHED"
        : { in: ["SUBMITTED", "APPROVED"] },
      isDeleted: false,
      items: { some: { termResultId: termResult.id } },
    },
    select: { reportCardVisibility: true },
    orderBy: [{ updatedAt: "desc" }, { createdAt: "desc" }],
  });
  return parseVisibility(batch?.reportCardVisibility);
}

function mapSubjects(
  termResult: TermResultRecord,
  subjectResults: SubjectResultRecord[],
  componentScores: ComponentScoreRecord[],
  programId: string | null,
): ReportCardSubject[] {
  const relevant = subjectResults
    .filter((result) =>
      result.classSubject.classId === termResult.classId &&
      (result.classSubject.programId === null || result.classSubject.programId === programId),
    )
    .sort((a, b) => a.classSubject.subject.name.localeCompare(b.classSubject.subject.name));

  if (relevant.length !== termResult.totalSubjects) {
    throw new ReportCardsRepositoryError(
      `The report card for ${termResult.student.admissionNumber} is incomplete: ${termResult.totalSubjects} subjects are recorded in the term result, but ${relevant.length} calculated subject results are available. Complete the missing subject calculations before previewing or publishing the report card.`,
      409,
    );
  }

  return relevant.map((result) => {
    const subjectScores = componentScores.filter(
      (score) =>
        score.studentId === result.studentId &&
        score.classSubjectId === result.classSubjectId,
    );
    return {
      classSubjectId: result.classSubjectId,
      subjectId: result.classSubject.subject.id,
      subjectName: result.classSubject.subject.name,
      subjectCode: result.classSubject.subject.code,
      assessmentPercentage: numeric(result.assessmentPercentage),
      assessmentContribution: numeric(result.assessmentContribution),
      examPercentage: numeric(result.examPercentage),
      examContribution: numeric(result.examContribution),
      total: numeric(result.finalPercentage),
      grade: result.grade,
      remark: result.remark,
      isPassing: gradePassing(result.grade, result.gradingConfiguration),
      position: result.position,
      components: mapSubjectComponents(subjectScores),
      componentBreakdownAvailable: subjectScores.length > 0,
    };
  });
}

async function loadSchool(db: Db, schoolId: string): Promise<SchoolRecord> {
  const school = await db.school.findFirst({
    where: { id: schoolId, isDeleted: false },
    select: schoolSelect,
  });
  if (!school) throw new ReportCardsRepositoryError("School not found.", 404);
  return school;
}

function mapSchool(school: SchoolRecord): StudentReportCard["school"] {
  return {
    id: school.id,
    name: school.name,
    logoUrl: school.logoUrl,
    address: school.address,
    city: school.city,
    state: school.state,
    country: school.country,
    email: school.email,
    phone: school.phone,
    primaryColor: school.primaryColor,
    secondaryColor: school.secondaryColor,
    academicPeriodLabel: school.configuration?.academicPeriodLabel?.trim() || "Term",
  };
}

/**
 * Validate the subject rows required by a report card and return a structured
 * diagnostic naming the exact blockers. Published term results require every
 * recorded subject result to be PUBLISHED. Staff previews of draft
 * term results require every recorded subject result to be calculated, but may
 * still display draft subject rows.
 */
async function assertReportCardSubjectsComplete(
  db: Db,
  scope: VerifiedAcademicScope,
  context: AcademicContext,
  termResult: TermResultRecord,
  enrollmentProgramId: string | null,
): Promise<void> {
  const termIsPublished = termResult.status === "PUBLISHED";

  const classSubjects = await db.classSubject.findMany({
    where: {
      schoolId: scope.schoolId,
      classId: termResult.classId,
      isDeleted: false,
      subject: {
        is: {
          schoolId: scope.schoolId,
          isDeleted: false,
        },
      },
      ...(enrollmentProgramId
        ? { OR: [{ programId: null }, { programId: enrollmentProgramId }] }
        : { programId: null }),
    },
    select: {
      id: true,
      isCompulsory: true,
      subject: { select: { id: true, name: true, code: true } },
    },
    orderBy: [{ subject: { name: "asc" } }, { id: "asc" }],
  });

  const classSubjectIds = classSubjects.map((item) => item.id);
  const allSubjectResults = classSubjectIds.length
    ? await db.subjectResult.findMany({
        where: {
          schoolId: scope.schoolId,
          studentId: termResult.studentId,
          academicSessionId: context.academicSessionId,
          termId: context.termId!,
          classSubjectId: { in: classSubjectIds },
          isDeleted: false,
        },
        select: { id: true, classSubjectId: true, status: true },
      })
    : [];

  const resultByClassSubjectId = new Map(
    allSubjectResults.map((result) => [result.classSubjectId, result]),
  );
  const subjectDiagnostics = classSubjects.map((classSubject) => {
    const result = resultByClassSubjectId.get(classSubject.id);
    return {
      classSubjectId: classSubject.id,
      subjectId: classSubject.subject.id,
      subjectName: classSubject.subject.name,
      subjectCode: classSubject.subject.code,
      isCompulsory: classSubject.isCompulsory,
      resultFound: Boolean(result),
      resultStatus: result?.status ?? null,
    };
  });

  const publishedSubjectResults = allSubjectResults.filter(
    (result) => result.status === "PUBLISHED",
  ).length;
  const blockingSubjects = subjectDiagnostics.filter((subject) =>
    termIsPublished
      ? !subject.resultFound || subject.resultStatus !== "PUBLISHED"
      : !subject.resultFound,
  );
  const availableSubjectCount = termIsPublished
    ? publishedSubjectResults
    : allSubjectResults.length;

  if (availableSubjectCount >= termResult.totalSubjects) return;

  const studentName = [
    termResult.student.firstName,
    termResult.student.middleName,
    termResult.student.lastName,
  ].filter(Boolean).join(" ");
  const missingCalculationCount = blockingSubjects.filter(
    (subject) => !subject.resultFound,
  ).length;
  const diagnosticCode = termIsPublished
    ? "SUBJECT_RESULTS_NOT_PUBLISHED"
    : "SUBJECT_RESULTS_INCOMPLETE";
  const details = {
    reason: diagnosticCode,
    student: {
      admissionNumber: termResult.student.admissionNumber,
      name: studentName,
    },
    academicPeriod: {
      academicSessionId: context.academicSessionId,
      academicSessionName: termResult.academicSession.name,
      termId: context.termId,
      termName: termResult.term.name,
    },
    enrolment: {
      class: termResult.academicClass,
      section: termResult.section,
      program: termResult.program,
    },
    subjectProgress: {
      assignedSubjects: classSubjects.length,
      recordedSubjects: termResult.totalSubjects,
      calculatedSubjectResults: allSubjectResults.length,
      publishedSubjectResults,
      compulsorySubjects: classSubjects.filter((item) => item.isCompulsory).length,
      blockingSubjects,
      unpublishedSubjects: termIsPublished ? blockingSubjects : [],
      missingCalculatedSubjects: termIsPublished ? [] : blockingSubjects,
      subjects: subjectDiagnostics,
      missingCompulsorySubjects: subjectDiagnostics
        .filter((subject) => subject.isCompulsory && !subject.resultFound)
        .map((subject) => ({
          classSubjectId: subject.classSubjectId,
          subjectId: subject.subjectId,
          subjectName: subject.subjectName,
          subjectCode: subject.subjectCode,
        })),
    },
    nextActions: [
      ...(missingCalculationCount > 0
        ? [
            "Open Result Entry for the subjects marked No calculated result, complete their component scores, and calculate those subject results.",
          ]
        : []),
      ...(termIsPublished && blockingSubjects.some((subject) => subject.resultFound)
        ? [
            "Open Results → Result Publication and locate the listed calculated subject results that are still in DRAFT or another non-published state.",
            "Submit the relevant subject publication batch, approve it, and publish it.",
          ]
        : []),
      ...(termIsPublished
        ? [
            "Run the report-card preview again after every blocking subject has a PUBLISHED result.",
          ]
        : [
            "Recalculate the overall term result after all required subject results have been calculated.",
          ]),
    ],
  };

  console.warn("[REPORT_CARDS][SUBJECT_PUBLICATION_DIAGNOSTIC]", details);

  const errorMessage = termIsPublished
    ? `This report card is not available yet. ${publishedSubjectResults} of ${termResult.totalSubjects} required subject results have been published. Publish the subject results listed below before generating or downloading the report card.`
    : `This teacher preview is incomplete. ${allSubjectResults.length} of ${termResult.totalSubjects} required subject results have been calculated. Complete the subjects listed below before reviewing the report card.`;

  throw new ReportCardsRepositoryError(
    errorMessage,
    409,
    diagnosticCode,
    details,
  );
}

async function loadEnrollmentProgram(
  db: Db,
  schoolId: string,
  studentId: string,
  context: AcademicContext,
  classId: string,
): Promise<string | null> {
  const exact = await db.enrollment.findFirst({
    where: {
      studentId,
      academicSessionId: context.academicSessionId,
      termId: context.termId,
      classId,
      isDeleted: false,
      student: { is: { schoolId, isDeleted: false } },
    },
    select: { programId: true },
  });
  if (exact) return exact.programId;

  const sessionWide = await db.enrollment.findFirst({
    where: {
      studentId,
      academicSessionId: context.academicSessionId,
      termId: null,
      classId,
      isDeleted: false,
      student: { is: { schoolId, isDeleted: false } },
    },
    select: { programId: true },
  });
  return sessionWide?.programId ?? null;
}

/**
 * Builds a useful explanation when a student has no TermResult for the
 * selected academic period. Keep this helper above loadStudentReportCardRecord.
 */
async function diagnoseMissingTermResult(
  db: Db,
  scope: VerifiedAcademicScope,
  context: AcademicContext,
  studentId: string,
) {
  const campusSessionFilter = scope.campusId
    ? {
        academicSession: {
          is: {
            OR: [{ campusId: scope.campusId }, { campusId: null }],
          },
        },
      }
    : {};

  const student = await db.student.findFirst({
    where: {
      id: studentId,
      schoolId: scope.schoolId,
      isDeleted: false,
    },
    select: {
      id: true,
      admissionNumber: true,
      firstName: true,
      middleName: true,
      lastName: true,
    },
  });

  if (!student) {
    const details = {
      reason: "STUDENT_NOT_FOUND_IN_SCHOOL",
      studentId,
      academicSessionId: context.academicSessionId,
      termId: context.termId,
      campusId: scope.campusId ?? null,
      nextActions: [
        "Confirm that the selected student belongs to the authenticated school.",
        "Refresh the student list after confirming the school and academic context.",
      ],
    };

    console.warn("[REPORT_CARDS][TERM_RESULT_DIAGNOSTIC]", details);
    return {
      code: "STUDENT_NOT_FOUND_IN_SCHOOL",
      statusCode: 404,
      message: "The selected student could not be found in this school.",
      details,
    };
  }

  // Prefer a term-specific enrolment; use a session-wide enrolment only when
  // there is no placement for the selected term.
  const enrollments = await db.enrollment.findMany({
    where: {
      studentId,
      academicSessionId: context.academicSessionId,
      isDeleted: false,
      OR: [{ termId: context.termId }, { termId: null }],
      student: {
        is: {
          schoolId: scope.schoolId,
          isDeleted: false,
        },
      },
      ...campusSessionFilter,
    },
    select: {
      id: true,
      termId: true,
      classId: true,
      sectionId: true,
      programId: true,
      class: { select: { id: true, name: true, code: true } },
      section: { select: { id: true, name: true, code: true } },
      program: { select: { id: true, name: true, code: true } },
    },
    orderBy: [{ termId: "desc" }],
  });

  const enrollment =
    enrollments.find((item) => item.termId === context.termId) ??
    enrollments.find((item) => item.termId === null) ??
    null;

  const studentLabel = [
    student.firstName,
    student.middleName,
    student.lastName,
  ].filter(Boolean).join(" ");

  if (!enrollment) {
    const details = {
      reason: "NO_ENROLMENT_FOR_SELECTED_PERIOD",
      student: {
        id: student.id,
        admissionNumber: student.admissionNumber,
        name: studentLabel,
      },
      academicPeriod: {
        academicSessionId: context.academicSessionId,
        termId: context.termId,
        campusId: scope.campusId ?? null,
      },
      enrolment: null,
      subjectProgress: null,
      nextActions: [
        "Open Student Enrolment and confirm that this student is enrolled in a class and section for the selected academic session.",
        "Confirm that the enrolment is attached either to the selected term or to the whole academic session.",
        "After correcting the enrolment, return to Calculations & Rankings and calculate the class term results.",
      ],
    };

    console.warn("[REPORT_CARDS][TERM_RESULT_DIAGNOSTIC]", details);
    return {
      code: "NO_ENROLMENT_FOR_SELECTED_PERIOD",
      statusCode: 409,
      message:
        "This student has no enrolment for the selected academic session and term. Check the student's class and section enrolment before calculating overall term results.",
      details,
    };
  }

  const classSubjects = await db.classSubject.findMany({
    where: {
      schoolId: scope.schoolId,
      classId: enrollment.classId,
      isDeleted: false,
      isActive: true,
      subject: {
        is: {
          schoolId: scope.schoolId,
          isDeleted: false,
          isActive: true,
        },
      },
      ...(enrollment.programId
        ? { OR: [{ programId: null }, { programId: enrollment.programId }] }
        : { programId: null }),
    },
    select: {
      id: true,
      programId: true,
      isCompulsory: true,
      subject: { select: { id: true, name: true, code: true } },
    },
    orderBy: [{ subject: { name: "asc" } }, { id: "asc" }],
  });

  const classSubjectIds = classSubjects.map((item) => item.id);
  const subjectResults = classSubjectIds.length
    ? await db.subjectResult.findMany({
        where: {
          schoolId: scope.schoolId,
          studentId,
          academicSessionId: context.academicSessionId,
          termId: context.termId!,
          classSubjectId: { in: classSubjectIds },
          isDeleted: false,
        },
        select: {
          id: true,
          classSubjectId: true,
          status: true,
        },
      })
    : [];

  const resultByClassSubject = new Map(
    subjectResults.map((item) => [item.classSubjectId, item]),
  );

  const subjects = classSubjects.map((classSubject) => {
    const result = resultByClassSubject.get(classSubject.id);
    return {
      classSubjectId: classSubject.id,
      subjectId: classSubject.subject.id,
      subjectName: classSubject.subject.name,
      subjectCode: classSubject.subject.code,
      isCompulsory: classSubject.isCompulsory,
      resultFound: Boolean(result),
      resultStatus: result?.status ?? null,
      subjectResultId: result?.id ?? null,
    };
  });

  const missingCompulsorySubjects = subjects
    .filter((item) => item.isCompulsory && !item.resultFound)
    .map((item) => ({
      classSubjectId: item.classSubjectId,
      subjectId: item.subjectId,
      subjectName: item.subjectName,
      subjectCode: item.subjectCode,
    }));

  const deletedTermResult = await db.termResult.findFirst({
    where: {
      schoolId: scope.schoolId,
      studentId,
      academicSessionId: context.academicSessionId,
      termId: context.termId!,
      isDeleted: true,
      student: { is: { schoolId: scope.schoolId, isDeleted: false } },
      ...campusSessionFilter,
    },
    select: { id: true, status: true, updatedAt: true },
  });

  const reason =
    classSubjects.length === 0
      ? "NO_ACTIVE_CLASS_SUBJECTS"
      : missingCompulsorySubjects.length > 0
        ? "MISSING_COMPULSORY_SUBJECT_RESULTS"
        : subjectResults.length === 0
          ? "NO_SUBJECT_RESULTS"
          : "OVERALL_TERM_CALCULATION_NOT_RUN";

  const nextActions =
    reason === "NO_ACTIVE_CLASS_SUBJECTS"
      ? [
          "Open Class Subjects and assign active subjects to this class and the student's programme.",
          "Confirm that the compulsory subject assignments are active and not deleted.",
          "Return to Result Entry, complete and calculate the subject results, then calculate the overall class term results.",
        ]
      : reason === "MISSING_COMPULSORY_SUBJECT_RESULTS"
        ? [
            "Open Result Entry and select the class, section and each missing compulsory subject listed in this diagnostic.",
            "Complete the required component scores and calculate each missing subject result.",
            "After all compulsory subjects have calculated results, open Calculations & Rankings and calculate Overall Term Results for the class.",
          ]
        : reason === "NO_SUBJECT_RESULTS"
          ? [
              "Open Result Entry and confirm that scores were saved for this student in the selected session and term.",
              "Calculate the subject results for the student's assigned class subjects.",
              "Then calculate Overall Term Results for the class.",
            ]
          : [
              "The student's compulsory subject results exist, but no overall TermResult row was created.",
              "Open Calculations & Rankings, select Overall Term Results, choose the student's class and the same academic session and term, and run the calculation.",
              "Review the calculation response for incomplete students before submitting the TERM publication batch.",
            ];

  const details = {
    reason,
    student: {
      id: student.id,
      admissionNumber: student.admissionNumber,
      name: studentLabel,
    },
    academicPeriod: {
      academicSessionId: context.academicSessionId,
      termId: context.termId,
      campusId: scope.campusId ?? null,
    },
    enrolment: {
      id: enrollment.id,
      scope: enrollment.termId === context.termId ? "TERM" : "SESSION",
      class: enrollment.class,
      section: enrollment.section,
      program: enrollment.program,
    },
    subjectProgress: {
      assignedSubjects: classSubjects.length,
      compulsorySubjects: classSubjects.filter((item) => item.isCompulsory).length,
      calculatedSubjectResults: subjectResults.length,
      missingCompulsorySubjects,
      subjects,
    },
    deletedTermResult: deletedTermResult
      ? {
          id: deletedTermResult.id,
          status: deletedTermResult.status,
          updatedAt: deletedTermResult.updatedAt.toISOString(),
        }
      : null,
    nextActions,
  };

  console.warn("[REPORT_CARDS][TERM_RESULT_DIAGNOSTIC]", details);

  const message =
    reason === "NO_ACTIVE_CLASS_SUBJECTS"
      ? "No active subjects are assigned to this student's class and programme. Assign the class subjects before calculating the overall term result."
      : reason === "MISSING_COMPULSORY_SUBJECT_RESULTS"
        ? `The overall term result has not been calculated because ${missingCompulsorySubjects.length} compulsory subject calculation(s) are missing for this student. Check the diagnostic details for the exact subjects.`
        : reason === "NO_SUBJECT_RESULTS"
          ? "No subject results exist for this student in the selected academic session and term. Complete Result Entry and calculate the subject results first."
          : "The student's subject results exist, but the overall term calculation has not created a TermResult for this student. Run Overall Term Results calculation for the student's class.";

  return {
    code: reason,
    statusCode: 409,
    message,
    details,
  };
}

async function loadStudentReportCardRecord(
  db: Db,
  scope: VerifiedAcademicScope,
  context: AcademicContext,
  studentId: string,
  audience: ReportCardAudience = "STAFF",
): Promise<TermResultRecord> {
  // Keep school, period, student and campus isolation identical for both
  // published reports and staff-only previews.
  const baseWhere = {
    schoolId: scope.schoolId,
    studentId,
    academicSessionId: context.academicSessionId,
    termId: context.termId!,
    isDeleted: false,
    student: { is: { schoolId: scope.schoolId, isDeleted: false } },
    ...(scope.campusId
      ? {
          academicSession: {
            is: {
              OR: [{ campusId: scope.campusId }, { campusId: null }],
            },
          },
        }
      : {}),
  } satisfies Prisma.TermResultWhereInput;

  // A published result is returned normally. This remains the only state that
  // should be exposed by student/guardian-facing result APIs.
  const publishedTermResult = await db.termResult.findFirst({
    where: { ...baseWhere, status: "PUBLISHED" },
    include: termResultInclude,
  });

  if (publishedTermResult) {
    return publishedTermResult;
  }

  // Parent/student endpoints must never receive a draft result. Staff may
  // preview a fully calculated draft without an intermediate subject approval.
  if (audience !== "STAFF") {
    throw new ReportCardsRepositoryError(
      "This student's result has not been officially published yet.",
      404,
    );
  }

  const draftTermResult = await db.termResult.findFirst({
    where: { ...baseWhere, status: "DRAFT" },
    include: termResultInclude,
  });

  if (!draftTermResult) {
    const diagnostic = await diagnoseMissingTermResult(db, scope, context, studentId);
    throw new ReportCardsRepositoryError(
      diagnostic.message,
      diagnostic.statusCode,
      diagnostic.code,
      diagnostic.details,
    );
  }

  return draftTermResult;
}

async function loadSubjectsForStudents(
  db: Db,
  scope: VerifiedAcademicScope,
  context: AcademicContext,
  termResults: TermResultRecord[],
): Promise<SubjectResultRecord[]> {
  const studentIds = termResults.map((item) => item.studentId);
  if (!studentIds.length) return [];
  return db.subjectResult.findMany({
    where: {
      schoolId: scope.schoolId,
      studentId: { in: studentIds },
      academicSessionId: context.academicSessionId,
      termId: context.termId!,
      // Teacher previews may contain draft subject results after the TERM
      // batch is approved. Published TERM results still expose only published
      // subject rows to student-facing report-card views.
      status: termResults.some((item) => item.status === "DRAFT")
        ? { in: ["DRAFT", "PUBLISHED"] }
        : "PUBLISHED",
      isDeleted: false,
      classSubject: {
        is: {
          classId: termResults[0]!.classId,
          isDeleted: false,
        },
      },
    },
    include: subjectResultInclude,
  });
}

async function loadComponentScores(
  db: Db,
  scope: VerifiedAcademicScope,
  context: AcademicContext,
  subjectResults: SubjectResultRecord[],
): Promise<ComponentScoreRecord[]> {
  if (!subjectResults.length) return [];
  return db.subjectComponentScore.findMany({
    where: {
      schoolId: scope.schoolId,
      studentId: { in: [...new Set(subjectResults.map((item) => item.studentId))] },
      academicSessionId: context.academicSessionId,
      termId: context.termId!,
      classSubjectId: { in: [...new Set(subjectResults.map((item) => item.classSubjectId))] },
      isDeleted: false,
    },
    select: componentScoreSelect,
  });
}

async function loadAttendanceForStudents(
  db: Db,
  scope: VerifiedAcademicScope,
  context: AcademicContext,
  termResults: TermResultRecord[],
): Promise<Map<string, ReportCardAttendance>> {
  const studentIds = termResults.map((item) => item.studentId);
  if (!studentIds.length) return new Map();
  const records = await db.attendanceRecord.findMany({
    where: {
      studentId: { in: studentIds },
      isDeleted: false,
      session: {
        is: {
          schoolId: scope.schoolId,
          academicSessionId: context.academicSessionId,
          classId: termResults[0]!.classId,
          isDeleted: false,
          OR: [{ termId: context.termId }, { termId: null }],
        },
      },
    },
    select: { studentId: true, status: true },
  });
  const byStudent = new Map<string, Array<{ status: string }>>();
  for (const record of records) {
    const list = byStudent.get(record.studentId) ?? [];
    list.push({ status: record.status });
    byStudent.set(record.studentId, list);
  }
  return new Map(
    studentIds.map((id) => [id, attendanceSummary(byStudent.get(id) ?? [])]),
  );
}

async function loadDetailsForStudents(
  db: Db,
  scope: VerifiedAcademicScope,
  context: AcademicContext,
  termResults: TermResultRecord[],
): Promise<Map<string, ReportCardDetails | null>> {
  const studentIds = termResults.map((item) => item.studentId);
  if (!studentIds.length) return new Map();
  const records = await db.termReportCardDetails.findMany({
    where: {
      schoolId: scope.schoolId,
      studentId: { in: studentIds },
      academicSessionId: context.academicSessionId,
      termId: context.termId!,
      isDeleted: false,
    },
    select: {
      studentId: true,
      status: true,
      teacherRemark: true,
      principalRemark: true,
      affectiveRatings: true,
      psychomotorRatings: true,
      nextTermBegins: true,
      finalizedAt: true,
    },
  });
  const byStudent = new Map(records.map((record) => [record.studentId, toDetails(record)]));
  return new Map(studentIds.map((id) => [id, byStudent.get(id) ?? null]));
}

function buildReportCard(
  school: SchoolRecord,
  context: AcademicContext,
  termResult: TermResultRecord,
  subjectResults: SubjectResultRecord[],
  componentScores: ComponentScoreRecord[],
  attendance: ReportCardAttendance,
  details: ReportCardDetails | null,
  enrollmentProgramId: string | null,
  fallbackProgram: { id: string; name: string; code: string } | null = null,
  visibility: ReportCardVisibility = { ...DEFAULT_REPORT_CARD_VISIBILITY },
  positions: { classPosition: number | null; sectionPosition: number | null } = {
    classPosition: termResult.position,
    sectionPosition: termResult.position,
  },
): StudentReportCard {
  const programId = effectiveProgramId(termResult, enrollmentProgramId, subjectResults);
  const subjects = mapSubjects(termResult, subjectResults, componentScores, programId);
  return {
    school: mapSchool(school),
    academicSession: termResult.academicSession,
    term: termResult.term,
    student: termResult.student,
    class: termResult.academicClass,
    section: termResult.section,
    program: termResult.program ?? fallbackProgram,
    overall: {
      totalScore: numeric(termResult.totalScore),
      averageScore: numeric(termResult.averageScore),
      totalSubjects: termResult.totalSubjects,
      passedSubjects: termResult.passedSubjects,
      failedSubjects: termResult.failedSubjects,
      grade: termResult.grade,
      remark: termResult.remark,
      isPassing: gradePassing(termResult.grade, termResult.gradingConfiguration),
      position: termResult.position,
      classPosition: positions.classPosition,
      sectionPosition: positions.sectionPosition,
      publishedAt: termResult.publishedAt,
    },
    subjects,
    attendance,
    details,
    visibility,
    isDraftPreview: termResult.status === "DRAFT",
    generatedAt: new Date(),
  };
}

export async function getStudentReportCardRepository(
  scope: VerifiedAcademicScope,
  context: AcademicContext,
  studentId: string,
  audience: ReportCardAudience = "STAFF",
): Promise<StudentReportCard> {
  const termResult = await loadStudentReportCardRecord(prisma, scope, context, studentId, audience);
  const school = await loadSchool(prisma, scope.schoolId);
  const [enrollmentProgramId, subjectResults] = await Promise.all([
    loadEnrollmentProgram(prisma, scope.schoolId, studentId, context, termResult.classId),
    loadSubjectsForStudents(prisma, scope, context, [termResult]),
  ]);

  // Fail with a structured, subject-by-subject explanation rather than the
  // former generic "published subject results available" count.
  await assertReportCardSubjectsComplete(
    prisma,
    scope,
    context,
    termResult,
    enrollmentProgramId,
  );

  const effectiveProgram = effectiveProgramId(termResult, enrollmentProgramId, subjectResults);
  const [componentScores, attendanceMap, detailsMap, visibility, positions] = await Promise.all([
    loadComponentScores(prisma, scope, context, subjectResults),
    loadAttendanceForStudents(prisma, scope, context, [termResult]),
    loadDetailsForStudents(prisma, scope, context, [termResult]),
    loadPublicationVisibility(prisma, scope, context, termResult),
    loadOverallPositions(prisma, scope, context, termResult, effectiveProgram),
  ]);
  const fallbackProgram = !termResult.program && effectiveProgram
    ? await prisma.program.findFirst({
        where: { id: effectiveProgram, schoolId: scope.schoolId, isDeleted: false },
        select: { id: true, name: true, code: true },
      })
    : null;
  return buildReportCard(
    school,
    context,
    termResult,
    subjectResults,
    componentScores,
    attendanceMap.get(studentId) ?? attendanceSummary([]),
    detailsMap.get(studentId) ?? null,
    enrollmentProgramId,
    fallbackProgram,
    visibility,
    positions,
  );
}

export async function getClassReportCardsRepository(
  scope: VerifiedAcademicScope,
  context: AcademicContext,
  input: ClassReportExportQueryInput & { classId: string },
): Promise<ReportCardExportResult> {
  const termResults = await prisma.termResult.findMany({
    where: {
      schoolId: scope.schoolId,
      academicSessionId: context.academicSessionId,
      termId: context.termId!,
      classId: input.classId,
      ...(input.sectionId ? { sectionId: input.sectionId } : {}),
      ...(input.programId ? { OR: [{ programId: input.programId }, { programId: null }] } : {}),
      status: "PUBLISHED",
      isDeleted: false,
      ...(scope.campusId
        ? { academicSession: { is: { OR: [{ campusId: scope.campusId }, { campusId: null }] } } }
        : {}),
    },
    include: termResultInclude,
    orderBy: [
      { section: { name: "asc" } },
      { student: { lastName: "asc" } },
      { student: { firstName: "asc" } },
      { student: { admissionNumber: "asc" } },
    ],
  });
  if (!termResults.length) {
    throw new ReportCardsRepositoryError(
      "No published term results were found for the selected class and academic period.",
      404,
    );
  }

  const school = await loadSchool(prisma, scope.schoolId);
  const [subjectResults, attendanceMap, detailsMap, visibility] = await Promise.all([
    loadSubjectsForStudents(prisma, scope, context, termResults),
    loadAttendanceForStudents(prisma, scope, context, termResults),
    loadDetailsForStudents(prisma, scope, context, termResults),
    loadPublicationVisibility(prisma, scope, context, termResults[0]!),
  ]);
  const componentScores = await loadComponentScores(prisma, scope, context, subjectResults);

  const enrollmentRows = await prisma.enrollment.findMany({
    where: {
      studentId: { in: termResults.map((item) => item.studentId) },
      academicSessionId: context.academicSessionId,
      classId: input.classId,
      isDeleted: false,
      student: { is: { schoolId: scope.schoolId, isDeleted: false } },
      OR: [{ termId: context.termId }, { termId: null }],
    },
    select: { studentId: true, termId: true, programId: true, classId: true },
  });
  const programByStudent = new Map<string, string | null>();
  const exactEnrollmentStudentIds = new Set<string>();
  // Prefer term-specific placement; use the session-wide enrollment only when
  // no term-specific placement exists for that student.
  for (const row of enrollmentRows) {
    if (row.termId === context.termId) {
      programByStudent.set(row.studentId, row.programId);
      exactEnrollmentStudentIds.add(row.studentId);
    } else if (!exactEnrollmentStudentIds.has(row.studentId) && !programByStudent.has(row.studentId)) {
      programByStudent.set(row.studentId, row.programId);
    }
  }

  const effectiveProgramByStudent = new Map<string, string | null>();
  for (const termResult of termResults) {
    const studentSubjects = subjectResults.filter((item) => item.studentId === termResult.studentId);
    const effectiveProgram = effectiveProgramId(
      termResult,
      programByStudent.get(termResult.studentId) ?? null,
      studentSubjects,
    );
    if (input.programId && effectiveProgram !== input.programId) continue;
    effectiveProgramByStudent.set(termResult.studentId, effectiveProgram);
  }
  // Apply the same subject-publication diagnostics to class-wide report exports.
  // This prevents bulk PDF/XLSX generation from returning only a generic count error.
  for (const termResult of termResults) {
    if (!effectiveProgramByStudent.has(termResult.studentId)) continue;
    await assertReportCardSubjectsComplete(
      prisma,
      scope,
      context,
      termResult,
      effectiveProgramByStudent.get(termResult.studentId) ?? null,
    );
  }

  const fallbackProgramIds = [...new Set(
    [...effectiveProgramByStudent.entries()]
      .filter(([studentId, programId]) => {
        const record = termResults.find((item) => item.studentId === studentId);
        return Boolean(programId && !record?.program);
      })
      .map(([, programId]) => programId!),
  )];
  const fallbackPrograms = fallbackProgramIds.length
    ? await prisma.program.findMany({
        where: { schoolId: scope.schoolId, id: { in: fallbackProgramIds }, isDeleted: false },
        select: { id: true, name: true, code: true },
      })
    : [];
  const fallbackProgramById = new Map(fallbackPrograms.map((program) => [program.id, program]));

  const positionPeers = termResults.map((termResult) => ({
    id: termResult.id,
    averageScore: termResult.averageScore,
    sectionId: termResult.sectionId,
    programId: effectiveProgramByStudent.get(termResult.studentId) ?? null,
  }));

  const reports = termResults
    .filter((termResult) => effectiveProgramByStudent.has(termResult.studentId))
    .map((termResult) => {
      const studentSubjects = subjectResults.filter((item) => item.studentId === termResult.studentId);
      const studentScores = componentScores.filter((item) => item.studentId === termResult.studentId);
      const programId = effectiveProgramByStudent.get(termResult.studentId) ?? null;
      return buildReportCard(
        school,
        context,
        termResult,
        studentSubjects,
        studentScores,
        attendanceMap.get(termResult.studentId) ?? attendanceSummary([]),
        detailsMap.get(termResult.studentId) ?? null,
        programId,
        programId ? fallbackProgramById.get(programId) ?? null : null,
        visibility,
        {
          classPosition: competitionPosition(
            positionPeers.filter((peer) => peer.programId === programId),
            termResult.id,
          ),
          sectionPosition: termResult.sectionId
            ? competitionPosition(
                positionPeers.filter((peer) => peer.programId === programId && peer.sectionId === termResult.sectionId),
                termResult.id,
              )
            : null,
        },
      );
    });

  if (!reports.length) {
    throw new ReportCardsRepositoryError("No published report cards match the selected class filters.", 404);
  }

  return {
    academicSession: termResults[0]!.academicSession,
    term: termResults[0]!.term,
    class: termResults[0]!.academicClass,
    reports,
  };
}

export async function saveReportCardDetailsRepository(
  scope: VerifiedAcademicScope,
  context: AcademicContext,
  studentId: string,
  actorUserId: string,
  input: UpdateReportCardDetailsInput,
): Promise<{ id: string; status: "DRAFT" | "FINALIZED"; updatedAt: Date }> {
  return prisma.$transaction(async (tx) => {
    const termResult = await tx.termResult.findFirst({
      where: {
        schoolId: scope.schoolId,
        studentId,
        academicSessionId: context.academicSessionId,
        termId: context.termId!,
        isDeleted: false,
      },
      select: { id: true, classId: true, sectionId: true, status: true },
    });
    if (!termResult) {
      throw new ReportCardsRepositoryError(
        "Calculate the student's term result before adding report-card remarks or ratings.",
        409,
      );
    }
    const existing = await tx.termReportCardDetails.findFirst({
      where: {
        schoolId: scope.schoolId,
        studentId,
        academicSessionId: context.academicSessionId,
        termId: context.termId!,
        isDeleted: false,
      },
      select: { id: true, status: true },
    });
    if (existing?.status === "FINALIZED") {
      throw new ReportCardsRepositoryError(
        "Finalized report-card details are locked. Use the approved correction process to change them.",
        409,
      );
    }

    const data: Prisma.TermReportCardDetailsUncheckedCreateInput = {
      schoolId: scope.schoolId,
      studentId,
      academicSessionId: context.academicSessionId,
      termId: context.termId!,
      classId: termResult.classId,
      sectionId: termResult.sectionId,
      updatedById: actorUserId,
      ...(input.teacherRemark !== undefined
        ? { teacherRemark: input.teacherRemark, teacherRemarkById: actorUserId }
        : {}),
      ...(input.principalRemark !== undefined
        ? { principalRemark: input.principalRemark, principalRemarkById: actorUserId }
        : {}),
      ...(input.affectiveRatings !== undefined
        ? { affectiveRatings: input.affectiveRatings === null ? Prisma.DbNull : input.affectiveRatings as Prisma.InputJsonValue }
        : {}),
      ...(input.psychomotorRatings !== undefined
        ? { psychomotorRatings: input.psychomotorRatings === null ? Prisma.DbNull : input.psychomotorRatings as Prisma.InputJsonValue }
        : {}),
      ...(input.affectiveRatings !== undefined || input.psychomotorRatings !== undefined
        ? { ratingsUpdatedById: actorUserId }
        : {}),
      ...(input.nextTermBegins !== undefined
        ? { nextTermBegins: input.nextTermBegins ? new Date(input.nextTermBegins) : null }
        : {}),
    };

    const saved = existing
      ? await tx.termReportCardDetails.update({
          where: { id: existing.id },
          data: {
            ...data,
            updatedById: actorUserId,
          },
          select: { id: true, status: true, updatedAt: true },
        })
      : await tx.termReportCardDetails.create({
          data: { ...data, createdById: actorUserId },
          select: { id: true, status: true, updatedAt: true },
        });

    return saved;
  });
}

export async function finalizeReportCardDetailsRepository(
  scope: VerifiedAcademicScope,
  context: AcademicContext,
  studentId: string,
  actorUserId: string,
): Promise<{ id: string; status: "FINALIZED"; finalizedAt: Date }> {
  return prisma.$transaction(async (tx) => {
    const termResult = await tx.termResult.findFirst({
      where: {
        schoolId: scope.schoolId,
        studentId,
        academicSessionId: context.academicSessionId,
        termId: context.termId!,
        isDeleted: false,
      },
      select: { id: true, status: true, classId: true, totalSubjects: true, programId: true },
    });
    if (!termResult) {
      throw new ReportCardsRepositoryError(
        "Calculate the student's term result before finalizing report-card details.",
        409,
      );
    }

    let programmeId = termResult.programId;
    if (!programmeId) {
      const termEnrollment = await tx.enrollment.findFirst({
        where: {
          studentId,
          academicSessionId: context.academicSessionId,
          termId: context.termId,
          classId: termResult.classId,
          isDeleted: false,
          student: { is: { schoolId: scope.schoolId, isDeleted: false } },
        },
        select: { programId: true },
      });
      const sessionEnrollment = termEnrollment
        ? null
        : await tx.enrollment.findFirst({
            where: {
              studentId,
              academicSessionId: context.academicSessionId,
              termId: null,
              classId: termResult.classId,
              isDeleted: false,
              student: { is: { schoolId: scope.schoolId, isDeleted: false } },
            },
            select: { programId: true },
          });
      programmeId = termEnrollment?.programId ?? sessionEnrollment?.programId ?? null;
    }
    const publishedSubjectCount = await tx.subjectResult.count({
      where: {
        schoolId: scope.schoolId,
        studentId,
        academicSessionId: context.academicSessionId,
        termId: context.termId!,
        status: "PUBLISHED",
        isDeleted: false,
        classSubject: {
          is: {
            classId: termResult.classId,
            isDeleted: false,
            ...(programmeId ? { OR: [{ programId: null }, { programId: programmeId }] } : { programId: null }),
          },
        },
      },
    });
    if (publishedSubjectCount !== termResult.totalSubjects) {
      throw new ReportCardsRepositoryError(
        "All subject results must be published before report-card details can be finalized.",
        409,
      );
    }

    const details = await tx.termReportCardDetails.findFirst({
      where: {
        schoolId: scope.schoolId,
        studentId,
        academicSessionId: context.academicSessionId,
        termId: context.termId!,
        isDeleted: false,
      },
      select: { id: true, status: true, teacherRemark: true },
    });
    if (!details) {
      throw new ReportCardsRepositoryError("Save report-card remarks and ratings before finalizing.", 409);
    }
    if (details.status === "FINALIZED") {
      throw new ReportCardsRepositoryError("Report-card details are already finalized.", 409);
    }
    if (!details.teacherRemark?.trim()) {
      throw new ReportCardsRepositoryError(
        "A class-teacher remark is required before finalizing report-card details.",
        409,
      );
    }

    const finalizedAt = new Date();
    const saved = await tx.termReportCardDetails.update({
      where: { id: details.id },
      data: {
        status: "FINALIZED",
        finalizedAt,
        finalizedById: actorUserId,
        updatedById: actorUserId,
      },
      select: { id: true, status: true, finalizedAt: true },
    });
    return {
      id: saved.id,
      status: "FINALIZED",
      finalizedAt: saved.finalizedAt ?? finalizedAt,
    };
  });
}
