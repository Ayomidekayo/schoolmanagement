import "dotenv/config";
import bcrypt from "bcrypt";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { basename, dirname, resolve } from "node:path";
import { prisma } from "../apps/api/src/database/prisma.js";

/**
 * Bright Model Schools demo-data seeder.
 *
 * Creates/updates namespaced demo users, student records, current-term
 * enrollments, teacher records, teaching assignments, and unpublished exams.
 * It never deletes records and refuses to run outside a confirmed staging DB.
 *
 * IMPORTANT:
 * - It uses the school's EXISTING subject/class-subject setup. It does not
 *   create new Subject catalogue rows because the Subject model's required
 *   fields and unique constraints were not included in the supplied source.
 * - Generated exam questions are clearly marked synthetic load-test fixtures;
 *   they must be replaced with curriculum-aligned questions before publishing.
 * - The first run is a dry run. Set DEMO_SEED_DRY_RUN=false only after review.
 */

const EXPECTED_SCHOOL_SLUG = "bright-model-schools";
const STUDENT_COUNT = readPositiveInt("DEMO_STUDENT_COUNT", 500, 1, 1000);
const TEACHER_COUNT = readPositiveInt("DEMO_TEACHER_COUNT", 25, 1, 100);
const EXAM_COUNT = readPositiveInt("DEMO_EXAM_COUNT", 10, 1, 10);
const QUESTIONS_PER_EXAM = readPositiveInt("DEMO_QUESTIONS_PER_EXAM", 20, 1, 100);
const BCRYPT_ROUNDS = 12;
const EMAIL_DOMAIN = "schoolos.test";
const DRY_RUN = (process.env.DEMO_SEED_DRY_RUN ?? "true").toLowerCase() !== "false";
const BATCH_SIZE = readPositiveInt("DEMO_SEED_BATCH_SIZE", 10, 1, 50);

function readPositiveInt(name: string, fallback: number, min: number, max: number) {
  const raw = process.env[name];
  if (!raw) return fallback;
  const value = Number.parseInt(raw, 10);
  if (!Number.isInteger(value) || value < min || value > max) {
    throw new Error(`${name} must be an integer between ${min} and ${max}.`);
  }
  return value;
}

function requiredEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`${name} must be configured.`);
  return value;
}

function csvCell(value: string) {
  return `"${value.replaceAll('"', '""')}"`;
}

async function inBatches<T>(
  items: T[],
  batchSize: number,
  worker: (item: T, index: number) => Promise<void>,
) {
  for (let offset = 0; offset < items.length; offset += batchSize) {
    const batch = items.slice(offset, offset + batchSize);
    await Promise.all(batch.map((item, batchIndex) => worker(item, offset + batchIndex)));
  }
}

function buildStudentName(index: number) {
  const firstNames = [
    "Amina", "Chinedu", "Zainab", "Emeka", "Ifeoma", "Tunde", "Amara", "Seyi",
    "Hauwa", "Kelechi", "Damilola", "Oluwaseun", "Fatima", "Obinna", "Ada",
    "Babatunde", "Ngozi", "Femi", "Maryam", "Ibrahim", "Blessing", "David",
    "Esther", "Samuel", "Grace", "Daniel", "Chisom", "Ola", "Mariam", "Joseph",
  ];
  const lastNames = [
    "Adebayo", "Okafor", "Ibrahim", "Bello", "Eze", "Balogun", "Adeyemi", "Okonkwo",
    "Abubakar", "Nwosu", "Olawale", "Yusuf", "Onyeka", "Fashola", "Mohammed",
    "Udo", "Akinyemi", "Ojo", "Nwachukwu", "Lawal", "Okeke", "Ogunleye",
    "Suleiman", "Ekwueme", "Afolabi", "Agu", "Oni", "Danladi", "Oladipo", "Chukwu",
  ];
  const firstName = firstNames[index % firstNames.length]!;
  const lastName = lastNames[Math.floor(index / firstNames.length) % lastNames.length]!;
  const cycle = Math.floor(index / (firstNames.length * lastNames.length));
  return {
    firstName,
    lastName: cycle > 0 ? `${lastName}-${cycle + 1}` : lastName,
  };
}

function buildTeacherName(index: number) {
  const firstNames = [
    "Grace", "Samuel", "Esther", "Daniel", "Aisha", "Peter", "Chinyere", "Michael",
    "Ruth", "Tunde", "Ngozi", "Ibrahim", "Deborah", "Chukwudi", "Mary",
    "Oluwatobi", "Fatima", "Emeka", "Blessing", "David", "Hauwa", "Joseph",
    "Adaeze", "Babatunde", "Mariam",
  ];
  const lastNames = [
    "Okoro", "Adebayo", "Bello", "Eze", "Ibrahim", "Nwankwo", "Ojo", "Adekunle",
    "Umar", "Obi", "Balogun", "Yusuf", "Nwachukwu", "Olawale", "Mohammed",
    "Agu", "Ogunleye", "Okafor", "Lawal", "Akinyemi", "Suleiman", "Fashola",
    "Ekwueme", "Onyeka", "Chukwu",
  ];
  return { firstName: firstNames[index]!, lastName: lastNames[index]! };
}

function makeDemoQuestion(subjectName: string, order: number) {
  const choices = ["A", "B", "C", "D"] as const;
  const correctOption = choices[(order - 1) % choices.length]!;
  const options = choices.map((option) => ({
    option,
    text: option === correctOption
      ? `[DEMO FIXTURE] Correct response for ${subjectName} item ${order}`
      : `[DEMO FIXTURE] Distractor ${option} for ${subjectName} item ${order}`,
  }));
  return {
    questionText: `[DEMO LOAD TEST] ${subjectName}: select the configured correct response for practice item ${order}.`,
    correctOption,
    explanation: "Synthetic load-test fixture only. Replace with a curriculum-aligned explanation before publishing.",
    options,
  };
}

async function main() {
  if (process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL)) {
    throw new Error("Demo seeding is blocked in production/serverless environments.");
  }
  if (process.env.DEMO_SEED_TARGET !== "staging") {
    throw new Error('Set DEMO_SEED_TARGET="staging" only after verifying DATABASE_URL points to your staging database.');
  }
  if (process.env.DEMO_SEED_CONFIRM !== "I_HAVE_VERIFIED_THIS_IS_STAGING") {
    throw new Error('Set DEMO_SEED_CONFIRM="I_HAVE_VERIFIED_THIS_IS_STAGING" to confirm the target database.');
  }

  const schoolSlug = requiredEnv("SCHOOL_SLUG").toLowerCase();
  if (schoolSlug !== EXPECTED_SCHOOL_SLUG) {
    throw new Error(`This seeder is locked to ${EXPECTED_SCHOOL_SLUG}; received ${schoolSlug}.`);
  }

  const testPassword = requiredEnv("DEMO_TEST_PASSWORD");
  if (testPassword.length < 12) {
    throw new Error("DEMO_TEST_PASSWORD must be at least 12 characters long.");
  }

  const databaseUrl = requiredEnv("DATABASE_URL");
  let databaseHost = "";
  try {
    databaseHost = new URL(databaseUrl).hostname;
  } catch {
    throw new Error("DATABASE_URL is not a valid URL. Its value will not be printed.");
  }
  const expectedDatabaseHost = requiredEnv("DEMO_EXPECTED_DATABASE_HOST").toLowerCase();
  if (databaseHost.toLowerCase() !== expectedDatabaseHost) {
    throw new Error(`Database host mismatch. Actual host is ${databaseHost}; expected ${expectedDatabaseHost}. No records were changed.`);
  }

  console.log("====================================================");
  console.log("BRIGHT MODEL SCHOOLS DEMO DATA SEEDER");
  console.log("====================================================");
  console.log(`Mode: ${DRY_RUN ? "DRY RUN (no writes)" : "WRITE MODE"}`);
  console.log(`Target school slug: ${schoolSlug}`);
  console.log(`Database host: ${databaseHost}`);
  console.log(`Requested records: ${STUDENT_COUNT} students, ${TEACHER_COUNT} teachers, ${EXAM_COUNT} draft exams, ${QUESTIONS_PER_EXAM} questions per exam.`);

  const school = await prisma.school.findUnique({
    where: { slug: schoolSlug },
    select: { id: true, name: true, slug: true, status: true, isDeleted: true },
  });
  if (!school || school.isDeleted || school.status !== "ACTIVE") {
    throw new Error(`School ${schoolSlug} was not found as an active, non-deleted school.`);
  }

  const [studentRole, teacherRole, adminMembership, sessions] = await Promise.all([
    prisma.schoolRole.findFirst({
      where: { schoolId: school.id, code: "STUDENT", isActive: true, isDeleted: false },
      select: { id: true },
    }),
    prisma.schoolRole.findFirst({
      where: { schoolId: school.id, code: "TEACHER", isActive: true, isDeleted: false },
      select: { id: true },
    }),
    prisma.schoolMembership.findFirst({
      where: {
        schoolId: school.id,
        status: "ACTIVE",
        isDeleted: false,
        roles: { some: { role: { code: { in: ["SCHOOL_OWNER", "SCHOOL_ADMIN"] }, isActive: true, isDeleted: false } } },
      },
      select: { id: true, userId: true },
    }),
    prisma.academicSession.findMany({
      where: { schoolId: school.id, isDeleted: false, isActive: true },
      orderBy: [{ isCurrent: "desc" }, { startDate: "desc" }],
      take: 5,
      select: { id: true, name: true, isCurrent: true },
    }),
  ]);

  if (!studentRole) throw new Error('School role "STUDENT" is missing. Run the existing RBAC seed first.');
  if (!teacherRole) throw new Error('School role "TEACHER" is missing. Run the existing RBAC seed first.');
  if (!adminMembership?.userId) {
    throw new Error("An active SCHOOL_OWNER or SCHOOL_ADMIN membership is required for auditable teaching assignments.");
  }
  const session = sessions[0];
  if (!session) throw new Error("No active academic session exists for this school. Configure one before seeding.");

  const terms = await prisma.term.findMany({
    where: { academicSessionId: session.id, isDeleted: false, isActive: true },
    orderBy: [{ isCurrent: "desc" }, { sequence: "desc" }],
    take: 5,
    select: { id: true, name: true, isCurrent: true },
  });
  const term = terms[0];
  if (!term) throw new Error(`No active term exists in academic session "${session.name}".`);

  const classCandidates = await prisma.academicClass.findMany({
    where: {
      schoolId: school.id,
      isDeleted: false,
      isActive: true,
      sections: { some: { isDeleted: false, isActive: true } },
      classSubjects: { some: { schoolId: school.id, isDeleted: false, isActive: true } },
    },
    include: {
      level: { select: { name: true } },
      sections: {
        where: { isDeleted: false, isActive: true },
        orderBy: [{ sequence: "asc" }, { name: "asc" }],
        select: { id: true, name: true, code: true, capacity: true },
      },
      classSubjects: {
        where: { schoolId: school.id, isDeleted: false, isActive: true },
        include: {
          subject: { select: { id: true, name: true, code: true } },
          program: { select: { id: true, name: true, code: true } },
        },
        orderBy: { createdAt: "asc" },
      },
    },
    orderBy: [{ sequence: "asc" }, { name: "asc" }],
  });

  const requestedClassCode = process.env.DEMO_CLASS_CODE?.trim().toLowerCase();
  const requestedProgramCode = process.env.DEMO_PROGRAM_CODE?.trim().toLowerCase();
  const eligibleClasses = requestedClassCode
    ? classCandidates.filter((item) => item.code.toLowerCase() === requestedClassCode)
    : classCandidates;
  if (requestedClassCode && eligibleClasses.length === 0) {
    throw new Error(`DEMO_CLASS_CODE "${requestedClassCode}" was not found among eligible active classes.`);
  }

  type ClassCandidate = (typeof classCandidates)[number];
  type ProgramGroup = {
    academicClass: ClassCandidate;
    programId: string | null;
    programCode: string | null;
    classSubjects: ClassCandidate["classSubjects"];
  };
  const programGroups: ProgramGroup[] = [];
  for (const academicClass of eligibleClasses) {
    const groups = new Map<string, ClassCandidate["classSubjects"]>();
    for (const classSubject of academicClass.classSubjects) {
      const key = classSubject.programId ?? "__NO_PROGRAM__";
      const bucket = groups.get(key) ?? [];
      bucket.push(classSubject);
      groups.set(key, bucket);
    }
    for (const [key, classSubjects] of groups) {
      const programCode = classSubjects[0]?.program?.code ?? null;
      if (requestedProgramCode && programCode?.toLowerCase() !== requestedProgramCode) continue;
      programGroups.push({
        academicClass,
        programId: key === "__NO_PROGRAM__" ? null : key,
        programCode,
        classSubjects,
      });
    }
  }

  const placements = programGroups.flatMap((group) =>
    group.academicClass.sections.map((section) => ({
      academicClass: group.academicClass,
      section,
      programId: group.programId,
      programCode: group.programCode,
      classSubjects: group.classSubjects,
    })),
  );
  if (!placements.length) {
    throw new Error("No eligible class/section/programme placements were found. Check active sections and class-subject setup.");
  }

  const classSubjectTargets = programGroups.flatMap((group) =>
    group.classSubjects.map((classSubject) => ({
      academicClass: group.academicClass,
      programId: group.programId,
      programCode: group.programCode,
      classSubject,
    })),
  );
  const uniqueClassSubjectTargets = Array.from(
    new Map(classSubjectTargets.map((item) => [item.classSubject.id, item])).values(),
  );
  if (!uniqueClassSubjectTargets.length) {
    throw new Error("No active class-subject assignments were found for the selected school/classes.");
  }

  const uniqueSubjects = Array.from(
    new Map(uniqueClassSubjectTargets.map((item) => [item.classSubject.subject.id, item.classSubject.subject])).values(),
  );
  const placementCounts = new Map<string, number>();
  placements.forEach((placement) => {
    const key = `${placement.academicClass.code} / ${placement.section.name}${placement.programCode ? ` / ${placement.programCode}` : ""}`;
    placementCounts.set(key, 0);
  });

  const existingDemoExams = await prisma.exam.findMany({
    where: { schoolId: school.id, isDeleted: false, name: { startsWith: "[DEMO LOAD TEST]" } },
    select: { id: true, name: true, status: true, publicationStatus: true },
  });
  const lockedDemoExam = existingDemoExams.find(
    (exam) => exam.status !== "DRAFT" || exam.publicationStatus !== "UNPUBLISHED",
  );
  if (lockedDemoExam) {
    throw new Error(`Demo exam "${lockedDemoExam.name}" is no longer an unpublished draft. Refusing to modify published/active demo exams.`);
  }

  const capacityTotal = placements.reduce((sum, placement) => sum + (placement.section.capacity ?? 0), 0);
  console.log(`School: ${school.name} (${school.slug})`);
  console.log(`Academic session: ${session.name}; term: ${term.name}`);
  console.log(`Eligible classes: ${new Set(placements.map((item) => item.academicClass.id)).size}`);
  console.log(`Eligible sections/programme placements: ${placements.length}`);
  console.log(`Existing subject catalogue entries represented: ${uniqueSubjects.length}`);
  console.log(`Existing class-subject assignments: ${uniqueClassSubjectTargets.length}`);
  console.log(`Aggregate configured section capacity: ${capacityTotal || "not specified"}`);
  if (capacityTotal > 0 && capacityTotal < STUDENT_COUNT) {
    console.warn(`WARNING: configured section capacity (${capacityTotal}) is below the requested ${STUDENT_COUNT} students. The script does not override capacity limits.`);
  }
  if (uniqueSubjects.length < EXAM_COUNT) {
    console.warn(`Only ${uniqueSubjects.length} distinct existing subjects are configured. The ${EXAM_COUNT} exams will reuse eligible class-subject assignments as needed.`);
  }

  if (DRY_RUN) {
    console.log("DRY RUN COMPLETE. No records were created or updated.");
    console.log("Review the counts above, then set DEMO_SEED_DRY_RUN=false to execute against the same verified staging database.");
    return;
  }

  const passwordHash = await bcrypt.hash(testPassword, BCRYPT_ROUNDS);
  const now = new Date();
  const emailPrefix = school.slug.toLowerCase().replace(/[^a-z0-9-]/g, "-");
  const accountRows: string[] = ["role,email,login_password,admission_number,staff_number"];
  const studentNames = Array.from({ length: STUDENT_COUNT }, (_, index) => buildStudentName(index));

  console.log("Creating/updating 500 demo students and distributing enrollments...");
  const studentIndices = Array.from({ length: STUDENT_COUNT }, (_, index) => index);
  await inBatches(studentIndices, BATCH_SIZE, async (index) => {
    const number = index + 1;
    const studentNumber = String(number).padStart(4, "0");
    const email = `demo.${emailPrefix}.student${studentNumber}@${EMAIL_DOMAIN}`;
    const admissionNumber = `DEMO-${emailPrefix.toUpperCase()}-${studentNumber}`;
    const name = studentNames[index]!;
    const placement = placements[index % placements.length]!;
    const placementKey = `${placement.academicClass.code} / ${placement.section.name}${placement.programCode ? ` / ${placement.programCode}` : ""}`;
    const dateOfBirth = new Date(2009 + (index % 7), index % 12, 1 + (index % 27));

    const user = await prisma.user.upsert({
      where: { email },
      update: {
        firstName: name.firstName,
        lastName: name.lastName,
        passwordHash,
        status: "ACTIVE",
        emailVerifiedAt: now,
      },
      create: {
        email,
        passwordHash,
        firstName: name.firstName,
        lastName: name.lastName,
        status: "ACTIVE",
        emailVerifiedAt: now,
      },
      select: { id: true },
    });

    const membership = await prisma.schoolMembership.upsert({
      where: { schoolId_userId: { schoolId: school.id, userId: user.id } },
      update: { status: "ACTIVE", leftAt: null, isDeleted: false },
      create: { schoolId: school.id, userId: user.id, status: "ACTIVE" },
      select: { id: true },
    });

    await prisma.userRole.upsert({
      where: { membershipId_roleId: { membershipId: membership.id, roleId: studentRole.id } },
      update: { schoolId: school.id },
      create: { schoolId: school.id, membershipId: membership.id, roleId: studentRole.id },
    });

    const student = await prisma.student.upsert({
      where: { schoolId_admissionNumber: { schoolId: school.id, admissionNumber } },
      update: {
        userId: user.id,
        firstName: name.firstName,
        lastName: name.lastName,
        email,
        dateOfBirth,
        status: "ACTIVE",
        isDeleted: false,
      },
      create: {
        schoolId: school.id,
        userId: user.id,
        admissionNumber,
        firstName: name.firstName,
        lastName: name.lastName,
        email,
        dateOfBirth,
        status: "ACTIVE",
      },
      select: { id: true },
    });

    await prisma.enrollment.upsert({
      where: {
        studentId_academicSessionId_termId: {
          studentId: student.id,
          academicSessionId: session.id,
          termId: term.id,
        },
      },
      update: {
        classId: placement.academicClass.id,
        sectionId: placement.section.id,
        programId: placement.programId,
        status: "ACTIVE",
        isDeleted: false,
      },
      create: {
        studentId: student.id,
        academicSessionId: session.id,
        termId: term.id,
        classId: placement.academicClass.id,
        sectionId: placement.section.id,
        programId: placement.programId,
        status: "ACTIVE",
      },
    });

    placementCounts.set(placementKey, (placementCounts.get(placementKey) ?? 0) + 1);
    accountRows[index + 1] = ["STUDENT", email, testPassword, admissionNumber, ""].map(csvCell).join(",");
  });

  console.log("Creating/updating 25 demo teacher accounts...");
  const teacherRecords: Array<{
    staffId: string;
    userId: string;
    membershipId: string;
    email: string;
    staffNumber: string;
  }> = [];
  const teacherIndices = Array.from({ length: TEACHER_COUNT }, (_, index) => index);
  await inBatches(teacherIndices, BATCH_SIZE, async (index) => {
    const teacherNumber = String(index + 1).padStart(3, "0");
    const email = `demo.${emailPrefix}.teacher${teacherNumber}@${EMAIL_DOMAIN}`;
    const staffNumber = `DEMO-TCH-${teacherNumber}`;
    const name = buildTeacherName(index);

    const user = await prisma.user.upsert({
      where: { email },
      update: {
        firstName: name.firstName,
        lastName: name.lastName,
        passwordHash,
        status: "ACTIVE",
        emailVerifiedAt: now,
      },
      create: {
        email,
        passwordHash,
        firstName: name.firstName,
        lastName: name.lastName,
        status: "ACTIVE",
        emailVerifiedAt: now,
      },
      select: { id: true },
    });

    const membership = await prisma.schoolMembership.upsert({
      where: { schoolId_userId: { schoolId: school.id, userId: user.id } },
      update: { status: "ACTIVE", leftAt: null, isDeleted: false },
      create: { schoolId: school.id, userId: user.id, status: "ACTIVE" },
      select: { id: true },
    });

    await prisma.userRole.upsert({
      where: { membershipId_roleId: { membershipId: membership.id, roleId: teacherRole.id } },
      update: { schoolId: school.id },
      create: { schoolId: school.id, membershipId: membership.id, roleId: teacherRole.id },
    });

    const staff = await prisma.staff.upsert({
      where: { schoolId_staffNumber: { schoolId: school.id, staffNumber } },
      update: {
        userId: user.id,
        firstName: name.firstName,
        lastName: name.lastName,
        email,
        staffType: "TEACHER",
        status: "ACTIVE",
        isDeleted: false,
      },
      create: {
        schoolId: school.id,
        userId: user.id,
        staffNumber,
        firstName: name.firstName,
        lastName: name.lastName,
        email,
        staffType: "TEACHER",
        status: "ACTIVE",
      },
      select: { id: true },
    });

    teacherRecords[index] = { staffId: staff.id, userId: user.id, membershipId: membership.id, email, staffNumber };
    accountRows[STUDENT_COUNT + index + 1] = ["TEACHER", email, testPassword, "", staffNumber].map(csvCell).join(",");
  });

  console.log("Assigning teachers across existing classes and subjects...");
  for (let index = 0; index < teacherRecords.length; index += 1) {
    const teacher = teacherRecords[index]!;
    const target = uniqueClassSubjectTargets[index % uniqueClassSubjectTargets.length]!;
    const existingClassAssignment = await prisma.staffClassAssignment.findFirst({
      where: {
        schoolId: school.id,
        staffId: teacher.staffId,
        academicSessionId: session.id,
        classId: target.academicClass.id,
        isActive: true,
      },
      select: { id: true },
    });
    if (!existingClassAssignment) {
      await prisma.staffClassAssignment.create({
        data: {
          schoolId: school.id,
          staffId: teacher.staffId,
          academicSessionId: session.id,
          classId: target.academicClass.id,
          assignedByMembershipId: adminMembership.id,
          isClassTeacher: false,
          isActive: true,
        },
      });
    }

    const existingSubjectAssignment = await prisma.staffSubjectAssignment.findFirst({
      where: {
        schoolId: school.id,
        staffId: teacher.staffId,
        classSubjectId: target.classSubject.id,
        academicSessionId: session.id,
        isActive: true,
      },
      select: { id: true },
    });
    if (!existingSubjectAssignment) {
      await prisma.staffSubjectAssignment.create({
        data: {
          schoolId: school.id,
          staffId: teacher.staffId,
          classSubjectId: target.classSubject.id,
          academicSessionId: session.id,
          assignedByMembershipId: adminMembership.id,
          isActive: true,
        },
      });
    }
  }

  for (let index = 0; index < uniqueClassSubjectTargets.length; index += 1) {
    const target = uniqueClassSubjectTargets[index]!;
    const teacher = teacherRecords[index % teacherRecords.length]!;
    await prisma.classSubject.update({
      where: { id: target.classSubject.id },
      data: { teacherId: teacher.staffId, teacherSchoolId: school.id },
    });

    const existingAssignment = await prisma.staffSubjectAssignment.findFirst({
      where: {
        schoolId: school.id,
        staffId: teacher.staffId,
        classSubjectId: target.classSubject.id,
        academicSessionId: session.id,
        isActive: true,
      },
      select: { id: true },
    });
    if (!existingAssignment) {
      await prisma.staffSubjectAssignment.create({
        data: {
          schoolId: school.id,
          staffId: teacher.staffId,
          classSubjectId: target.classSubject.id,
          academicSessionId: session.id,
          assignedByMembershipId: adminMembership.id,
          isActive: true,
        },
      });
    }
  }

  console.log("Creating/updating unpublished demo examinations and synthetic questions...");
  const createdExamIds: string[] = [];
  for (let index = 0; index < EXAM_COUNT; index += 1) {
    const target = uniqueClassSubjectTargets[index % uniqueClassSubjectTargets.length]!;
    const classSubject = target.classSubject;
    const subjectName = classSubject.subject.name;
    const classCode = target.academicClass.code;
    const examName = `[DEMO LOAD TEST] ${String(index + 1).padStart(2, "0")} - ${classCode} - ${subjectName}`;
    const existingExam = await prisma.exam.findFirst({
      where: { schoolId: school.id, name: examName, isDeleted: false },
      select: { id: true, status: true, publicationStatus: true },
    });
    if (existingExam && (existingExam.status !== "DRAFT" || existingExam.publicationStatus !== "UNPUBLISHED")) {
      throw new Error(`Exam "${examName}" is no longer an unpublished draft; refusing to modify it.`);
    }

    const startDate = new Date(Date.now() - 5 * 60 * 1000);
    const endDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const exam = existingExam
      ? await prisma.exam.update({
          where: { id: existingExam.id },
          data: {
            academicSessionId: session.id,
            termId: term.id,
            classId: target.academicClass.id,
            sectionId: null,
            type: "CBT",
            status: "DRAFT",
            publicationStatus: "UNPUBLISHED",
            description: "Synthetic SchoolOS load-test examination. Replace fixture questions and review before publishing.",
            startDate,
            endDate,
            durationMinutes: 60,
            createdById: adminMembership.userId,
          },
          select: { id: true },
        })
      : await prisma.exam.create({
          data: {
            schoolId: school.id,
            academicSessionId: session.id,
            termId: term.id,
            classId: target.academicClass.id,
            sectionId: null,
            name: examName,
            type: "CBT",
            status: "DRAFT",
            publicationStatus: "UNPUBLISHED",
            description: "Synthetic SchoolOS load-test examination. Replace fixture questions and review before publishing.",
            startDate,
            endDate,
            durationMinutes: 60,
            createdById: adminMembership.userId,
          },
          select: { id: true },
        });

    const examSubject = await prisma.examSubject.upsert({
      where: { examId_classSubjectId: { examId: exam.id, classSubjectId: classSubject.id } },
      update: {
        totalMarks: QUESTIONS_PER_EXAM,
        passMark: Math.ceil(QUESTIONS_PER_EXAM / 2),
        shuffleQuestions: false,
        isDeleted: false,
      },
      create: {
        examId: exam.id,
        classSubjectId: classSubject.id,
        totalMarks: QUESTIONS_PER_EXAM,
        passMark: Math.ceil(QUESTIONS_PER_EXAM / 2),
        shuffleQuestions: false,
      },
      select: { id: true },
    });

    for (let questionOrder = 1; questionOrder <= QUESTIONS_PER_EXAM; questionOrder += 1) {
      const questionData = makeDemoQuestion(subjectName, questionOrder);
      const question = await prisma.examQuestion.upsert({
        where: { examSubjectId_order: { examSubjectId: examSubject.id, order: questionOrder } },
        update: {
          questionType: "MULTIPLE_CHOICE",
          questionText: questionData.questionText,
          marks: 1,
          correctOption: questionData.correctOption,
          explanation: questionData.explanation,
          isDeleted: false,
        },
        create: {
          examSubjectId: examSubject.id,
          questionType: "MULTIPLE_CHOICE",
          questionText: questionData.questionText,
          marks: 1,
          order: questionOrder,
          correctOption: questionData.correctOption,
          explanation: questionData.explanation,
        },
        select: { id: true },
      });

      for (const option of questionData.options) {
        await prisma.examQuestionOption.upsert({
          where: { questionId_option: { questionId: question.id, option: option.option } },
          update: { text: option.text, isDeleted: false },
          create: { questionId: question.id, option: option.option, text: option.text },
        });
      }
    }

    createdExamIds.push(exam.id);
    console.log(`Prepared draft ${index + 1}/${EXAM_COUNT}: ${examName}`);
  }

  const credentialFile = resolve(process.env.DEMO_ACCOUNTS_FILE || "load-tests/data/bright-model-demo-accounts.csv");
  await mkdir(dirname(credentialFile), { recursive: true });
  await writeFile(credentialFile, `${accountRows.filter(Boolean).join("\n")}\n`, "utf8");

  const localGitignore = resolve(dirname(credentialFile), ".gitignore");
  let gitignoreText = "";
  try {
    gitignoreText = await readFile(localGitignore, "utf8");
  } catch {
    // The local ignore file may not exist yet.
  }
  if (!gitignoreText.split(/\r?\n/).includes(basename(credentialFile))) {
    const separator = gitignoreText.length > 0 && !gitignoreText.endsWith("\n") ? "\n" : "";
    await writeFile(localGitignore, `${gitignoreText}${separator}${basename(credentialFile)}\n`, "utf8");
  }

  console.log("====================================================");
  console.log("BRIGHT MODEL SCHOOLS DEMO DATA READY");
  console.log("====================================================");
  console.log(`School: ${school.name} (${school.slug})`);
  console.log(`Academic session: ${session.name}`);
  console.log(`Term: ${term.name}`);
  console.log(`Students created/updated: ${STUDENT_COUNT}`);
  console.log(`Teachers created/updated: ${TEACHER_COUNT}`);
  console.log(`Existing subjects used: ${uniqueSubjects.length}`);
  console.log(`Class-subject assignments available: ${uniqueClassSubjectTargets.length}`);
  console.log(`Draft examinations created/updated: ${createdExamIds.length}`);
  console.log(`Questions per examination: ${QUESTIONS_PER_EXAM}`);
  console.log(`Total synthetic questions: ${createdExamIds.length * QUESTIONS_PER_EXAM}`);
  console.log(`Credential CSV: ${credentialFile}`);
  console.log("Exams remain DRAFT / UNPUBLISHED. Synthetic questions are for testing only and are not ready for student assessment.");
  console.log("====================================================");
  console.log("Enrollment distribution:");
  for (const [placement, count] of placementCounts.entries()) {
    if (count > 0) console.log(`- ${placement}: ${count}`);
  }
}

main()
  .catch((error) => {
    console.error("Bright Model Schools demo seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
