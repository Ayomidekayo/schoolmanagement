import type {
  ListResultAmendmentsQuery,
  RejectResultAmendmentInput,
  RequestSubjectResultAmendmentInput,
  ReviewResultAmendmentInput,
} from "./result-amendments.schema.js";

export type {
  ListResultAmendmentsQuery,
  RejectResultAmendmentInput,
  RequestSubjectResultAmendmentInput,
  ReviewResultAmendmentInput,
};

export interface VerifiedAcademicScope {
  schoolId: string;
  /** Verified by the authenticated membership's campus grants. */
  campusId?: string;
}

export interface ResultAmendmentPage<T> {
  items: T[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
}
