// import { Buffer } from "node:buffer";
// import PDFDocument from "pdfkit";
// import type { StudentReportCard } from "./report-cards.types.js";

// type PdfDoc = InstanceType<typeof PDFDocument>;

// export type ReportCardPaperSize = "A4" | "A5" | "LETTER";
// export type ReportCardOrientation = "portrait" | "landscape";
// export type ReportCardLayout = "standard" | "compact";

// export interface ReportCardPdfOptions {
//   paperSize: ReportCardPaperSize;
//   orientation: ReportCardOrientation;
//   layout: ReportCardLayout;
//   /** Keep the report on one page when it can remain comfortably readable. */
//   fitToPage: boolean;
// }

// const DEFAULT_OPTIONS: ReportCardPdfOptions = {
//   paperSize: "A4",
//   orientation: "portrait",
//   layout: "standard",
//   fitToPage: true,
// };

// interface LayoutProfile {
//   margin: number;
//   headerHeight: number;
//   photoWidth: number;
//   photoHeight: number;
//   summaryHeight: number;
//   metricHeight: number;
//   metricGap: number;
//   tableHeaderHeight: number;
//   tableRowHeight: number;
//   minimumTableRowHeight: number;
//   tableFontSize: number;
//   tableHeaderFontSize: number;
//   bodyFontSize: number;
//   smallFontSize: number;
//   lineHeight: number;
//   sectionGap: number;
// }

// function profileFor(layout: ReportCardLayout): LayoutProfile {
//   if (layout === "compact") {
//     return {
//       margin: 18,
//       headerHeight: 74,
//       photoWidth: 44,
//       photoHeight: 52,
//       summaryHeight: 52,
//       metricHeight: 34,
//       metricGap: 4,
//       tableHeaderHeight: 18,
//       tableRowHeight: 14.5,
//       minimumTableRowHeight: 12.5,
//       tableFontSize: 6.2,
//       tableHeaderFontSize: 5.9,
//       bodyFontSize: 7,
//       smallFontSize: 5.8,
//       lineHeight: 8.3,
//       sectionGap: 5,
//     };
//   }

//   return {
//     margin: 26,
//     headerHeight: 84,
//     photoWidth: 50,
//     photoHeight: 60,
//     summaryHeight: 60,
//     metricHeight: 40,
//     metricGap: 6,
//     tableHeaderHeight: 21,
//     tableRowHeight: 18,
//     minimumTableRowHeight: 13,
//     tableFontSize: 7,
//     tableHeaderFontSize: 6.3,
//     bodyFontSize: 7.7,
//     smallFontSize: 6.2,
//     lineHeight: 9.2,
//     sectionGap: 7,
//   };
// }

// function safeColor(value: string | null, fallback: string): string {
//   return value && /^#?[0-9a-fA-F]{6}$/.test(value)
//     ? value.startsWith("#") ? value : `#${value}`
//     : fallback;
// }

// function formatDate(value: Date | null | undefined): string {
//   if (!value) return "—";
//   return new Intl.DateTimeFormat("en-NG", {
//     day: "2-digit",
//     month: "short",
//     year: "numeric",
//   }).format(value);
// }

// function ordinal(value: number | null): string {
//   if (value === null || value === undefined || value < 1) return "—";
//   const lastTwo = value % 100;
//   const suffix = lastTwo >= 11 && lastTwo <= 13
//     ? "th"
//     : value % 10 === 1
//       ? "st"
//       : value % 10 === 2
//         ? "nd"
//         : value % 10 === 3
//           ? "rd"
//           : "th";
//   return `${value}${suffix}`;
// }

// function titleCase(value: string): string {
//   return value
//     .replace(/[_-]+/g, " ")
//     .replace(/([a-z])([A-Z])/g, "$1 $2")
//     .replace(/\s+/g, " ")
//     .trim()
//     .replace(/\b\w/g, (letter) => letter.toUpperCase());
// }

// function studentFullName(report: StudentReportCard): string {
//   return [report.student.firstName, report.student.middleName, report.student.lastName]
//     .filter(Boolean)
//     .join(" ");
// }

// function singleLine(
//   doc: PdfDoc,
//   value: string,
//   x: number,
//   y: number,
//   width: number,
//   font: "Helvetica" | "Helvetica-Bold" | "Helvetica-Oblique",
//   fontSize: number,
//   color: string,
//   align: "left" | "center" | "right" = "left",
// ) {
//   doc.font(font).fontSize(fontSize).fillColor(color).text(value || "—", x, y, {
//     width,
//     align,
//     lineBreak: false,
//     ellipsis: true,
//   });
// }

// function wrapTextLines(
//   doc: PdfDoc,
//   value: string,
//   width: number,
//   font: "Helvetica" | "Helvetica-Bold" | "Helvetica-Oblique",
//   fontSize: number,
// ): string[] {
//   const text = (value || "—").replace(/\s+/g, " ").trim();
//   if (!text) return ["—"];

//   doc.font(font).fontSize(fontSize);
//   const words = text.split(" ");
//   const lines: string[] = [];
//   let line = "";

//   for (const word of words) {
//     const candidate = line ? `${line} ${word}` : word;
//     if (!line || doc.widthOfString(candidate) <= width) {
//       line = candidate;
//       continue;
//     }
//     lines.push(line);
//     line = word;
//   }
//   if (line) lines.push(line);
//   return lines.length ? lines : ["—"];
// }

// function getComponents(report: StudentReportCard) {
//   return [...new Map(
//     report.subjects.flatMap((subject) =>
//       subject.components.map((component) => [component.id, component] as const),
//     ),
//   ).values()]
//     .sort((a, b) => a.sequence - b.sequence)
//     .slice(0, 3);
// }

// function getTableColumns(
//   usableWidth: number,
//   components: ReturnType<typeof getComponents>,
// ): { labels: string[]; widths: number[] } {
//   const componentCount = components.length;
//   if (componentCount > 0) {
//     const componentWidth = usableWidth * (0.21 / componentCount);
//     return {
//       labels: [
//         "Subject",
//         ...components.map((component) => component.name),
//         "Assessment C.",
//         "Exam C.",
//         "Total",
//         "Grade",
//         "Position",
//       ],
//       widths: [
//         usableWidth * 0.24,
//         ...Array.from({ length: componentCount }, () => componentWidth),
//         usableWidth * 0.13,
//         usableWidth * 0.13,
//         usableWidth * 0.11,
//         usableWidth * 0.09,
//         usableWidth * 0.09,
//       ],
//     };
//   }

//   return {
//     labels: ["Subject", "Assessment C.", "Exam C.", "Total", "Grade", "Position"],
//     widths: [
//       usableWidth * 0.34,
//       usableWidth * 0.16,
//       usableWidth * 0.16,
//       usableWidth * 0.14,
//       usableWidth * 0.10,
//       usableWidth * 0.10,
//     ],
//   };
// }

// function drawSchoolHeader(
//   doc: PdfDoc,
//   report: StudentReportCard,
//   logoBuffer: Buffer | null | undefined,
//   primary: string,
//   profile: LayoutProfile,
//   left: number,
//   usableWidth: number,
//   top: number,
// ) {
//   const headerLogoSize = profile.headerHeight <= 76 ? 38 : 46;
//   let textX = left;

//   if (logoBuffer) {
//     try {
//       doc.image(logoBuffer, left, top + 1, {
//         fit: [headerLogoSize, headerLogoSize],
//         align: "center",
//         valign: "center",
//       });
//       textX += headerLogoSize + 9;
//     } catch {
//       // A bad school logo must not prevent the report card from being generated.
//     }
//   }

//   const schoolNameSize = profile.headerHeight <= 76 ? 15 : 17;
//   singleLine(doc, report.school.name, textX, top + 2, left + usableWidth - textX, "Helvetica-Bold", schoolNameSize, primary);
//   const address = [report.school.address, report.school.city, report.school.state, report.school.country]
//     .filter(Boolean)
//     .join(", ");
//   singleLine(doc, address, textX, top + 24, left + usableWidth - textX, "Helvetica", 7, "#475569");
//   const contact = [report.school.phone, report.school.email].filter(Boolean).join("  |  ");
//   singleLine(doc, contact, textX, top + 36, left + usableWidth - textX, "Helvetica", 7, "#475569");

//   const ruleY = top + (profile.headerHeight <= 76 ? 43 : 49);
//   doc.moveTo(left, ruleY).lineTo(left + usableWidth, ruleY).lineWidth(1.2).strokeColor(primary).stroke();
//   singleLine(doc, "STUDENT REPORT CARD", left, ruleY + 7, usableWidth, "Helvetica-Bold", 11.5, "#172033", "center");
//   singleLine(
//     doc,
//     `${report.academicSession.name}  •  ${report.term.name}`,
//     left,
//     ruleY + 22,
//     usableWidth,
//     "Helvetica",
//     7,
//     "#64748b",
//     "center",
//   );
// }

// function drawContinuationHeader(
//   doc: PdfDoc,
//   report: StudentReportCard,
//   primary: string,
//   left: number,
//   usableWidth: number,
//   profile: LayoutProfile,
// ) {
//   const name = studentFullName(report);
//   singleLine(
//     doc,
//     `${report.school.name}  •  ${name}  •  ${report.academicSession.name} / ${report.term.name}`,
//     left,
//     10,
//     usableWidth,
//     "Helvetica-Bold",
//     profile.smallFontSize + 0.5,
//     primary,
//   );
//   doc.moveTo(left, 25).lineTo(left + usableWidth, 25).lineWidth(0.6).strokeColor("#cbd5e1").stroke();
// }

// function drawStudentSummary(
//   doc: PdfDoc,
//   report: StudentReportCard,
//   studentPhotoBuffer: Buffer | null | undefined,
//   x: number,
//   y: number,
//   usableWidth: number,
//   profile: LayoutProfile,
// ) {
//   const photoWidth = profile.photoWidth;
//   const photoHeight = profile.photoHeight;
//   const gap = 6;
//   const metadataWidth = (usableWidth - photoWidth - gap * 5) / 4;
//   const photoX = x;

//   doc.roundedRect(photoX, y, photoWidth, photoHeight, 4)
//     .fillAndStroke("#f8fafc", "#dbe3ed");
//   if (studentPhotoBuffer) {
//     try {
//       doc.image(studentPhotoBuffer, photoX + 3, y + 3, {
//         fit: [photoWidth - 6, photoHeight - 6],
//         align: "center",
//         valign: "center",
//       });
//     } catch {
//       singleLine(doc, "PHOTO", photoX + 2, y + photoHeight / 2 - 3, photoWidth - 4, "Helvetica", 5.8, "#94a3b8", "center");
//     }
//   } else {
//     singleLine(doc, "PHOTO", photoX + 2, y + photoHeight / 2 - 3, photoWidth - 4, "Helvetica", 5.8, "#94a3b8", "center");
//   }

//   const name = studentFullName(report);
//   const metadata: Array<[string, string]> = [
//     ["STUDENT", name],
//     ["ADMISSION NO.", report.student.admissionNumber],
//     ["CLASS / SECTION", `${report.class.name}${report.section ? ` / ${report.section.name}` : ""}`],
//     ["PROGRAMME", report.program?.name ?? "—"],
//   ];

//   metadata.forEach(([label, value], index) => {
//     const cardX = x + photoWidth + gap + index * (metadataWidth + gap);
//     doc.roundedRect(cardX, y, metadataWidth, profile.summaryHeight, 4)
//       .fillAndStroke("#f8fafc", "#dbe3ed");
//     singleLine(doc, label, cardX + 6, y + 10, metadataWidth - 12, "Helvetica", profile.smallFontSize, "#64748b");
//     singleLine(
//       doc,
//       value,
//       cardX + 6,
//       y + 24,
//       metadataWidth - 12,
//       "Helvetica-Bold",
//       profile.bodyFontSize,
//       "#172033",
//     );
//   });
// }

// function drawMetrics(
//   doc: PdfDoc,
//   report: StudentReportCard,
//   x: number,
//   y: number,
//   usableWidth: number,
//   primary: string,
//   profile: LayoutProfile,
// ) {
//   const metrics: Array<[string, string]> = [
//     ["TOTAL SCORE", report.overall.totalScore.toFixed(2)],
//     ["AVERAGE", `${report.overall.averageScore.toFixed(2)}%`],
//     ["OVERALL GRADE", report.overall.grade],
//     ["CLASS POSITION", ordinal(report.overall.position)],
//     ["SUBJECTS", String(report.overall.totalSubjects)],
//     ["PASSED / FAILED", `${report.overall.passedSubjects} / ${report.overall.failedSubjects}`],
//   ];
//   const gap = profile.metricGap;
//   const width = (usableWidth - gap * (metrics.length - 1)) / metrics.length;

//   metrics.forEach(([label, value], index) => {
//     const cardX = x + index * (width + gap);
//     doc.roundedRect(cardX, y, width, profile.metricHeight, 4)
//       .fillAndStroke("#ffffff", safeColor(report.school.secondaryColor, "#d6a84f"));
//     singleLine(doc, label, cardX + 5, y + 7, width - 10, "Helvetica", profile.smallFontSize, "#64748b", "center");
//     singleLine(doc, value, cardX + 5, y + 19, width - 10, "Helvetica-Bold", profile.bodyFontSize + 0.5, primary, "center");
//   });
// }

// function drawTableHeader(
//   doc: PdfDoc,
//   x: number,
//   y: number,
//   widths: number[],
//   labels: string[],
//   primary: string,
//   profile: LayoutProfile,
// ) {
//   let cursor = x;
//   for (let index = 0; index < labels.length; index += 1) {
//     const width = widths[index]!;
//     doc.rect(cursor, y, width, profile.tableHeaderHeight).fillAndStroke(primary, primary);
//     singleLine(
//       doc,
//       labels[index]!,
//       cursor + 2,
//       y + Math.max(4, (profile.tableHeaderHeight - profile.tableHeaderFontSize) / 2 - 1),
//       width - 4,
//       "Helvetica-Bold",
//       profile.tableHeaderFontSize,
//       "#ffffff",
//       index === 0 ? "left" : "center",
//     );
//     cursor += width;
//   }
// }

// function buildSubjectValues(
//   report: StudentReportCard,
//   components: ReturnType<typeof getComponents>,
//   subjectIndex: number,
// ): string[] {
//   const subject = report.subjects[subjectIndex]!;
//   const values = [subject.subjectName];

//   for (const component of components) {
//     const saved = subject.components.find((item) => item.id === component.id);
//     values.push(saved ? `${saved.score}/${saved.maximumMarks}` : "—");
//   }

//   values.push(
//     subject.assessmentContribution.toFixed(2),
//     subject.examContribution.toFixed(2),
//     subject.total.toFixed(2),
//     subject.grade,
//     ordinal(subject.position),
//   );
//   return values;
// }

// function drawSubjectRow(
//   doc: PdfDoc,
//   values: string[],
//   widths: number[],
//   x: number,
//   y: number,
//   rowHeight: number,
//   rowIndex: number,
//   profile: LayoutProfile,
// ) {
//   let cursor = x;
//   for (let column = 0; column < values.length; column += 1) {
//     const width = widths[column]!;
//     const background = rowIndex % 2 === 0 ? "#f1f5f9" : "#ffffff";
//     doc.rect(cursor, y, width, rowHeight).fillAndStroke(background, "#d8e0ea");
//     singleLine(
//       doc,
//       values[column]!,
//       cursor + 3,
//       y + Math.max(2.5, (rowHeight - profile.tableFontSize) / 2 - 0.5),
//       width - 6,
//       column === 0 ? "Helvetica-Bold" : "Helvetica",
//       profile.tableFontSize,
//       "#172033",
//       column === 0 ? "left" : "center",
//     );
//     cursor += width;
//   }
// }

// function drawAttendance(
//   doc: PdfDoc,
//   report: StudentReportCard,
//   x: number,
//   y: number,
//   usableWidth: number,
//   primary: string,
//   profile: LayoutProfile,
// ) {
//   singleLine(doc, "ATTENDANCE", x, y, usableWidth, "Helvetica-Bold", profile.bodyFontSize + 0.5, primary);
//   const values: Array<[string, string]> = [
//     ["PRESENT", String(report.attendance.present)],
//     ["ABSENT", String(report.attendance.absent)],
//     ["LATE", String(report.attendance.late)],
//     ["EXCUSED", String(report.attendance.excused)],
//     ["MARKED DAYS", String(report.attendance.totalMarkedDays)],
//   ];
//   const gap = 5;
//   const top = y + 13;
//   const width = (usableWidth - gap * (values.length - 1)) / values.length;
//   values.forEach(([label, value], index) => {
//     const cardX = x + index * (width + gap);
//     doc.roundedRect(cardX, top, width, 25, 3).fillAndStroke("#f8fafc", "#dbe3ed");
//     singleLine(doc, label, cardX + 4, top + 4, width - 8, "Helvetica", profile.smallFontSize, "#64748b", "center");
//     singleLine(doc, value, cardX + 4, top + 13, width - 8, "Helvetica-Bold", profile.bodyFontSize, "#172033", "center");
//   });
// }

// interface RemarkBlock {
//   heading: string;
//   lines: string[];
// }

// function makeRemarkBlocks(
//   doc: PdfDoc,
//   report: StudentReportCard,
//   usableWidth: number,
//   profile: LayoutProfile,
// ): RemarkBlock[] | null {
//   const details = report.details?.status === "FINALIZED" ? report.details : null;
//   if (!details) return null;

//   const gap = 12;
//   const columnWidth = (usableWidth - gap) / 2;
//   const teacherLines = wrapTextLines(
//     doc,
//     details.teacherRemark || "Not provided",
//     columnWidth,
//     "Helvetica",
//     profile.bodyFontSize,
//   );
//   const principalLines = wrapTextLines(
//     doc,
//     details.principalRemark || "Not provided",
//     columnWidth,
//     "Helvetica",
//     profile.bodyFontSize,
//   );

//   return [
//     { heading: "CLASS TEACHER", lines: teacherLines },
//     { heading: "PRINCIPAL", lines: principalLines },
//   ];
// }

// function ratingLines(
//   doc: PdfDoc,
//   ratings: Record<string, number> | null,
//   width: number,
//   profile: LayoutProfile,
// ): string[] {
//   if (!ratings || !Object.keys(ratings).length) return [];
//   const text = Object.entries(ratings)
//     .map(([key, value]) => `${titleCase(key)}: ${value}/5`)
//     .join("   •   ");
//   return wrapTextLines(doc, text, width, "Helvetica", profile.bodyFontSize);
// }

// function estimateRequiredHeight(
//   doc: PdfDoc,
//   report: StudentReportCard,
//   usableWidth: number,
//   profile: LayoutProfile,
//   rowHeight: number,
// ): number {
//   const gap = profile.sectionGap;
//   const remarkBlocks = makeRemarkBlocks(doc, report, usableWidth, profile);
//   const columnWidth = (usableWidth - 12) / 2;
//   const details = report.details?.status === "FINALIZED" ? report.details : null;

//   const remarksHeight = remarkBlocks
//     ? 23 + Math.max(...remarkBlocks.map((item) => item.lines.length)) * profile.lineHeight + (details?.nextTermBegins ? 14 : 0)
//     : 13;

//   const ratingHeights = details
//     ? [
//         ratingLines(doc, details.affectiveRatings, columnWidth, profile),
//         ratingLines(doc, details.psychomotorRatings, columnWidth, profile),
//       ]
//         .filter((lines) => lines.length > 0)
//         .map((lines) => 13 + lines.length * profile.lineHeight)
//     : [];

//   const tableHeader = profile.tableHeaderHeight;
//   const tableBody = report.subjects.length * rowHeight;

//   return profile.headerHeight
//     + gap
//     + profile.summaryHeight
//     + gap
//     + profile.metricHeight
//     + gap
//     + tableHeader
//     + tableBody
//     + gap
//     + 43
//     + gap
//     + remarksHeight
//     + ratingHeights.reduce((total, height) => total + gap + height, 0)
//     + 28;
// }

// export async function buildStudentReportCardPdf(
//   report: StudentReportCard,
//   logoBuffer?: Buffer | null,
//   studentPhotoBuffer?: Buffer | null,
//   requestedOptions: Partial<ReportCardPdfOptions> = {},
// ): Promise<Buffer> {
//   const options: ReportCardPdfOptions = { ...DEFAULT_OPTIONS, ...requestedOptions };
//   const profile = profileFor(options.layout);
//   const primary = safeColor(report.school.primaryColor, "#17365d");

//   return new Promise<Buffer>((resolve, reject) => {
//     const doc = new PDFDocument({
//       size: options.paperSize,
//       layout: options.orientation,
//       margins: {
//         top: profile.margin,
//         bottom: profile.margin,
//         left: profile.margin,
//         right: profile.margin,
//       },
//       info: {
//         Title: `${report.student.firstName} ${report.student.lastName} — ${report.term.name} Report Card`,
//         Author: report.school.name,
//         Subject: `${report.academicSession.name} ${report.term.name}`,
//         Keywords: `SchoolOS, ${options.paperSize}, ${options.orientation}, report card`,
//       },
//     });

//     const chunks: Buffer[] = [];
//     doc.on("data", (chunk: Buffer | Uint8Array) => chunks.push(Buffer.from(chunk)));
//     doc.on("error", reject);
//     doc.on("end", () => resolve(Buffer.concat(chunks)));

//     const pageWidth = doc.page.width;
//     const pageHeight = doc.page.height;
//     const left = profile.margin;
//     const right = pageWidth - profile.margin;
//     const usableWidth = right - left;
//     const bottomLimit = pageHeight - profile.margin;
//     const components = getComponents(report);
//     const table = getTableColumns(usableWidth, components);

//     // When the user selects one-page fitting, reduce table row height first.
//     // We never shrink the whole document into tiny, unreadable text. If it still
//     // cannot fit at the minimum row height, it safely continues on extra pages.
//     let rowHeight = profile.tableRowHeight;
//     let shouldRemainOnOnePage = false;
//     if (options.fitToPage) {
//       const availableHeight = pageHeight - profile.margin * 2 - 22;
//       const fixedHeight = estimateRequiredHeight(doc, report, usableWidth, profile, 0);
//       const subjectCount = Math.max(report.subjects.length, 1);
//       const maximumRowHeight = (availableHeight - fixedHeight) / subjectCount;
//       if (maximumRowHeight >= profile.minimumTableRowHeight) {
//         rowHeight = Math.min(profile.tableRowHeight, maximumRowHeight);
//         shouldRemainOnOnePage = estimateRequiredHeight(doc, report, usableWidth, profile, rowHeight) <= availableHeight + 0.5;
//       }
//     }

//     let y = profile.margin;
//     let pageNumber = 1;

//     const addContinuationPage = () => {
//       doc.addPage();
//       pageNumber += 1;
//       drawContinuationHeader(doc, report, primary, left, usableWidth, profile);
//       y = 34;
//     };

//     const ensureSpace = (requiredHeight: number) => {
//       if (!shouldRemainOnOnePage && y + requiredHeight > bottomLimit) {
//         addContinuationPage();
//       }
//     };

//     drawSchoolHeader(doc, report, logoBuffer, primary, profile, left, usableWidth, y);
//     y += profile.headerHeight + profile.sectionGap;

//     drawStudentSummary(doc, report, studentPhotoBuffer, left, y, usableWidth, profile);
//     y += profile.summaryHeight + profile.sectionGap;

//     drawMetrics(doc, report, left, y, usableWidth, primary, profile);
//     y += profile.metricHeight + profile.sectionGap;

//     // Subject performance table. A repeated header is drawn whenever a page break is needed.
//     ensureSpace(profile.tableHeaderHeight + Math.min(rowHeight, report.subjects.length * rowHeight));
//     drawTableHeader(doc, left, y, table.widths, table.labels, primary, profile);
//     y += profile.tableHeaderHeight;

//     for (let index = 0; index < report.subjects.length; index += 1) {
//       if (!shouldRemainOnOnePage && y + rowHeight > bottomLimit) {
//         addContinuationPage();
//         singleLine(doc, "SUBJECT PERFORMANCE (CONTINUED)", left, y, usableWidth, "Helvetica-Bold", profile.bodyFontSize, primary);
//         y += 13;
//         drawTableHeader(doc, left, y, table.widths, table.labels, primary, profile);
//         y += profile.tableHeaderHeight;
//       }
//       drawSubjectRow(
//         doc,
//         buildSubjectValues(report, components, index),
//         table.widths,
//         left,
//         y,
//         rowHeight,
//         index,
//         profile,
//       );
//       y += rowHeight;
//     }

//     y += profile.sectionGap;
//     ensureSpace(43);
//     drawAttendance(doc, report, left, y, usableWidth, primary, profile);
//     y += 43 + profile.sectionGap;

//     const details = report.details?.status === "FINALIZED" ? report.details : null;
//     if (details) {
//       const remarkBlocks = makeRemarkBlocks(doc, report, usableWidth, profile)!;
//       const remarkGap = 12;
//       const remarkWidth = (usableWidth - remarkGap) / 2;
//       const remarkLineCount = Math.max(...remarkBlocks.map((block) => block.lines.length));

//       ensureSpace(23 + remarkLineCount * profile.lineHeight);
//       singleLine(doc, "REMARKS", left, y, usableWidth, "Helvetica-Bold", profile.bodyFontSize + 0.5, primary);
//       y += 13;

//       const drawRemarkHeadings = (continued: boolean) => {
//         remarkBlocks.forEach((block, index) => {
//           const x = left + index * (remarkWidth + remarkGap);
//           singleLine(
//             doc,
//             continued ? `${block.heading} (CONTINUED)` : block.heading,
//             x,
//             y,
//             remarkWidth,
//             "Helvetica-Bold",
//             profile.smallFontSize + 0.3,
//             "#64748b",
//           );
//         });
//       };

//       drawRemarkHeadings(false);
//       y += 10;
//       for (let lineIndex = 0; lineIndex < remarkLineCount; lineIndex += 1) {
//         if (!shouldRemainOnOnePage && y + profile.lineHeight > bottomLimit) {
//           addContinuationPage();
//           singleLine(doc, "REMARKS (CONTINUED)", left, y, usableWidth, "Helvetica-Bold", profile.bodyFontSize, primary);
//           y += 13;
//           drawRemarkHeadings(true);
//           y += 10;
//         }
//         remarkBlocks.forEach((block, blockIndex) => {
//           const line = block.lines[lineIndex];
//           if (!line) return;
//           const x = left + blockIndex * (remarkWidth + remarkGap);
//           singleLine(doc, line, x, y, remarkWidth, "Helvetica", profile.bodyFontSize, "#172033");
//         });
//         y += profile.lineHeight;
//       }

//       if (details.nextTermBegins) {
//         y += 2;
//         ensureSpace(12);
//         singleLine(doc, `Next term begins: ${formatDate(details.nextTermBegins)}`, left, y, usableWidth, "Helvetica", profile.bodyFontSize, "#172033");
//         y += 12;
//       }

//       const ratingGroups = [
//         ["AFFECTIVE DEVELOPMENT", details.affectiveRatings],
//         ["PSYCHOMOTOR DEVELOPMENT", details.psychomotorRatings],
//       ] as const;

//       for (const [heading, ratings] of ratingGroups) {
//         const lines = ratingLines(doc, ratings, usableWidth, profile);
//         if (!lines.length) continue;
//         ensureSpace(profile.sectionGap + 12 + profile.lineHeight);
//         y += profile.sectionGap;
//         singleLine(doc, heading, left, y, usableWidth, "Helvetica-Bold", profile.smallFontSize + 0.3, primary);
//         y += 12;
//         for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
//           if (!shouldRemainOnOnePage && y + profile.lineHeight > bottomLimit) {
//             addContinuationPage();
//             singleLine(doc, `${heading} (CONTINUED)`, left, y, usableWidth, "Helvetica-Bold", profile.smallFontSize + 0.3, primary);
//             y += 12;
//           }
//           singleLine(doc, lines[lineIndex]!, left, y, usableWidth, "Helvetica", profile.bodyFontSize, "#172033");
//           y += profile.lineHeight;
//         }
//       }
//     } else {
//       ensureSpace(18);
//       singleLine(
//         doc,
//         "Teacher remarks and behavioural ratings have not been finalized for this report card.",
//         left,
//         y,
//         usableWidth,
//         "Helvetica-Oblique",
//         profile.smallFontSize,
//         "#64748b",
//       );
//       y += 12;
//     }

//     const footerText = `Generated ${formatDate(report.generatedAt)}  •  ${report.school.name}  •  Official results are those published by the school.`;
//     ensureSpace(14);
//     singleLine(doc, footerText, left, y + 3, usableWidth, "Helvetica", profile.smallFontSize, "#64748b", "center");

//     // Keep the page counter available for debugging without adding visual clutter.
//     console.info("[REPORT_CARDS][PDF_LAYOUT]", {
//       paperSize: options.paperSize,
//       orientation: options.orientation,
//       layout: options.layout,
//       fitToPage: options.fitToPage,
//       onePageFit: shouldRemainOnOnePage,
//       subjectCount: report.subjects.length,
//       pageCount: pageNumber,
//     });

//     doc.end();
//   });
// }
import { Buffer } from "node:buffer";
import PDFDocument from "pdfkit";
import type { ReportCardVisibility, StudentReportCard } from "./report-cards.types.js";

type PdfDoc = InstanceType<typeof PDFDocument>;

export type ReportCardPaperSize = "A4" | "A5" | "LETTER";
export type ReportCardOrientation = "portrait" | "landscape";
export type ReportCardLayout = "standard" | "compact";

export interface ReportCardPdfOptions {
  paperSize: ReportCardPaperSize;
  orientation: ReportCardOrientation;
  layout: ReportCardLayout;
  /** Keep the report on one page when it can remain comfortably readable. */
  fitToPage: boolean;
}

const DEFAULT_OPTIONS: ReportCardPdfOptions = {
  paperSize: "A4",
  orientation: "portrait",
  layout: "standard",
  fitToPage: true,
};

interface LayoutProfile {
  margin: number;
  headerHeight: number;
  photoWidth: number;
  photoHeight: number;
  summaryHeight: number;
  metricHeight: number;
  metricGap: number;
  tableHeaderHeight: number;
  tableRowHeight: number;
  minimumTableRowHeight: number;
  tableFontSize: number;
  tableHeaderFontSize: number;
  bodyFontSize: number;
  smallFontSize: number;
  lineHeight: number;
  sectionGap: number;
}

function profileFor(layout: ReportCardLayout): LayoutProfile {
  if (layout === "compact") {
    return {
      margin: 18,
      headerHeight: 74,
      photoWidth: 44,
      photoHeight: 52,
      summaryHeight: 52,
      metricHeight: 34,
      metricGap: 4,
      tableHeaderHeight: 18,
      tableRowHeight: 14.5,
      minimumTableRowHeight: 12.5,
      tableFontSize: 6.2,
      tableHeaderFontSize: 5.9,
      bodyFontSize: 7,
      smallFontSize: 5.8,
      lineHeight: 8.3,
      sectionGap: 5,
    };
  }

  return {
    margin: 26,
    headerHeight: 84,
    photoWidth: 50,
    photoHeight: 60,
    summaryHeight: 60,
    metricHeight: 40,
    metricGap: 6,
    tableHeaderHeight: 21,
    tableRowHeight: 18,
    minimumTableRowHeight: 13,
    tableFontSize: 7,
    tableHeaderFontSize: 6.3,
    bodyFontSize: 7.7,
    smallFontSize: 6.2,
    lineHeight: 9.2,
    sectionGap: 7,
  };
}

function safeColor(value: string | null, fallback: string): string {
  return value && /^#?[0-9a-fA-F]{6}$/.test(value)
    ? value.startsWith("#") ? value : `#${value}`
    : fallback;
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
  if (value === null || value === undefined || value < 1) return "—";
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

function studentFullName(report: StudentReportCard): string {
  return [report.student.firstName, report.student.middleName, report.student.lastName]
    .filter(Boolean)
    .join(" ");
}

function singleLine(
  doc: PdfDoc,
  value: string,
  x: number,
  y: number,
  width: number,
  font: "Helvetica" | "Helvetica-Bold" | "Helvetica-Oblique",
  fontSize: number,
  color: string,
  align: "left" | "center" | "right" = "left",
) {
  doc.font(font).fontSize(fontSize).fillColor(color).text(value || "—", x, y, {
    width,
    align,
    lineBreak: false,
    ellipsis: true,
  });
}

function wrapTextLines(
  doc: PdfDoc,
  value: string,
  width: number,
  font: "Helvetica" | "Helvetica-Bold" | "Helvetica-Oblique",
  fontSize: number,
): string[] {
  const text = (value || "—").replace(/\s+/g, " ").trim();
  if (!text) return ["—"];

  doc.font(font).fontSize(fontSize);
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";

  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (!line || doc.widthOfString(candidate) <= width) {
      line = candidate;
      continue;
    }
    lines.push(line);
    line = word;
  }
  if (line) lines.push(line);
  return lines.length ? lines : ["—"];
}

function getComponents(report: StudentReportCard) {
  return [...new Map(
    report.subjects.flatMap((subject) =>
      subject.components.map((component) => [component.id, component] as const),
    ),
  ).values()]
    .sort((a, b) => a.sequence - b.sequence)
    .slice(0, 3);
}

function getTableColumns(
  usableWidth: number,
  components: ReturnType<typeof getComponents>,
  visibility: ReportCardVisibility,
): { labels: string[]; widths: number[] } {
  const labels = ["Subject"];
  const weights = [0.25];

  if (components.length > 0) {
    for (const component of components) {
      labels.push(component.name);
      weights.push(0.20 / components.length);
    }
  }
  labels.push("Assessment C.", "Exam C.", "Total", "Grade");
  weights.push(0.13, 0.13, 0.12, 0.09);

  if (visibility.showSubjectPassFail) {
    labels.push("Pass / Fail");
    weights.push(0.08);
  }
  if (visibility.showSubjectPosition) {
    labels.push("Position");
    weights.push(0.08);
  }

  const totalWeight = weights.reduce((sum, value) => sum + value, 0);
  return {
    labels,
    widths: weights.map((weight) => usableWidth * (weight / totalWeight)),
  };
}

function drawSchoolHeader(
  doc: PdfDoc,
  report: StudentReportCard,
  logoBuffer: Buffer | null | undefined,
  primary: string,
  profile: LayoutProfile,
  left: number,
  usableWidth: number,
  top: number,
) {
  const headerLogoSize = profile.headerHeight <= 76 ? 38 : 46;
  let textX = left;

  if (logoBuffer) {
    try {
      doc.image(logoBuffer, left, top + 1, {
        fit: [headerLogoSize, headerLogoSize],
        align: "center",
        valign: "center",
      });
      textX += headerLogoSize + 9;
    } catch {
      // A bad school logo must not prevent the report card from being generated.
    }
  }

  const schoolNameSize = profile.headerHeight <= 76 ? 15 : 17;
  singleLine(doc, report.school.name, textX, top + 2, left + usableWidth - textX, "Helvetica-Bold", schoolNameSize, primary);
  const address = [report.school.address, report.school.city, report.school.state, report.school.country]
    .filter(Boolean)
    .join(", ");
  singleLine(doc, address, textX, top + 24, left + usableWidth - textX, "Helvetica", 7, "#475569");
  const contact = [report.school.phone, report.school.email].filter(Boolean).join("  |  ");
  singleLine(doc, contact, textX, top + 36, left + usableWidth - textX, "Helvetica", 7, "#475569");

  const ruleY = top + (profile.headerHeight <= 76 ? 43 : 49);
  doc.moveTo(left, ruleY).lineTo(left + usableWidth, ruleY).lineWidth(1.2).strokeColor(primary).stroke();
  singleLine(doc, "STUDENT REPORT CARD", left, ruleY + 7, usableWidth, "Helvetica-Bold", 11.5, "#172033", "center");
  singleLine(
    doc,
    `${report.academicSession.name}  •  ${report.term.name}`,
    left,
    ruleY + 22,
    usableWidth,
    "Helvetica",
    7,
    "#64748b",
    "center",
  );
  if (report.isDraftPreview) {
    singleLine(
      doc,
      "DRAFT PREVIEW — NOT PUBLISHED",
      left,
      ruleY + 33,
      usableWidth,
      "Helvetica-Bold",
      7,
      "#b45309",
      "center",
    );
  }
}

function drawContinuationHeader(
  doc: PdfDoc,
  report: StudentReportCard,
  primary: string,
  left: number,
  usableWidth: number,
  profile: LayoutProfile,
) {
  const name = studentFullName(report);
  singleLine(
    doc,
    `${report.school.name}  •  ${name}  •  ${report.academicSession.name} / ${report.term.name}`,
    left,
    10,
    usableWidth,
    "Helvetica-Bold",
    profile.smallFontSize + 0.5,
    primary,
  );
  doc.moveTo(left, 25).lineTo(left + usableWidth, 25).lineWidth(0.6).strokeColor("#cbd5e1").stroke();
}

function drawStudentSummary(
  doc: PdfDoc,
  report: StudentReportCard,
  studentPhotoBuffer: Buffer | null | undefined,
  x: number,
  y: number,
  usableWidth: number,
  profile: LayoutProfile,
) {
  const photoWidth = profile.photoWidth;
  const photoHeight = profile.photoHeight;
  const gap = 6;
  const metadataWidth = (usableWidth - photoWidth - gap * 5) / 4;
  const photoX = x;

  doc.roundedRect(photoX, y, photoWidth, photoHeight, 4)
    .fillAndStroke("#f8fafc", "#dbe3ed");
  if (studentPhotoBuffer) {
    try {
      doc.image(studentPhotoBuffer, photoX + 3, y + 3, {
        fit: [photoWidth - 6, photoHeight - 6],
        align: "center",
        valign: "center",
      });
    } catch {
      singleLine(doc, "PHOTO", photoX + 2, y + photoHeight / 2 - 3, photoWidth - 4, "Helvetica", 5.8, "#94a3b8", "center");
    }
  } else {
    singleLine(doc, "PHOTO", photoX + 2, y + photoHeight / 2 - 3, photoWidth - 4, "Helvetica", 5.8, "#94a3b8", "center");
  }

  const name = studentFullName(report);
  const metadata: Array<[string, string]> = [
    ["STUDENT", name],
    ["ADMISSION NO.", report.student.admissionNumber],
    ["CLASS / SECTION", `${report.class.name}${report.section ? ` / ${report.section.name}` : ""}`],
    ["PROGRAMME", report.program?.name ?? "—"],
  ];

  metadata.forEach(([label, value], index) => {
    const cardX = x + photoWidth + gap + index * (metadataWidth + gap);
    doc.roundedRect(cardX, y, metadataWidth, profile.summaryHeight, 4)
      .fillAndStroke("#f8fafc", "#dbe3ed");
    singleLine(doc, label, cardX + 6, y + 10, metadataWidth - 12, "Helvetica", profile.smallFontSize, "#64748b");
    singleLine(
      doc,
      value,
      cardX + 6,
      y + 24,
      metadataWidth - 12,
      "Helvetica-Bold",
      profile.bodyFontSize,
      "#172033",
    );
  });
}

function metricValues(report: StudentReportCard): Array<[string, string]> {
  const metrics: Array<[string, string]> = [
    ["TOTAL SCORE", report.overall.totalScore.toFixed(2)],
    ["AVERAGE", `${report.overall.averageScore.toFixed(2)}%`],
    ["OVERALL GRADE", report.overall.grade],
    ["SUBJECTS", String(report.overall.totalSubjects)],
  ];
  if (report.visibility.showClassPosition) {
    metrics.push(["CLASS POSITION", ordinal(report.overall.classPosition)]);
  }
  if (report.visibility.showSectionPosition) {
    metrics.push(["SECTION POSITION", ordinal(report.overall.sectionPosition)]);
  }
  if (report.visibility.showPassedSubjectCount) {
    metrics.push(["SUBJECTS PASSED", String(report.overall.passedSubjects ?? "—")]);
  }
  if (report.visibility.showFailedSubjectCount) {
    metrics.push(["SUBJECTS FAILED", String(report.overall.failedSubjects ?? "—")]);
  }
  if (report.visibility.showOverallPassFail && report.overall.isPassing !== null) {
    metrics.push(["OVERALL STATUS", report.overall.isPassing ? "PASS" : "FAIL"]);
  }
  return metrics;
}

function metricBlockHeight(report: StudentReportCard, profile: LayoutProfile): number {
  const rowCount = Math.ceil(metricValues(report).length / 4);
  return rowCount * profile.metricHeight + Math.max(0, rowCount - 1) * profile.metricGap;
}

function drawMetrics(
  doc: PdfDoc,
  report: StudentReportCard,
  x: number,
  y: number,
  usableWidth: number,
  primary: string,
  profile: LayoutProfile,
): number {
  const metrics = metricValues(report);
  const columns = 4;
  const rows = Math.ceil(metrics.length / columns);
  const gap = profile.metricGap;
  const width = (usableWidth - gap * (columns - 1)) / columns;

  metrics.forEach(([label, value], index) => {
    const column = index % columns;
    const row = Math.floor(index / columns);
    const cardX = x + column * (width + gap);
    const cardY = y + row * (profile.metricHeight + gap);
    doc.roundedRect(cardX, cardY, width, profile.metricHeight, 4)
      .fillAndStroke("#ffffff", safeColor(report.school.secondaryColor, "#d6a84f"));
    singleLine(doc, label, cardX + 5, cardY + 7, width - 10, "Helvetica", profile.smallFontSize, "#64748b", "center");
    singleLine(doc, value, cardX + 5, cardY + 19, width - 10, "Helvetica-Bold", profile.bodyFontSize + 0.5, primary, "center");
  });
  return rows * profile.metricHeight + Math.max(0, rows - 1) * gap;
}

function drawTableHeader(
  doc: PdfDoc,
  x: number,
  y: number,
  widths: number[],
  labels: string[],
  primary: string,
  profile: LayoutProfile,
) {
  let cursor = x;
  for (let index = 0; index < labels.length; index += 1) {
    const width = widths[index]!;
    doc.rect(cursor, y, width, profile.tableHeaderHeight).fillAndStroke(primary, primary);
    singleLine(
      doc,
      labels[index]!,
      cursor + 2,
      y + Math.max(4, (profile.tableHeaderHeight - profile.tableHeaderFontSize) / 2 - 1),
      width - 4,
      "Helvetica-Bold",
      profile.tableHeaderFontSize,
      "#ffffff",
      index === 0 ? "left" : "center",
    );
    cursor += width;
  }
}

function buildSubjectValues(
  report: StudentReportCard,
  components: ReturnType<typeof getComponents>,
  subjectIndex: number,
): string[] {
  const subject = report.subjects[subjectIndex]!;
  const values = [subject.subjectName];

  for (const component of components) {
    const saved = subject.components.find((item) => item.id === component.id);
    values.push(saved ? `${saved.score}/${saved.maximumMarks}` : "—");
  }

  values.push(
    subject.assessmentContribution.toFixed(2),
    subject.examContribution.toFixed(2),
    subject.total.toFixed(2),
    subject.grade,
  );
  if (report.visibility.showSubjectPassFail) {
    values.push(subject.isPassing === null ? "—" : subject.isPassing ? "Pass" : "Fail");
  }
  if (report.visibility.showSubjectPosition) {
    values.push(ordinal(subject.position));
  }
  return values;
}

function drawSubjectRow(
  doc: PdfDoc,
  values: string[],
  widths: number[],
  x: number,
  y: number,
  rowHeight: number,
  rowIndex: number,
  profile: LayoutProfile,
) {
  let cursor = x;
  for (let column = 0; column < values.length; column += 1) {
    const width = widths[column]!;
    const background = rowIndex % 2 === 0 ? "#f1f5f9" : "#ffffff";
    doc.rect(cursor, y, width, rowHeight).fillAndStroke(background, "#d8e0ea");
    singleLine(
      doc,
      values[column]!,
      cursor + 3,
      y + Math.max(2.5, (rowHeight - profile.tableFontSize) / 2 - 0.5),
      width - 6,
      column === 0 ? "Helvetica-Bold" : "Helvetica",
      profile.tableFontSize,
      "#172033",
      column === 0 ? "left" : "center",
    );
    cursor += width;
  }
}

function drawAttendance(
  doc: PdfDoc,
  report: StudentReportCard,
  x: number,
  y: number,
  usableWidth: number,
  primary: string,
  profile: LayoutProfile,
) {
  singleLine(doc, "ATTENDANCE", x, y, usableWidth, "Helvetica-Bold", profile.bodyFontSize + 0.5, primary);
  const values: Array<[string, string]> = [
    ["PRESENT", String(report.attendance.present)],
    ["ABSENT", String(report.attendance.absent)],
    ["LATE", String(report.attendance.late)],
    ["EXCUSED", String(report.attendance.excused)],
    ["MARKED DAYS", String(report.attendance.totalMarkedDays)],
  ];
  const gap = 5;
  const top = y + 13;
  const width = (usableWidth - gap * (values.length - 1)) / values.length;
  values.forEach(([label, value], index) => {
    const cardX = x + index * (width + gap);
    doc.roundedRect(cardX, top, width, 25, 3).fillAndStroke("#f8fafc", "#dbe3ed");
    singleLine(doc, label, cardX + 4, top + 4, width - 8, "Helvetica", profile.smallFontSize, "#64748b", "center");
    singleLine(doc, value, cardX + 4, top + 13, width - 8, "Helvetica-Bold", profile.bodyFontSize, "#172033", "center");
  });
}

interface RemarkBlock {
  heading: string;
  lines: string[];
}

function makeRemarkBlocks(
  doc: PdfDoc,
  report: StudentReportCard,
  usableWidth: number,
  profile: LayoutProfile,
): RemarkBlock[] | null {
  const details = report.details && (report.details.status === "FINALIZED" || report.isDraftPreview) ? report.details : null;
  if (!details) return null;

  const gap = 12;
  const columnWidth = (usableWidth - gap) / 2;
  const teacherLines = wrapTextLines(
    doc,
    details.teacherRemark || "Not provided",
    columnWidth,
    "Helvetica",
    profile.bodyFontSize,
  );
  const principalLines = wrapTextLines(
    doc,
    details.principalRemark || "Not provided",
    columnWidth,
    "Helvetica",
    profile.bodyFontSize,
  );

  return [
    { heading: "CLASS TEACHER", lines: teacherLines },
    { heading: "PRINCIPAL", lines: principalLines },
  ];
}

function ratingLines(
  doc: PdfDoc,
  ratings: Record<string, number> | null,
  width: number,
  profile: LayoutProfile,
): string[] {
  if (!ratings || !Object.keys(ratings).length) return [];
  const text = Object.entries(ratings)
    .map(([key, value]) => `${titleCase(key)}: ${value}/5`)
    .join("   •   ");
  return wrapTextLines(doc, text, width, "Helvetica", profile.bodyFontSize);
}

function estimateRequiredHeight(
  doc: PdfDoc,
  report: StudentReportCard,
  usableWidth: number,
  profile: LayoutProfile,
  rowHeight: number,
): number {
  const gap = profile.sectionGap;
  const remarkBlocks = makeRemarkBlocks(doc, report, usableWidth, profile);
  const columnWidth = (usableWidth - 12) / 2;
  const details = report.details && (report.details.status === "FINALIZED" || report.isDraftPreview) ? report.details : null;

  const remarksHeight = remarkBlocks
    ? 23 + Math.max(...remarkBlocks.map((item) => item.lines.length)) * profile.lineHeight + (details?.nextTermBegins ? 14 : 0)
    : 13;

  const ratingHeights = details
    ? [
        ratingLines(doc, details.affectiveRatings, columnWidth, profile),
        ratingLines(doc, details.psychomotorRatings, columnWidth, profile),
      ]
        .filter((lines) => lines.length > 0)
        .map((lines) => 13 + lines.length * profile.lineHeight)
    : [];

  const tableHeader = profile.tableHeaderHeight;
  const tableBody = report.subjects.length * rowHeight;

  return profile.headerHeight
    + gap
    + profile.summaryHeight
    + gap
    + metricBlockHeight(report, profile)
    + gap
    + tableHeader
    + tableBody
    + gap
    + 43
    + gap
    + remarksHeight
    + ratingHeights.reduce((total, height) => total + gap + height, 0)
    + 28;
}

export async function buildStudentReportCardPdf(
  report: StudentReportCard,
  logoBuffer?: Buffer | null,
  studentPhotoBuffer?: Buffer | null,
  requestedOptions: Partial<ReportCardPdfOptions> = {},
): Promise<Buffer> {
  const options: ReportCardPdfOptions = { ...DEFAULT_OPTIONS, ...requestedOptions };
  const profile = profileFor(options.layout);
  const primary = safeColor(report.school.primaryColor, "#17365d");

  return new Promise<Buffer>((resolve, reject) => {
    const doc = new PDFDocument({
      size: options.paperSize,
      layout: options.orientation,
      margins: {
        top: profile.margin,
        bottom: profile.margin,
        left: profile.margin,
        right: profile.margin,
      },
      info: {
        Title: `${report.student.firstName} ${report.student.lastName} — ${report.term.name} Report Card`,
        Author: report.school.name,
        Subject: `${report.academicSession.name} ${report.term.name}`,
        Keywords: `SchoolOS, ${options.paperSize}, ${options.orientation}, report card`,
      },
    });

    const chunks: Buffer[] = [];
    doc.on("data", (chunk: Buffer | Uint8Array) => chunks.push(Buffer.from(chunk)));
    doc.on("error", reject);
    doc.on("end", () => resolve(Buffer.concat(chunks)));

    const pageWidth = doc.page.width;
    const pageHeight = doc.page.height;
    const left = profile.margin;
    const right = pageWidth - profile.margin;
    const usableWidth = right - left;
    const bottomLimit = pageHeight - profile.margin;
    const components = getComponents(report);
    const table = getTableColumns(usableWidth, components, report.visibility);

    // When the user selects one-page fitting, reduce table row height first.
    // We never shrink the whole document into tiny, unreadable text. If it still
    // cannot fit at the minimum row height, it safely continues on extra pages.
    let rowHeight = profile.tableRowHeight;
    let shouldRemainOnOnePage = false;
    if (options.fitToPage) {
      const availableHeight = pageHeight - profile.margin * 2 - 22;
      const fixedHeight = estimateRequiredHeight(doc, report, usableWidth, profile, 0);
      const subjectCount = Math.max(report.subjects.length, 1);
      const maximumRowHeight = (availableHeight - fixedHeight) / subjectCount;
      if (maximumRowHeight >= profile.minimumTableRowHeight) {
        rowHeight = Math.min(profile.tableRowHeight, maximumRowHeight);
        shouldRemainOnOnePage = estimateRequiredHeight(doc, report, usableWidth, profile, rowHeight) <= availableHeight + 0.5;
      }
    }

    let y = profile.margin;
    let pageNumber = 1;

    const addContinuationPage = () => {
      doc.addPage();
      pageNumber += 1;
      drawContinuationHeader(doc, report, primary, left, usableWidth, profile);
      y = 34;
    };

    const ensureSpace = (requiredHeight: number) => {
      if (!shouldRemainOnOnePage && y + requiredHeight > bottomLimit) {
        addContinuationPage();
      }
    };

    drawSchoolHeader(doc, report, logoBuffer, primary, profile, left, usableWidth, y);
    y += profile.headerHeight + profile.sectionGap;

    drawStudentSummary(doc, report, studentPhotoBuffer, left, y, usableWidth, profile);
    y += profile.summaryHeight + profile.sectionGap;

    const metricsHeight = metricBlockHeight(report, profile);
    ensureSpace(metricsHeight);
    drawMetrics(doc, report, left, y, usableWidth, primary, profile);
    y += metricsHeight + profile.sectionGap;

    // Subject performance table. A repeated header is drawn whenever a page break is needed.
    ensureSpace(profile.tableHeaderHeight + Math.min(rowHeight, report.subjects.length * rowHeight));
    drawTableHeader(doc, left, y, table.widths, table.labels, primary, profile);
    y += profile.tableHeaderHeight;

    for (let index = 0; index < report.subjects.length; index += 1) {
      if (!shouldRemainOnOnePage && y + rowHeight > bottomLimit) {
        addContinuationPage();
        singleLine(doc, "SUBJECT PERFORMANCE (CONTINUED)", left, y, usableWidth, "Helvetica-Bold", profile.bodyFontSize, primary);
        y += 13;
        drawTableHeader(doc, left, y, table.widths, table.labels, primary, profile);
        y += profile.tableHeaderHeight;
      }
      drawSubjectRow(
        doc,
        buildSubjectValues(report, components, index),
        table.widths,
        left,
        y,
        rowHeight,
        index,
        profile,
      );
      y += rowHeight;
    }

    y += profile.sectionGap;
    ensureSpace(43);
    drawAttendance(doc, report, left, y, usableWidth, primary, profile);
    y += 43 + profile.sectionGap;

    const details = report.details && (report.details.status === "FINALIZED" || report.isDraftPreview) ? report.details : null;
    if (details) {
      const remarkBlocks = makeRemarkBlocks(doc, report, usableWidth, profile)!;
      const remarkGap = 12;
      const remarkWidth = (usableWidth - remarkGap) / 2;
      const remarkLineCount = Math.max(...remarkBlocks.map((block) => block.lines.length));

      ensureSpace(23 + remarkLineCount * profile.lineHeight);
      singleLine(doc, "REMARKS", left, y, usableWidth, "Helvetica-Bold", profile.bodyFontSize + 0.5, primary);
      y += 13;

      const drawRemarkHeadings = (continued: boolean) => {
        remarkBlocks.forEach((block, index) => {
          const x = left + index * (remarkWidth + remarkGap);
          singleLine(
            doc,
            continued ? `${block.heading} (CONTINUED)` : block.heading,
            x,
            y,
            remarkWidth,
            "Helvetica-Bold",
            profile.smallFontSize + 0.3,
            "#64748b",
          );
        });
      };

      drawRemarkHeadings(false);
      y += 10;
      for (let lineIndex = 0; lineIndex < remarkLineCount; lineIndex += 1) {
        if (!shouldRemainOnOnePage && y + profile.lineHeight > bottomLimit) {
          addContinuationPage();
          singleLine(doc, "REMARKS (CONTINUED)", left, y, usableWidth, "Helvetica-Bold", profile.bodyFontSize, primary);
          y += 13;
          drawRemarkHeadings(true);
          y += 10;
        }
        remarkBlocks.forEach((block, blockIndex) => {
          const line = block.lines[lineIndex];
          if (!line) return;
          const x = left + blockIndex * (remarkWidth + remarkGap);
          singleLine(doc, line, x, y, remarkWidth, "Helvetica", profile.bodyFontSize, "#172033");
        });
        y += profile.lineHeight;
      }

      if (details.nextTermBegins) {
        y += 2;
        ensureSpace(12);
        singleLine(doc, `Next term begins: ${formatDate(details.nextTermBegins)}`, left, y, usableWidth, "Helvetica", profile.bodyFontSize, "#172033");
        y += 12;
      }

      const ratingGroups = [
        ["AFFECTIVE DEVELOPMENT", details.affectiveRatings],
        ["PSYCHOMOTOR DEVELOPMENT", details.psychomotorRatings],
      ] as const;

      for (const [heading, ratings] of ratingGroups) {
        const lines = ratingLines(doc, ratings, usableWidth, profile);
        if (!lines.length) continue;
        ensureSpace(profile.sectionGap + 12 + profile.lineHeight);
        y += profile.sectionGap;
        singleLine(doc, heading, left, y, usableWidth, "Helvetica-Bold", profile.smallFontSize + 0.3, primary);
        y += 12;
        for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
          if (!shouldRemainOnOnePage && y + profile.lineHeight > bottomLimit) {
            addContinuationPage();
            singleLine(doc, `${heading} (CONTINUED)`, left, y, usableWidth, "Helvetica-Bold", profile.smallFontSize + 0.3, primary);
            y += 12;
          }
          singleLine(doc, lines[lineIndex]!, left, y, usableWidth, "Helvetica", profile.bodyFontSize, "#172033");
          y += profile.lineHeight;
        }
      }
    } else {
      ensureSpace(18);
      singleLine(
        doc,
        "Teacher remarks and behavioural ratings have not been added to this report card.",
        left,
        y,
        usableWidth,
        "Helvetica-Oblique",
        profile.smallFontSize,
        "#64748b",
      );
      y += 12;
    }

    const footerText = report.isDraftPreview
      ? `DRAFT PREVIEW — NOT PUBLISHED  •  Generated ${formatDate(report.generatedAt)}  •  ${report.school.name}`
      : `Generated ${formatDate(report.generatedAt)}  •  ${report.school.name}  •  Official results are those published by the school.`;
    ensureSpace(14);
    singleLine(doc, footerText, left, y + 3, usableWidth, "Helvetica", profile.smallFontSize, "#64748b", "center");

    // Keep the page counter available for debugging without adding visual clutter.
    console.info("[REPORT_CARDS][PDF_LAYOUT]", {
      paperSize: options.paperSize,
      orientation: options.orientation,
      layout: options.layout,
      fitToPage: options.fitToPage,
      onePageFit: shouldRemainOnOnePage,
      subjectCount: report.subjects.length,
      pageCount: pageNumber,
    });

    doc.end();
  });
}
