// export interface ResolveAcademicContextInput {
//   schoolId: string;
//   /** Must come from the authenticated membership's verified campus scope. */
//   campusId?: string;
//   /** Explicit session enables historical-period selection. */
//   academicSessionId?: string;
//   /** Must belong to academicSessionId when supplied. */
//   termId?: string;
//   /** Set for features that cannot operate without a term. */
//   requireTerm?: boolean;
// }

// export interface AcademicSessionContextRecord {
//   id: string;
//   schoolId: string;
//   campusId: string | null;
//   name: string;
//   startDate: Date | null;
//   endDate: Date | null;
//   isCurrent: boolean;
//   isActive: boolean;
// }

// export interface AcademicTermContextRecord {
//   id: string;
//   academicSessionId: string;
//   name: string;
//   startDate: Date | null;
//   endDate: Date | null;
//   sequence: number;
//   isCurrent: boolean;
//   isActive: boolean;
// }

// /** Internal repository shape: the session and the relevant term are loaded together. */
// export interface AcademicSessionWithTerms extends AcademicSessionContextRecord {
//   terms: AcademicTermContextRecord[];
// }

// export interface AcademicContext {
//   schoolId: string;
//   /** Effective campus: requested campus, including when using the school-wide calendar. */
//   campusId: string | null;
//   academicSessionId: string;
//   academicSessionName: string;
//   academicSession: AcademicSessionContextRecord;
//   termId: string | null;
//   termName: string | null;
//   term: AcademicTermContextRecord | null;
//   isExplicitContext: boolean;
// }
export interface ResolveAcademicContextInput {
  schoolId: string;
  /**
   * Must be supplied by the backend after verifying the user's campus scope.
   * Never trust an arbitrary campusId sent by the browser.
   */
  campusId?: string;
  /** Explicit session selection enables historical-period access. */
  academicSessionId?: string;
  /** Must belong to academicSessionId when supplied. */
  termId?: string;
  /** Set when the operation cannot run without a term. */
  requireTerm?: boolean;
}

export interface AcademicSessionContextRecord {
  id: string;
  schoolId: string;
  campusId: string | null;
  name: string;
  startDate: Date | null;
  endDate: Date | null;
  isCurrent: boolean;
  isActive: boolean;
}

export interface AcademicTermContextRecord {
  id: string;
  academicSessionId: string;
  name: string;
  startDate: Date | null;
  endDate: Date | null;
  sequence: number;
  isCurrent: boolean;
  isActive: boolean;
}

/** Internal repository shape: only the current term or explicitly selected term is loaded. */
export interface AcademicSessionWithTerms extends AcademicSessionContextRecord {
  terms: AcademicTermContextRecord[];
}

export interface AcademicContext {
  schoolId: string;
  /** Effective campus: requested campus, even when using the school-wide calendar. */
  campusId: string | null;
  /** Null means no campus scope was selected or the school is not campus-scoped. */
  campusIsActive: boolean | null;
  academicSessionId: string;
  academicSessionName: string;
  academicSession: AcademicSessionContextRecord;
  termId: string | null;
  termName: string | null;
  term: AcademicTermContextRecord | null;
  isExplicitContext: boolean;
}

export interface ListAcademicSessionsInput {
  schoolId: string;
  /** Verified campus scope; sessions for this campus and school-wide sessions are returned. */
  campusId?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface ListAcademicTermsInput {
  schoolId: string;
  academicSessionId: string;
  /** Verified campus scope; permits this campus's sessions and school-wide sessions. */
  campusId?: string;
}

export interface AcademicSessionListItem extends AcademicSessionContextRecord {
  campus: { id: string; name: string; isActive: boolean } | null;
}

export interface AcademicTermListResult {
  academicSession: AcademicSessionListItem;
  terms: AcademicTermContextRecord[];
}

export interface PaginatedAcademicSessions {
  items: AcademicSessionListItem[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
}
