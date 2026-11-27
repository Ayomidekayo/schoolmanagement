import * as repository from "./role.repository.js";
import type { RoleLookupQuery } from "./role.schema.js";

export async function lookupRoles(
  query: RoleLookupQuery,
) {
  return repository.findRolesForLookup(query);
}