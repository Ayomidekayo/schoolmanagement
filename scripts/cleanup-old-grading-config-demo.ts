import { prisma } from "../apps/api/src/database/prisma.js";

/**
 * Removes OLD-CONFIGURATION result data for students that are explicitly marked
 * as demo students (admission number starts with ASC-DEMO-).
 *
 * Important safeguards:
 * - Dry-run is the default; deletion requires CONFIRM_OLD_CONFIG_RESULT_CLEANUP=true.
 * - Non-demo and unverified students are reported and preserved.
 * - Publication batches containing any non-demo/unverified result are preserved.
 * - Results referenced by a preserved publication batch are preserved to honour
 *   ResultPublicationBatchItem's onDelete: Restrict relation.
 * - Active-configuration scores and archived grading definitions are preserved.
 */

const SCHOOL_ID = process.env.SEED_SCHOOL_ID;
const SESSION_ID = process.env.SEED_SESSION_ID;
const TERM_ID = process.env.SEED_TERM_ID;
const OLD_CONFIG_ID = process.env.OLD_GRADING_CONFIGURATION_ID;
const NEW_CONFIG_ID = process.env.NEW_GRADING_CONFIGURATION_ID;
const CONFIRM = process.env.CONFIRM_OLD_CONFIG_RESULT_CLEANUP === "true";
const ALLOW_PUBLISHED_PURGE =
  process.env.ALLOW_DELETE_PUBLISHED_DEMO_RESULTS === "true";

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

function assertEnvironment(): {
  schoolId: string;
  sessionId: string;
  termId: string;
  oldConfigId: string;
  newConfigId: string;
} {
  if (process.env.NODE_ENV === "production" || process.env.VERCEL) {
    throw new Error(
      "Old-configuration demo cleanup is disabled in production/Vercel.",
    );
  }

  if (!SCHOOL_ID || !SESSION_ID || !TERM_ID || !OLD_CONFIG_ID || !NEW_CONFIG_ID) {
    throw new Error(
      "Set SEED_SCHOOL_ID, SEED_SESSION_ID, SEED_TERM_ID, OLD_GRADING_CONFIGURATION_ID and NEW_GRADING_CONFIGURATION_ID.",
    );
  }

  if (OLD_CONFIG_ID === NEW_CONFIG_ID) {
    throw new Error("Old and new grading configuration IDs must be different.");
  }

  return {
    schoolId: SCHOOL_ID,
    sessionId: SESSION_ID,
    termId: TERM_ID,
    oldConfigId: OLD_CONFIG_ID,
    newConfigId: NEW_CONFIG_ID,
  };
}

async function main(): Promise<void> {
  const { schoolId, sessionId, termId, oldConfigId, newConfigId } =
    assertEnvironment();

  const [session, term, oldConfig, newConfig] = await Promise.all([
    prisma.academicSession.findFirst({
      where: { id: sessionId, schoolId, isDeleted: false },
      select: { id: true, name: true },
    }),
    prisma.term.findFirst({
      where: { id: termId, academicSessionId: sessionId, isDeleted: false },
      select: { id: true, name: true },
    }),
    prisma.gradingConfiguration.findFirst({
      where: { id: oldConfigId, schoolId, academicSessionId: sessionId },
      select: { id: true, name: true, status: true, termId: true },
    }),
    prisma.gradingConfiguration.findFirst({
      where: { id: newConfigId, schoolId, academicSessionId: sessionId },
      select: { id: true, name: true, status: true, termId: true },
    }),
  ]);

  if (!session) throw new Error("The specified school/session was not found.");
  if (!term) {
    throw new Error("The specified term does not belong to the selected session.");
  }
  if (!oldConfig) {
    throw new Error("The old grading configuration was not found in this school/session.");
  }
  if (!newConfig) {
    throw new Error("The new grading configuration was not found in this school/session.");
  }
  if (oldConfig.status !== "ARCHIVED") {
    throw new Error(
      `Expected old configuration to be ARCHIVED; found ${oldConfig.status}. No changes made.`,
    );
  }
  if (newConfig.status !== "ACTIVE") {
    throw new Error(
      `Expected new configuration to be ACTIVE; found ${newConfig.status}. No changes made.`,
    );
  }
  if (oldConfig.termId && oldConfig.termId !== term.id) {
    throw new Error("The old grading configuration is attached to a different term.");
  }
  if (newConfig.termId && newConfig.termId !== term.id) {
    throw new Error("The new grading configuration is attached to a different term.");
  }

  const allClasses = await prisma.academicClass.findMany({
    where: { schoolId, isActive: true, isDeleted: false },
    select: { id: true, name: true, code: true },
  });

  const classes = allClasses.filter(
    (item) =>
      TARGET_CLASSES.has(normalize(item.name)) ||
      TARGET_CLASSES.has(normalize(item.code)),
  );

  const found = new Set(
    classes
      .flatMap((item) => [normalize(item.name), normalize(item.code)])
      .filter((key) => TARGET_CLASSES.has(key)),
  );

  if (found.size !== TARGET_CLASSES.size) {
    const missing = [...TARGET_CLASSES.entries()]
      .filter(([key]) => !found.has(key))
      .map(([, name]) => name);
    throw new Error(
      `Target demo classes missing: ${missing.join(", ")}. No changes made.`,
    );
  }

  const classIds = [...new Set(classes.map((item) => item.id))];
  const classSubjects = await prisma.classSubject.findMany({
    where: {
      schoolId,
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
  if (!classSubjectIds.length) {
    throw new Error("No active target class-subject assignments were found.");
  }

  // Keep grading-component definitions; only identify score rows attached to them.
  const [oldComponents, newComponents] = await Promise.all([
    prisma.gradingComponent.findMany({
      where: { configurationId: oldConfig.id },
      select: { id: true, name: true },
    }),
    prisma.gradingComponent.findMany({
      where: { configurationId: newConfig.id, isDeleted: false },
      select: { id: true, name: true },
    }),
  ]);

  const oldComponentIds = oldComponents.map((item) => item.id);
  const newComponentIds = newComponents.map((item) => item.id);
  if (!oldComponentIds.length) {
    throw new Error("The old configuration has no components; nothing to remove.");
  }
  if (!newComponentIds.length) {
    throw new Error("The active configuration has no components; refusing cleanup.");
  }

  const targetScope = {
    schoolId,
    academicSessionId: session.id,
    termId: term.id,
  };

  const [allOldScores, newScoreCount, allOldSubjectResults, allOldTermResults, allOldBatches] =
    await Promise.all([
      prisma.subjectComponentScore.findMany({
        where: {
          ...targetScope,
          classSubjectId: { in: classSubjectIds },
          gradingComponentId: { in: oldComponentIds },
        },
        select: {
          id: true,
          studentId: true,
          classSubjectId: true,
          gradingComponentId: true,
        },
      }),
      prisma.subjectComponentScore.count({
        where: {
          ...targetScope,
          classSubjectId: { in: classSubjectIds },
          gradingComponentId: { in: newComponentIds },
        },
      }),
      prisma.subjectResult.findMany({
        where: {
          ...targetScope,
          classSubjectId: { in: classSubjectIds },
          gradingConfigurationId: oldConfig.id,
        },
        select: {
          id: true,
          studentId: true,
          classSubjectId: true,
          status: true,
        },
      }),
      prisma.termResult.findMany({
        where: {
          schoolId,
          academicSessionId: session.id,
          termId: term.id,
          classId: { in: classIds },
          gradingConfigurationId: oldConfig.id,
        },
        select: { id: true, studentId: true, classId: true, status: true },
      }),
      prisma.resultPublicationBatch.findMany({
        where: {
          schoolId,
          academicSessionId: session.id,
          termId: term.id,
          classId: { in: classIds },
          gradingConfigurationId: oldConfig.id,
        },
        select: {
          id: true,
          status: true,
          items: { select: { id: true, subjectResultId: true, termResultId: true } },
        },
      }),
    ]);

  if (newScoreCount === 0) {
    throw new Error(
      "No scores were found under the new active configuration. Refusing to remove the old configuration data until new scores exist.",
    );
  }

  // Only ASC-DEMO- students are eligible for deletion. Everything else is kept.
  const affectedStudentIds = [
    ...new Set([
      ...allOldScores.map((item) => item.studentId),
      ...allOldSubjectResults.map((item) => item.studentId),
      ...allOldTermResults.map((item) => item.studentId),
    ]),
  ];

  const affectedStudents = affectedStudentIds.length
    ? await prisma.student.findMany({
        where: { schoolId, id: { in: affectedStudentIds } },
        select: { id: true, admissionNumber: true },
      })
    : [];

  const admissionById = new Map(
    affectedStudents.map((item) => [item.id, item.admissionNumber]),
  );
  const demoStudentIds = new Set(
    affectedStudentIds.filter((id) =>
      String(admissionById.get(id) ?? "").startsWith("ASC-DEMO-"),
    ),
  );

  const nonDemoStudents = affectedStudentIds
    .filter((id) => !demoStudentIds.has(id))
    .map((id) => ({
      studentId: id,
      admissionNumber: admissionById.get(id) ?? "NOT FOUND",
    }));

  if (demoStudentIds.size === 0) {
    throw new Error(
      "No students in the old-configuration scope are explicitly marked ASC-DEMO-. Nothing was changed.",
    );
  }

  const demoOldScores = allOldScores.filter((item) =>
    demoStudentIds.has(item.studentId),
  );
  const demoOldSubjectResults = allOldSubjectResults.filter((item) =>
    demoStudentIds.has(item.studentId),
  );
  const demoOldTermResults = allOldTermResults.filter((item) =>
    demoStudentIds.has(item.studentId),
  );

  const allSubjectResultById = new Map(
    allOldSubjectResults.map((item) => [item.id, item]),
  );
  const allTermResultById = new Map(
    allOldTermResults.map((item) => [item.id, item]),
  );
  const allOldSubjectResultIds = allOldSubjectResults.map((item) => item.id);
  const allOldTermResultIds = allOldTermResults.map((item) => item.id);
  const allOldBatchIds = new Set(allOldBatches.map((item) => item.id));

  // A result linked to a batch outside this old-configuration scope must not be
  // deleted. Stop for manual review rather than breaking a different workflow.
  const linkedItems =
    allOldSubjectResultIds.length || allOldTermResultIds.length
      ? await prisma.resultPublicationBatchItem.findMany({
          where: {
            OR: [
              ...(allOldSubjectResultIds.length
                ? [{ subjectResultId: { in: allOldSubjectResultIds } }]
                : []),
              ...(allOldTermResultIds.length
                ? [{ termResultId: { in: allOldTermResultIds } }]
                : []),
            ],
          },
          select: {
            id: true,
            subjectResultId: true,
            termResultId: true,
            batch: {
              select: {
                id: true,
                gradingConfigurationId: true,
                schoolId: true,
                academicSessionId: true,
                termId: true,
                classId: true,
              },
            },
          },
        })
      : [];

  const linkedToOtherBatch = linkedItems.filter(
    (item) => !allOldBatchIds.has(item.batch.id),
  );
  if (linkedToOtherBatch.length) {
    throw new Error(
      `${linkedToOtherBatch.length} publication item(s) link old-config results to a batch outside the old-config cleanup scope. Nothing was deleted. Review those batches first.`,
    );
  }

  // A batch is deletable only when it has items and EVERY referenced result
  // belongs to a confirmed demo student. Mixed/non-demo/empty batches are kept.
  const batchesToDelete: typeof allOldBatches = [];
  const batchesPreserved: typeof allOldBatches = [];

  for (const batch of allOldBatches) {
    let containsOnlyDemoResults = batch.items.length > 0;

    for (const item of batch.items) {
      const subjectResult = item.subjectResultId
        ? allSubjectResultById.get(item.subjectResultId)
        : undefined;
      const termResult = item.termResultId
        ? allTermResultById.get(item.termResultId)
        : undefined;

      if (
        (item.subjectResultId && !subjectResult) ||
        (item.termResultId && !termResult) ||
        (!item.subjectResultId && !item.termResultId)
      ) {
        throw new Error(
          `Publication batch ${batch.id} contains an item that does not map to the selected old-configuration results. Nothing was deleted; inspect this batch manually.`,
        );
      }

      const subjectIsDemo = !item.subjectResultId ||
        Boolean(subjectResult && demoStudentIds.has(subjectResult.studentId));
      const termIsDemo = !item.termResultId ||
        Boolean(termResult && demoStudentIds.has(termResult.studentId));

      if (!subjectIsDemo || !termIsDemo) {
        containsOnlyDemoResults = false;
      }
    }

    if (containsOnlyDemoResults) {
      batchesToDelete.push(batch);
    } else {
      batchesPreserved.push(batch);
    }
  }

  // A demo result referenced by a preserved batch cannot be deleted because
  // ResultPublicationBatchItem uses onDelete: Restrict.
  const preservedBatchSubjectResultIds = new Set(
    batchesPreserved.flatMap((batch) =>
      batch.items
        .map((item) => item.subjectResultId)
        .filter((id): id is string => Boolean(id)),
    ),
  );
  const preservedBatchTermResultIds = new Set(
    batchesPreserved.flatMap((batch) =>
      batch.items
        .map((item) => item.termResultId)
        .filter((id): id is string => Boolean(id)),
    ),
  );

  const subjectResultsToDelete = demoOldSubjectResults.filter(
    (item) => !preservedBatchSubjectResultIds.has(item.id),
  );
  const termResultsToDelete = demoOldTermResults.filter(
    (item) => !preservedBatchTermResultIds.has(item.id),
  );

  // Check amendment/audit records only for demo result records that are actually
  // eligible for deletion. Amendments belonging to preserved real students do
  // not block demo-only cleanup.
  const subjectResultIdsToDelete = subjectResultsToDelete.map((item) => item.id);
  const termResultIdsToDelete = termResultsToDelete.map((item) => item.id);
  const amendmentCount =
    subjectResultIdsToDelete.length || termResultIdsToDelete.length
      ? await prisma.resultAmendment.count({
          where: {
            schoolId,
            OR: [
              ...(subjectResultIdsToDelete.length
                ? [{ subjectResultId: { in: subjectResultIdsToDelete } }]
                : []),
              ...(termResultIdsToDelete.length
                ? [{ termResultId: { in: termResultIdsToDelete } }]
                : []),
            ],
          },
        })
      : 0;

  if (amendmentCount > 0) {
    throw new Error(
      `Found ${amendmentCount} amendment/audit record(s) attached to demo results selected for deletion. Nothing was deleted; review those records first.`,
    );
  }

  const publishedSubjectResults = subjectResultsToDelete.filter(
    (item) => item.status === "PUBLISHED",
  ).length;
  const publishedTermResults = termResultsToDelete.filter(
    (item) => item.status === "PUBLISHED",
  ).length;

  // ResultPublicationStatus has SUBMITTED, APPROVED, REJECTED and PUBLISHED;
  // it has no DRAFT value. Any demo-only batch deletion therefore requires the
  // explicit workflow-history override.
  const batchStatusBreakdown = batchesToDelete.reduce<Record<string, number>>(
    (counts, batch) => {
      counts[batch.status] = (counts[batch.status] ?? 0) + 1;
      return counts;
    },
    {},
  );
  const requiresPublishedOverride =
    publishedSubjectResults > 0 ||
    publishedTermResults > 0 ||
    batchesToDelete.length > 0;

  const assignmentById = new Map(
    classSubjects.map((item) => [item.id, item]),
  );
  const scoreBreakdown = new Map<string, number>();

  for (const score of demoOldScores) {
    const assignment = assignmentById.get(score.classSubjectId);
    const key = `${assignment?.class.name ?? "Unknown"} / ${assignment?.subject.name ?? "Unknown"}`;
    scoreBreakdown.set(key, (scoreBreakdown.get(key) ?? 0) + 1);
  }

  const plan = {
    school: schoolId,
    session: session.name,
    term: term.name,
    oldConfiguration: `${oldConfig.name} (${oldConfig.id})`,
    newConfiguration: `${newConfig.name} (${newConfig.id})`,
    targetClasses: classes.map((item) => item.name),
    activeClassSubjectAssignments: classSubjectIds.length,
    oldComponentDefinitionsRetained: oldComponents.length,
    newComponentDefinitionsRetained: newComponents.length,
    oldConfigurationDemoScoresToDelete: demoOldScores.length,
    oldConfigurationNonDemoScoresToKeep: allOldScores.length - demoOldScores.length,
    newConfigurationScoresToKeep: newScoreCount,
    oldDemoSubjectResultsToDelete: subjectResultsToDelete.length,
    oldDemoTermResultsToDelete: termResultsToDelete.length,
    oldDemoPublicationBatchesToDelete: batchesToDelete.length,
    oldPublicationBatchesPreserved: batchesPreserved.length,
    demoSubjectResultsPreservedBecauseOfBatchLinks:
      demoOldSubjectResults.length - subjectResultsToDelete.length,
    demoTermResultsPreservedBecauseOfBatchLinks:
      demoOldTermResults.length - termResultsToDelete.length,
    nonDemoStudentsPreserved: nonDemoStudents,
    batchStatusBreakdown,
    publishedDemoSubjectResults: publishedSubjectResults,
    publishedDemoTermResults: publishedTermResults,
    amendmentRecordsOnDemoResultsToDelete: amendmentCount,
    affectedDemoStudents: demoStudentIds.size,
  };

  console.log("\nOLD GRADING CONFIGURATION CLEANUP PLAN");
  console.table(
    [...scoreBreakdown.entries()].map(([scope, count]) => ({
      scope,
      demoOldScoresToDelete: count,
    })),
  );
  console.dir(plan, { depth: null });

  if (nonDemoStudents.length) {
    console.log(
      "\nNON-DEMO / UNVERIFIED STUDENTS — all their old-configuration records will be preserved:",
    );
    console.table(nonDemoStudents);
  }

  console.log("\nThe new configuration's score records will NOT be deleted.");
  console.log(
    "The archived grading configuration and its component definitions will be retained for historical reference.",
  );
  console.log(
    "Publication batches containing a non-demo/unverified student, or containing no result items, will be preserved.",
  );

  if (!CONFIRM) {
    console.log("\nDRY RUN ONLY — no database records were changed.");
    console.log(
      "After reviewing the plan and confirming this is the intended disposable demo-data cleanup, set CONFIRM_OLD_CONFIG_RESULT_CLEANUP=true.",
    );
    if (requiresPublishedOverride) {
      console.log(
        "This cleanup removes published results and/or publication workflow history. For a disposable demo database only, a second explicit flag is required: ALLOW_DELETE_PUBLISHED_DEMO_RESULTS=true.",
      );
    }
    return;
  }

  if (requiresPublishedOverride && !ALLOW_PUBLISHED_PURGE) {
    throw new Error(
      "The selected demo records include published results or publication workflow history. For a disposable demo database only, also set ALLOW_DELETE_PUBLISHED_DEMO_RESULTS=true. No changes were made.",
    );
  }

  const batchIdsToDelete = batchesToDelete.map((batch) => batch.id);
  const scoreIdsToDelete = demoOldScores.map((score) => score.id);

  const deleted = await prisma.$transaction(
    async (tx) => {
      // Delete demo-only batches first so their items/events cascade away.
      const batches = await tx.resultPublicationBatch.deleteMany({
        where: { id: { in: batchIdsToDelete }, schoolId },
      });

      // These result rows are not referenced by any retained batch.
      const subjectResults = await tx.subjectResult.deleteMany({
        where: { id: { in: subjectResultIdsToDelete }, schoolId },
      });
      const termResults = await tx.termResult.deleteMany({
        where: { id: { in: termResultIdsToDelete }, schoolId },
      });

      // Exact IDs ensure non-demo students' old-config scores are never removed.
      const scores = await tx.subjectComponentScore.deleteMany({
        where: { id: { in: scoreIdsToDelete }, schoolId },
      });

      return {
        oldConfigurationDemoScoreRows: scores.count,
        oldConfigurationDemoSubjectResults: subjectResults.count,
        oldConfigurationDemoTermResults: termResults.count,
        oldConfigurationDemoPublicationBatches: batches.count,
      };
    },
    { isolationLevel: "Serializable", timeout: 120_000 },
  );

  const newScoreCountAfter = await prisma.subjectComponentScore.count({
    where: {
      ...targetScope,
      classSubjectId: { in: classSubjectIds },
      gradingComponentId: { in: newComponentIds },
    },
  });

  console.log("\nOLD CONFIGURATION DEMO CLEANUP COMPLETED");
  console.log(deleted);
  console.log({
    newConfigurationScoresBefore: newScoreCount,
    newConfigurationScoresAfter: newScoreCountAfter,
  });

  if (newScoreCountAfter !== newScoreCount) {
    throw new Error(
      "The new configuration score count changed unexpectedly. Stop and inspect the database before continuing.",
    );
  }

  console.log("New active-configuration scores were preserved.");
  console.log("Non-demo/unverified student records were preserved.");
  console.log(
    "Archived configuration definitions, students, enrollments, class subjects, assessments and examination source records were retained.",
  );
}

main()
  .catch((error: unknown) => {
    console.error("OLD CONFIGURATION CLEANUP FAILED:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
