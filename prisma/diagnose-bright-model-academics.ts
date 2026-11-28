import "dotenv/config";
import { prisma } from "../apps/api/src/database/prisma.js";

async function main() {
  const slug = (process.env.SCHOOL_SLUG ?? "bright-model-schools").trim().toLowerCase();
  const requestedClassCode = process.env.DEMO_CLASS_CODE?.trim().toLowerCase() || null;
  const requestedProgramCode = process.env.DEMO_PROGRAM_CODE?.trim().toLowerCase() || null;

  if (process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL)) {
    throw new Error("Diagnostic is blocked in production/serverless environments.");
  }
  if (process.env.DEMO_SEED_TARGET !== "staging" || process.env.DEMO_SEED_CONFIRM !== "I_HAVE_VERIFIED_THIS_IS_STAGING") {
    throw new Error("Set the staging confirmation variables only after verifying this is the staging database.");
  }
  const databaseUrl = process.env.DATABASE_URL?.trim();
  const expectedHost = process.env.DEMO_EXPECTED_DATABASE_HOST?.trim().toLowerCase();
  if (!databaseUrl || !expectedHost) {
    throw new Error("DATABASE_URL and DEMO_EXPECTED_DATABASE_HOST must be configured.");
  }
  const actualHost = new URL(databaseUrl).hostname.toLowerCase();
  if (actualHost !== expectedHost) {
    throw new Error(`Database host mismatch: actual ${actualHost}; expected ${expectedHost}.`);
  }

  console.log("====================================================");
  console.log("BRIGHT MODEL ACADEMIC CONFIGURATION DIAGNOSTIC");
  console.log("READ ONLY — NO DATABASE WRITES");
  console.log("====================================================");
  console.log(`Verified staging database host: ${actualHost}`);
  console.log(`School slug: ${slug}`);
  console.log(`DEMO_CLASS_CODE filter: ${requestedClassCode ?? "(not set)"}`);
  console.log(`DEMO_PROGRAM_CODE filter: ${requestedProgramCode ?? "(not set)"}`);

  const school = await prisma.school.findUnique({
    where: { slug },
    select: { id: true, name: true, slug: true, status: true, isDeleted: true },
  });

  if (!school || school.isDeleted || school.status !== "ACTIVE") {
    throw new Error(`School ${slug} was not found as active and non-deleted.`);
  }

  const classes = await prisma.academicClass.findMany({
    where: { schoolId: school.id },
    select: {
      id: true,
      name: true,
      code: true,
      isActive: true,
      isDeleted: true,
      sections: {
        select: {
          id: true,
          name: true,
          code: true,
          isActive: true,
          isDeleted: true,
          capacity: true,
        },
      },
      classSubjects: {
        select: {
          id: true,
          schoolId: true,
          isActive: true,
          isDeleted: true,
          programId: true,
          subject: { select: { id: true, name: true, code: true } },
          program: { select: { id: true, name: true, code: true } },
        },
      },
    },
    orderBy: [{ sequence: "asc" }, { name: "asc" }],
  });

  const summary = classes.map((academicClass) => {
    const activeSections = academicClass.sections.filter(
      (section) => section.isActive && !section.isDeleted,
    );
    const activeClassSubjects = academicClass.classSubjects.filter(
      (classSubject) =>
        classSubject.schoolId === school.id &&
        classSubject.isActive &&
        !classSubject.isDeleted,
    );
    const distinctSubjects = new Set(activeClassSubjects.map((item) => item.subject.id));
    const programmeCodes = [...new Set(
      activeClassSubjects.map((item) => item.program?.code ?? "(no programme)")
    )];

    return {
      name: academicClass.name,
      code: academicClass.code,
      classActive: academicClass.isActive && !academicClass.isDeleted,
      totalSections: academicClass.sections.length,
      activeSections: activeSections.length,
      totalClassSubjects: academicClass.classSubjects.length,
      activeClassSubjects: activeClassSubjects.length,
      distinctSubjects: distinctSubjects.size,
      programmeCodes,
      eligibleBeforeFilters:
        academicClass.isActive &&
        !academicClass.isDeleted &&
        activeSections.length > 0 &&
        activeClassSubjects.length > 0,
    };
  });

  const candidateClasses = summary.filter((item) => item.eligibleBeforeFilters);
  const afterClassFilter = requestedClassCode
    ? candidateClasses.filter((item) => item.code.toLowerCase() === requestedClassCode)
    : candidateClasses;

  const remainingProgrammeGroups = afterClassFilter.flatMap((item) => {
    const academicClass = classes.find((candidate) => candidate.code === item.code)!;
    const activeClassSubjects = academicClass.classSubjects.filter(
      (classSubject) =>
        classSubject.schoolId === school.id &&
        classSubject.isActive &&
        !classSubject.isDeleted,
    );
    const groups = new Map<string, typeof activeClassSubjects>();
    for (const classSubject of activeClassSubjects) {
      const key = classSubject.programId ?? "__NO_PROGRAM__";
      const bucket = groups.get(key) ?? [];
      bucket.push(classSubject);
      groups.set(key, bucket);
    }
    return [...groups.entries()].map(([key, group]) => ({
      classCode: item.code,
      programmeCode: group[0]?.program?.code ?? null,
      subjects: group.map((entry) => entry.subject.name),
      matchesProgrammeFilter:
        !requestedProgramCode ||
        (group[0]?.program?.code ?? null)?.toLowerCase() === requestedProgramCode,
    }));
  });

  const eligibleGroups = remainingProgrammeGroups.filter((group) => group.matchesProgrammeFilter);
  const totalEligibleSections = afterClassFilter.reduce((total, item) => total + item.activeSections, 0);

  console.log("\nSchool:", school.name, `(${school.slug})`);
  console.log(`Classes found: ${classes.length}`);
  console.log(`Classes eligible before optional filters: ${candidateClasses.length}`);
  console.log(`Classes after DEMO_CLASS_CODE filter: ${afterClassFilter.length}`);
  console.log(`Active sections in filtered classes: ${totalEligibleSections}`);
  console.log(`Programme groups before programme filter: ${remainingProgrammeGroups.length}`);
  console.log(`Programme groups after programme filter: ${eligibleGroups.length}`);

  console.log("\nPer-class details:");
  console.table(summary.map((item) => ({
    class: item.name,
    code: item.code,
    active: item.classActive,
    activeSections: item.activeSections,
    activeClassSubjects: item.activeClassSubjects,
    distinctSubjects: item.distinctSubjects,
    eligible: item.eligibleBeforeFilters,
    programmes: item.programmeCodes.join(", "),
  })));

  if (eligibleGroups.length) {
    console.log("\nEligible class/programme groups:");
    console.table(eligibleGroups.map((group) => ({
      class: group.classCode,
      programme: group.programmeCode ?? "(no programme)",
      subjects: group.subjects.join(", "),
    })));
  } else {
    console.log("\nNo eligible groups remain. Use the per-class details above to identify whether sections, class-subjects, or an optional filter is missing/mismatched.");
  }

  console.log("\nDiagnostic complete. No records were created, updated, or deleted.");
}

main()
  .catch((error) => {
    console.error("Academic diagnostic failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
