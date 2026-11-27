import type {
  CreateParentInput,
  UpdateParentInput,
  LinkParentToStudentInput,
  ParentLookupQuery,
  StudentParentSearchQuery,
  StudentParentLinkInput,
  CreateAndLinkParentInput,
} from "./parent.schema.js";

import * as parentRepository from "./parent.repository.js";

/** Create a parent profile for the authenticated school. */
export async function createParent(
  schoolId: string,
  input: CreateParentInput,
) {
  return parentRepository.create(schoolId, input);
}

/** List non-deleted parents in the school. */
export async function getParents(
  schoolId: string,
  includeInactive = false,
) {
  return parentRepository.findMany(schoolId, includeInactive);
}

/** Return one parent profile, or null when it does not exist in this school. */
export async function getParentById(
  schoolId: string,
  parentId: string,
) {
  return parentRepository.findById(schoolId, parentId);
}

/** Update a parent without allowing the client to change its school ownership. */
export async function updateParent(
  schoolId: string,
  parentId: string,
  input: UpdateParentInput,
) {
  const updatedParent = await parentRepository.update(
    schoolId,
    parentId,
    input,
  );

  if (!updatedParent) {
    throw new Error("Parent not found or could not be updated");
  }

  return updatedParent;
}

/**
 * Link a parent to a student.
 *
 * The repository repeats ownership/status checks inside its transaction so
 * that a change between these preflight checks and the write cannot create an
 * invalid cross-school or inactive relationship.
 */
export async function linkParentToStudent(
  schoolId: string,
  parentId: string,
  input: LinkParentToStudentInput,
) {
  const [parent, student, existingRelationship] = await Promise.all([
    parentRepository.findParentStatus(schoolId, parentId),
    parentRepository.findStudent(schoolId, input.studentId),
    parentRepository.findRelationship(
      schoolId,
      parentId,
      input.studentId,
    ),
  ]);

  if (!parent) {
    throw new Error("Parent not found");
  }

  if (!parent.isActive) {
    throw new Error("Inactive parents cannot be linked to students");
  }

  if (!student) {
    throw new Error("Student not found");
  }

  if (student.status !== "ACTIVE") {
    throw new Error("Only active students can be linked to parents");
  }

  // An active link is a duplicate. A soft-deleted link is eligible for restore.
  if (existingRelationship && !existingRelationship.isDeleted) {
    throw new Error("This parent is already linked to this student");
  }

  // The repository transaction handles restoring the link and, when needed,
  // replacing the student's previous primary parent atomically.
  return parentRepository.createRelationship(schoolId, parentId, input);
}

/** Soft-delete a parent/student relationship within the authenticated school. */
export async function unlinkParentFromStudent(
  schoolId: string,
  parentId: string,
  studentId: string,
) {
  const relationship =
    await parentRepository.findRelationshipForSchool(
      schoolId,
      parentId,
      studentId,
    );

  if (!relationship) {
    throw new Error("Parent-student relationship not found");
  }

  const deletedRelationship = await parentRepository.deleteRelationship(
    schoolId,
    relationship.id,
  );

  if (!deletedRelationship) {
    throw new Error("Parent-student relationship could not be removed");
  }

  return deletedRelationship;
}

/** Deactivate a parent without deleting their profile or relationship history. */
export async function deactivateParent(
  schoolId: string,
  parentId: string,
) {
  const parent = await parentRepository.findParentStatus(schoolId, parentId);

  if (!parent) {
    throw new Error("Parent not found");
  }

  if (!parent.isActive) {
    throw new Error("Parent is already inactive");
  }

  const updated = await parentRepository.setActiveStatus(
    schoolId,
    parentId,
    false,
  );

  if (!updated) {
    throw new Error("Parent could not be deactivated");
  }

  const refreshedParent = await parentRepository.findById(schoolId, parentId);

  if (!refreshedParent) {
    throw new Error("Parent could not be found after deactivation");
  }

  return refreshedParent;
}

/** Activate an existing, non-deleted parent profile. */
export async function activateParent(
  schoolId: string,
  parentId: string,
) {
  const parent = await parentRepository.findParentStatus(schoolId, parentId);

  if (!parent) {
    throw new Error("Parent not found");
  }

  if (parent.isActive) {
    throw new Error("Parent is already active");
  }

  const updated = await parentRepository.setActiveStatus(
    schoolId,
    parentId,
    true,
  );

  if (!updated) {
    throw new Error("Parent could not be activated");
  }

  const refreshedParent = await parentRepository.findById(schoolId, parentId);

  if (!refreshedParent) {
    throw new Error("Parent could not be found after activation");
  }

  return refreshedParent;
}

/** Search active, unregistered parents who can receive an invitation. */
export async function lookupParentsService(
  schoolId: string,
  query: ParentLookupQuery,
) {
  return parentRepository.findParentsForLookup(schoolId, query);
}







export async function getParentsForStudent(
  schoolId: string,
  studentId: string,
) {
  const student = await parentRepository.findStudent(schoolId, studentId);
  if (!student) throw new Error("Student not found in this school");

  return parentRepository.findParentsForStudent(schoolId, studentId);
}

export async function searchParentsForStudent(
  schoolId: string,
  studentId: string,
  query: StudentParentSearchQuery,
) {
  const student = await parentRepository.findStudent(schoolId, studentId);
  if (!student) throw new Error("Student not found in this school");

  return parentRepository.searchParentsForStudent(
    schoolId,
    studentId,
    query,
  );
}

export async function linkExistingParentToStudent(
  schoolId: string,
  studentId: string,
  input: StudentParentLinkInput,
) {
  return linkParentToStudent(schoolId, input.parentId, {
    studentId,
    relationship: input.relationship,
    isPrimary: input.isPrimary,
    isEmergency: input.isEmergency,
    canPickup: input.canPickup,
    receivesAlerts: input.receivesAlerts,
  });
}

export async function createAndLinkParentToStudent(
  schoolId: string,
  studentId: string,
  input: CreateAndLinkParentInput,
) {
  return parentRepository.createAndLinkParentToStudent(
    schoolId,
    studentId,
    input,
  );
}
