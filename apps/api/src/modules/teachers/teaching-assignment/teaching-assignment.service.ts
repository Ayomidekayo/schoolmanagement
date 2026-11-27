import * as repository from "./teaching-assignment.repository.js";

import {
  resolveAcademicContext,
} from "../../academics/academic-context/academic-context.service.js";

import type {
  CreateTeachingAssignmentInput,
  ResolvedCreateTeachingAssignmentInput,
  TeachingAssignmentListQuery,
  UpdateTeachingAssignmentInput,
} from "./teaching-assignment.schema.js";

/* ============================================================
   LIST ASSIGNMENTS
============================================================ */

export async function listTeachingAssignments(
  schoolId: string,
  query: TeachingAssignmentListQuery,
  campusId?: string,
) {
  // Resolve the requested academic session.
  // Historical sessions are allowed for read operations.
  const academicContext =
    await resolveAcademicContext({
      schoolId,
      campusId,
      academicSessionId: query.academicSessionId,
      requireTerm: false,
    });

  const result =
    await repository.findTeachingAssignments(
      schoolId,
      {
        ...query,
        academicSessionId:
          academicContext.academicSessionId,
      },
    );

  return {
    ...result,
    academicContext,
  };
}

/* ============================================================
   CREATE ASSIGNMENT
============================================================ */

export async function createTeachingAssignment(
  schoolId: string,
  assignedByMembershipId: string,
  input: CreateTeachingAssignmentInput,
  campusId?: string,
) {
  if (!assignedByMembershipId) {
    throw new Error(
      "An authenticated school membership is required to create a teaching assignment.",
    );
  }
    if (
    input.assignmentType === "SUBJECT_TEACHER" &&
    !input.classSubjectId
  ) {
    throw new Error(
      "A class-subject allocation is required for a subject teacher assignment.",
    );
  }

  if (
    input.assignmentType === "CLASS_TEACHER" &&
    input.classSubjectId
  ) {
    throw new Error(
      "A class teacher assignment must not include a class-subject allocation.",
    );
  }

  const validFrom = input.validFrom ?? new Date();

  // Resolve the current session by default.
  // Explicit historical session IDs are also validated.
  const academicContext =
    await resolveAcademicContext({
      schoolId,
      campusId,
      academicSessionId: input.academicSessionId,
      requireTerm: false,
    });

  // Prevent creating new assignments in inactive
  // historical academic sessions.
  if (!academicContext.academicSession.isActive) {
    throw new Error(
      "New teaching assignments cannot be created in an inactive academic session.",
    );
  }

  // Validate the final effective date range.
  if (
    input.validUntil &&
    input.validUntil < validFrom
  ) {
    throw new Error(
      "The assignment end date cannot be earlier than its start date.",
    );
  }

  // The repository must receive a resolved session ID.
  const resolvedInput: ResolvedCreateTeachingAssignmentInput = {
    ...input,
    academicSessionId:
      academicContext.academicSessionId,
    validFrom,
  };

  return repository.createTeachingAssignment(
    schoolId,
    assignedByMembershipId,
    resolvedInput,
  );
}

/* ============================================================
   GET ASSIGNMENT BY ID
============================================================ */

export async function getTeachingAssignmentById(
  schoolId: string,
  id: string,
) {
  const assignment =
    await repository.findTeachingAssignmentById(
      schoolId,
      id,
    );

  if (!assignment) {
    throw new Error(
      "Teaching assignment not found.",
    );
  }

  return assignment;
}

/* ============================================================
   UPDATE ASSIGNMENT
============================================================ */

export async function updateTeachingAssignment(
  schoolId: string,
  id: string,
  input: UpdateTeachingAssignmentInput,
) {
  const existing =
    await repository.findTeachingAssignmentById(
      schoolId,
      id,
    );

  if (!existing) {
    throw new Error(
      "Teaching assignment not found.",
    );
  }

  // Validate the date only when a new end date is supplied.
  if (
    input.validUntil !== undefined &&
    input.validUntil !== null &&
    input.validUntil < existing.validFrom
  ) {
    throw new Error(
      "The assignment end date cannot be earlier than its start date.",
    );
  }

  if (
    existing.isActive === false &&
    input.validUntil === null
  ) {
    throw new Error(
      "An inactive assignment cannot have its end date cleared.",
    );
  }

  const updated =
    await repository.updateTeachingAssignment(
      schoolId,
      id,
      existing.assignmentType,
      input,
    );

  if (!updated) {
    throw new Error(
      "Unable to update teaching assignment.",
    );
  }

  return updated;
}

/* ============================================================
   DEACTIVATE ASSIGNMENT
============================================================ */

export async function deleteTeachingAssignment(
  schoolId: string,
  id: string,
) {
  const existing =
    await repository.findTeachingAssignmentById(
      schoolId,
      id,
    );

  if (!existing) {
    throw new Error(
      "Teaching assignment not found.",
    );
  }

  if (!existing.isActive) {
    throw new Error(
      "This teaching assignment is already inactive.",
    );
  }

  const result =
    await repository.deactivateTeachingAssignment(
      schoolId,
      id,
      existing.assignmentType,
    );

  if (!result) {
    throw new Error(
      "Unable to deactivate teaching assignment.",
    );
  }

  return result;
}