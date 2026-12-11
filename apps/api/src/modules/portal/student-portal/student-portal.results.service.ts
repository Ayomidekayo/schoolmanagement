import * as repository from "./student-portal-results.repository.js";

export class StudentPortalResultsError extends Error {
  constructor(message: string, public readonly statusCode = 400) {
    super(message);
    this.name = "StudentPortalResultsError";
  }
}

type SubjectResultRecord = Awaited<
  ReturnType<typeof repository.findPublishedResultsForStudent>
>["subjectResults"][number];
type TermResultRecord = Awaited<
  ReturnType<typeof repository.findPublishedResultsForStudent>
>["termResults"][number];

type PeriodRecord = {
  id: string;
  academicSession: SubjectResultRecord["academicSession"] | TermResultRecord["academicSession"];
  term: SubjectResultRecord["term"] | TermResultRecord["term"];
  isCurrent: boolean;
  latestPublishedAt: string | null;
  termResult: null | {
    id: string;
    totalScore: number;
    averageScore: number;
    totalSubjects: number;
    passedSubjects: number;
    failedSubjects: number;
    grade: string;
    remark: string;
    position: number | null;
    publishedAt: string | null;
    class: TermResultRecord["academicClass"];
    section: TermResultRecord["section"];
  };
  subjects: Array<{
    id: string;
    classSubjectId: string;
    subject: SubjectResultRecord["classSubject"]["subject"];
    class: SubjectResultRecord["classSubject"]["class"];
    assessmentPercentage: number;
    assessmentContribution: number;
    examPercentage: number;
    examContribution: number;
    finalPercentage: number;
    grade: string;
    remark: string;
    position: number | null;
    publishedAt: string | null;
  }>;
  sortAt: number;
};

function toNumber(value: { toString(): string }): number {
  return Number(value.toString());
}

function toIso(value: Date | null): string | null {
  return value ? value.toISOString() : null;
}

function fullName(first: string, middle: string | null, last: string): string {
  return [first, middle, last]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(" ");
}

function periodKey(academicSessionId: string, termId: string): string {
  return `${academicSessionId}:${termId}`;
}

export async function getMyStudentResults(schoolId: string, userId: string) {
  if (!schoolId?.trim() || !userId?.trim()) {
    throw new StudentPortalResultsError(
      "A valid school and authenticated account are required.",
      401,
    );
  }

  const student = await repository.findStudentForResults(schoolId, userId);
  if (!student) {
    throw new StudentPortalResultsError(
      "Your active student profile is not linked to this account. Please contact your school administrator.",
      403,
    );
  }

  const { subjectResults, termResults } =
    await repository.findPublishedResultsForStudent(schoolId, student.id);

  const periods = new Map<string, PeriodRecord>();

  const ensurePeriod = (
    academicSession: PeriodRecord["academicSession"],
    term: PeriodRecord["term"],
  ): PeriodRecord => {
    const key = periodKey(academicSession.id, term.id);
    const existing = periods.get(key);
    if (existing) return existing;

    const sortDate = term.endDate ?? term.startDate ?? academicSession.endDate ?? academicSession.startDate;
    const created: PeriodRecord = {
      id: key,
      academicSession,
      term,
      isCurrent: academicSession.isCurrent && term.isCurrent,
      latestPublishedAt: null,
      termResult: null,
      subjects: [],
      sortAt: sortDate?.getTime() ?? 0,
    };
    periods.set(key, created);
    return created;
  };

  const updateLatestPublishedAt = (period: PeriodRecord, publishedAt: Date | null) => {
    if (!publishedAt) return;
    const iso = publishedAt.toISOString();
    if (!period.latestPublishedAt || iso > period.latestPublishedAt) {
      period.latestPublishedAt = iso;
    }
  };

  for (const result of subjectResults) {
    const period = ensurePeriod(result.academicSession, result.term);
    period.subjects.push({
      id: result.id,
      classSubjectId: result.classSubjectId,
      subject: result.classSubject.subject,
      class: result.classSubject.class,
      assessmentPercentage: toNumber(result.assessmentPercentage),
      assessmentContribution: toNumber(result.assessmentContribution),
      examPercentage: toNumber(result.examPercentage),
      examContribution: toNumber(result.examContribution),
      finalPercentage: toNumber(result.finalPercentage),
      grade: result.grade,
      remark: result.remark,
      position: result.position,
      publishedAt: toIso(result.publishedAt),
    });
    updateLatestPublishedAt(period, result.publishedAt);
  }

  for (const result of termResults) {
    const period = ensurePeriod(result.academicSession, result.term);
    period.termResult = {
      id: result.id,
      totalScore: toNumber(result.totalScore),
      averageScore: toNumber(result.averageScore),
      totalSubjects: result.totalSubjects,
      passedSubjects: result.passedSubjects,
      failedSubjects: result.failedSubjects,
      grade: result.grade,
      remark: result.remark,
      position: result.position,
      publishedAt: toIso(result.publishedAt),
      class: result.academicClass,
      section: result.section,
    };
    updateLatestPublishedAt(period, result.publishedAt);
  }

  const items = [...periods.values()];
  for (const period of items) {
    period.subjects.sort((a, b) => a.subject.name.localeCompare(b.subject.name));
  }
  items.sort((a, b) => {
    if (a.isCurrent !== b.isCurrent) return a.isCurrent ? -1 : 1;
    if (a.sortAt !== b.sortAt) return b.sortAt - a.sortAt;
    return b.term.sequence - a.term.sequence;
  });

  return {
    student: {
      id: student.id,
      fullName: fullName(student.firstName, student.middleName, student.lastName),
      admissionNumber: student.admissionNumber,
    },
    periods: items.map(({ sortAt: _sortAt, ...period }) => period),
    summary: {
      publishedPeriods: items.length,
      publishedSubjectResults: subjectResults.length,
      publishedTermResults: termResults.length,
    },
  };
}
