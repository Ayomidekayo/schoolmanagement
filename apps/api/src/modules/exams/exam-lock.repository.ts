import type { Prisma } from "../../generated/prisma/client.js";

type Tx = Prisma.TransactionClient;

/**
 * Serializes draft mutations against publication and attempt creation.
 * Call inside the same transaction as the mutation.
 */
export async function lockExamRow(
  tx: Tx,
  schoolId: string,
  examId: string,
): Promise<void> {
  const rows = await tx.$queryRaw<Array<{ id: string }>>`
    SELECT "id"
    FROM "Exam"
    WHERE "id" = ${examId}
      AND "schoolId" = ${schoolId}
      AND "isDeleted" = false
    FOR UPDATE
  `;

  if (rows.length === 0) {
    throw new Error("Examination not found.");
  }
}

/**
 * Serializes revision-number allocation for one examination family.
 * The root revision row is the lock target for every revision in the family.
 */
export async function lockExamRevisionGroup(
  tx: Tx,
  schoolId: string,
  revisionGroupId: string,
): Promise<void> {
  const rows = await tx.$queryRaw<Array<{ id: string }>>`
    SELECT "id"
    FROM "Exam"
    WHERE "schoolId" = ${schoolId}
      AND "revisionGroupId" = ${revisionGroupId}
      AND "revisionOfId" IS NULL
      AND "isDeleted" = false
    FOR UPDATE
  `;

  if (rows.length === 0) {
    throw new Error("The examination revision family could not be found.");
  }
}
