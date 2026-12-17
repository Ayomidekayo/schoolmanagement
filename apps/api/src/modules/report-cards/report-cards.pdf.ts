import { Buffer } from "node:buffer";
import PDFDocument from "pdfkit";
import type { StudentReportCard } from "./report-cards.types.js";

type PdfDoc = InstanceType<typeof PDFDocument>;

function safeColor(value: string | null, fallback: string): string {
  return value && /^#?[0-9a-fA-F]{6}$/.test(value) ? (value.startsWith("#") ? value : `#${value}`) : fallback;
}

function formatDate(value: Date | null | undefined): string {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-NG", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(value);
}

function ordinal(value: number | null): string {
  if (!value) return "—";
  const lastTwo = value % 100;
  const suffix = lastTwo >= 11 && lastTwo <= 13
    ? "th"
    : value % 10 === 1
      ? "st"
      : value % 10 === 2
        ? "nd"
        : value % 10 === 3
          ? "rd"
          : "th";
  return `${value}${suffix}`;
}

function titleCase(value: string): string {
  return value
    .replace(/[_-]+/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function drawLabelValue(
  doc: PdfDoc,
  label: string,
  value: string,
  x: number,
  y: number,
  width: number,
) {
  doc.font("Helvetica").fontSize(7).fillColor("#64748b").text(label.toUpperCase(), x, y, { width });
  doc.font("Helvetica-Bold").fontSize(9).fillColor("#172033").text(value || "—", x, y + 11, { width });
}

function drawHeader(
  doc: PdfDoc,
  report: StudentReportCard,
  primary: string,
  logoBuffer?: Buffer | null,
) {
  const left = doc.page.margins.left;
  const right = doc.page.width - doc.page.margins.right;
  const width = right - left;
  let contentX = left;
  if (logoBuffer) {
    try {
      doc.image(logoBuffer, left, 34, { fit: [54, 54], align: "center", valign: "center" });
      contentX = left + 66;
    } catch {
      contentX = left;
    }
  }
  doc.font("Helvetica-Bold").fontSize(19).fillColor(primary).text(report.school.name, contentX, 34, {
    width: right - contentX,
    lineBreak: false,
  });
  const address = [report.school.address, report.school.city, report.school.state, report.school.country]
    .filter(Boolean)
    .join(", ");
  doc.font("Helvetica").fontSize(8).fillColor("#475569").text(address || "", contentX, 58, {
    width: right - contentX,
    lineBreak: false,
  });
  const contact = [report.school.phone, report.school.email].filter(Boolean).join("  |  ");
  doc.font("Helvetica").fontSize(8).fillColor("#475569").text(contact || "", contentX, 70, {
    width: right - contentX,
    lineBreak: false,
  });
  doc.moveTo(left, 96).lineTo(right, 96).lineWidth(1.4).strokeColor(primary).stroke();
  doc.font("Helvetica-Bold").fontSize(13).fillColor("#172033").text("STUDENT REPORT CARD", left, 106, {
    width,
    align: "center",
  });
  doc.font("Helvetica").fontSize(8).fillColor("#64748b").text(
    `${report.academicSession.name}  •  ${report.term.name}`,
    left,
    124,
    { width, align: "center" },
  );
  return 146;
}

function drawTableHeader(
  doc: PdfDoc,
  x: number,
  y: number,
  widths: number[],
  labels: string[],
  primary: string,
): number {
  const height = 25;
  let cursor = x;
  for (let index = 0; index < labels.length; index += 1) {
    const width = widths[index]!;
    doc.rect(cursor, y, width, height).fillAndStroke(primary, primary);
    doc.font("Helvetica-Bold").fontSize(7).fillColor("#ffffff").text(labels[index]!, cursor + 3, y + 8, {
      width: width - 6,
      align: index === 0 ? "left" : "center",
      lineBreak: false,
    });
    cursor += width;
  }
  return y + height;
}

function drawStudentTable(doc: PdfDoc, report: StudentReportCard, primary: string) {
  const left = doc.page.margins.left;
  const usableWidth = doc.page.width - doc.page.margins.left - doc.page.margins.right;
  const components = [...new Map(
    report.subjects.flatMap((subject) => subject.components.map((component) => [component.id, component] as const)),
  ).values()].sort((a, b) => a.sequence - b.sequence).slice(0, 3);
  const hasComponentBreakdown = components.length > 0;
  const labels = [
    "Subject",
    ...(hasComponentBreakdown ? components.map((component) => component.name) : []),
    "Assessment C.",
    "Exam C.",
    "Total",
    "Grade",
    "Position",
  ];
  const widths = hasComponentBreakdown
    ? [usableWidth * 0.22, ...components.map(() => usableWidth * 0.10), usableWidth * 0.12, usableWidth * 0.11, usableWidth * 0.11, usableWidth * 0.08, usableWidth * 0.06]
    : [usableWidth * 0.30, usableWidth * 0.16, usableWidth * 0.15, usableWidth * 0.15, usableWidth * 0.11, usableWidth * 0.13];
  let y = drawTableHeader(doc, left, doc.y + 8, widths, labels, primary);

  for (let rowIndex = 0; rowIndex < report.subjects.length; rowIndex += 1) {
    const subject = report.subjects[rowIndex]!;
    const rowHeight = 31;
    if (y + rowHeight > doc.page.height - 38) {
      doc.addPage();
      y = drawTableHeader(doc, left, 40, widths, labels, primary);
    }
    let values: string[];
    values = [subject.subjectName];
    if (hasComponentBreakdown) {
      for (const component of components) {
        const saved = subject.components.find((item) => item.id === component.id);
        values.push(saved ? `${saved.score}/${saved.maximumMarks}` : "—");
      }
    }
    values.push(
      subject.assessmentContribution.toFixed(2),
      subject.examContribution.toFixed(2),
      subject.total.toFixed(2),
      subject.grade,
      ordinal(subject.position),
    );
    let cursor = left;
    for (let index = 0; index < values.length; index += 1) {
      const width = widths[index]!;
      const bg = rowIndex % 2 === 0 ? "#f1f5f9" : "#ffffff";
      doc.rect(cursor, y, width, rowHeight).fillAndStroke(bg, "#d8e0ea");
      doc.font(index === 0 ? "Helvetica-Bold" : "Helvetica").fontSize(8).fillColor("#172033").text(
        values[index]!,
        cursor + 4,
        y + 10,
        { width: width - 8, align: index === 0 ? "left" : "center", ellipsis: true, lineBreak: false },
      );
      cursor += width;
    }
    y += rowHeight;
  }
  doc.y = y + 12;
}

export async function buildStudentReportCardPdf(
  report: StudentReportCard,
  logoBuffer?: Buffer | null,
  studentPhotoBuffer?: Buffer | null,
): Promise<Buffer> {
  const primary = safeColor(report.school.primaryColor, "#17365d");
  const accent = safeColor(report.school.secondaryColor, "#d6a84f");
  return new Promise<Buffer>((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      layout: "landscape",
      margins: { top: 32, bottom: 32, left: 38, right: 38 },
      info: {
        Title: `${report.student.firstName} ${report.student.lastName} — ${report.term.name} Report Card`,
        Author: report.school.name,
        Subject: `${report.academicSession.name} ${report.term.name}`,
      },
    });
    const chunks: Buffer[] = [];
    doc.on("data", (chunk: Buffer | Uint8Array) => chunks.push(Buffer.from(chunk)));
    doc.on("error", reject);
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("pageAdded", () => {
      const left = doc.page.margins.left;
      const right = doc.page.width - doc.page.margins.right;
      const studentName = [report.student.firstName, report.student.middleName, report.student.lastName]
        .filter(Boolean)
        .join(" ");
      doc.font("Helvetica-Bold").fontSize(8).fillColor(primary).text(
        `${report.school.name} — ${studentName} — ${report.academicSession.name} / ${report.term.name}`,
        left,
        20,
        { width: right - left, lineBreak: false },
      );
      doc.moveTo(left, 34).lineTo(right, 34).lineWidth(0.7).strokeColor("#cbd5e1").stroke();
      doc.y = 44;
    });

    const y = drawHeader(doc, report, primary, logoBuffer);
    const left = doc.page.margins.left;
    const cardGap = 9;
    const cardY = y + 2;
    const photoWidth = 56;
    const photoHeight = 62;
    const usableWidth = doc.page.width - doc.page.margins.left - doc.page.margins.right;
    const cardWidth = (usableWidth - photoWidth - cardGap * 4) / 4;
    const name = [report.student.firstName, report.student.middleName, report.student.lastName]
      .filter(Boolean)
      .join(" ");

    // The student photo is resolved by the API from the school's private media
    // storage. Never make the PDF renderer fetch a browser-supplied URL.
    const photoX = left;
    doc.roundedRect(photoX, cardY, photoWidth, photoHeight, 5)
      .fillAndStroke("#f8fafc", "#dbe3ed");
    if (studentPhotoBuffer) {
      try {
        doc.image(studentPhotoBuffer, photoX + 4, cardY + 4, {
          fit: [photoWidth - 8, photoHeight - 8],
          align: "center",
          valign: "center",
        });
      } catch {
        doc.font("Helvetica").fontSize(6).fillColor("#94a3b8").text(
          "PHOTO",
          photoX + 3,
          cardY + photoHeight / 2 - 3,
          { width: photoWidth - 6, align: "center" },
        );
      }
    } else {
      doc.font("Helvetica").fontSize(6).fillColor("#94a3b8").text(
        "PHOTO",
        photoX + 3,
        cardY + photoHeight / 2 - 3,
        { width: photoWidth - 6, align: "center" },
      );
    }

    const metadata = [
      ["Student", name],
      ["Admission No.", report.student.admissionNumber],
      ["Class / Section", `${report.class.name}${report.section ? ` / ${report.section.name}` : ""}`],
      ["Programme", report.program?.name ?? "—"],
    ];
    metadata.forEach(([label, value], index) => {
      const x = left + photoWidth + cardGap + index * (cardWidth + cardGap);
      doc.roundedRect(x, cardY, cardWidth, photoHeight, 5).fillAndStroke("#f8fafc", "#dbe3ed");
      drawLabelValue(doc, label!, value!, x + 8, cardY + 12, cardWidth - 16);
    });

    const metricsY = cardY + photoHeight + 10;
    const metrics = [
      ["Total Score", report.overall.totalScore.toFixed(2)],
      ["Average", `${report.overall.averageScore.toFixed(2)}%`],
      ["Overall Grade", report.overall.grade],
      ["Class Position", ordinal(report.overall.position)],
      ["Subjects", String(report.overall.totalSubjects)],
      ["Passed / Failed", `${report.overall.passedSubjects} / ${report.overall.failedSubjects}`],
    ];
    const metricGap = 7;
    const metricWidth = (doc.page.width - doc.page.margins.left - doc.page.margins.right - metricGap * (metrics.length - 1)) / metrics.length;
    metrics.forEach(([label, value], index) => {
      const x = left + index * (metricWidth + metricGap);
      doc.roundedRect(x, metricsY, metricWidth, 43, 5).fillAndStroke("#ffffff", accent);
      drawLabelValue(doc, label!, value!, x + 7, metricsY + 8, metricWidth - 14);
    });
    doc.y = metricsY + 52;

    drawStudentTable(doc, report, primary);

    const attendance = report.attendance;
    doc.font("Helvetica-Bold").fontSize(9).fillColor(primary).text("ATTENDANCE", left, doc.y);
    doc.moveDown(0.45);
    doc.font("Helvetica").fontSize(8).fillColor("#172033").text(
      `Present: ${attendance.present}     Absent: ${attendance.absent}     Late: ${attendance.late}     Excused: ${attendance.excused}     Total marked days: ${attendance.totalMarkedDays}`,
      { width: doc.page.width - doc.page.margins.left - doc.page.margins.right },
    );
    doc.moveDown(0.8);

    const details = report.details?.status === "FINALIZED" ? report.details : null;
    if (details) {
      doc.font("Helvetica-Bold").fontSize(9).fillColor(primary).text("REMARKS", left, doc.y);
      doc.moveDown(0.35);
      const teacher = details.teacherRemark || "Not provided";
      const principal = details.principalRemark || "Not provided";
      doc.font("Helvetica-Bold").fontSize(8).fillColor("#172033").text("Class Teacher:", left, doc.y, { continued: true });
      doc.font("Helvetica").text(` ${teacher}`, { width: doc.page.width - doc.page.margins.left - doc.page.margins.right });
      doc.moveDown(0.35);
      doc.font("Helvetica-Bold").fontSize(8).text("Principal:", left, doc.y, { continued: true });
      doc.font("Helvetica").text(` ${principal}`, { width: doc.page.width - doc.page.margins.left - doc.page.margins.right });
      if (details.nextTermBegins) {
        doc.moveDown(0.3);
        doc.font("Helvetica").text(`Next term begins: ${formatDate(details.nextTermBegins)}`);
      }

      const ratingGroups = [
        ["AFFECTIVE DEVELOPMENT", details.affectiveRatings],
        ["PSYCHOMOTOR DEVELOPMENT", details.psychomotorRatings],
      ] as const;
      for (const [heading, ratings] of ratingGroups) {
        if (!ratings || !Object.keys(ratings).length) continue;
        doc.moveDown(0.55);
        doc.font("Helvetica-Bold").fontSize(8).fillColor(primary).text(heading, left, doc.y);
        doc.moveDown(0.25);
        const entries = Object.entries(ratings).map(([key, value]) => `${titleCase(key)}: ${value}/5`).join("     ");
        doc.font("Helvetica").fontSize(8).fillColor("#172033").text(entries, {
          width: doc.page.width - doc.page.margins.left - doc.page.margins.right,
        });
      }
    } else {
      doc.font("Helvetica-Oblique").fontSize(7).fillColor("#64748b").text(
        "Teacher remarks and behavioural ratings have not been finalized for this report card.",
        { width: doc.page.width - doc.page.margins.left - doc.page.margins.right },
      );
    }

    doc.moveDown(0.8);
    doc.font("Helvetica").fontSize(7).fillColor("#64748b").text(
      `Generated ${formatDate(report.generatedAt)}  •  ${report.school.name}  •  Official results are those published by the school.`,
      { width: doc.page.width - doc.page.margins.left - doc.page.margins.right, align: "center" },
    );
    doc.end();
  });
}
