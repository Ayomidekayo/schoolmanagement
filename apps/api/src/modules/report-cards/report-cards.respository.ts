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
} from "./report-cards.types.js";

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
    },
  },
  academicSession: { select: { id: true, name: true } },
  term: { select: { id: true, name: true, sequence: true } },
  academicClass: { select: { id: true, name: true, code: true } },
  section: { select: { id: true, name: true, code: true } },
  program: { select: { id: true, name: true, code: true } },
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
  constructor(message: string, public readonly statusCode = 400) {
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
    teacherRemark: record.status === "FINALIZED" ? record.teacherRemark : null,
    principalRemark: record.status === "FINALIZED" ? record.principalRemark : null,
    affectiveRatings: record.status === "FINALIZED" ? toRatings(record.affectiveRatings) : null,
    psychomotorRatings: record.status === "FINALIZED" ? toRatings(record.psychomotorRatings) : null,
    nextTermBegins: record.status === "FINALIZED" ? record.nextTermBegins : null,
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
      `The report card for ${termResult.student.admissionNumber} is incomplete: ${termResult.totalSubjects} subjects are recorded in the term result, but ${relevant.length} published subject results are available. Publish the missing subject results before downloading the report card.`,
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

async function loadStudentReportCardRecord(
  db: Db,
  scope: VerifiedAcademicScope,
  context: AcademicContext,
  studentId: string,
): Promise<TermResultRecord> {
  const termResult = await db.termResult.findFirst({
    where: {
      schoolId: scope.schoolId,
      studentId,
      academicSessionId: context.academicSessionId,
      termId: context.termId!,
      status: "PUBLISHED",
      isDeleted: false,
      student: { is: { schoolId: scope.schoolId, isDeleted: false } },
      ...(scope.campusId
        ? { academicSession: { is: { OR: [{ campusId: scope.campusId }, { campusId: null }] } } }
        : {}),
    },
    include: termResultInclude,
  });
  if (!termResult) {
    throw new ReportCardsRepositoryError(
      "No published term result exists for this student in the selected academic period.",
      404,
    );
  }
  return termResult;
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
      status: "PUBLISHED",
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
      position: termResult.position,
      publishedAt: termResult.publishedAt,
    },
    subjects,
    attendance,
    details,
    generatedAt: new Date(),
  };
}

export async function getStudentReportCardRepository(
  scope: VerifiedAcademicScope,
  context: AcademicContext,
  studentId: string,
): Promise<StudentReportCard> {
  const termResult = await loadStudentReportCardRecord(prisma, scope, context, studentId);
  const school = await loadSchool(prisma, scope.schoolId);
  const [enrollmentProgramId, subjectResults] = await Promise.all([
    loadEnrollmentProgram(prisma, scope.schoolId, studentId, context, termResult.classId),
    loadSubjectsForStudents(prisma, scope, context, [termResult]),
  ]);
  const [componentScores, attendanceMap, detailsMap] = await Promise.all([
    loadComponentScores(prisma, scope, context, subjectResults),
    loadAttendanceForStudents(prisma, scope, context, [termResult]),
    loadDetailsForStudents(prisma, scope, context, [termResult]),
  ]);
  const effectiveProgram = effectiveProgramId(termResult, enrollmentProgramId, subjectResults);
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
  const [subjectResults, attendanceMap, detailsMap] = await Promise.all([
    loadSubjectsForStudents(prisma, scope, context, termResults),
    loadAttendanceForStudents(prisma, scope, context, termResults),
    loadDetailsForStudents(prisma, scope, context, termResults),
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
      select: { id: true, classId: true, sectionId: true },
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
    if (!termResult || termResult.status !== "PUBLISHED") {
      throw new ReportCardsRepositoryError(
        "The overall term result must be published before report-card details can be finalized.",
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
