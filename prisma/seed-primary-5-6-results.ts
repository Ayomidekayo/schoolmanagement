/**
 * Seeds deterministic demonstration component scores for Primary 5 and Primary 6 only.
 * Uses the exact active grading configuration supplied through NEW_GRADING_CONFIGURATION_ID.
 * Dry-run is the default. Only ASC-DEMO-* students are eligible; all other students are skipped.
 * Existing scores and published subject results are never overwritten.
 */

import { createHash } from "node:crypto";
import { prisma } from "../apps/api/src/database/prisma.js";

const SCHOOL_ID = process.env.SEED_SCHOOL_ID;
const SESSION_ID = process.env.SEED_SESSION_ID;
const TERM_ID = process.env.SEED_TERM_ID;
const NEW_CONFIG_ID = process.env.NEW_GRADING_CONFIGURATION_ID;

const CONFIRM_WRITE =
  process.env.CONFIRM_RESULT_ENTRY_SEED === "true";

const TARGET_CLASSES = new Map([
  ["PRIMARY5", "Primary 5"],
  ["PRIMARY6", "Primary 6"],
]);

function normalize(value: string): string {
  const normalized = value.toUpperCase().replace(/[^A-Z0-9]/g, "");

  const aliases: Record<string, string> = {
    PRI5: "PRIMARY5",
    PRI6: "PRIMARY6",
    P5: "PRIMARY5",
    P6: "PRIMARY6",
    PRIMARYFIVE: "PRIMARY5",
    PRIMARYSIX: "PRIMARY6",
  };

  return aliases[normalized] ?? normalized;
}

function stableId(namespace: string, value: string): string {
  const hex = createHash("sha1")
    .update(`schoolos-result-demo:${namespace}:${value}`)
    .digest("hex")
    .slice(0, 32)
    .split("");

  hex[12] = "5";
  hex[16] = (
    (Number.parseInt(hex[16]!, 16) & 0x3) | 0x8
  ).toString(16);

  const id = hex.join("");

  return [
    id.slice(0, 8),
    id.slice(8, 12),
    id.slice(12, 16),
    id.slice(16, 20),
    id.slice(20),
  ].join("-");
}

function round2(value: number): number {
  return Number(value.toFixed(2));
}

function generatePercentage(key: string): number {
  const hash = createHash("sha256")
    .update(key)
    .digest("hex");

  const number = Number.parseInt(hash.slice(0, 8), 16);

  return round2(45 + (number % 5401) / 100);
}

async function insertInBatches<T>(
  rows: T[],
  insert: (batch: T[]) => Promise<{ count: number }>,
): Promise<number> {
  let inserted = 0;

  for (let offset = 0; offset < rows.length; offset += 400) {
    const result = await insert(rows.slice(offset, offset + 400));
    inserted += result.count;
  }

  return inserted;
}

async function main(): Promise<void> {
  if (process.env.NODE_ENV === "production" || process.env.VERCEL) {
    throw new Error("Result demo seeding is disabled in production.");
  }

  if (!SCHOOL_ID || !SESSION_ID || !TERM_ID || !NEW_CONFIG_ID) {
    throw new Error(
      "Set SEED_SCHOOL_ID, SEED_SESSION_ID, SEED_TERM_ID and NEW_GRADING_CONFIGURATION_ID. The script will not guess the academic period or grading configuration.",
    );
  }

  console.log("\n======================================");
  console.log("SCHOoLOS PRIMARY 5 & PRIMARY 6 RESULT DEMO SEED");
  console.log("======================================");

  const session = await prisma.academicSession.findFirst({
    where: {
      schoolId: SCHOOL_ID,
      isDeleted: false,
      id: SESSION_ID,
    },
    select: {
      id: true,
      name: true,
    },
  });

  if (!session) {
    throw new Error("Academic session was not found.");
  }

  const term = await prisma.term.findFirst({
    where: {
      academicSessionId: session.id,
      isDeleted: false,
      id: TERM_ID,
    },
    select: {
      id: true,
      name: true,
    },
  });

  if (!term) {
    throw new Error("Academic term was not found.");
  }

  // Resolve only the explicitly selected active configuration. This prevents
  // demo scores from accidentally being attached to an older or unrelated config.
  const configuration = await prisma.gradingConfiguration.findFirst({
    where: {
      id: NEW_CONFIG_ID,
      schoolId: SCHOOL_ID,
      academicSessionId: session.id,
      status: "ACTIVE",
      isDeleted: false,
      OR: [{ termId: term.id }, { termId: null }],
    },
    include: {
      components: {
        where: { isDeleted: false },
        orderBy: { sequence: "asc" },
      },
    },
  });

  if (!configuration || configuration.components.length === 0) {
    throw new Error(
      "No active grading configuration with components was found.",
    );
  }

  if (configuration.entryMode === "AUTOMATIC") {
    throw new Error(
      "This grading configuration is AUTOMATIC. Seed its actual assessment and examination source records instead of writing manual component scores.",
    );
  }

  const components = configuration.components.filter(
    (component) =>
      configuration.entryMode === "MANUAL" ||
      component.type === "ASSESSMENT",
  );

  if (components.length === 0) {
    throw new Error("No manually seedable grading components found.");
  }

  // Resolve only the two requested classes: Primary 5 and Primary 6.

  const allClasses = await prisma.academicClass.findMany({
    where: {
      schoolId: SCHOOL_ID,
      isActive: true,
      isDeleted: false,
    },
    select: {
      id: true,
      name: true,
      code: true,
    },
  });

  const targetClasses = allClasses.filter((item) => {
    const name = normalize(item.name);
    const code = normalize(item.code);

    return (
      TARGET_CLASSES.has(name) ||
      TARGET_CLASSES.has(code)
    );
  });

  const foundTargets = new Set(
    targetClasses.flatMap((item) => [
      normalize(item.name),
      normalize(item.code),
    ]).filter((value) => TARGET_CLASSES.has(value)),
  );

  if (foundTargets.size !== TARGET_CLASSES.size) {
    const missing = [...TARGET_CLASSES.entries()]
      .filter(([key]) => !foundTargets.has(key))
      .map(([, name]) => name);

    throw new Error(
      `These classes were not found: ${missing.join(", ")}. Check the actual class names and codes.`,
    );
  }

  const classIds = targetClasses.map((item) => item.id);

  // Load class-subject assignments.

  const classSubjects = await prisma.classSubject.findMany({
    where: {
      schoolId: SCHOOL_ID,
      classId: { in: classIds },
      isActive: true,
      isDeleted: false,
      class: {
        is: {
          isActive: true,
          isDeleted: false,
        },
      },
      subject: {
        is: {
          isActive: true,
          isDeleted: false,
        },
      },
    },
    select: {
      id: true,
      classId: true,
      subjectId: true,
      programId: true,
      subject: {
        select: {
          name: true,
          code: true,
        },
      },
    },
  });

  if (classSubjects.length === 0) {
    throw new Error(
      "No active class-subject assignments were found for Primary 5 or Primary 6.",
    );
  }

  // Remove only true duplicate assignments. A subject assigned to two
  // different programmes must remain two separate class-subject records.
  const uniqueAssignments = new Map<
    string,
    (typeof classSubjects)[number]
  >();

  for (const assignment of classSubjects) {
    const assignmentKey = [
      assignment.classId,
      assignment.subjectId,
      assignment.programId ?? "__COMMON__",
    ].join(":");

    if (!uniqueAssignments.has(assignmentKey)) {
      uniqueAssignments.set(assignmentKey, assignment);
    }
  }

  const subjectsToSeed = [...uniqueAssignments.values()];
  const duplicateAssignmentsSkipped =
    classSubjects.length - subjectsToSeed.length;

  console.log("Unique class-subject assignments:", subjectsToSeed.length);
  if (duplicateAssignmentsSkipped > 0) {
    console.log("Duplicate assignments skipped:", duplicateAssignmentsSkipped);
  }

  // Load enrolled students for the selected academic period.

  const enrollments = await prisma.enrollment.findMany({
    where: {
      classId: { in: classIds },
      academicSessionId: session.id,
      isDeleted: false,
      status: "ACTIVE",
      OR: [
        { termId: term.id },
        { termId: null },
      ],
      student: {
        schoolId: SCHOOL_ID,
        isDeleted: false,
        status: "ACTIVE",
      },
    },
    select: {
      studentId: true,
      classId: true,
      programId: true,
      termId: true,
      student: {
        select: {
          id: true,
          status: true,
          admissionNumber: true,
        },
      },
    },
  });

  // Only generate marks for clearly identified demo students. Real or
  // unverified student records are never populated with synthetic scores.
  const demoEnrollments = enrollments.filter((enrollment) =>
    String(enrollment.student.admissionNumber ?? "").startsWith("ASC-DEMO-"),
  );
  const skippedNonDemoEnrollments = enrollments.length - demoEnrollments.length;

  const scoreRows: Array<{
    id: string;
    schoolId: string;
    studentId: string;
    academicSessionId: string;
    termId: string;
    classSubjectId: string;
    gradingComponentId: string;
    componentName: string;
    score: string;
    maximumMarks: string;
    weight: string;
    percentage: string;
    contribution: string;
    source: "MANUAL";
    enteredById: null;
    syncedAt: null;
  }> = [];

  const summary: Array<{
    className: string;
    subject: string;
    programmeScope: string;
    students: number;
    components: number;
    scores: number;
  }> = [];

  for (const classSubject of subjectsToSeed) {
    const academicClass = targetClasses.find(
      (item) => item.id === classSubject.classId,
    );

    if (!academicClass) continue;

    // A programme-specific assignment belongs only to that programme.
    // A common assignment (programId: null) applies to every programme
    // enrolled in this class.
    const matchingEnrollments = demoEnrollments.filter(
      (enrollment) =>
        enrollment.classId === classSubject.classId &&
        (classSubject.programId === null ||
          enrollment.programId === classSubject.programId),
    );

    const studentById = new Map<
      string,
      (typeof matchingEnrollments)[number]
    >();

    for (const enrollment of matchingEnrollments) {
      const existing = studentById.get(enrollment.studentId);

      if (
        !existing ||
        (existing.termId === null && enrollment.termId === term.id)
      ) {
        studentById.set(enrollment.studentId, enrollment);
      }
    }

    const students = [...studentById.values()];

    if (students.length === 0) {
      console.warn(
        `No active students: ${academicClass.name} - ${classSubject.subject.name}`,
      );
      continue;
    }

    const studentIds = students.map((item) => item.studentId);

    // Never overwrite published results.

    const publishedResults = await prisma.subjectResult.findMany({
      where: {
        schoolId: SCHOOL_ID,
        academicSessionId: session.id,
        termId: term.id,
        classSubjectId: classSubject.id,
        studentId: { in: studentIds },
        status: "PUBLISHED",
        isDeleted: false,
      },
      select: {
        studentId: true,
      },
    });

    const publishedStudentIds = new Set(
      publishedResults.map((item) => item.studentId),
    );

    const writableStudents = students.filter(
      (item) => !publishedStudentIds.has(item.studentId),
    );

    // Include soft-deleted rows when checking existing unique records.
    // This prevents accidental conflicts or overwriting previous entries.

    const existingScores = await prisma.subjectComponentScore.findMany({
      where: {
        schoolId: SCHOOL_ID,
        academicSessionId: session.id,
        termId: term.id,
        classSubjectId: classSubject.id,
        studentId: { in: writableStudents.map((item) => item.studentId) },
        gradingComponentId: {
          in: components.map((component) => component.id),
        },
      },
      select: {
        studentId: true,
        gradingComponentId: true,
      },
    });

    const existingKeys = new Set(
      existingScores.map(
        (item) => `${item.studentId}:${item.gradingComponentId}`,
      ),
    );

    let prepared = 0;

    for (const enrollment of writableStudents) {
      for (const component of components) {
        const key = `${enrollment.studentId}:${component.id}`;

        if (existingKeys.has(key)) continue;

        const maximumMarks = Number(component.maximumMarks);
        const weight = Number(component.weight);

        if (!Number.isFinite(maximumMarks) || maximumMarks <= 0) {
          throw new Error(
            `Invalid maximum marks for ${component.name}.`,
          );
        }

        const percentage = generatePercentage(
          `${session.id}:${term.id}:${classSubject.id}:${key}`,
        );

        const score = Math.min(
          maximumMarks,
          round2((maximumMarks * percentage) / 100),
        );

        const actualPercentage = round2(
          (score / maximumMarks) * 100,
        );

        const contribution = round2(
          (actualPercentage * weight) / 100,
        );

        scoreRows.push({
          id: stableId(
            "component-score",
            `${session.id}:${term.id}:${classSubject.id}:${key}`,
          ),
          schoolId: SCHOOL_ID,
          studentId: enrollment.studentId,
          academicSessionId: session.id,
          termId: term.id,
          classSubjectId: classSubject.id,
          gradingComponentId: component.id,
          componentName: component.name,
          score: score.toFixed(2),
          maximumMarks: maximumMarks.toFixed(2),
          weight: weight.toFixed(2),
          percentage: actualPercentage.toFixed(2),
          contribution: contribution.toFixed(2),
          source: "MANUAL",
          enteredById: null,
          syncedAt: null,
        });

        prepared++;
      }
    }

    summary.push({
      className: academicClass.name,
      subject: classSubject.subject.name,
      programmeScope: classSubject.programId === null
        ? "ALL PROGRAMMES"
        : "PROGRAMME-SPECIFIC",
      students: writableStudents.length,
      components: components.length,
      scores: prepared,
    });
  }

  console.log("\nACADEMIC PERIOD");
  console.log({
    schoolId: SCHOOL_ID,
    session: session.name,
    term: term.name,
    configuration: configuration.name,
    configurationId: configuration.id,
    entryMode: configuration.entryMode,
  });

  console.table(summary);

  console.log("\nDEMO ENROLLMENTS INCLUDED:", demoEnrollments.length);
  console.log("NON-DEMO / UNVERIFIED ENROLLMENTS SKIPPED:", skippedNonDemoEnrollments);
  console.log("\nTOTAL SCORE RECORDS PREPARED:", scoreRows.length);

  if (scoreRows.length === 0) {
    console.log("\nNO NEW DEMO SCORES TO WRITE. Check that Primary 5 and Primary 6 have active demo enrollments and class-subject assignments.");
    return;
  }

  if (!CONFIRM_WRITE) {
    console.log("\nDRY RUN COMPLETE.");
    console.log("No database records were modified.");
    console.log(
      "Set CONFIRM_RESULT_ENTRY_SEED=true to write the scores.",
    );
    return;
  }

  const inserted = await insertInBatches(
    scoreRows,
    (batch) =>
      prisma.subjectComponentScore.createMany({
        data: batch,
        skipDuplicates: true,
      }),
  );

  console.log("\n======================================");
  console.log("RESULT ENTRY SEED COMPLETED");
  console.log("======================================");
  console.log({
    classes: foundTargets.size,
    classNames: [...TARGET_CLASSES.values()],
    gradingConfigurationId: configuration.id,
    gradingConfigurationName: configuration.name,
    demoEnrollmentsIncluded: demoEnrollments.length,
    nonDemoEnrollmentsSkipped: skippedNonDemoEnrollments,
    classSubjectAssignments: subjectsToSeed.length,
    duplicateAssignmentsSkipped,
    preparedScores: scoreRows.length,
    insertedScores: inserted,
    skippedExistingScores: scoreRows.length - inserted,
    academicSession: session.name,
    term: term.name,
  });
}

main()
  .catch((error: unknown) => {
    console.error("RESULT ENTRY SEED FAILED:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
