import { api } from "../../../lib/api";

export interface LookupPerson {
  id: string;
  firstName: string;
  lastName: string;
  email?: string | null;
  middleName?: string | null;
  staffNumber?: string | null;
  admissionNumber?: string | null;
  phone?: string | null;
  staffType?: string;
}

export interface RoleOption {
  id: string;
  name: string;
  description?: string | null;
}

interface LookupResponse<T> {
  success: boolean;
  message: string;
  data: T[];
}

function buildQuery(search: string) {
  const params = new URLSearchParams();

  if (search.trim()) {
    params.set("search", search.trim());
  }

  return params.toString();
}

export async function lookupStaff(
  search = "",
  staffType?: string,
) {
  const params = new URLSearchParams(buildQuery(search));

  if (staffType) {
    params.set("staffType", staffType);
  }

  const query = params.toString();

  return api<LookupResponse<LookupPerson>>(
    `/staff/lookup${query ? `?${query}` : ""}`,
  );
}

export async function lookupStudents(search = "") {
  const query = buildQuery(search);

  return api<LookupResponse<LookupPerson>>(
    `/students/lookup${query ? `?${query}` : ""}`,
  );
}

export async function lookupParents(search = "") {
  const query = buildQuery(search);

  return api<LookupResponse<LookupPerson>>(
    `/parents/lookup${query ? `?${query}` : ""}`,
  );
}

export async function lookupRoles(search = "") {
  const query = buildQuery(search);

  return api<LookupResponse<RoleOption>>(
    `/roles/lookup${query ? `?${query}` : ""}`,
  );
}
