import * as repository from "./staff.repository.js";

import type {
  CreateStaffInput,
  StaffListQuery,
  StaffLookupQuery,
  UpdateStaffInput,
} from "./staff.schema.js";

/** Search staff profiles eligible for an invitation. */
export async function lookupStaff(
  schoolId: string,
  query: StaffLookupQuery,
) {
  return repository.findStaffForLookup(schoolId, query);
}

/** Create a staff profile. Unique staff-number conflicts are enforced by the database. */
export async function createStaff(
  schoolId: string,
  input: CreateStaffInput,
) {
  return repository.createStaff(schoolId, input);
}

/** List staff profiles in the authenticated school. */
export async function listStaff(
  schoolId: string,
  query: StaffListQuery,
) {
  return repository.findStaff(schoolId, query);
}

/** Get a staff profile, including historical class and subject assignments. */
export async function getStaffById(
  schoolId: string,
  id: string,
) {
  const staff = await repository.findStaffById(schoolId, id);
  if (!staff) throw new Error("Staff member not found");
  return staff;
}

/** Update a staff profile without a redundant pre-read. */
export async function updateStaff(
  schoolId: string,
  id: string,
  input: UpdateStaffInput,
) {
  const updated = await repository.updateStaff(schoolId, id, input);
  if (!updated) throw new Error("Staff member not found or could not be updated");
  return updated;
}

/** Soft-delete a staff profile while preserving its assignment history. */
export async function deleteStaff(
  schoolId: string,
  id: string,
) {
  const deleted = await repository.softDeleteStaff(schoolId, id);
  if (!deleted) throw new Error("Staff member not found or already deleted");
  return deleted;
}
