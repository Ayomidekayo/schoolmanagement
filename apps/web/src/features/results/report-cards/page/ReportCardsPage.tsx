import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Download,
  FileText,
  LoaderCircle,
  Save,
  Search,
  ShieldCheck,
  Star,
  UserRound,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";

import AcademicContextSelector from "../../../academic-context/components/AcademicContextSelector";
import { useAcademicContext } from "../../../academic-context/AcademicContextProvider";
import { useAcademicClasses } from "../../../academics/hooks/academic-class.hooks";
import { useAcademicSections } from "../../../academics/hooks/academic-section.hooks";
import { useStudents } from "../../../students/hooks/student.hooks";
import { api } from "../../../../lib/api";

import type { ApiResponse } from "../../result-entry/types/result-entry.types";
import axiosInstance from "../../../../lib/axios";

interface ReportCardDetails {
  status: "DRAFT" | "FINALIZED";
  teacherRemark: string | null;
  principalRemark: string | null;
  affectiveRatings: Record<string, number> | null;
  psychomotorRatings: Record<string, number> | null;
  nextTermBegins: string | null;
  finalizedAt: string | null;
}

interface StudentReportCard {
  school: {
    id: string;
    name: string;
    logoUrl: string | null;
    address: string | null;
    city: string | null;
    state: string | null;
    country: string;
    email: string | null;
    phone: string | null;
    primaryColor: string | null;
    secondaryColor: string | null;
    academicPeriodLabel: string;
  };
  academicSession: { id: string; name: string };
  term: { id: string; name: string; sequence: number };
  student: {
    id: string;
    admissionNumber: string;
    firstName: string;
    middleName: string | null;
    lastName: string;
    profilePhotoUrl: string | null;
  };
  class: { id: string; name: string; code: string };
  section: { id: string; name: string; code: string } | null;
  program: { id: string; name: string; code: string } | null;
  overall: {
    totalScore: number;
    averageScore: number;
    totalSubjects: number;
    passedSubjects: number;
    failedSubjects: number;
    grade: string;
    remark: string;
    position: number | null;
    publishedAt: string | null;
  };
  subjects: Array<{
    classSubjectId: string;
    subjectName: string;
    subjectCode: string;
    assessmentPercentage: number;
    assessmentContribution: number;
    examPercentage: number;
    examContribution: number;
    total: number;
    grade: string;
    remark: string;
    position: number | null;
    components: Array<{
      id: string;
      name: string;
      score: number;
      maximumMarks: number;
      weight: number;
      source: "MANUAL" | "AUTOMATIC";
    }>;
    componentBreakdownAvailable: boolean;
  }>;
  attendance: {
    present: number;
    absent: number;
    late: number;
    excused: number;
    totalMarkedDays: number;
  };
  details: ReportCardDetails | null;
  generatedAt: string;
}

interface BlockingSubject {
  classSubjectId: string;
  subjectName: string;
  subjectCode: string;
  isCompulsory: boolean;
  resultFound: boolean;
  resultStatus: string | null;
}

interface ReportCardDiagnosticDetails {
  reason?: string;
  subjectProgress?: {
    assignedSubjects?: number;
    compulsorySubjects?: number;
    calculatedSubjectResults?: number;
    recordedSubjects?: number;
    publishedSubjectResults?: number;
    blockingSubjects?: BlockingSubject[];
    unpublishedSubjects?: BlockingSubject[];
    missingCalculatedSubjects?: BlockingSubject[];
    missingCompulsorySubjects?: Array<{
      classSubjectId: string;
      subjectName: string;
      subjectCode: string;
    }>;
    subjects?: BlockingSubject[];
  } | null;
  nextActions?: string[];
}

interface ReportCardRequestError extends Error {
  status?: number;
  statusCode?: number;
  code?: string;
  details?: ReportCardDiagnosticDetails;
  data?: { code?: string; details?: ReportCardDiagnosticDetails };
  response?: { status?: number; data?: { code?: string; details?: ReportCardDiagnosticDetails } };
}

interface ReportCardDetailsForm {
  teacherRemark: string;
  principalRemark: string;
  affectiveRatings: Record<string, number>;
  psychomotorRatings: Record<string, number>;
  nextTermBegins: string;
}

const PAGE_SIZE = 20;
const AFFECTIVE_RATINGS = [
  { key: "punctuality", label: "Punctuality" },
  { key: "neatness", label: "Neatness" },
  { key: "attentiveness", label: "Attentiveness" },
  { key: "cooperation", label: "Cooperation" },
  { key: "honesty", label: "Honesty" },
  { key: "selfControl", label: "Self-control" },
  { key: "leadership", label: "Leadership" },
  { key: "perseverance", label: "Perseverance" },
];
const PSYCHOMOTOR_RATINGS = [
  { key: "handwriting", label: "Handwriting" },
  { key: "drawing", label: "Drawing" },
  { key: "sports", label: "Sports" },
  { key: "crafts", label: "Crafts / Handwork" },
  { key: "coordination", label: "Coordination" },
  { key: "practicalSkills", label: "Practical skills" },
];
const RATING_LEGEND = [
  { value: 1, label: "Needs improvement" },
  { value: 2, label: "Developing" },
  { value: 3, label: "Satisfactory" },
  { value: 4, label: "Very good" },
  { value: 5, label: "Excellent" },
];

const emptyForm: ReportCardDetailsForm = {
  teacherRemark: "",
  principalRemark: "",
  affectiveRatings: {},
  psychomotorRatings: {},
  nextTermBegins: "",
};

const cardStyle = {
  backgroundColor: "var(--color-surface, #fff)",
  borderColor: "var(--color-border, #e2e8f0)",
} as const;
const inputStyle = {
  backgroundColor: "var(--color-surface, #fff)",
  borderColor: "var(--color-border, #cbd5e1)",
  color: "var(--color-text, #0f172a)",
} as const;
const inputClass =
  "mt-1 w-full min-w-0 rounded-xl border px-3 py-2.5 text-sm outline-none transition focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[var(--color-primary-soft)] disabled:cursor-not-allowed disabled:opacity-60";

function readReportCardDiagnostic(error: unknown): ReportCardDiagnosticDetails | null {
  if (!error || typeof error !== "object") return null;
  const candidate = error as ReportCardRequestError;
  return candidate.details ?? candidate.data?.details ?? candidate.response?.data?.details ?? null;
}
function readReportCardErrorCode(error: unknown): string | null {
  if (!error || typeof error !== "object") return null;
  const candidate = error as ReportCardRequestError;
  return candidate.code ?? candidate.data?.code ?? candidate.response?.data?.code ?? null;
}
function readReportCardHttpStatus(error: unknown): number | null {
  if (!error || typeof error !== "object") return null;
  const candidate = error as ReportCardRequestError;
  return candidate.status ?? candidate.statusCode ?? candidate.response?.status ?? null;
}
function toDateInput(value: string | null | undefined): string {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
}
function formatPosition(value: number | null): string {
  if (!value) return "—";
  const lastTwo = value % 100;
  const suffix = lastTwo >= 11 && lastTwo <= 13 ? "th" : value % 10 === 1 ? "st" : value % 10 === 2 ? "nd" : value % 10 === 3 ? "rd" : "th";
  return `${value}${suffix}`;
}
function apiV1BaseUrl(): string {
  const configured = (import.meta.env.VITE_API_URL as string | undefined)?.trim() || "http://localhost:5000/api";
  const normalized = configured.replace(/\/+$/, "");
  if (normalized.endsWith("/api/v1")) return normalized;
  if (normalized.endsWith("/api")) return `${normalized}/v1`;
  return `${normalized}/api/v1`;
}
function querySuffix(sessionId: string, termId: string): string {
  return new URLSearchParams({ academicSessionId: sessionId, termId }).toString();
}

export default function ReportCardsPage() {
  const { academicSessionId, selectedSession, selectedTerm } = useAcademicContext();
  const sessionId = selectedSession?.id ?? academicSessionId ?? "";
  const termId = selectedTerm?.id ?? "";

  const [selectedClassId, setSelectedClassId] = useState("");
  const [selectedSectionId, setSelectedSectionId] = useState("");
  const [studentSearch, setStudentSearch] = useState("");
  const [studentPage, setStudentPage] = useState(1);
  const [studentId, setStudentId] = useState("");
  const [detailsForm, setDetailsForm] = useState<ReportCardDetailsForm>(emptyForm);
  const [savingDetails, setSavingDetails] = useState(false);
  const [finalizingDetails, setFinalizingDetails] = useState(false);
  const [detailsMessage, setDetailsMessage] = useState("");
  const [detailsError, setDetailsError] = useState("");
  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfError, setPdfError] = useState("");
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);

  const classesQuery = useAcademicClasses({ isActive: true, page: 1, limit: 100 });
  const classOptions = classesQuery.data?.items ?? [];
  const sectionsQuery = useAcademicSections({
    classId: selectedClassId || undefined,
    isActive: true,
    page: 1,
    limit: 100,
  });
  const sectionOptions = sectionsQuery.data?.items ?? [];
  const selectedSection = sectionOptions.find((section) => section.id === selectedSectionId);
  const sectionContextReady = Boolean(selectedClassId && selectedSectionId && selectedSection);

  const studentsQuery = useStudents(
    {
      classId: selectedClassId || undefined,
      sectionId: selectedSectionId || undefined,
      search: studentSearch.trim() || undefined,
      page: studentPage,
      limit: PAGE_SIZE,
    },
    { enabled: sectionContextReady },
  );
  const students = studentsQuery.data?.items ?? [];
  const studentPagination = studentsQuery.data?.pagination;

  useEffect(() => {
    if (!students.length) {
      if (studentId) setStudentId("");
      return;
    }
    if (!studentId || !students.some((student) => student.id === studentId)) {
      setStudentId(students[0].id);
    }
  }, [studentId, students]);

  const reportEnabled = Boolean(sectionContextReady && studentId && sessionId && termId);
  const reportQuery = useQuery({
    queryKey: ["results", "report-card", studentId, selectedClassId, selectedSectionId, sessionId, termId],
    enabled: reportEnabled,
    retry: false,
    queryFn: async () => {
      const requestUrl = `/report-cards/students/${encodeURIComponent(studentId)}?${querySuffix(sessionId, termId)}`;
      try {
        const response = await api<ApiResponse<StudentReportCard>>(requestUrl, { method: "GET" });
        return response.data;
      } catch (error) {
        console.groupCollapsed("[REPORT_CARDS][FAILED] Student report-card request");
        console.error("Raw API error:", error);
        console.log("Request:", { requestUrl, studentId, classId: selectedClassId, sectionId: selectedSectionId, academicSessionId: sessionId, termId });
        console.log("HTTP status:", readReportCardHttpStatus(error));
        console.log("Error code:", readReportCardErrorCode(error));
        console.log("Diagnostic details:", readReportCardDiagnostic(error));
        console.groupEnd();
        throw error;
      }
    },
  });

  const report = reportQuery.data;
  const reportErrorDetails = readReportCardDiagnostic(reportQuery.error);
  const reportErrorCode = readReportCardErrorCode(reportQuery.error);
  const isDetailsFinalized = report?.details?.status === "FINALIZED";
  const hasOfficialPublishedResult = Boolean(report?.overall.publishedAt);

  useEffect(() => {
    if (!report) {
      setDetailsForm(emptyForm);
      setDetailsMessage("");
      setDetailsError("");
      return;
    }
    setDetailsForm({
      teacherRemark: report.details?.teacherRemark ?? "",
      principalRemark: report.details?.principalRemark ?? "",
      affectiveRatings: report.details?.affectiveRatings ?? {},
      psychomotorRatings: report.details?.psychomotorRatings ?? {},
      nextTermBegins: toDateInput(report.details?.nextTermBegins),
    });
    setDetailsMessage("");
    setDetailsError("");
  }, [report]);

  useEffect(() => {
    if (!pdfUrl) return;
    return () => URL.revokeObjectURL(pdfUrl);
  }, [pdfUrl]);

  function clearPdfPreview() {
    // The useEffect cleanup revokes the previous object URL when this state changes.
    setPdfUrl(null);
    setPdfError("");
  }
  function handleClassChange(classId: string) {
    setSelectedClassId(classId);
    setSelectedSectionId("");
    setStudentSearch("");
    setStudentPage(1);
    setStudentId("");
    clearPdfPreview();
  }
  function handleSectionChange(sectionId: string) {
    setSelectedSectionId(sectionId);
    setStudentSearch("");
    setStudentPage(1);
    setStudentId("");
    clearPdfPreview();
  }
  function handleStudentSearch(value: string) {
    setStudentSearch(value);
    setStudentPage(1);
    setStudentId("");
    clearPdfPreview();
  }
  function updateRating(group: "affectiveRatings" | "psychomotorRatings", key: string, value: string) {
    setDetailsForm((current) => {
      const next = { ...current[group] };
      if (!value) delete next[key];
      else next[key] = Number(value);
      return { ...current, [group]: next };
    });
    setDetailsMessage("");
    setDetailsError("");
  }
  function handleTextChange(field: "teacherRemark" | "principalRemark" | "nextTermBegins", value: string) {
    setDetailsForm((current) => ({ ...current, [field]: value }));
    setDetailsMessage("");
    setDetailsError("");
  }

  async function saveDetails() {
    if (!report || !studentId) return;
    setSavingDetails(true);
    setDetailsError("");
    setDetailsMessage("");
    try {
      const payload = {
        teacherRemark: detailsForm.teacherRemark.trim() || null,
        principalRemark: detailsForm.principalRemark.trim() || null,
        affectiveRatings: Object.keys(detailsForm.affectiveRatings).length ? detailsForm.affectiveRatings : null,
        psychomotorRatings: Object.keys(detailsForm.psychomotorRatings).length ? detailsForm.psychomotorRatings : null,
        nextTermBegins: detailsForm.nextTermBegins
          ? new Date(`${detailsForm.nextTermBegins}T00:00:00.000Z`).toISOString()
          : null,
      };
      await api<ApiResponse<{ id: string; status: string; updatedAt: string }>>(
        `/report-cards/students/${encodeURIComponent(studentId)}/details?${querySuffix(sessionId, termId)}`,
        { method: "PUT", body: payload },
      );
      setDetailsMessage("Report-card details saved successfully for this student and term.");
      await reportQuery.refetch();
    } catch (error) {
      setDetailsError(error instanceof Error ? error.message : "Unable to save report-card details.");
    } finally {
      setSavingDetails(false);
    }
  }

  async function finalizeDetails() {
    if (!report || !studentId) return;
    if (!detailsForm.teacherRemark.trim()) {
      setDetailsError("Enter the class teacher's remark before finalizing the report card.");
      return;
    }
    setFinalizingDetails(true);
    setDetailsError("");
    setDetailsMessage("");
    try {
      await api<ApiResponse<{ id: string; status: string; finalizedAt: string }>>(
        `/report-cards/students/${encodeURIComponent(studentId)}/details/finalize?${querySuffix(sessionId, termId)}`,
        { method: "POST", body: {} },
      );
      setDetailsMessage("Report-card details are finalized and locked.");
      await reportQuery.refetch();
    } catch (error) {
      setDetailsError(error instanceof Error ? error.message : "Unable to finalize report-card details.");
    } finally {
      setFinalizingDetails(false);
    }
  }

  async function previewPdf() {
    if (!report || !studentId) return;
    setPdfLoading(true);
    setPdfError("");
    clearPdfPreview();
    try {
      const root = apiV1BaseUrl();
      // Use the same authenticated Axios instance as the rest of SchoolOS.
      // Its request interceptor attaches the current bearer token and cookies.
      const response = await axiosInstance.get<Blob>(
        `${root}/report-cards/students/${encodeURIComponent(studentId)}/pdf?${querySuffix(sessionId, termId)}`,
        {
          responseType: "blob",
          withCredentials: true,
        },
      );
      const nextUrl = URL.createObjectURL(new Blob([response.data], { type: "application/pdf" }));
      setPdfUrl(nextUrl);
    } catch (error) {
      let message = "Unable to generate the PDF preview.";
      if (axios.isAxiosError(error)) {
        const data = error.response?.data;
        if (data instanceof Blob) {
          try {
            const parsed = JSON.parse(await data.text()) as { message?: string };
            if (parsed.message) message = parsed.message;
          } catch {
            // Keep the default PDF error message when the response is not JSON.
          }
        } else if (typeof data === "object" && data && "message" in data) {
          message = String((data as { message?: unknown }).message ?? message);
        }
      } else if (error instanceof Error) {
        message = error.message;
      }
      setPdfError(message);
    } finally {
      setPdfLoading(false);
    }
  }

  const pageCount = Math.max(1, studentPagination?.totalPages ?? 1);
  const studentCountLabel = sectionContextReady
    ? `${studentPagination?.total ?? students.length} student(s) in this section`
    : "Choose a class and section to load students";
  const studentFullName = report
    ? [report.student.firstName, report.student.middleName, report.student.lastName].filter(Boolean).join(" ")
    : "";
  const schoolAddress = report
    ? [report.school.address, report.school.city, report.school.state, report.school.country].filter(Boolean).join(", ")
    : "";
  const reportPeriodLabel = report ? `${report.academicSession.name} · ${report.term.name}` : "";
  const detailsLocked = isDetailsFinalized;
  const readyForPdf = Boolean(hasOfficialPublishedResult && isDetailsFinalized);

  const scoreRows = useMemo(() => report?.subjects ?? [], [report?.subjects]);

  return (
    <main className="mx-auto w-full max-w-[1600px] space-y-6 px-3 pb-12 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link to="/results" className="inline-flex min-h-9 items-center gap-2 text-xs font-semibold text-[var(--color-text-muted)] hover:text-[var(--color-primary)]">
            <ArrowLeft size={15} /> Back to Results
          </Link>
          <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--color-primary)]">Results Management / Student Reports</p>
          <h1 className="mt-1 text-2xl font-bold text-[var(--color-text)] sm:text-3xl">Report Cards</h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--color-text-muted)]">
            Prepare the learner's report-card remarks and behavioural assessment, preview the finished school-branded card, then finalize and download the official PDF.
          </p>
        </div>
        {report && (
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-3 py-1.5 text-[11px] font-semibold ${isDetailsFinalized ? "bg-emerald-500/10 text-emerald-700" : "bg-amber-500/10 text-amber-700"}`}>
              {isDetailsFinalized ? "Details finalized" : "Details in draft"}
            </span>
            <span className={`rounded-full px-3 py-1.5 text-[11px] font-semibold ${hasOfficialPublishedResult ? "bg-emerald-500/10 text-emerald-700" : "bg-slate-500/10 text-slate-600"}`}>
              {hasOfficialPublishedResult ? "Term published" : "Teacher preview"}
            </span>
          </div>
        )}
      </header>

      <section className="rounded-2xl border p-4 sm:p-5" style={cardStyle}>
        <h2 className="mb-3 text-sm font-bold text-[var(--color-text)]">Academic context</h2>
        <AcademicContextSelector />
      </section>

      <section className="rounded-2xl border p-4 sm:p-5" style={cardStyle}>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div>
            <label htmlFor="report-class" className="block text-sm font-semibold text-[var(--color-text)]">Class</label>
            <select id="report-class" value={selectedClassId} onChange={(event) => handleClassChange(event.target.value)} disabled={classesQuery.isLoading || classesQuery.isError} className={inputClass} style={inputStyle}>
              <option value="">{classesQuery.isLoading ? "Loading classes…" : "Select class"}</option>
              {classOptions.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
            {classesQuery.isError && <p className="mt-1 text-xs text-rose-600">Unable to load classes. Refresh and try again.</p>}
          </div>
          <div>
            <label htmlFor="report-section" className="block text-sm font-semibold text-[var(--color-text)]">Section / Arm</label>
            <select id="report-section" value={selectedSectionId} onChange={(event) => handleSectionChange(event.target.value)} disabled={!selectedClassId || sectionsQuery.isLoading || sectionsQuery.isError} className={inputClass} style={inputStyle}>
              <option value="">{!selectedClassId ? "Select a class first" : sectionsQuery.isLoading ? "Loading sections…" : "Select section / arm"}</option>
              {sectionOptions.map((section) => <option key={section.id} value={section.id}>{section.name}{section.code ? ` (${section.code})` : ""}</option>)}
            </select>
            {sectionsQuery.isError && <p className="mt-1 text-xs text-rose-600">Unable to load sections.</p>}
          </div>
          <div>
            <label htmlFor="report-student-search" className="block text-sm font-semibold text-[var(--color-text)]">Find student</label>
            <div className="relative mt-1">
              <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
              <input id="report-student-search" value={studentSearch} onChange={(event) => handleStudentSearch(event.target.value)} placeholder="Name or admission number" disabled={!sectionContextReady} className={`${inputClass} mt-0 pl-9`} style={inputStyle} />
            </div>
            <select aria-label="Select student" value={studentId} onChange={(event) => { setStudentId(event.target.value); clearPdfPreview(); }} disabled={!sectionContextReady || studentsQuery.isLoading || students.length === 0} className={inputClass} style={inputStyle}>
              <option value="">{!sectionContextReady ? "Select class and section first" : studentsQuery.isLoading ? "Loading students…" : "Select student"}</option>
              {students.map((student) => <option key={student.id} value={student.id}>{student.firstName} {student.lastName} · {student.admissionNumber}</option>)}
            </select>
          </div>
        </div>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-[var(--color-text-muted)]">{studentCountLabel}</p>
          <div className="flex items-center justify-between gap-2 sm:justify-end">
            <button type="button" disabled={!sectionContextReady || studentPage <= 1 || studentsQuery.isFetching} onClick={() => setStudentPage((value) => Math.max(1, value - 1))} className="rounded-lg border border-[var(--color-border)] px-3 py-1.5 text-xs disabled:opacity-50">Previous</button>
            <span className="text-xs text-[var(--color-text-muted)]">Page {studentPage} / {pageCount}</span>
            <button type="button" disabled={!sectionContextReady || studentPage >= pageCount || studentsQuery.isFetching} onClick={() => setStudentPage((value) => value + 1)} className="rounded-lg border border-[var(--color-border)] px-3 py-1.5 text-xs disabled:opacity-50">Next</button>
          </div>
        </div>
        {sectionContextReady && !studentsQuery.isLoading && !students.length && <p className="mt-3 rounded-xl border border-dashed border-[var(--color-border)] p-4 text-center text-xs text-[var(--color-text-muted)]">No students were found in the selected section.</p>}
      </section>

      {!sessionId || !termId ? (
        <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm text-amber-800">Select an academic session and term to retrieve the corresponding report card.</div>
      ) : null}

      {reportEnabled && reportQuery.isLoading && (
        <div className="rounded-2xl border p-10 text-center text-sm text-[var(--color-text-muted)]" style={cardStyle}>
          <LoaderCircle size={22} className="mx-auto mb-2 animate-spin" /> Loading report card…
        </div>
      )}

      {reportEnabled && reportQuery.isError && (
        <section className="rounded-2xl border border-amber-500/25 bg-amber-500/5 p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <AlertCircle size={20} className="mt-0.5 shrink-0 text-amber-700" />
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-bold text-[var(--color-text)]">Report-card preview is not available yet</h3>
              <p className="mt-2 text-sm leading-6 text-[var(--color-text)]">{reportQuery.error instanceof Error ? reportQuery.error.message : "The report card could not be loaded."}</p>
              {reportErrorDetails?.subjectProgress && (() => {
                const progress = reportErrorDetails.subjectProgress;
                const blockers = progress.blockingSubjects ?? progress.unpublishedSubjects ?? progress.missingCalculatedSubjects ?? progress.subjects ?? [];
                return (
                  <div className="mt-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      <Metric label="Subjects recorded" value={progress.recordedSubjects ?? progress.assignedSubjects ?? 0} />
                      <Metric label="Calculated" value={progress.calculatedSubjectResults ?? 0} />
                      <Metric label="Published" value={progress.publishedSubjectResults ?? 0} />
                      <Metric label="Compulsory" value={progress.compulsorySubjects ?? 0} />
                    </div>
                    {blockers.length > 0 && (
                      <div className="mt-4">
                        <h4 className="text-xs font-bold text-[var(--color-text)]">Subjects requiring attention</h4>
                        <div className="mt-2 divide-y divide-[var(--color-border)]">
                          {blockers.map((subject) => (
                            <div key={subject.classSubjectId} className="flex flex-col gap-1 py-2 sm:flex-row sm:items-center sm:justify-between">
                              <div>
                                <p className="text-sm font-semibold text-[var(--color-text)]">{subject.subjectName}</p>
                                <p className="text-[11px] text-[var(--color-text-muted)]">{subject.subjectCode}{subject.isCompulsory ? " · Compulsory" : ""}</p>
                              </div>
                              <span className={`w-fit rounded-full px-2.5 py-1 text-[10px] font-semibold ${!subject.resultFound ? "bg-rose-500/10 text-rose-700" : subject.resultStatus === "PUBLISHED" ? "bg-emerald-500/10 text-emerald-700" : "bg-amber-500/10 text-amber-700"}`}>
                                {!subject.resultFound ? "No calculated result" : subject.resultStatus === "PUBLISHED" ? "Published" : `Calculated · ${subject.resultStatus ?? "Not published"}`}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}
              {!!reportErrorDetails?.nextActions?.length && (
                <div className="mt-3">
                  <h4 className="text-xs font-bold">Next steps</h4>
                  <ol className="mt-2 list-decimal space-y-1 pl-4 text-xs leading-5 text-[var(--color-text-muted)]">
                    {reportErrorDetails.nextActions.map((action, index) => <li key={`${index}-${action}`}>{action}</li>)}
                  </ol>
                </div>
              )}
              <div className="mt-3 flex items-center gap-3">
                <button type="button" onClick={() => void reportQuery.refetch()} disabled={reportQuery.isFetching} className="rounded-lg border border-[var(--color-border)] px-3 py-2 text-xs font-semibold disabled:opacity-50">{reportQuery.isFetching ? "Checking…" : "Run diagnostic again"}</button>
                <span className="text-[10px] text-[var(--color-text-muted)]">Diagnostic reference: {reportErrorCode ?? "REPORT_CARD_BLOCKED"}</span>
              </div>
            </div>
          </div>
        </section>
      )}

      {report && (
        <>
          <section className="overflow-hidden rounded-2xl border bg-white text-slate-900 shadow-sm" style={{ borderColor: "var(--color-border, #dbe3ed)" }}>
            <div className="border-b-4 px-5 py-5 sm:px-7" style={{ borderBottomColor: report.school.secondaryColor || "#d6a84f" }}>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                {report.school.logoUrl ? (
                  <img src={report.school.logoUrl} alt={`${report.school.name} logo`} className="h-16 w-16 rounded-xl border border-slate-200 bg-white object-contain p-1" />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-lg font-bold text-slate-500">{report.school.name.slice(0, 2).toUpperCase()}</div>
                )}
                <div className="min-w-0 flex-1 text-center sm:text-left">
                  <p className="text-xl font-black tracking-wide sm:text-2xl" style={{ color: report.school.primaryColor || "#17365d" }}>{report.school.name}</p>
                  <p className="mt-1 text-xs text-slate-600">{schoolAddress || "School address not configured"}</p>
                  <p className="mt-1 text-xs text-slate-600">{[report.school.phone, report.school.email].filter(Boolean).join(" · ")}</p>
                </div>
                <div className="text-center sm:text-right">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">{report.school.academicPeriodLabel || "Academic"}</p>
                  <h2 className="mt-1 text-lg font-black text-slate-900">STUDENT REPORT CARD</h2>
                  <p className="mt-1 text-xs font-semibold text-slate-600">{reportPeriodLabel}</p>
                </div>
              </div>
            </div>

            <div className="grid gap-5 p-5 sm:grid-cols-[112px_1fr] sm:p-7">
              <div className="flex justify-center sm:justify-start">
                {report.student.profilePhotoUrl ? (
                  <img src={report.student.profilePhotoUrl} alt={`${studentFullName} profile`} className="h-32 w-28 rounded-xl border border-slate-200 bg-slate-50 object-cover shadow-sm" />
                ) : (
                  <div className="flex h-32 w-28 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-slate-400">
                    <UserRound size={28} />
                    <span className="mt-1 text-[10px] font-semibold">No photo</span>
                  </div>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <InfoCell label="Student name" value={studentFullName} />
                <InfoCell label="Admission number" value={report.student.admissionNumber} />
                <InfoCell label="Class / section" value={`${report.class.name}${report.section ? ` / ${report.section.name}` : ""}`} />
                <InfoCell label="Programme" value={report.program?.name ?? "—"} />
                <InfoCell label="Academic session" value={report.academicSession.name} />
                <InfoCell label="Term" value={report.term.name} />
                <InfoCell label="Position" value={formatPosition(report.overall.position)} />
                <InfoCell label="Overall grade" value={report.overall.grade} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 px-5 pb-5 sm:grid-cols-4 sm:px-7">
              <Metric label="Average" value={`${report.overall.averageScore.toFixed(2)}%`} />
              <Metric label="Total score" value={report.overall.totalScore.toFixed(2)} />
              <Metric label="Subjects passed" value={`${report.overall.passedSubjects} / ${report.overall.totalSubjects}`} />
              <Metric label="Subjects failed" value={report.overall.failedSubjects} />
            </div>

            <div className="px-5 pb-6 sm:px-7">
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full min-w-[760px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="text-white" style={{ background: report.school.primaryColor || "#17365d" }}>
                      <th className="px-3 py-3">Subject</th>
                      <th className="px-3 py-3 text-center">Assessment %</th>
                      <th className="px-3 py-3 text-center">Assessment contribution</th>
                      <th className="px-3 py-3 text-center">Exam %</th>
                      <th className="px-3 py-3 text-center">Exam contribution</th>
                      <th className="px-3 py-3 text-center">Total</th>
                      <th className="px-3 py-3 text-center">Grade</th>
                      <th className="px-3 py-3 text-center">Position</th>
                    </tr>
                  </thead>
                  <tbody>
                    {scoreRows.map((subject, index) => (
                      <tr key={subject.classSubjectId} className={index % 2 ? "bg-slate-50" : "bg-white"}>
                        <td className="border-t border-slate-200 px-3 py-3">
                          <p className="font-bold text-slate-900">{subject.subjectName}</p>
                          <p className="mt-0.5 text-[10px] text-slate-500">{subject.subjectCode}</p>
                          {subject.componentBreakdownAvailable && <p className="mt-1 text-[10px] text-slate-500">{subject.components.map((item) => `${item.name}: ${item.score}/${item.maximumMarks}`).join(" · ")}</p>}
                        </td>
                        <td className="border-t border-slate-200 px-3 py-3 text-center">{subject.assessmentPercentage.toFixed(2)}</td>
                        <td className="border-t border-slate-200 px-3 py-3 text-center">{subject.assessmentContribution.toFixed(2)}</td>
                        <td className="border-t border-slate-200 px-3 py-3 text-center">{subject.examPercentage.toFixed(2)}</td>
                        <td className="border-t border-slate-200 px-3 py-3 text-center">{subject.examContribution.toFixed(2)}</td>
                        <td className="border-t border-slate-200 px-3 py-3 text-center font-bold">{subject.total.toFixed(2)}</td>
                        <td className="border-t border-slate-200 px-3 py-3 text-center font-bold">{subject.grade}</td>
                        <td className="border-t border-slate-200 px-3 py-3 text-center">{formatPosition(subject.position)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 p-4">
                  <h3 className="flex items-center gap-2 text-xs font-bold text-slate-800"><CalendarDays size={15} /> Attendance summary</h3>
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    <InfoCell label="Present" value={report.attendance.present} />
                    <InfoCell label="Absent" value={report.attendance.absent} />
                    <InfoCell label="Late" value={report.attendance.late} />
                    <InfoCell label="Excused" value={report.attendance.excused} />
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 p-4">
                  <h3 className="text-xs font-bold text-slate-800">Report-card remarks</h3>
                  <p className="mt-3 text-[10px] font-bold uppercase text-slate-500">Class teacher</p>
                  <p className="mt-1 whitespace-pre-wrap text-xs leading-5 text-slate-700">{detailsForm.teacherRemark.trim() || "No teacher remark recorded."}</p>
                  <p className="mt-3 text-[10px] font-bold uppercase text-slate-500">Principal</p>
                  <p className="mt-1 whitespace-pre-wrap text-xs leading-5 text-slate-700">{detailsForm.principalRemark.trim() || "No principal remark recorded."}</p>
                  <p className="mt-3 text-xs text-slate-600">Next term begins: {detailsForm.nextTermBegins ? new Date(`${detailsForm.nextTermBegins}T00:00:00`).toLocaleDateString("en-NG", { dateStyle: "medium" }) : "To be announced"}</p>
                </div>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <RatingPreview title="Affective development" ratings={detailsForm.affectiveRatings} definitions={AFFECTIVE_RATINGS} />
                <RatingPreview title="Psychomotor development" ratings={detailsForm.psychomotorRatings} definitions={PSYCHOMOTOR_RATINGS} />
              </div>
              <p className="mt-5 border-t border-slate-200 pt-3 text-center text-[10px] text-slate-500">Generated {new Date(report.generatedAt).toLocaleString("en-NG")} · {report.school.name}</p>
            </div>
          </section>

          <section className="rounded-2xl border p-4 sm:p-6" style={cardStyle}>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="text-base font-bold text-[var(--color-text)]">Report-card remarks and behavioural assessment</h2>
                <p className="mt-1 max-w-3xl text-xs leading-5 text-[var(--color-text-muted)]">Enter these details once for the selected student, academic session and term. The same saved record is used for the preview and final report card.</p>
              </div>
              <span className={`w-fit rounded-full px-3 py-1.5 text-[10px] font-bold ${detailsLocked ? "bg-emerald-500/10 text-emerald-700" : "bg-amber-500/10 text-amber-700"}`}>{detailsLocked ? "Locked · Finalized" : "Editable · Draft"}</span>
            </div>

            {detailsLocked && <div className="mt-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-xs text-emerald-800">These report-card details have been finalized and are locked against ordinary editing. Use the school's authorized correction process if a change is required.</div>}

            <div className="mt-5 grid gap-4 lg:grid-cols-2">
              <div>
                <label htmlFor="teacher-remark" className="text-xs font-bold text-[var(--color-text)]">Class teacher's remark</label>
                <textarea id="teacher-remark" rows={4} maxLength={1500} value={detailsForm.teacherRemark} disabled={detailsLocked} onChange={(event) => handleTextChange("teacherRemark", event.target.value)} placeholder="Write a constructive comment on the learner's academic progress, participation and areas for improvement…" className={inputClass} style={inputStyle} />
                <p className="mt-1 text-right text-[10px] text-[var(--color-text-muted)]">{detailsForm.teacherRemark.length}/1500</p>
              </div>
              <div>
                <label htmlFor="principal-remark" className="text-xs font-bold text-[var(--color-text)]">Principal's remark</label>
                <textarea id="principal-remark" rows={4} maxLength={1500} value={detailsForm.principalRemark} disabled={detailsLocked} onChange={(event) => handleTextChange("principalRemark", event.target.value)} placeholder="Enter the principal's approval, encouragement or school-level comment…" className={inputClass} style={inputStyle} />
                <p className="mt-1 text-right text-[10px] text-[var(--color-text-muted)]">{detailsForm.principalRemark.length}/1500</p>
              </div>
            </div>

            <div className="mt-5 rounded-xl border p-4" style={{ borderColor: "var(--color-border)" }}>
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                <h3 className="text-sm font-bold text-[var(--color-text)]">Affective development</h3>
                <p className="text-[10px] text-[var(--color-text-muted)]">Rate each behaviour from 1 to 5.</p>
              </div>
              <RatingEditor definitions={AFFECTIVE_RATINGS} values={detailsForm.affectiveRatings} disabled={detailsLocked} onChange={(key, value) => updateRating("affectiveRatings", key, value)} />
            </div>

            <div className="mt-4 rounded-xl border p-4" style={{ borderColor: "var(--color-border)" }}>
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                <h3 className="text-sm font-bold text-[var(--color-text)]">Psychomotor development</h3>
                <p className="text-[10px] text-[var(--color-text-muted)]">Rate practical, physical and coordination skills.</p>
              </div>
              <RatingEditor definitions={PSYCHOMOTOR_RATINGS} values={detailsForm.psychomotorRatings} disabled={detailsLocked} onChange={(key, value) => updateRating("psychomotorRatings", key, value)} />
            </div>

            <div className="mt-4 max-w-sm">
              <label htmlFor="next-term-date" className="text-xs font-bold text-[var(--color-text)]">Next term begins</label>
              <input id="next-term-date" type="date" value={detailsForm.nextTermBegins} disabled={detailsLocked} onChange={(event) => handleTextChange("nextTermBegins", event.target.value)} className={inputClass} style={inputStyle} />
            </div>

            <div className="mt-4 rounded-xl bg-[var(--color-surface-muted)] p-3">
              <p className="text-[10px] font-semibold text-[var(--color-text)]">Rating legend</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {RATING_LEGEND.map((item) => <span key={item.value} className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1.5 text-[10px] text-[var(--color-text-muted)]"><strong className="mr-1 text-[var(--color-text)]">{item.value}</strong>{item.label}</span>)}
              </div>
            </div>

            {detailsError && <div className="mt-4 rounded-xl border border-rose-500/20 bg-rose-500/5 p-3 text-xs text-rose-700">{detailsError}</div>}
            {detailsMessage && <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-xs text-emerald-700"><CheckCircle2 size={15} /> {detailsMessage}</div>}

            <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-xl text-[10px] leading-5 text-[var(--color-text-muted)]">Finalization locks the saved remarks and ratings. The official PDF is available after the overall term result is published and these details are finalized.</p>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => void saveDetails()} disabled={savingDetails || detailsLocked} className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] px-4 py-2.5 text-xs font-bold text-[var(--color-text)] disabled:opacity-50"><Save size={15} />{savingDetails ? "Saving…" : "Save details"}</button>
                <button type="button" onClick={() => void finalizeDetails()} disabled={finalizingDetails || savingDetails || detailsLocked || !hasOfficialPublishedResult || !detailsForm.teacherRemark.trim()} className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-45" style={{ background: report.school.primaryColor || "#17365d" }}><ShieldCheck size={15} />{finalizingDetails ? "Finalizing…" : "Finalize details"}</button>
              </div>
            </div>
            {!hasOfficialPublishedResult && <p className="mt-2 text-[10px] text-amber-700">The TERM result must be published before report-card details can be finalized.</p>}
          </section>

          <section className="rounded-2xl border p-4 sm:p-5" style={cardStyle}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-sm font-bold text-[var(--color-text)]">PDF preview and download</h2>
                <p className="mt-1 text-xs text-[var(--color-text-muted)]">Generate the official A4 report card with the school's information, student photograph, results, attendance, remarks and ratings.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => void previewPdf()} disabled={!readyForPdf || pdfLoading} className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-45" style={{ background: report.school.primaryColor || "#17365d" }}><FileText size={15} />{pdfLoading ? "Generating PDF…" : "Preview PDF"}</button>
                {pdfUrl && <a href={pdfUrl} download={`${report.student.admissionNumber}-${report.term.name}-report-card.pdf`} className="inline-flex items-center gap-2 rounded-xl border border-[var(--color-border)] px-4 py-2.5 text-xs font-bold text-[var(--color-text)]"><Download size={15} />Download PDF</a>}
              </div>
            </div>
            {!readyForPdf && <p className="mt-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-xs text-amber-800">Publish the overall term result and finalize the report-card details to enable the official PDF.</p>}
            {pdfError && <p className="mt-3 rounded-xl border border-rose-500/20 bg-rose-500/5 p-3 text-xs text-rose-700">{pdfError}</p>}
            {pdfUrl && (
              <div className="mt-4 overflow-hidden rounded-xl border border-[var(--color-border)]">
                <div className="flex items-center justify-between bg-[var(--color-surface-muted)] px-3 py-2">
                  <p className="text-xs font-semibold text-[var(--color-text)]">Official report-card PDF</p>
                  <button type="button" onClick={clearPdfPreview} aria-label="Close PDF preview" className="rounded-md p-1.5 text-[var(--color-text-muted)] hover:bg-black/5"><X size={15} /></button>
                </div>
                <iframe title={`${studentFullName} report card PDF preview`} src={pdfUrl} className="h-[720px] w-full bg-slate-100" />
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl border p-3" style={cardStyle}>
      <p className="text-[10px] text-[var(--color-text-muted)]">{label}</p>
      <p className="mt-1 text-lg font-bold tabular-nums text-[var(--color-text)]">{value}</p>
    </div>
  );
}
function InfoCell({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
      <p className="text-[9px] font-bold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 break-words text-xs font-bold text-slate-800">{value || "—"}</p>
    </div>
  );
}
function RatingEditor({
  definitions,
  values,
  disabled,
  onChange,
}: {
  definitions: Array<{ key: string; label: string }>;
  values: Record<string, number>;
  disabled: boolean;
  onChange: (key: string, value: string) => void;
}) {
  return (
    <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {definitions.map((item) => (
        <div key={item.key}>
          <label htmlFor={`rating-${item.key}`} className="text-xs font-medium text-[var(--color-text)]">{item.label}</label>
          <select id={`rating-${item.key}`} value={values[item.key] ?? ""} disabled={disabled} onChange={(event) => onChange(item.key, event.target.value)} className={inputClass} style={inputStyle}>
            <option value="">Not rated</option>
            {RATING_LEGEND.map((rating) => <option key={rating.value} value={rating.value}>{rating.value} — {rating.label}</option>)}
          </select>
        </div>
      ))}
    </div>
  );
}
function RatingPreview({
  title,
  ratings,
  definitions,
}: {
  title: string;
  ratings: Record<string, number>;
  definitions: Array<{ key: string; label: string }>;
}) {
  return (
    <div className="rounded-xl border border-slate-200 p-4">
      <h3 className="text-xs font-bold text-slate-800">{title}</h3>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {definitions.map((item) => (
          <div key={item.key} className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-2.5 py-2">
            <span className="text-[10px] text-slate-600">{item.label}</span>
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-800">{ratings[item.key] ?? "—"}<Star size={10} className="text-amber-500" /></span>
          </div>
        ))}
      </div>
    </div>
  );
}
