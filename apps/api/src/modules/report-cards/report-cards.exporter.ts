import ExcelJS from "exceljs";
import type { ReportCardExportResult, StudentReportCard } from "./report-cards.types.js";

function subjectKey(subject: StudentReportCard["subjects"][number]): string {
  return safeSpreadsheetText(`${subject.subjectCode} — ${subject.subjectName}`);
}

function safeSpreadsheetText(value: string): string {
  return /^[\s]*[=+\-@]/.test(value) ? `'${value}` : value;
}

function positionLabel(position: number | null): string {
  if (!position) return "—";
  const mod100 = position % 100;
  const suffix = mod100 >= 11 && mod100 <= 13
    ? "th"
    : position % 10 === 1
      ? "st"
      : position % 10 === 2
        ? "nd"
        : position % 10 === 3
          ? "rd"
          : "th";
  return `${position}${suffix}`;
}

type SubjectExportColumn = {
  classSubjectId: string;
  label: string;
  components: Array<{ id: string; name: string; sequence: number }>;
  hasComponentBreakdown: boolean;
};

function buildColumns(reports: StudentReportCard[]) {
  const subjectMap = new Map<string, SubjectExportColumn>();
  for (const report of reports) {
    for (const subject of report.subjects) {
      const existing = subjectMap.get(subject.classSubjectId) ?? {
        classSubjectId: subject.classSubjectId,
        label: subjectKey(subject),
        components: [],
        hasComponentBreakdown: false,
      };
      existing.hasComponentBreakdown ||= subject.components.length > 0;
      for (const component of subject.components) {
        if (!existing.components.some((item) => item.id === component.id)) {
          existing.components.push({
            id: component.id,
            name: component.name,
            sequence: component.sequence,
          });
        }
      }
      existing.components.sort((a, b) => a.sequence - b.sequence);
      subjectMap.set(subject.classSubjectId, existing);
    }
  }
  const subjects = [...subjectMap.values()].sort((a, b) => a.label.localeCompare(b.label));
  const columns: Array<{ header: string; key: string; width: number }> = [
    { header: "Admission No.", key: "admissionNumber", width: 18 },
    { header: "Student Name", key: "studentName", width: 30 },
    { header: "Section", key: "section", width: 16 },
    { header: "Programme", key: "program", width: 20 },
  ];
  for (const subject of subjects) {
    if (subject.hasComponentBreakdown) {
      for (const component of subject.components) {
        columns.push({
          header: `${subject.label} — ${safeSpreadsheetText(component.name)}`,
          key: `subject_${subject.classSubjectId}_component_${component.id}`,
          width: 20,
        });
      }
    }
    columns.push(
      { header: `${subject.label} — Assessment Contribution`, key: `subject_${subject.classSubjectId}_assessment`, width: 21 },
      { header: `${subject.label} — Exam Contribution`, key: `subject_${subject.classSubjectId}_exam`, width: 18 },
      { header: `${subject.label} — Total`, key: `subject_${subject.classSubjectId}_total`, width: 17 },
      { header: `${subject.label} — Grade`, key: `subject_${subject.classSubjectId}_grade`, width: 15 },
      { header: `${subject.label} — Position`, key: `subject_${subject.classSubjectId}_position`, width: 17 },
    );
  }
  columns.push(
    { header: "Total Score", key: "totalScore", width: 16 },
    { header: "Average (%)", key: "averageScore", width: 15 },
    { header: "Overall Grade", key: "overallGrade", width: 15 },
    { header: "Overall Position", key: "overallPosition", width: 17 },
    { header: "Subjects", key: "totalSubjects", width: 12 },
    { header: "Passed", key: "passedSubjects", width: 12 },
    { header: "Failed", key: "failedSubjects", width: 12 },
    { header: "Days Present", key: "daysPresent", width: 15 },
    { header: "Days Absent", key: "daysAbsent", width: 15 },
    { header: "Days Late", key: "daysLate", width: 12 },
    { header: "Excused", key: "daysExcused", width: 12 },
  );
  return { columns, subjects };
}

function mapRows(reports: StudentReportCard[], subjectColumns: SubjectExportColumn[]) {
  return reports.map((report) => {
    const row: Record<string, string | number> = {
      admissionNumber: safeSpreadsheetText(report.student.admissionNumber),
      studentName: safeSpreadsheetText([report.student.lastName, report.student.firstName, report.student.middleName]
        .filter(Boolean)
        .join(" ")),
      section: safeSpreadsheetText(report.section?.name ?? "—"),
      program: safeSpreadsheetText(report.program?.name ?? "—"),
      // Nullable scores are displayed as unavailable rather than being coerced to zero.
      totalScore: report.overall.totalScore ?? "—",
      averageScore: report.overall.averageScore ?? "—",
      overallGrade: safeSpreadsheetText(report.overall.grade),
      overallPosition: positionLabel(report.overall.position),
      totalSubjects: report.overall.totalSubjects ?? "—",
      passedSubjects: report.overall.passedSubjects ?? "—",
      failedSubjects: report.overall.failedSubjects ?? "—",
      daysPresent: report.attendance.present,
      daysAbsent: report.attendance.absent,
      daysLate: report.attendance.late,
      daysExcused: report.attendance.excused,
    };
    const byClassSubject = new Map(report.subjects.map((subject) => [subject.classSubjectId, subject]));
    for (const column of subjectColumns) {
      const subject = byClassSubject.get(column.classSubjectId);
      if (column.hasComponentBreakdown) {
        for (const component of column.components) {
          const saved = subject?.components.find((item) => item.id === component.id);
          row[`subject_${column.classSubjectId}_component_${component.id}`] = saved
            ? `${saved.score}/${saved.maximumMarks} (weighted ${saved.contribution.toFixed(2)})`
            : "—";
        }
      }
      row[`subject_${column.classSubjectId}_assessment`] = subject?.assessmentContribution ?? "—";
      row[`subject_${column.classSubjectId}_exam`] = subject?.examContribution ?? "—";
      row[`subject_${column.classSubjectId}_total`] = subject?.total ?? "—";
      row[`subject_${column.classSubjectId}_grade`] = subject ? safeSpreadsheetText(subject.grade) : "—";
      row[`subject_${column.classSubjectId}_position`] = positionLabel(subject?.position ?? null);
    }
    return row;
  });
}

export async function buildClassReportWorkbook(
  result: ReportCardExportResult,
): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "SchoolOS";
  workbook.subject = `${result.class.name} published results`;
  workbook.title = `${result.class.name} — ${result.term.name} — ${result.academicSession.name}`;
  workbook.created = new Date();

  const { columns, subjects } = buildColumns(result.reports);
  const leadReport = result.reports[0]!;
  const summary = workbook.addWorksheet("Summary");
  summary.columns = [{ width: 28 }, { width: 48 }];
  summary.addRows([
    ["School", safeSpreadsheetText(leadReport.school.name)],
    ["Academic Session", safeSpreadsheetText(result.academicSession.name)],
    ["Academic Period", safeSpreadsheetText(result.term.name)],
    ["Class", safeSpreadsheetText(result.class.name)],
    ["Students with published results", result.reports.length],
    ["Generated", new Date().toISOString()],
  ]);
  summary.getColumn(1).font = { bold: true };
  summary.eachRow((row) => row.eachCell((cell) => {
    cell.alignment = { vertical: "middle", wrapText: true };
  }));

  const sheetName = `${result.class.name} ${result.term.name}`.replace(/[\\/?*\[\]:]/g, " ").slice(0, 31) || "Class Results";
  const worksheet = workbook.addWorksheet(sheetName, {
    views: [{ state: "frozen", ySplit: 1, xSplit: 4 }],
    pageSetup: { orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
  });
  worksheet.columns = columns;
  worksheet.addRows(mapRows(result.reports, subjects));
  worksheet.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: 1, column: columns.length },
  };
  worksheet.getRow(1).height = 32;
  const brandColor = leadReport.school.primaryColor && /^#?[0-9a-fA-F]{6}$/.test(leadReport.school.primaryColor)
    ? leadReport.school.primaryColor.replace("#", "").toUpperCase()
    : "17365D";
  worksheet.getRow(1).eachCell((cell) => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: `FF${brandColor}` } };
    cell.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
  });
  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;
    row.eachCell((cell) => {
      cell.alignment = { vertical: "middle", wrapText: false };
      if (rowNumber % 2 === 0) {
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF3F6FA" } };
      }
    });
  });
  worksheet.views = [{ state: "frozen", ySplit: 1, xSplit: 4 }];
  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
}

function csvCell(value: unknown): string {
  let text = value === null || value === undefined ? "" : String(value);
  if (typeof value === "string" && /^[\s]*[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export function buildClassReportCsv(result: ReportCardExportResult): Buffer {
  const { columns, subjects } = buildColumns(result.reports);
  const rows = mapRows(result.reports, subjects);
  const lines = [
    columns.map((column) => csvCell(column.header)).join(","),
    ...rows.map((row) => columns.map((column) => csvCell(row[column.key])).join(",")),
  ];
  // UTF-8 BOM makes Excel open Nigerian names and other Unicode text reliably.
  return Buffer.from(`\uFEFF${lines.join("\r\n")}`, "utf8");
}
