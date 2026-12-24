import type {
  ListPublicationBatchesQuery,
  PublishPublicationBatchInput,
  RejectPublicationBatchInput,
  ReviewPublicationBatchInput,
  SubmitSubjectResultsInput,
  SubmitTermResultsInput,
  ReportCardVisibilityInput,
  UpdatePublicationSettingsInput,
} from "./result-publication.schema.js";

export type {
  ListPublicationBatchesQuery,
  PublishPublicationBatchInput,
  RejectPublicationBatchInput,
  ReviewPublicationBatchInput,
  SubmitSubjectResultsInput,
  SubmitTermResultsInput,
  ReportCardVisibilityInput,
  UpdatePublicationSettingsInput,
};

export interface VerifiedAcademicScope {
  schoolId: string;
  /** Must be resolved from the authenticated membership's campus grants. */
  campusId?: string;
}

export interface PublicationBatchSummary {
  id: string;
  scope: "SUBJECT" | "TERM";
  status: "SUBMITTED" | "APPROVED" | "REJECTED" | "PUBLISHED";
  approvalRequired: boolean;
  reportCardVisibility: ReportCardVisibilityInput | null;
  academicSession: { id: string; name: string };
  term: { id: string; name: string };
  class: { id: string; name: string };
  classSubject: { id: string; subjectName: string; subjectCode: string } | null;
  itemCount: number;
  submittedById: string;
  reviewedById: string | null;
  publishedById: string | null;
  submittedAt: Date;
  reviewedAt: Date | null;
  publishedAt: Date | null;
  submissionNote: string | null;
  reviewNote: string | null;
  publicationNote: string | null;
}

export interface PublicationBatchListResult {
  items: PublicationBatchSummary[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
}
