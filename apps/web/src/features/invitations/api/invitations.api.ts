import { api } from "../../../lib/api";

export type InvitationType = "TEACHER" | "STUDENT" | "PARENT" | "STAFF";

export type InvitationStatus =
  | "PENDING"
  | "ACCEPTED"
  | "CANCELLED"
  | "EXPIRED";

export type NotificationChannel = "EMAIL" | "WHATSAPP";

export interface InvitationPerson {
  id: string;
  firstName: string;
  lastName: string;
  email?: string | null;
}

export type StaffType = "TEACHER" | "ADMINISTRATIVE" | "ACCOUNTING" | "SUPPORT" | "OTHER";

export interface LookupPerson {
  id: string;
  firstName: string;
  middleName?: string | null;
  lastName: string;
  email?: string | null;
  staffNumber?: string | null;
  admissionNumber?: string | null;
  phone?: string | null;
  staffType?: StaffType;
}

export interface StudentLookupEnrollment {
  id: string;
  academicSessionId: string;
  termId: string;
  classId: string;
  sectionId: string;
  programId: string | null;
  class: {
    id: string;
    name: string;
    code: string;
    level: {
      id: string;
      name: string;
      code: string;
    };
  };
  section: {
    id: string;
    name: string;
    code: string;
  };
  program: {
    id: string;
    name: string;
    code: string;
  } | null;
}

export interface StudentLookupPerson extends LookupPerson {
  status: string;
  pendingInvitation: {
    id: string;
    status: InvitationStatus;
    expiresAt: string;
  } | null;
  enrollments: StudentLookupEnrollment[];
}

export interface LookupResponse<T> {
  success: boolean;
  message: string;
  data: T[];
}

export interface StudentLookupFilters {
  academicSessionId?: string;
  termId?: string;
  levelId?: string;
  classId?: string;
  sectionId?: string;
  programId?: string;
  page?: number;
  limit?: number;
}

export interface StudentLookupResponse {
  success: boolean;
  message: string;
  data: {
    items: StudentLookupPerson[];
    academicContext: {
      academicSessionId: string;
      academicSessionName: string;
      termId: string;
      termName: string;
      campusId: string | null;
    };
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
}

export async function lookupStaff(search = "", staffType?: StaffType) {
  const params = new URLSearchParams();

  if (search.trim()) params.set("search", search.trim());
  if (staffType) params.set("staffType", staffType);
  // Staff lookup supports a maximum of 50 records per staff category.
  params.set("limit", "50");
  const query = params.toString();

  return api<LookupResponse<LookupPerson>>(
    `/staff/lookup${query ? `?${query}` : ""}`,
  );
}

export async function lookupStudents(
  search = "",
  filters: StudentLookupFilters = {},
) {
  const params = new URLSearchParams();

  if (search.trim()) params.set("search", search.trim());

  if (filters.academicSessionId) {
    params.set("academicSessionId", filters.academicSessionId);
  }
  if (filters.termId) params.set("termId", filters.termId);
  if (filters.levelId) params.set("levelId", filters.levelId);
  if (filters.classId) params.set("classId", filters.classId);
  if (filters.sectionId) params.set("sectionId", filters.sectionId);
  if (filters.programId) params.set("programId", filters.programId);

  params.set("page", String(filters.page ?? 1));
  params.set("limit", String(filters.limit ?? 50));

  return api<StudentLookupResponse>(`/students/lookup?${params.toString()}`);
}

export async function lookupParents(search = "") {
  const params = new URLSearchParams();

  if (search.trim()) params.set("search", search.trim());

  const query = params.toString();

  return api<LookupResponse<LookupPerson>>(
    `/parents/lookup${query ? `?${query}` : ""}`,
  );
}

/** A school-owned role returned by the authenticated invitation role lookup. */
export interface RoleOption {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  isActive: boolean;
  isDeleted: boolean;
  isProtected: boolean;
}

export async function lookupRoles(search = "") {
  const params = new URLSearchParams();

  if (search.trim()) params.set("search", search.trim());

  const query = params.toString();

  return api<LookupResponse<RoleOption>>(
    `/invitations/roles/lookup${query ? `?${query}` : ""}`,
  );
}

export interface InvitationRole {
  id: string;
  name: string;
}

export interface Invitation {
  id: string;
  email: string;
  type: InvitationType;
  status: InvitationStatus;
  expiresAt: string;
  createdAt: string;
  acceptedAt: string | null;
  role: InvitationRole;
  staff: InvitationPerson | null;
  student: InvitationPerson | null;
  parent: InvitationPerson | null;
}

export interface CreateInvitationBase {
  type: InvitationType;
  roleId?: string;
  notificationChannels?: NotificationChannel[];
  whatsappConsentConfirmed?: boolean;
}

export type CreateInvitationInput = CreateInvitationBase &
  (
    | { targetId: string; targetIds?: never }
    | { targetIds: string[]; targetId?: never }
  );

export interface InvitationDelivery {
  status: "NOT_REQUESTED" | "QUEUED" | "SENT" | "FAILED";
  provider?: "EMAIL" | "META_WHATSAPP";
  providerMessageId?: string;
  error?: string;
  attemptedAt?: string;
}

export interface InvitationSchoolPrintDetails {
  name: string;
  logoUrl: string | null;
  primaryColor: string | null;
  secondaryColor: string | null;
}

export interface CreatedInvitation {
  id: string;
  email: string;
  type: InvitationType;
  expiresAt: string;
  role: InvitationRole;
  school: InvitationSchoolPrintDetails;
}

export interface SingleInvitationResult {
  invitation: CreatedInvitation;
  activationCode: string;
  deliveries: {
    email: InvitationDelivery;
    whatsapp: InvitationDelivery;
  };
}

export interface BulkInvitationRecipientResult {
  targetId: string;
  status: "CREATED" | "FAILED";
  invitation?: {
    id: string;
    email: string;
    type: InvitationType;
    expiresAt: string;
    activationCode: string;
    firstName: string;
    lastName: string;
    roleName: string;
    school: InvitationSchoolPrintDetails;
  };
  deliveries?: {
    email: InvitationDelivery;
    whatsapp: InvitationDelivery;
  };
  error?: string;
}

export interface BulkInvitationResult {
  total: number;
  created: number;
  failed: number;
  results: BulkInvitationRecipientResult[];
}

export interface CreateInvitationResponse {
  success: boolean;
  message: string;
  data: SingleInvitationResult | BulkInvitationResult;
}

export interface ListInvitationsResponse {
  success: boolean;
  message: string;
  data: Invitation[];
}

export interface CancelInvitationResponse {
  success: boolean;
  message: string;
}

export interface ListInvitationsFilters {
  type?: InvitationType;
  classId?: string;
  sectionId?: string;
}

export async function getInvitations(filters: ListInvitationsFilters = {}) {
  const params = new URLSearchParams();
  if (filters.type) params.set("type", filters.type);
  if (filters.classId) params.set("classId", filters.classId);
  if (filters.sectionId) params.set("sectionId", filters.sectionId);
  const query = params.toString();

  return api<ListInvitationsResponse>(`/invitations${query ? `?${query}` : ""}`);
}

export async function createInvitation(input: CreateInvitationInput) {
  return api<CreateInvitationResponse>("/invitations", {
    method: "POST",
    body: input,
  });
}

export async function cancelInvitation(invitationId: string) {
  return api<CancelInvitationResponse>(`/invitations/${invitationId}`, {
    method: "DELETE",
  });
}


/**
 * A replacement activation code is returned only once by the reissue endpoint.
 * The API never returns or stores the original plaintext activation code.
 */
export interface ReissuedInvitationPrintRecord {
  id: string;
  email: string;
  type: InvitationType;
  expiresAt: string;
  activationCode: string;
  firstName: string | null;
  lastName: string | null;
  roleName: string;
  school: InvitationSchoolPrintDetails;
  identifierLabel?: string | null;
  identifierValue?: string | null;
}

export interface ReissueInvitationCodesResponse {
  success: boolean;
  message: string;
  data: {
    items: ReissuedInvitationPrintRecord[];
  };
}

export async function reissueInvitationCodes(invitationIds: string[]) {
  return api<ReissueInvitationCodesResponse>("/invitations/reissue-codes", {
    method: "POST",
    body: { invitationIds },
  });
}
