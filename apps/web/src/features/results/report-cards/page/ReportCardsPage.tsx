import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, CalendarDays, FileText, LoaderCircle, Search } from "lucide-react";
import { Link } from "react-router-dom";

import AcademicContextSelector from "../../../academic-context/components/AcademicContextSelector";
import { useAcademicContext } from "../../../academic-context/AcademicContextProvider";
import { useClassSubjects } from "../../../academics/hooks/class-subject.hooks";
import { useStudents } from "../../../students/hooks/student.hooks";
import { api } from "../../../../lib/api";
import type { ApiResponse, ClassSubjectOption } from "../../result-entry/types/result-entry.types";

interface StudentReportCard {
  school: { id: string; name: string; logoUrl: string | null; academicPeriodLabel: string };
  academicSession: { id: string; name: string };
  term: { id: string; name: string; sequence: number };
  student: { id: string; admissionNumber: string; firstName: string; middleName: string | null; lastName: string };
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
    components: Array<{ id: string; name: string; score: number; maximumMarks: number; weight: number; source: "MANUAL" | "AUTOMATIC" }>;
    componentBreakdownAvailable: boolean;
  }>;
  attendance: { present: number; absent: number; late: number; excused: number; totalMarkedDays: number };
  details: { teacherRemark: string | null; principalRemark: string | null } | null;
  generatedAt: string;
}

const cardStyle = { backgroundColor: "var(--color-surface, #fff)", borderColor: "var(--color-border, #e2e8f0)" } as const;
const inputStyle = { backgroundColor: "var(--color-surface, #fff)", borderColor: "var(--color-border, #cbd5e1)", color: "var(--color-text, #0f172a)" } as const;
const inputClass = "mt-1 w-full rounded-xl border px-3 py-2.5 text-sm outline-none focus:border-[var(--color-primary)] focus:ring-4 focus:ring-[var(--color-primary-soft)]";

export default function ReportCardsPage() {
  const { academicSessionId, selectedSession, selectedTerm } = useAcademicContext();
  const sessionId = selectedSession?.id ?? academicSessionId ?? "";
  const termId = selectedTerm?.id ?? "";
  const [selectedClassId, setSelectedClassId] = useState("");
  const [studentSearch, setStudentSearch] = useState("");
  const [studentPage, setStudentPage] = useState(1);
  const [studentId, setStudentId] = useState("");

  const classSubjectsQuery = useClassSubjects({ isActive: true, page: 1, limit: 100 });
  const classSubjects = (classSubjectsQuery.data?.items ?? []) as ClassSubjectOption[];
  const classOptions = useMemo(
    () => Array.from(new Map(classSubjects.map((item) => [item.class.id, item.class])).values()),
    [classSubjects],
  );

  useEffect(() => {
    if (!selectedClassId && classOptions.length) setSelectedClassId(classOptions[0].id);
    else if (selectedClassId && classOptions.length && !classOptions.some((item) => item.id === selectedClassId)) setSelectedClassId(classOptions[0].id);
  }, [selectedClassId, classOptions]);

  const studentsQuery = useStudents({
    classId: selectedClassId || undefined,
    search: studentSearch.trim() || undefined,
    page: studentPage,
    limit: 20,
  });
  const students = studentsQuery.data?.items ?? [];
  const studentPagination = studentsQuery.data?.pagination;

  useEffect(() => {
    if (!studentId && students.length) setStudentId(students[0].id);
    else if (studentId && students.length && !students.some((student) => student.id === studentId)) setStudentId(students[0].id);
  }, [studentId, students]);

  const reportQuery = useQuery({
    queryKey: ["results", "report-card", studentId, sessionId, termId],
    enabled: Boolean(studentId && sessionId && termId),
    queryFn: async () => {
      const params = new URLSearchParams({ academicSessionId: sessionId, termId });
      const response = await api<ApiResponse<StudentReportCard>>(`/report-cards/students/${studentId}?${params.toString()}`, { method: "GET" });
      return response.data;
    },
  });

  const report = reportQuery.data;

  return (
    <main className="mx-auto w-full max-w-[1500px] space-y-6 px-3 pb-10 sm:px-6 lg:px-8">
      <div>
        <Link to="/results" className="inline-flex min-h-9 items-center gap-2 text-xs font-semibold text-[var(--color-text-muted)] hover:text-[var(--color-primary)]"><ArrowLeft size={15} /> Back to Results</Link>
        <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--color-primary)]">Results Management / Student Reports</p>
        <h1 className="mt-1 text-2xl font-bold text-[var(--color-text)] sm:text-3xl">Report Cards</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--color-text-muted)]">View a student's published term report, including subject component breakdowns, final grades, class position and attendance.</p>
      </div>

      <section className="rounded-2xl border p-4 sm:p-5" style={cardStyle}>
        <h2 className="mb-3 text-sm font-bold text-[var(--color-text)]">Academic context</h2>
        <AcademicContextSelector />
      </section>

      <section className="rounded-2xl border p-4 sm:p-5" style={cardStyle}>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div><label htmlFor="report-class-subject" className="block text-sm font-semibold text-[var(--color-text)]">Class</label><select id="report-class-subject" value={selectedClassId} onChange={(event) => { setSelectedClassId(event.target.value); setStudentId(""); setStudentPage(1); }} className={inputClass} style={inputStyle}><option value="">Select class</option>{classOptions.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select><p className="mt-1 text-[10px] text-[var(--color-text-muted)]">Class choices are sourced from existing class-subject assignments.</p></div>
          <div><label htmlFor="report-student-search" className="block text-sm font-semibold text-[var(--color-text)]">Find student</label><div className="relative mt-1"><Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" /><input id="report-student-search" value={studentSearch} onChange={(event) => { setStudentSearch(event.target.value); setStudentPage(1); }} placeholder="Name or admission number" className={`${inputClass} mt-0 pl-9`} style={inputStyle} /></div><select value={studentId} onChange={(event) => setStudentId(event.target.value)} className={inputClass} style={inputStyle}><option value="">Select student</option>{students.map((student) => <option key={student.id} value={student.id}>{student.firstName} {student.lastName} · {student.admissionNumber}</option>)}</select></div>
        </div>
        <div className="mt-3 flex items-center justify-between gap-2"><p className="text-[10px] text-[var(--color-text-muted)]">{studentPagination?.total ?? students.length} student(s) found</p><div className="flex items-center gap-2"><button type="button" disabled={studentPage <= 1 || studentsQuery.isFetching} onClick={() => setStudentPage((value) => value - 1)} className="rounded-lg border px-3 py-1.5 text-xs">Previous</button><span className="text-[10px] text-[var(--color-text-muted)]">Page {studentPage} / {Math.max(1, studentPagination?.totalPages ?? 1)}</span><button type="button" disabled={studentPage >= (studentPagination?.totalPages ?? 1) || studentsQuery.isFetching} onClick={() => setStudentPage((value) => value + 1)} className="rounded-lg border px-3 py-1.5 text-xs">Next</button></div></div>
      </section>

      {!sessionId || !termId ? <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-xs text-amber-800 dark:text-amber-300">Select an academic session and term to retrieve the corresponding report card.</div> : null}
      {reportQuery.isLoading && <div className="rounded-2xl border p-10 text-center text-sm text-[var(--color-text-muted)]" style={cardStyle}><LoaderCircle size={20} className="mx-auto mb-2 animate-spin" /> Loading published report card…</div>}
      {reportQuery.isError && <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-4 text-xs text-rose-700 dark:text-rose-300">{reportQuery.error instanceof Error ? reportQuery.error.message : "A published report card could not be loaded."} A report is available only after the overall term result and required subject results have been published.</div>}

      {report && (
        <section className="space-y-4">
          <header className="rounded-2xl border p-5 sm:p-6" style={cardStyle}>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
              <div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-primary)]">{report.school.name}</p><h2 className="mt-2 text-xl font-bold text-[var(--color-text)]">{report.student.firstName} {report.student.middleName ?? ""} {report.student.lastName}</h2><p className="mt-1 text-xs text-[var(--color-text-muted)]">{report.student.admissionNumber} · {report.class.name}{report.section ? ` · ${report.section.name}` : ""}{report.program ? ` · ${report.program.name}` : ""}</p><p className="mt-1 text-xs text-[var(--color-text-muted)]">{report.academicSession.name} · {report.term.name}</p></div>
              <div className="inline-flex items-center gap-2 rounded-xl bg-emerald-500/10 px-3 py-2 text-xs font-bold text-emerald-700 dark:text-emerald-300"><FileText size={15} /> Published report</div>
            </div>
          </header>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Metric label="Average" value={`${report.overall.averageScore.toFixed(2)}%`} />
            <Metric label="Overall grade" value={report.overall.grade} />
            <Metric label="Position" value={report.overall.position ?? "—"} />
            <Metric label="Subjects" value={report.overall.totalSubjects} />
          </div>
          <section className="overflow-hidden rounded-2xl border" style={cardStyle}>
            <div className="border-b border-[var(--color-border)] p-4"><h3 className="text-sm font-bold text-[var(--color-text)]">Subject performance</h3><p className="mt-1 text-xs text-[var(--color-text-muted)]">Scores shown here are published result snapshots for this academic term.</p></div>
            <div className="divide-y divide-[var(--color-border)]">{report.subjects.map((subject) => <article key={subject.classSubjectId} className="p-4 sm:p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><h4 className="text-sm font-bold text-[var(--color-text)]">{subject.subjectName}</h4><p className="mt-0.5 text-[10px] text-[var(--color-text-muted)]">{subject.subjectCode} · Position {subject.position ?? "—"}</p></div><div className="text-right"><p className="text-lg font-bold text-[var(--color-text)]">{subject.total.toFixed(2)}%</p><p className="text-[10px] font-semibold text-[var(--color-primary)]">Grade {subject.grade}</p></div></div><div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4"><MiniValue label="Assessment" value={`${subject.assessmentPercentage.toFixed(2)}%`} /><MiniValue label="Exam" value={`${subject.examPercentage.toFixed(2)}%`} /><MiniValue label="Remark" value={subject.remark} /><MiniValue label="Components" value={subject.componentBreakdownAvailable ? String(subject.components.length) : "Legacy record"} /></div>{subject.componentBreakdownAvailable && <div className="mt-3 flex flex-wrap gap-2">{subject.components.map((component) => <span key={component.id} className="rounded-lg bg-[var(--color-surface-muted)] px-2.5 py-1.5 text-[10px] text-[var(--color-text-muted)]">{component.name}: <strong className="text-[var(--color-text)]">{component.score}/{component.maximumMarks}</strong> · {component.source.toLowerCase()}</span>)}</div>}</article>)}</div>
          </section>
          <section className="grid grid-cols-1 gap-3 sm:grid-cols-2"><div className="rounded-2xl border p-4" style={cardStyle}><div className="flex items-center gap-2"><CalendarDays size={16} className="text-[var(--color-primary)]" /><h3 className="text-sm font-bold text-[var(--color-text)]">Attendance summary</h3></div><div className="mt-3 grid grid-cols-2 gap-2"><MiniValue label="Present" value={report.attendance.present} /><MiniValue label="Absent" value={report.attendance.absent} /><MiniValue label="Late" value={report.attendance.late} /><MiniValue label="Excused" value={report.attendance.excused} /></div></div><div className="rounded-2xl border p-4" style={cardStyle}><h3 className="text-sm font-bold text-[var(--color-text)]">School remarks</h3><p className="mt-3 text-xs leading-5 text-[var(--color-text-muted)]">Teacher: {report.details?.teacherRemark || "No teacher remark recorded."}</p><p className="mt-2 text-xs leading-5 text-[var(--color-text-muted)]">Principal: {report.details?.principalRemark || "No principal remark recorded."}</p><p className="mt-3 text-[10px] text-[var(--color-text-subtle)]">Generated {new Date(report.generatedAt).toLocaleString()}</p></div></section>
        </section>
      )}
    </main>
  );
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return <div className="rounded-2xl border p-4" style={cardStyle}><p className="text-[10px] text-[var(--color-text-muted)]">{label}</p><p className="mt-2 text-xl font-bold text-[var(--color-text)]">{value}</p></div>;
}
function MiniValue({ label, value }: { label: string; value: string | number }) {
  return <div className="rounded-lg bg-[var(--color-surface-muted)] p-2.5"><p className="text-[9px] uppercase tracking-wide text-[var(--color-text-subtle)]">{label}</p><p className="mt-1 break-words text-xs font-semibold text-[var(--color-text)]">{value}</p></div>;
}
