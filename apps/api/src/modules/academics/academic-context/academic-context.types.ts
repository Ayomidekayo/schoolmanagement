export interface ResolveAcademicContextInput {
  schoolId: string;
  /** Must come from the authenticated membership's verified campus scope. */
  campusId?: string;
  /** Explicit session enables historical-period selection. */
  academicSessionId?: string;
  /** Must belong to academicSessionId when supplied. */
  termId?: string;
  /** Set for features that cannot operate without a term. */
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

/** Internal repository shape: the session and the relevant term are loaded together. */
export interface AcademicSessionWithTerms extends AcademicSessionContextRecord {
  terms: AcademicTermContextRecord[];
}

export interface AcademicContext {
  schoolId: string;
  /** Effective campus: requested campus, including when using the school-wide calendar. */
  campusId: string | null;
  academicSessionId: string;
  academicSessionName: string;
  academicSession: AcademicSessionContextRecord;
  termId: string | null;
  termName: string | null;
  term: AcademicTermContextRecord | null;
  isExplicitContext: boolean;
}
