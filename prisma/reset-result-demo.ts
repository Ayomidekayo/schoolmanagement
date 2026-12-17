import { createHash } from "node:crypto";
import { prisma } from "../apps/api/src/database/prisma.js";

const SCHOOL_ID = process.env.SEED_SCHOOL_ID;
const SESSION_ID = process.env.SEED_SESSION_ID;
const TERM_ID = process.env.SEED_TERM_ID;
const CONFIRM_RESET = process.env.CONFIRM_RESULT_DEMO_RESET === "true";

const TARGET_CLASSES = new Map([
  ["PRIMARY2", "Primary 2"],
  ["PRIMARY3", "Primary 3"],
  ["JSS1", "JSS 1"],
  ["JSS2", "JSS 2"],
  ["SS2", "SS 2"],
]);

function normalize(value: string): string {
  const normalized = value.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const aliases: Record<string, string> = {
    PRI2: "PRIMARY2",
    PRI3: "PRIMARY3",
    SSS2: "SS2",
    SENIORSECONDARY2: "SS2",
  };
  return aliases[normalized] ?? normalized;
}

// Matches the deterministic ID algorithm in the supplied result-entry seed.
function stableId(namespace: string, value: string): string {
  const hex = createHash("sha1")
    .update(`schoolos-result-demo:${namespace}:${value}`)
    .digest("hex")
    .slice(0, 32)
    .split("");

  hex[12] = "5";
  hex[16] = ((Number.parseInt(hex[16]!, 16) & 0x3) | 0x8).toString(16);
  const id = hex.join("");

  return [
    id.slice(0, 8),
    id.slice(8, 12),
    id.slice(12, 16),
    id.slice(16, 20),
    id.slice(20),
  ].join("-");
}

function requireEnvironment(): { schoolId: string; sessionId: string; termId: string } {
  if (process.env.NODE_ENV === "production" || process.env.VERCEL) {
    throw new Error("DEMO RESULT RESET IS DISABLED IN PRODUCTION.");
  }
  if (!SCHOOL_ID || !SESSION_ID || !TERM_ID) {
    throw new Error(
      "SEED_SCHOOL_ID, SEED_SESSION_ID and SEED_TERM_ID are all required. This reset never guesses the current academic period.",
    );
  }
  return { schoolId: SCHOOL_ID, sessionId: SESSION_ID, termId: TERM_ID };
}

async function main(): Promise<void> {
  const { schoolId, sessionId, termId } = requireEnvironment();

  const session = await prisma.academicSession.findFirst({
    where: { id: sessionId, schoolId: schoolId, isDeleted: false },
    select: { id: true, name: true },
  });
  if (!session) throw new Error("The exact academic session was not found for this school.");

  const term = await prisma.term.findFirst({
    where: { id: termId, academicSessionId: session.id, isDeleted: false },
    select: { id: true, name: true },
  });
  if (!term) throw new Error("The exact term was not found in the selected academic session.");

  const allClasses = await prisma.academicClass.findMany({
    where: { schoolId: schoolId, isActive: true, isDeleted: false },
    select: { id: true, name: true, code: true },
  });
  const classes = allClasses.filter((item) =>
    TARGET_CLASSES.has(normalize(item.name)) || TARGET_CLASSES.has(normalize(item.code)),
  );
  const foundKeys = new Set(
    classes.flatMap((item) => [normalize(item.name), normalize(item.code)])
      .filter((key) => TARGET_CLASSES.has(key)),
  );
  if (foundKeys.size !== TARGET_CLASSES.size) {
    const missing = [...TARGET_CLASSES.entries()]
      .filter(([key]) => !foundKeys.has(key))
      .map(([, name]) => name);
    throw new Error(`Cannot reset: target classes not found: ${missing.join(", ")}.`);
  }

  const classIds = [...new Set(classes.map((item) => item.id))];
  // Match the seeder's class-subject scope exactly. Inactive/deleted assignments,
  // and assignments whose class or subject is inactive/deleted, are excluded.
  const classSubjects = await prisma.classSubject.findMany({
    where: {
      schoolId: schoolId,
      classId: { in: classIds },
      isActive: true,
      isDeleted: false,
      class: { is: { isActive: true, isDeleted: false } },
      subject: { is: { isActive: true, isDeleted: false } },
    },
    select: {
      id: true,
      classId: true,
      programId: true,
      class: { select: { name: true } },
      subject: { select: { name: true } },
    },
  });
  const classSubjectIds = [...new Set(classSubjects.map((item) => item.id))];
  if (!classSubjectIds.length) throw new Error("No class-subject assignments exist for the target classes.");

  // Load both active and soft-deleted scores so the reset also clears prior seed rows
  // that the seed script's duplicate check would otherwise continue to skip.
  const scores = await prisma.subjectComponentScore.findMany({
    where: {
      schoolId: schoolId,
      academicSessionId: session.id,
      termId: term.id,
      classSubjectId: { in: classSubjectIds },
    },
    select: {
      id: true,
      studentId: true,
      classSubjectId: true,
      gradingComponentId: true,
      componentName: true,
      source: true,
      enteredById: true,
    },
  });

  const seededScores = scores.filter((score) => {
    const expectedId = stableId(
      "component-score",
      `${session.id}:${term.id}:${score.classSubjectId}:${score.studentId}:${score.gradingComponentId}`,
    );
    return score.id === expectedId;
  });
  const nonSeedScores = scores.filter((score) => {
    const expectedId = stableId(
      "component-score",
      `${session.id}:${term.id}:${score.classSubjectId}:${score.studentId}:${score.gradingComponentId}`,
    );
    return score.id !== expectedId;
  });

  if (nonSeedScores.length > 0) {
    const assignmentById = new Map(
      classSubjects.map((assignment) => [assignment.id, assignment]),
    );
    const unmatchedDetails = nonSeedScores.map((score) => {
      const assignment = assignmentById.get(score.classSubjectId);
      return {
        scoreId: score.id,
        studentId: score.studentId,
        classSubjectId: score.classSubjectId,
        className: assignment?.class.name ?? "Unknown class",
        subjectName: assignment?.subject.name ?? "Unknown subject",
        programId: assignment?.programId ?? null,
        gradingComponentId: score.gradingComponentId,
        componentName: score.componentName,
        source: score.source,
        enteredById: score.enteredById,
      };
    });

    console.error("\nUNMATCHED SCORE DETAILS (read-only; no rows have been deleted):");
    console.error(JSON.stringify(unmatchedDetails, null, 2));
    throw new Error(
      `Reset stopped: found ${nonSeedScores.length} score row(s) in the exact active seeder scope that do not match the deterministic demo IDs. Nothing was deleted. Inspect the details above before deciding how to handle them.`,
    );
  }
  if (seededScores.length === 0) {
    throw new Error("No deterministic demo score rows were found. Nothing was deleted.");
  }

  const seededPairs = new Set(
    seededScores.map((score) => `${score.studentId}:${score.classSubjectId}`),
  );
  const seededStudentIds = [...new Set(seededScores.map((score) => score.studentId))];

  const subjectResults = await prisma.subjectResult.findMany({
    where: {
      schoolId: schoolId,
      academicSessionId: session.id,
      termId: term.id,
      classSubjectId: { in: classSubjectIds },
    },
    select: { id: true, studentId: true, classSubjectId: true, status: true },
  });
  const unlinkedSubjectResults = subjectResults.filter(
    (result) => !seededPairs.has(`${result.studentId}:${result.classSubjectId}`),
  );
  if (unlinkedSubjectResults.length > 0) {
    throw new Error(
      `Reset stopped: ${unlinkedSubjectResults.length} subject result(s) do not have matching deterministic demo scores. Nothing was deleted.`,
    );
  }

  const termResults = await prisma.termResult.findMany({
    where: {
      schoolId: schoolId,
      academicSessionId: session.id,
      termId: term.id,
      classId: { in: classIds },
    },
    select: { id: true, studentId: true, status: true },
  });
  const seededStudentSet = new Set(seededStudentIds);
  const unlinkedTermResults = termResults.filter((result) => !seededStudentSet.has(result.studentId));
  if (unlinkedTermResults.length > 0) {
    throw new Error(
      `Reset stopped: ${unlinkedTermResults.length} term result(s) belong to students without matching deterministic demo scores. Nothing was deleted.`,
    );
  }

  const publicationBatches = await prisma.resultPublicationBatch.findMany({
    where: {
      schoolId: schoolId,
      academicSessionId: session.id,
      termId: term.id,
      classId: { in: classIds },
    },
    select: {
      id: true,
      scope: true,
      status: true,
      items: { select: { subjectResultId: true, termResultId: true } },
    },
  });

  const subjectResultIds = new Set(subjectResults.map((result) => result.id));
  const termResultIds = new Set(termResults.map((result) => result.id));
  for (const batch of publicationBatches) {
    if (batch.status === "SUBMITTED" || batch.status === "APPROVED") {
      throw new Error(
        `Reset stopped: publication batch ${batch.id} is ${batch.status}. Reject/complete that workflow first. Nothing was deleted.`,
      );
    }
    for (const item of batch.items) {
      const subjectItemMatches = Boolean(item.subjectResultId && subjectResultIds.has(item.subjectResultId));
      const termItemMatches = Boolean(item.termResultId && termResultIds.has(item.termResultId));
      if (!subjectItemMatches && !termItemMatches) {
        throw new Error(
          `Reset stopped: publication batch ${batch.id} contains an item that does not match the identified demo results. Nothing was deleted.`,
        );
      }
    }
  }

  const amendmentCount = subjectResults.length || termResults.length
    ? await prisma.resultAmendment.count({
        where: {
          schoolId: schoolId,
          OR: [
            ...(subjectResults.length ? [{ subjectResultId: { in: subjectResults.map((item) => item.id) } }] : []),
            ...(termResults.length ? [{ termResultId: { in: termResults.map((item) => item.id) } }] : []),
          ],
        },
      })
    : 0;
  if (amendmentCount > 0) {
    throw new Error(
      `Reset stopped: ${amendmentCount} amendment/audit record(s) are attached to these results. Review them manually; nothing was deleted.`,
    );
  }

  const plan = {
    schoolId: schoolId,
    academicSession: session.name,
    academicSessionId: session.id,
    term: term.name,
    termId: term.id,
    targetClasses: classes.map((item) => item.name),
    classSubjectAssignments: classSubjectIds.length,
    deterministicSeedScoresToDelete: seededScores.length,
    subjectResultsToDelete: subjectResults.length,
    termResultsToDelete: termResults.length,
    publicationBatchesToDelete: publicationBatches.length,
    publicationBatchItemsToDelete: publicationBatches.reduce((sum, batch) => sum + batch.items.length, 0),
  };

  console.log("\nRESULT DEMO RESET PLAN");
  console.table(plan.targetClasses.map((className) => ({ className })));
  console.log(plan);

  if (!CONFIRM_RESET) {
    console.log("\nDRY RUN ONLY — no database records were changed.");
    console.log("After reviewing this exact scope, set CONFIRM_RESULT_DEMO_RESET=true to execute the reset.");
    return;
  }

  // Delete parent publication batches first. Their items and events cascade,
  // releasing the RESTRICT references to SubjectResult and TermResult.
  const deleted = await prisma.$transaction(async (tx) => {
    const batches = await tx.resultPublicationBatch.deleteMany({
      where: { id: { in: publicationBatches.map((batch) => batch.id) }, schoolId: schoolId },
    });
    const scoreRows = await tx.subjectComponentScore.deleteMany({
      where: { id: { in: seededScores.map((score) => score.id) }, schoolId: schoolId },
    });
    const subjectRows = await tx.subjectResult.deleteMany({
      where: { id: { in: subjectResults.map((result) => result.id) }, schoolId: schoolId },
    });
    const termRows = await tx.termResult.deleteMany({
      where: { id: { in: termResults.map((result) => result.id) }, schoolId: schoolId },
    });
    return {
      publicationBatches: batches.count,
      componentScores: scoreRows.count,
      subjectResults: subjectRows.count,
      termResults: termRows.count,
    };
  }, { isolationLevel: "Serializable", timeout: 60_000 });

  console.log("\nRESULT DEMO RESET COMPLETED");
  console.log(deleted);
  console.log("The grading configurations, assessments, examinations, enrollments and students were not deleted.");
}

main()
  .catch((error: unknown) => {
    console.error("RESULT DEMO RESET FAILED:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
