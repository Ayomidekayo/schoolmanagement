import "dotenv/config";
import { prisma } from "../apps/api/src/database/prisma.js";

/**
 * Bright Model Schools: provision school-level Subjects and ClassSubject rows.
 *
 * This is deliberately separate from academic-template.seed.ts, which seeds
 * global AcademicTemplate records and template programme suggestions. It does
 * not create the school's Subject catalogue or ClassSubject assignments.
 *
 * Safety:
 * - Defaults to DRY RUN.
 * - Requires explicit staging confirmation and exact database-host match.
 * - Refuses production and Vercel environments.
 * - Writes only Subject and ClassSubject rows for the selected school.
 * - Does not delete records or overwrite existing teacher/programme links.
 */

type SubjectDefinition = {
  code: string;
  name: string;
  description: string;
  classCodes: readonly string[];
};

const SCHOOL_SLUG = "bright-model-schools";
const REQUIRED_CLASS_CODES = [
  "PRI_1", "PRI_2", "PRI_3", "PRI_4", "PRI_5", "PRI_6",
  "JSS_1", "JSS_2", "JSS_3",
  "SS_1", "SS_2", "SS_3",
] as const;

const primaryClasses = ["PRI_1", "PRI_2", "PRI_3", "PRI_4", "PRI_5", "PRI_6"] as const;
const juniorClasses = ["JSS_1", "JSS_2", "JSS_3"] as const;
const seniorClasses = ["SS_1", "SS_2", "SS_3"] as const;
const allClasses = [...primaryClasses, ...juniorClasses, ...seniorClasses] as const;
const primaryAndJunior = [...primaryClasses, ...juniorClasses] as const;
const juniorAndSenior = [...juniorClasses, ...seniorClasses] as const;

// Representative Nigerian-school demo catalogue. Review against the school's
// approved curriculum before using these mappings as live academic policy.
const SUBJECTS: readonly SubjectDefinition[] = [
  { code: "ENG", name: "English Language", description: "English language and literacy.", classCodes: allClasses },
  { code: "MAT", name: "Mathematics", description: "Mathematics and numeracy.", classCodes: allClasses },
  { code: "CIVIC", name: "Civic Education", description: "Citizenship, values and civic responsibility.", classCodes: allClasses },
  { code: "ICT", name: "Computer Studies", description: "Computer studies and digital literacy.", classCodes: allClasses },
  { code: "PHE", name: "Physical and Health Education", description: "Physical education, health and wellbeing.", classCodes: allClasses },
  { code: "NIG_LANG", name: "Nigerian Language", description: "A Nigerian language offered by the school.", classCodes: primaryAndJunior },
  { code: "BASIC_SCI", name: "Basic Science", description: "Foundational science concepts.", classCodes: primaryAndJunior },
  { code: "SOC_STUD", name: "Social Studies", description: "People, society and the environment.", classCodes: primaryAndJunior },
  { code: "CULT_ART", name: "Cultural and Creative Arts", description: "Creative expression, arts and culture.", classCodes: primaryClasses },
  { code: "AGRIC", name: "Agricultural Science", description: "Agriculture, food systems and practical science.", classCodes: [...primaryClasses, ...juniorAndSenior] },
  { code: "HOME_ECON", name: "Home Economics", description: "Family and consumer science.", classCodes: [...primaryClasses, ...juniorClasses] },
  { code: "BASIC_TECH", name: "Basic Technology", description: "Foundational technology and practical design.", classCodes: juniorClasses },
  { code: "BUS_STUD", name: "Business Studies", description: "Foundations of business and enterprise.", classCodes: juniorClasses },
  { code: "FRENCH", name: "French", description: "French language studies.", classCodes: juniorClasses },
  { code: "REL_STUD", name: "Religious Studies", description: "Religious and moral education, according to school policy.", classCodes: juniorClasses },
  { code: "BIO", name: "Biology", description: "Biological sciences.", classCodes: seniorClasses },
  { code: "CHEM", name: "Chemistry", description: "Chemical sciences.", classCodes: seniorClasses },
  { code: "PHY", name: "Physics", description: "Physical sciences.", classCodes: seniorClasses },
  { code: "FUR_MATH", name: "Further Mathematics", description: "Advanced mathematics.", classCodes: seniorClasses },
  { code: "ECON", name: "Economics", description: "Economic systems and decision-making.", classCodes: seniorClasses },
  { code: "GOV", name: "Government", description: "Political systems and governance.", classCodes: seniorClasses },
  { code: "LIT_ENG", name: "Literature in English", description: "Literary texts and analysis.", classCodes: seniorClasses },
  { code: "COMMERCE", name: "Commerce", description: "Trade, business and commercial activities.", classCodes: seniorClasses },
  { code: "FIN_ACC", name: "Financial Accounting", description: "Accounting principles and financial records.", classCodes: seniorClasses },
  { code: "GEOG", name: "Geography", description: "Physical and human geography.", classCodes: seniorClasses },
];

function requiredEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`${name} must be configured.`);
  return value;
}

async function main(): Promise<void> {
  if (process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL)) {
    throw new Error("Subject provisioning is blocked in production/serverless environments.");
  }
  if (process.env.DEMO_SEED_TARGET !== "staging") {
    throw new Error('Set DEMO_SEED_TARGET="staging" only after verifying DATABASE_URL points to staging.');
  }
  if (process.env.DEMO_SEED_CONFIRM !== "I_HAVE_VERIFIED_THIS_IS_STAGING") {
    throw new Error('Set DEMO_SEED_CONFIRM="I_HAVE_VERIFIED_THIS_IS_STAGING" to confirm the target database.');
  }

  const databaseUrl = requiredEnv("DATABASE_URL");
  let actualHost: string;
  try {
    actualHost = new URL(databaseUrl).hostname;
  } catch {
    throw new Error("DATABASE_URL is not a valid URL. Its value will not be printed.");
  }
  const expectedHost = requiredEnv("DEMO_EXPECTED_DATABASE_HOST");
  if (actualHost.toLowerCase() !== expectedHost.toLowerCase()) {
    throw new Error(`Database host mismatch. Actual host is ${actualHost}; expected ${expectedHost}. No records were changed.`);
  }

  const dryRun = process.env.DEMO_SEED_DRY_RUN !== "false";
  if (!dryRun && process.env.DEMO_SUBJECTS_WRITE_CONFIRM !== "I_APPROVE_SUBJECT_SETUP_FOR_BRIGHT_MODEL_SCHOOLS") {
    throw new Error('For writes, set DEMO_SUBJECTS_WRITE_CONFIRM="I_APPROVE_SUBJECT_SETUP_FOR_BRIGHT_MODEL_SCHOOLS" after reviewing the dry-run report.');
  }

  console.log("====================================================");
  console.log("BRIGHT MODEL SCHOOLS SUBJECT PROVISIONER");
  console.log("====================================================");
  console.log(`Mode: ${dryRun ? "DRY RUN (no writes)" : "WRITE MODE"}`);
  console.log(`School: ${SCHOOL_SLUG}`);
  console.log(`Verified staging database host: ${actualHost}`);

  const school = await prisma.school.findUnique({
    where: { slug: SCHOOL_SLUG },
    select: { id: true, name: true, slug: true, status: true, isDeleted: true },
  });
  if (!school || school.isDeleted || school.status !== "ACTIVE") {
    throw new Error(`School ${SCHOOL_SLUG} was not found as active and non-deleted.`);
  }

  const classes = await prisma.academicClass.findMany({
    where: { schoolId: school.id, isDeleted: false, isActive: true },
    orderBy: [{ sequence: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      code: true,
      sections: {
        where: { isDeleted: false, isActive: true },
        select: { id: true, name: true, code: true },
        orderBy: [{ sequence: "asc" }, { name: "asc" }],
      },
    },
  });

  const classesByCode = new Map(classes.map((item) => [item.code.toUpperCase(), item]));
  const missingClasses = REQUIRED_CLASS_CODES.filter((code) => !classesByCode.has(code));
  if (missingClasses.length > 0) {
    throw new Error(`Required active classes are missing: ${missingClasses.join(", ")}. No records were changed.`);
  }

  const noSectionClasses = REQUIRED_CLASS_CODES.filter((code) => {
    const academicClass = classesByCode.get(code);
    return !academicClass || academicClass.sections.length === 0;
  });
  if (noSectionClasses.length > 0) {
    throw new Error(`These classes have no active sections: ${noSectionClasses.join(", ")}. Configure sections before seeding students.`);
  }

  const invalidMappings = SUBJECTS.flatMap((subject) => {
    const missing = subject.classCodes.filter((code) => !classesByCode.has(code));
    return missing.length ? [`${subject.code}: ${missing.join(", ")}`] : [];
  });
  if (invalidMappings.length > 0) {
    throw new Error(`Subject mappings reference missing classes: ${invalidMappings.join("; ")}`);
  }

  const existingSubjects = await prisma.subject.findMany({
    where: { schoolId: school.id, code: { in: SUBJECTS.map((item) => item.code) } },
    select: { id: true, code: true, isActive: true, isDeleted: true },
  });
  const subjectByCode = new Map(existingSubjects.map((item) => [item.code, item]));

  const plannedPairs = SUBJECTS.flatMap((subject) =>
    subject.classCodes.map((classCode) => ({
      subjectCode: subject.code,
      classCode,
      classId: classesByCode.get(classCode)!.id,
      existingSubjectId: subjectByCode.get(subject.code)?.id,
    })),
  );
  const existingPairFilters = plannedPairs
    .filter((pair) => pair.existingSubjectId)
    .map((pair) => ({ classId: pair.classId, subjectId: pair.existingSubjectId! }));
  const existingClassSubjects = existingPairFilters.length > 0
    ? await prisma.classSubject.findMany({
        where: { schoolId: school.id, OR: existingPairFilters },
        select: { id: true, classId: true, subjectId: true, isActive: true, isDeleted: true },
      })
    : [];
  const classSubjectByPair = new Map(
    existingClassSubjects.map((item) => [`${item.classId}:${item.subjectId}`, item]),
  );

  const subjectsToCreate = SUBJECTS.filter((item) => !subjectByCode.has(item.code));
  const subjectRowsToReactivate = SUBJECTS.filter((item) => {
    const existing = subjectByCode.get(item.code);
    return existing && (!existing.isActive || existing.isDeleted);
  });
  let assignmentsToCreate = 0;
  let assignmentsToReactivate = 0;
  for (const pair of plannedPairs) {
    const subjectId = pair.existingSubjectId;
    if (!subjectId) {
      assignmentsToCreate += 1;
      continue;
    }
    const existing = classSubjectByPair.get(`${pair.classId}:${subjectId}`);
    if (!existing) assignmentsToCreate += 1;
    else if (!existing.isActive || existing.isDeleted) assignmentsToReactivate += 1;
  }

  console.log(`School name: ${school.name}`);
  console.log(`Active classes checked: ${REQUIRED_CLASS_CODES.length}`);
  console.log(`Active sections checked: ${REQUIRED_CLASS_CODES.reduce((sum, code) => sum + classesByCode.get(code)!.sections.length, 0)}`);
  console.log(`Subject catalogue entries in this plan: ${SUBJECTS.length}`);
  console.log(`Class-subject assignments in this plan: ${plannedPairs.length}`);
  console.log(`Subjects to create: ${subjectsToCreate.length}`);
  console.log(`Existing subjects to reactivate: ${subjectRowsToReactivate.length}`);
  console.log(`Class-subject assignments to create: ${assignmentsToCreate}`);
  console.log(`Existing class-subject assignments to reactivate: ${assignmentsToReactivate}`);

  if (dryRun) {
    console.log("DRY RUN COMPLETE. No records were created, updated or deleted.");
    console.log("Review this report. To write, set DEMO_SEED_DRY_RUN=false and the explicit subject-write confirmation.");
    return;
  }

  await prisma.$transaction(async (tx) => {
    const subjectIds = new Map<string, string>();
    for (const subjectData of SUBJECTS) {
      const subject = await tx.subject.upsert({
        where: { schoolId_code: { schoolId: school.id, code: subjectData.code } },
        update: {
          name: subjectData.name,
          description: subjectData.description,
          isCompulsory: true,
          isActive: true,
          isDeleted: false,
        },
        create: {
          schoolId: school.id,
          name: subjectData.name,
          code: subjectData.code,
          description: subjectData.description,
          isCompulsory: true,
          isActive: true,
        },
        select: { id: true },
      });
      subjectIds.set(subjectData.code, subject.id);
    }

    for (const pair of plannedPairs) {
      const subjectId = subjectIds.get(pair.subjectCode);
      if (!subjectId) throw new Error(`Subject ${pair.subjectCode} was not provisioned.`);
   const existingClassSubject = await tx.classSubject.findFirst({
  where: {
    schoolId: school.id,
    classId: pair.classId,
    subjectId,
    programId: null,
  },
  select: {
    id: true,
  },
});

if (existingClassSubject) {
  await tx.classSubject.update({
    where: {
      id: existingClassSubject.id,
    },
    data: {
      isCompulsory: true,
      isActive: true,
      isDeleted: false,
      // Preserve existing teacher and programme assignments.
    },
  });
} else {
  await tx.classSubject.create({
    data: {
      schoolId: school.id,
      classId: pair.classId,
      subjectId,
      programId: null,
      isCompulsory: true,
      isActive: true,
    },
  });
}
    }
  }, {
    // Neon round-trips for 25 Subject upserts and 156 ClassSubject upserts
    // can exceed Prisma's 5-second interactive-transaction default.
    // Keep the operation atomic while allowing enough time for staging.
    maxWait: 15_000,
    timeout: 120_000,
  });

  console.log("====================================================");
  console.log("SUBJECT CATALOGUE AND CLASS ASSIGNMENTS READY");
  console.log(`Subjects processed: ${SUBJECTS.length}`);
  console.log(`Class-subject assignments processed: ${plannedPairs.length}`);
  console.log("Existing teacher and programme links were preserved.");
  console.log("====================================================");
}

main()
  .catch((error) => {
    console.error("Bright Model Schools subject provisioning failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
