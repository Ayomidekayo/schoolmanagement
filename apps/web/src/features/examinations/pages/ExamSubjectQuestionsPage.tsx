// import { useMemo, useRef, useState } from "react";
// import type { ChangeEvent, FormEvent, ReactNode } from "react";
// import { Link, useParams } from "react-router-dom";
// import { toast } from "sonner";
// import { useExam } from "../hooks/exams.hooks";
// import {
//   useCreateExamQuestion,
//   useDeleteExamQuestion,
//   useExamQuestions,
//   useUpdateExamQuestion,
// } from "../hooks/exam-questions.hooks";
// import { uploadExamQuestionImage } from "../api/exam-questions.api";
// import type {
//   ExamQuestion,
//   ExamQuestionInput,
//   ExamQuestionOptionInput,
//   ExamQuestionOptionValue,
//   ExamQuestionTypeValue,
// } from "../types/exam-questions.types";

// type IconName = "arrow" | "book" | "clock" | "layers" | "plus" | "edit" | "trash" | "image" | "eye" | "close" | "check" | "alert" | "upload" | "file" | "user" | "sparkle";

// function Icon({ name, size = 18, className = "" }: { name: IconName; size?: number; className?: string }) {
//   const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, className, "aria-hidden": true as const };
//   switch (name) {
//     case "arrow": return <svg {...common}><path d="M19 12H5m7 7-7-7 7-7" /></svg>;
//     case "book": return <svg {...common}><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22z" /><path d="M4 5.5V22M8 7h8M8 11h8" /></svg>;
//     case "clock": return <svg {...common}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>;
//     case "layers": return <svg {...common}><path d="m12 3 9 5-9 5-9-5 9-5zM3 12l9 5 9-5M3 16l9 5 9-5" /></svg>;
//     case "plus": return <svg {...common}><path d="M12 5v14M5 12h14" /></svg>;
//     case "edit": return <svg {...common}><path d="m16 4 4 4M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16z" /></svg>;
//     case "trash": return <svg {...common}><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6" /></svg>;
//     case "image": return <svg {...common}><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" /></svg>;
//     case "eye": return <svg {...common}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg>;
//     case "close": return <svg {...common}><path d="m18 6-12 12M6 6l12 12" /></svg>;
//     case "check": return <svg {...common}><path d="m5 12 4 4L19 6" /></svg>;
//     case "alert": return <svg {...common}><path d="M12 9v4m0 4h.01" /><path d="M10.3 3.9 2.8 17a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3l-7.5-13.1a2 2 0 0 0-3.4 0z" /></svg>;
//     case "upload": return <svg {...common}><path d="M12 16V4m-4 4 4-4 4 4" /><path d="M4 16v4h16v-4" /></svg>;
//     case "file": return <svg {...common}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h8" /></svg>;
//     case "user": return <svg {...common}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>;
//     case "sparkle": return <svg {...common}><path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z" /></svg>;
//   }
// }

// const surfaceStyle = { backgroundColor: "var(--color-surface, #ffffff)", borderColor: "var(--color-border, #e2e8f0)" } as const;
// const textStyle = { color: "var(--color-text, #0f172a)" } as const;
// const mutedStyle = { color: "var(--color-text-muted, #64748b)" } as const;
// const inputStyle = { backgroundColor: "var(--color-surface, #ffffff)", borderColor: "var(--color-border, #cbd5e1)", color: "var(--color-text, #0f172a)" } as const;
// const inputClass = "mt-1.5 w-full min-w-0 rounded-xl border px-3.5 py-2.5 text-sm outline-none transition placeholder:text-[var(--color-text-muted,#64748b)] focus:border-[var(--color-primary,#2563eb)] focus:ring-4 focus:ring-[var(--color-primary-soft,#dbeafe)]";
// const primaryButton = "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary,#2563eb)] px-4 py-2.5 text-sm font-semibold text-[var(--color-primary-foreground,#ffffff)] shadow-sm transition hover:brightness-95 focus:outline-none focus:ring-4 focus:ring-[var(--color-primary-soft,#dbeafe)] disabled:cursor-not-allowed disabled:opacity-50";
// const secondaryButton = "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition hover:bg-slate-500/5 focus:outline-none focus:ring-4 focus:ring-[var(--color-primary-soft,#dbeafe)] disabled:cursor-not-allowed disabled:opacity-50";
// const dangerButton = "inline-flex min-h-9 items-center justify-center gap-2 rounded-xl border border-rose-500/25 px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-500/5 disabled:opacity-50";

// type EditorState = {
//   id?: string;
//   questionType: ExamQuestionTypeValue;
//   questionText: string;
//   marks: string;
//   explanation: string;
//   options: ExamQuestionOptionInput[];
//   correctOption: ExamQuestionOptionValue | "";
//   imageKey: string | null;
//   imageFormat: "jpg" | "jpeg" | "png" | "webp" | "gif" | null;
//   imageUrl: string | null;
//   imageAltText: string;
// };

// function Field({ label, children, hint, className = "" }: { label: string; children: ReactNode; hint?: string; className?: string }) {
//   return <label className={`block min-w-0 text-sm font-semibold ${className}`} style={textStyle}>{label}{children}{hint && <span className="mt-1 block text-xs font-normal" style={mutedStyle}>{hint}</span>}</label>;
// }

// function questionTypeLabel(type: ExamQuestionTypeValue) {
//   if (type === "MULTIPLE_CHOICE") return "Multiple choice";
//   if (type === "TRUE_FALSE") return "True / False";
//   if (type === "SHORT_ANSWER") return "Short answer";
//   return "Theory / Essay";
// }

// function blankEditor(): EditorState {
//   return {
//     questionType: "MULTIPLE_CHOICE",
//     questionText: "",
//     marks: "1",
//     explanation: "",
//     options: [
//       { option: "A", text: "" },
//       { option: "B", text: "" },
//       { option: "C", text: "" },
//       { option: "D", text: "" },
//     ],
//     correctOption: "A",
//     imageKey: null,
//     imageFormat: null,
//     imageUrl: null,
//     imageAltText: "",
//   };
// }

// function editorFromQuestion(question: ExamQuestion): EditorState {
//   return {
//     id: question.id,
//     questionType: question.questionType,
//     questionText: question.questionText,
//     marks: String(question.marks),
//     explanation: question.explanation ?? "",
//     options: question.options.map(({ option, text }) => ({ option, text })),
//     correctOption: question.correctOption ?? "",
//     imageKey: question.imageKey,
//     imageFormat: question.imageFormat,
//     imageUrl: question.imageUrl,
//     imageAltText: question.imageAltText ?? "",
//   };
// }

// export default function ExamSubjectQuestionsPage() {
//   const { examId = "", examSubjectId = "" } = useParams();
//   const examQuery = useExam(examId);
//   const questionsQuery = useExamQuestions(examId, examSubjectId);
//   const createMutation = useCreateExamQuestion(examId, examSubjectId);
//   const updateMutation = useUpdateExamQuestion(examId, examSubjectId);
//   const deleteMutation = useDeleteExamQuestion(examId, examSubjectId);
//   const [editor, setEditor] = useState<EditorState | null>(null);
//   const [previewOpen, setPreviewOpen] = useState(false);
//   const [deleteTarget, setDeleteTarget] = useState<ExamQuestion | null>(null);
//   const [uploadingImage, setUploadingImage] = useState(false);
//   const [dragOver, setDragOver] = useState(false);
//   const fileInputRef = useRef<HTMLInputElement>(null);

//   const exam = examQuery.data;
//   const examSubject = exam?.examSubjects.find((item) => item.id === examSubjectId);
//   const questions = questionsQuery.data?.items ?? [];
//   const summary = questionsQuery.data?.summary;
//   const canEditQuestions = Boolean(
//     examSubject &&
//     (examSubject.publicationStatus ?? (exam?.publicationStatus === "PUBLISHED" ? "PUBLISHED" : exam?.publicationStatus === "WITHDRAWN" ? "WITHDRAWN" : "UNPUBLISHED")) === "UNPUBLISHED" &&
//     examSubject._count.attempts === 0 &&
//     examSubject._count.resultItems === 0 &&
//     exam?.status !== "CANCELLED" &&
//     exam?.status !== "CLOSED"
//   );
//   const saving = createMutation.isPending || updateMutation.isPending;

//   const typeCounts = useMemo(() => ({
//     objective: questions.filter((item) => item.questionType === "MULTIPLE_CHOICE" || item.questionType === "TRUE_FALSE").length,
//     theory: questions.filter((item) => item.questionType === "SHORT_ANSWER" || item.questionType === "ESSAY").length,
//     withImages: questions.filter((item) => Boolean(item.imageKey)).length,
//   }), [questions]);

//   function openNewQuestion() {
//     setEditor(blankEditor());
//   }

//   function openEditQuestion(question: ExamQuestion) {
//     setEditor(editorFromQuestion(question));
//   }

//   function closeEditor() {
//     if (editor?.imageUrl?.startsWith("blob:")) URL.revokeObjectURL(editor.imageUrl);
//     setEditor(null);
//     setUploadingImage(false);
//   }

//   function changeQuestionType(nextType: ExamQuestionTypeValue) {
//     if (!editor) return;
//     if (nextType === "TRUE_FALSE") {
//       setEditor({ ...editor, questionType: nextType, options: [{ option: "A", text: "True" }, { option: "B", text: "False" }], correctOption: "A" });
//     } else if (nextType === "SHORT_ANSWER" || nextType === "ESSAY") {
//       setEditor({ ...editor, questionType: nextType, options: [], correctOption: "" });
//     } else {
//       const wasTrueFalse = editor.questionType === "TRUE_FALSE";
//       setEditor({
//         ...editor,
//         questionType: nextType,
//         options: wasTrueFalse || editor.options.length === 0 ? [
//           { option: "A", text: "" }, { option: "B", text: "" }, { option: "C", text: "" }, { option: "D", text: "" },
//         ] : editor.options,
//         correctOption: wasTrueFalse ? "A" : (editor.correctOption || "A"),
//       });
//     }
//   }

//   async function selectImage(file?: File) {
//     if (!file || !editor) return;
//     const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
//     if (!allowed.includes(file.type)) {
//       toast.error("Choose a JPEG, PNG, WebP or GIF image.");
//       return;
//     }
//     if (file.size > 5 * 1024 * 1024) {
//       toast.error("Images must be 5 MB or smaller.");
//       return;
//     }

//     const localPreview = URL.createObjectURL(file);
//     if (editor.imageUrl?.startsWith("blob:")) URL.revokeObjectURL(editor.imageUrl);
//     setEditor((current) => current ? { ...current, imageUrl: localPreview, imageKey: null, imageFormat: null, imageAltText: current.imageAltText || file.name.replace(/\.[^.]+$/, "") } : current);
//     setUploadingImage(true);
//     try {
//       const uploaded = await uploadExamQuestionImage(examId, examSubjectId, file);
//       URL.revokeObjectURL(localPreview);
//       setEditor((current) => current ? { ...current, imageKey: uploaded.imageKey, imageFormat: uploaded.imageFormat, imageUrl: uploaded.imageUrl } : current);
//       toast.success("Question image uploaded.");
//     } catch (error) {
//       setEditor((current) => current ? { ...current, imageKey: null, imageFormat: null, imageUrl: localPreview } : current);
//       toast.error(error instanceof Error ? error.message : "Unable to upload image.");
//     } finally {
//       setUploadingImage(false);
//     }
//   }

//   function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
//     void selectImage(event.target.files?.[0]);
//     event.target.value = "";
//   }

//   function removeImage() {
//     if (!editor) return;
//     if (editor.imageUrl?.startsWith("blob:")) URL.revokeObjectURL(editor.imageUrl);
//     setEditor({ ...editor, imageKey: null, imageFormat: null, imageUrl: null, imageAltText: "" });
//   }

//   async function saveQuestion(event: FormEvent<HTMLFormElement>) {
//     event.preventDefault();
//     if (!editor) return;
//     if (uploadingImage) {
//       toast.info("Wait for the image upload to finish.");
//       return;
//     }

//     const cleanOptions = editor.options
//       .filter((option) => option.text.trim())
//       .map((option) => ({ ...option, text: option.text.trim() }));
//     const payload: ExamQuestionInput = {
//       questionType: editor.questionType,
//       questionText: editor.questionText.trim(),
//       marks: Number(editor.marks),
//       explanation: editor.explanation.trim() || null,
//       options: editor.questionType === "MULTIPLE_CHOICE" || editor.questionType === "TRUE_FALSE" ? cleanOptions : [],
//       correctOption: editor.questionType === "MULTIPLE_CHOICE" || editor.questionType === "TRUE_FALSE" ? editor.correctOption || null : null,
//       imageKey: editor.imageKey,
//       imageFormat: editor.imageKey ? editor.imageFormat : null,
//       imageAltText: editor.imageKey ? editor.imageAltText.trim() || null : null,
//     };

//     if (editor.imageUrl && !editor.imageKey) {
//       toast.error("The image has not finished uploading. Remove it or upload it again before saving.");
//       return;
//     }
//     if (!payload.questionText || payload.questionText.length < 3) {
//       toast.error("Enter a question with at least 3 characters.");
//       return;
//     }
//     if (!Number.isFinite(payload.marks) || payload.marks <= 0) {
//       toast.error("Enter a valid mark greater than zero.");
//       return;
//     }
//     if (payload.questionType === "MULTIPLE_CHOICE" && (cleanOptions.length < 2 || !payload.correctOption || !cleanOptions.some((item) => item.option === payload.correctOption))) {
//       toast.error("Add at least two options and select the correct answer.");
//       return;
//     }

//     try {
//       if (editor.id) await updateMutation.mutateAsync({ questionId: editor.id, input: payload });
//       else await createMutation.mutateAsync(payload);
//       closeEditor();
//     } catch {
//       // The mutation hook reports the server error. Keep the editor open for correction.
//     }
//   }

//   function confirmDelete(question: ExamQuestion) {
//     setDeleteTarget(question);
//   }

//   async function deleteSelectedQuestion() {
//     if (!deleteTarget) return;
//     try {
//       await deleteMutation.mutateAsync(deleteTarget.id);
//       setDeleteTarget(null);
//     } catch {
//       // The mutation hook reports the server error; keep the dialog open.
//     }
//   }

//   if (examQuery.isLoading || questionsQuery.isLoading) {
//     return <div className="mx-auto w-full max-w-[1440px] space-y-4 px-4 py-7"><div className="h-7 w-48 animate-pulse rounded-lg bg-slate-500/10" /><div className="h-32 animate-pulse rounded-2xl bg-slate-500/10" /><div className="h-64 animate-pulse rounded-2xl bg-slate-500/10" /></div>;
//   }

//   if (examQuery.isError || questionsQuery.isError || !exam || !examSubject || !summary) {
//     return <div className="mx-auto max-w-4xl px-4 py-12"><div className="rounded-2xl border p-6 text-center" style={surfaceStyle}><span className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600"><Icon name="alert" /></span><h2 className="mt-3 font-semibold" style={textStyle}>Unable to load this examination paper</h2><p className="mt-1 text-sm" style={mutedStyle}>The paper may have been removed or you may not have permission to view it.</p><Link to={`/academic/examinations/${examId}`} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-primary,#2563eb)]"><Icon name="arrow" size={16} /> Back to examination</Link></div></div>;
//   }

//   return (
//     <div className="mx-auto w-full max-w-[1440px] space-y-6 px-3 py-5 sm:px-6 sm:py-7 xl:px-8">
//       <div className="flex flex-wrap items-center justify-between gap-3">
//         <Link to={`/academic/examinations/${examId}`} className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-primary,#2563eb)] hover:underline"><Icon name="arrow" size={16} /> Back to examination</Link>
//         <div className="flex flex-wrap items-center gap-2">
//           <button type="button" onClick={() => setPreviewOpen(true)} className={secondaryButton} style={{ ...surfaceStyle, ...textStyle }}><Icon name="eye" size={16} /> Preview paper</button>
//           {canEditQuestions && <button type="button" onClick={openNewQuestion} className={primaryButton}><Icon name="plus" size={16} /> Add question</button>}
//         </div>
//       </div>

//       <header className="rounded-3xl border p-5 shadow-sm sm:p-7" style={surfaceStyle}>
//         <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
//           <div className="min-w-0">
//             <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--color-primary,#2563eb)]">Question & paper management</p>
//             <h1 className="mt-2 break-words text-2xl font-bold tracking-tight sm:text-3xl" style={textStyle}>{examSubject.classSubject.subject.name}</h1>
//             <p className="mt-2 text-sm" style={mutedStyle}>{exam.name} · {exam.academicClass?.name ?? "Class"}{exam.section ? ` · ${exam.section.name}` : " · All sections"} · {exam.academicSession.name}{exam.term ? ` · ${exam.term.name}` : ""}</p>
//             <div className="mt-3 flex flex-wrap items-center gap-2 text-xs" style={mutedStyle}>
//               <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-500/10 px-2.5 py-1.5"><Icon name="user" size={13} />{examSubject.classSubject.teacher ? `${examSubject.classSubject.teacher.firstName} ${examSubject.classSubject.teacher.lastName}` : "Teacher not assigned"}</span>
//               <span className={`rounded-full px-2.5 py-1.5 font-semibold ${canEditQuestions ? "bg-amber-500/10 text-amber-700 dark:text-amber-300" : "bg-slate-500/10"}`}>{exam.status}</span>
//             </div>
//           </div>
//           <div className="grid w-full grid-cols-2 gap-2 sm:grid-cols-4 xl:max-w-2xl">
//             <Metric label="Questions" value={summary.questionCount} icon="file" />
//             <Metric label="Paper marks" value={summary.totalMarks} icon="book" />
//             <Metric label="Allocated" value={summary.allocatedMarks} icon="layers" />
//             <Metric label="Remaining" value={summary.remainingMarks} icon="clock" />
//           </div>
//         </div>
//         <div className="mt-5 flex flex-wrap gap-2 border-t pt-4 text-xs" style={{ borderColor: "var(--color-border, #e2e8f0)", ...mutedStyle }}>
//           <span className="rounded-lg bg-emerald-500/10 px-2.5 py-1.5 text-emerald-700 dark:text-emerald-300">{typeCounts.objective} objective</span>
//           <span className="rounded-lg bg-violet-500/10 px-2.5 py-1.5 text-violet-700 dark:text-violet-300">{typeCounts.theory} theory</span>
//           <span className="rounded-lg bg-slate-500/10 px-2.5 py-1.5">{typeCounts.withImages} with images</span>
//           {summary.remainingMarks === 0 && summary.questionCount > 0
//             ? <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/10 px-2.5 py-1.5 text-emerald-700 dark:text-emerald-300"><Icon name="check" size={13} /> Marks fully allocated</span>
//             : <span className="rounded-lg bg-amber-500/10 px-2.5 py-1.5 text-amber-700 dark:text-amber-300">{summary.remainingMarks} marks available</span>}
//         </div>
//       </header>

//       {!canEditQuestions && <div className="flex items-start gap-3 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm text-amber-700 dark:text-amber-300"><Icon name="alert" className="mt-0.5 shrink-0" /><p>This individual paper is published or has student attempts/results. Its questions are locked. Other unpublished subject papers remain editable independently.</p></div>}

//       <section className="overflow-hidden rounded-2xl border shadow-sm" style={surfaceStyle}>
//         <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5" style={{ borderColor: "var(--color-border, #e2e8f0)" }}>
//           <div><div className="flex items-center gap-2"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-primary-soft,#eff6ff)] text-[var(--color-primary,#2563eb)]"><Icon name="file" /></span><h2 className="text-base font-bold" style={textStyle}>Question paper</h2></div><p className="mt-1 text-sm" style={mutedStyle}>Build objective, theory or mixed papers. Questions are saved in order and their marks count towards the paper total.</p></div>
//           <span className="text-xs" style={mutedStyle}>Images: JPEG, PNG, WebP or GIF · Max 5 MB each</span>
//         </div>

//         {questions.length === 0 ? (
//           <div className="px-5 py-14 text-center sm:py-16"><span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--color-primary-soft,#eff6ff)] text-[var(--color-primary,#2563eb)]"><Icon name="file" size={24} /></span><h3 className="mt-4 text-base font-bold" style={textStyle}>Your question paper is empty</h3><p className="mx-auto mt-1 max-w-md text-sm leading-6" style={mutedStyle}>Start adding questions to this subject. You can include diagrams or pictures, choose correct objective answers and set marks for theory questions.</p>{canEditQuestions && <button type="button" onClick={openNewQuestion} className={`${primaryButton} mt-5`}><Icon name="plus" size={16} /> Add your first question</button>}</div>
//         ) : (
//           <div className="space-y-3 p-3 sm:p-5">
//             {questions.map((question) => (
//               <article key={question.id} className="rounded-2xl border p-4 sm:p-5" style={{ borderColor: "var(--color-border, #e2e8f0)", backgroundColor: "var(--color-surface-muted, var(--color-surface, #fff))" }}>
//                 <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
//                   <div className="flex min-w-0 gap-3">
//                     <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft,#eff6ff)] text-sm font-bold text-[var(--color-primary,#2563eb)]">{question.order}</span>
//                     <div className="min-w-0 flex-1">
//                       <div className="mb-2 flex flex-wrap items-center gap-2"><span className="rounded-full bg-blue-500/10 px-2.5 py-1 text-[10px] font-bold text-blue-700 dark:text-blue-300">{questionTypeLabel(question.questionType)}</span><span className="rounded-full bg-slate-500/10 px-2.5 py-1 text-[10px] font-semibold" style={mutedStyle}>{Number(question.marks)} {Number(question.marks) === 1 ? "mark" : "marks"}</span>{question.imageKey && <span className="inline-flex items-center gap-1 rounded-full bg-violet-500/10 px-2.5 py-1 text-[10px] font-semibold text-violet-700 dark:text-violet-300"><Icon name="image" size={12} /> Image attached</span>}</div>
//                       <p className="whitespace-pre-wrap break-words text-sm font-semibold leading-6" style={textStyle}>{question.questionText}</p>
//                       {question.imageUrl && <img src={question.imageUrl} alt={question.imageAltText || `Illustration for question ${question.order}`} className="mt-3 max-h-64 max-w-full rounded-xl border object-contain" style={{ borderColor: "var(--color-border, #e2e8f0)" }} />}
//                       {question.options.length > 0 && <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">{question.options.map((option) => <div key={option.id} className={`flex min-w-0 items-start gap-2 rounded-xl border px-3 py-2 text-sm ${option.option === question.correctOption ? "border-emerald-500/30 bg-emerald-500/5" : "border-[var(--color-border,#e2e8f0)]"}`}><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-slate-500/10 text-xs font-bold" style={mutedStyle}>{option.option}</span><span className="min-w-0 break-words" style={textStyle}>{option.text}</span>{option.option === question.correctOption && <span className="ml-auto shrink-0 text-emerald-600"><Icon name="check" size={15} /></span>}</div>)}</div>}
//                       {question.explanation && <p className="mt-3 text-xs leading-5" style={mutedStyle}>Explanation: {question.explanation}</p>}
//                     </div>
//                   </div>
//                   {canEditQuestions && <div className="flex shrink-0 items-center gap-2 pl-12 sm:pl-0"><button type="button" onClick={() => openEditQuestion(question)} className={`${secondaryButton} min-h-9 px-3 py-2 text-xs`} style={textStyle}><Icon name="edit" size={14} /> Edit</button><button type="button" onClick={() => confirmDelete(question)} disabled={deleteMutation.isPending} className={dangerButton}><Icon name="trash" size={14} /> Remove</button></div>}
//                 </div>
//               </article>
//             ))}
//           </div>
//         )}
//         <div className="flex flex-col gap-2 border-t px-4 py-3 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-5" style={{ borderColor: "var(--color-border, #e2e8f0)", ...mutedStyle }}>
//           <span>{summary.questionCount} questions · {summary.allocatedMarks} of {summary.totalMarks} marks allocated</span>
//           {canEditQuestions && summary.allocatedMarks < summary.totalMarks && <button type="button" onClick={openNewQuestion} className="inline-flex items-center gap-1.5 self-start font-semibold text-[var(--color-primary,#2563eb)] hover:underline"><Icon name="plus" size={14} /> Add another question</button>}
//         </div>
//       </section>

//       {editor && (
//         <div className="fixed inset-0 z-[90] flex items-end justify-center bg-slate-950/65 p-0 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={(event) => { if (event.target === event.currentTarget && !uploadingImage && !saving) closeEditor(); }}>
//           <form onSubmit={saveQuestion} className="max-h-[96dvh] w-full max-w-3xl overflow-y-auto rounded-t-3xl border p-4 shadow-2xl sm:rounded-3xl sm:p-6" style={surfaceStyle}>
//             <div className="sticky top-0 z-10 -mx-4 -mt-4 flex items-start justify-between gap-3 border-b p-4 sm:-mx-6 sm:-mt-6 sm:p-6" style={{ ...surfaceStyle, borderBottomColor: "var(--color-border, #e2e8f0)" }}><div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-primary,#2563eb)]">Question editor</p><h2 className="mt-1 text-xl font-bold" style={textStyle}>{editor.id ? "Edit question" : "Add question"}</h2><p className="mt-1 text-xs" style={mutedStyle}>Paper: {examSubject.classSubject.subject.name} · {summary.remainingMarks} marks currently available</p></div><button type="button" aria-label="Close question editor" onClick={closeEditor} disabled={uploadingImage || saving} className="rounded-xl p-2 hover:bg-slate-500/10 disabled:opacity-50" style={mutedStyle}><Icon name="close" /></button></div>

//             <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
//               <Field label="Question type"><select value={editor.questionType} onChange={(event) => changeQuestionType(event.target.value as ExamQuestionTypeValue)} className={inputClass} style={inputStyle}><option value="MULTIPLE_CHOICE">Multiple choice</option><option value="TRUE_FALSE">True / False</option><option value="SHORT_ANSWER">Short answer (manual marking)</option><option value="ESSAY">Theory / Essay (manual marking)</option></select></Field>
//               <Field label="Marks for this question"><input required type="number" min="0.01" max={summary.remainingMarks + (editor.id ? Number(questions.find((item) => item.id === editor.id)?.marks ?? 0) : 0)} step="0.01" value={editor.marks} onChange={(event) => setEditor({ ...editor, marks: event.target.value })} className={inputClass} style={inputStyle} /><span className="mt-1 block text-xs font-normal" style={mutedStyle}>Maximum remaining allocation: {summary.remainingMarks}{editor.id ? ` + current question (${questions.find((item) => item.id === editor.id)?.marks ?? 0})` : ""}.</span></Field>
//               <Field label="Question text" className="sm:col-span-2"><textarea required minLength={3} maxLength={15000} rows={5} value={editor.questionText} onChange={(event) => setEditor({ ...editor, questionText: event.target.value })} placeholder="Write the question clearly. You can include instructions and line breaks." className={`${inputClass} resize-y`} style={inputStyle} /><span className="mt-1 block text-right text-xs font-normal" style={mutedStyle}>{editor.questionText.length}/15,000</span></Field>
//             </div>

//             {(editor.questionType === "MULTIPLE_CHOICE" || editor.questionType === "TRUE_FALSE") && <section className="mt-5 rounded-2xl border p-4" style={{ borderColor: "var(--color-border, #e2e8f0)", backgroundColor: "var(--color-surface-muted, var(--color-surface, #fff))" }}>
//               <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between"><div><h3 className="text-sm font-bold" style={textStyle}>Answer options</h3><p className="mt-1 text-xs" style={mutedStyle}>Select the correct answer. It will be used for automatic marking later.</p></div><span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">Auto-marked</span></div>
//               <div className="mt-4 space-y-2">{editor.options.map((option, index) => <div key={option.option} className="flex min-w-0 items-center gap-2"><input type="radio" name="correct-option" checked={editor.correctOption === option.option} onChange={() => setEditor({ ...editor, correctOption: option.option })} aria-label={`Mark option ${option.option} as correct`} className="h-4 w-4 shrink-0 accent-[var(--color-primary,#2563eb)]" /><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-500/10 text-xs font-bold" style={mutedStyle}>{option.option}</span><input required={editor.questionType === "TRUE_FALSE" || index < 2} value={option.text} onChange={(event) => setEditor({ ...editor, options: editor.options.map((item) => item.option === option.option ? { ...item, text: event.target.value } : item) })} readOnly={editor.questionType === "TRUE_FALSE"} placeholder={`Option ${option.option}`} className={inputClass.replace("mt-1.5", "mt-0")} style={inputStyle} /></div>)}</div>
//               {editor.questionType === "MULTIPLE_CHOICE" && editor.options.length < 5 && <button type="button" onClick={() => { const next = (["A", "B", "C", "D", "E"] as ExamQuestionOptionValue[]).find((letter) => !editor.options.some((item) => item.option === letter)); if (next) setEditor({ ...editor, options: [...editor.options, { option: next, text: "" }] }); }} className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-primary,#2563eb)] hover:underline"><Icon name="plus" size={14} /> Add option</button>}
//               {editor.questionType === "MULTIPLE_CHOICE" && editor.options.length > 2 && <p className="mt-2 text-[11px]" style={mutedStyle}>Select the radio button beside the correct answer. Empty optional options will not be saved.</p>}
//             </section>}

//             {(editor.questionType === "SHORT_ANSWER" || editor.questionType === "ESSAY") && <div className="mt-5 flex items-start gap-3 rounded-2xl border border-violet-500/20 bg-violet-500/5 p-4"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-600"><Icon name="edit" /></span><div><p className="text-sm font-semibold" style={textStyle}>Manual marking required</p><p className="mt-1 text-xs leading-5" style={mutedStyle}>Students will type their response. An authorised teacher or marker will award the marks in the marking stage.</p></div></div>}

//             <section className="mt-5 rounded-2xl border p-4" style={{ borderColor: "var(--color-border, #e2e8f0)" }}>
//               <div className="flex items-start gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft,#eff6ff)] text-[var(--color-primary,#2563eb)]"><Icon name="image" /></span><div><h3 className="text-sm font-bold" style={textStyle}>Attach an image <span className="font-normal" style={mutedStyle}>(optional)</span></h3><p className="mt-1 text-xs leading-5" style={mutedStyle}>Add a diagram, map, chart, passage image or illustration to support the question.</p></div></div>
//               {editor.imageUrl ? <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start"><img src={editor.imageUrl} alt={editor.imageAltText || "Question attachment preview"} className="max-h-52 w-full rounded-xl border object-contain sm:w-56" style={{ borderColor: "var(--color-border, #e2e8f0)" }} /><div className="min-w-0 flex-1"><Field label="Image description (accessibility)"><input value={editor.imageAltText} onChange={(event) => setEditor({ ...editor, imageAltText: event.target.value })} maxLength={200} placeholder="Describe the image briefly" className={inputClass} style={inputStyle} /></Field><button type="button" onClick={removeImage} disabled={uploadingImage} className={`${dangerButton} mt-3`}><Icon name="trash" size={14} /> Remove image</button><p className="mt-2 text-xs" style={mutedStyle}>{uploadingImage ? "Uploading image securely…" : editor.imageKey ? "Image uploaded and ready to save." : "Image preview only. Re-select the image to retry upload."}</p></div></div> : <button type="button" onClick={() => fileInputRef.current?.click()} onDragOver={(event) => { event.preventDefault(); setDragOver(true); }} onDragLeave={() => setDragOver(false)} onDrop={(event) => { event.preventDefault(); setDragOver(false); void selectImage(event.dataTransfer.files?.[0]); }} className={`mt-4 flex w-full flex-col items-center justify-center rounded-2xl border border-dashed px-4 py-8 text-center transition ${dragOver ? "border-[var(--color-primary,#2563eb)] bg-[var(--color-primary-soft,#eff6ff)]" : "hover:bg-slate-500/5"}`} style={{ borderColor: dragOver ? "var(--color-primary,#2563eb)" : "var(--color-border,#cbd5e1)" }}><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-primary-soft,#eff6ff)] text-[var(--color-primary,#2563eb)]"><Icon name="upload" size={20} /></span><span className="mt-3 text-sm font-semibold" style={textStyle}>Click to browse or drag an image here</span><span className="mt-1 text-xs" style={mutedStyle}>JPEG, PNG, WebP or GIF · Up to 5 MB</span></button>}
//               <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={handleFileChange} className="hidden" />
//             </section>

//             <Field label="Explanation / marking note" hint="Optional. This is for teachers and paper review; it is not shown as part of the student question." className="mt-5"><textarea rows={3} maxLength={5000} value={editor.explanation} onChange={(event) => setEditor({ ...editor, explanation: event.target.value })} placeholder="Add an explanation or marking note (optional)" className={`${inputClass} resize-y`} style={inputStyle} /></Field>

//             <div className="mt-6 flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end" style={{ borderColor: "var(--color-border, #e2e8f0)" }}><button type="button" onClick={closeEditor} disabled={uploadingImage || saving} className={secondaryButton} style={textStyle}>Cancel</button><button type="submit" disabled={saving || uploadingImage} className={primaryButton}>{uploadingImage ? "Uploading image…" : saving ? "Saving question…" : <><Icon name="check" size={16} /> {editor.id ? "Save question" : "Add question"}</>}</button></div>
//           </form>
//         </div>
//       )}

//       {deleteTarget && (
//         <div className="fixed inset-0 z-[90] flex items-end justify-center bg-slate-950/65 p-0 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={(event) => { if (event.target === event.currentTarget && !deleteMutation.isPending) setDeleteTarget(null); }}>
//           <section role="dialog" aria-modal="true" aria-labelledby="delete-question-title" className="w-full max-w-md rounded-t-3xl border p-5 shadow-2xl sm:rounded-3xl sm:p-6" style={surfaceStyle}>
//             <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600"><Icon name="trash" size={19} /></div>
//             <h2 id="delete-question-title" className="mt-4 text-lg font-bold" style={textStyle}>Remove question {deleteTarget.order}?</h2>
//             <p className="mt-2 text-sm leading-6" style={mutedStyle}>This question will be removed from the subject paper. This action cannot be undone from the interface.</p>
//             <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
//               <button type="button" onClick={() => setDeleteTarget(null)} disabled={deleteMutation.isPending} className={secondaryButton} style={textStyle}>Cancel</button>
//               <button type="button" onClick={() => void deleteSelectedQuestion()} disabled={deleteMutation.isPending} className={dangerButton}>{deleteMutation.isPending ? "Removing..." : "Remove question"}</button>
//             </div>
//           </section>
//         </div>
//       )}

//       {previewOpen && <PaperPreview questions={questions} subjectName={examSubject.classSubject.subject.name} examName={exam.name} totalMarks={summary.totalMarks} onClose={() => setPreviewOpen(false)} />}
//     </div>
//   );
// }

// function Metric({ label, value, icon }: { label: string; value: number | string; icon: IconName }) {
//   return <div className="min-w-0 rounded-2xl border p-3" style={{ borderColor: "var(--color-border, #e2e8f0)", backgroundColor: "var(--color-surface-muted, var(--color-surface, #fff))" }}><div className="flex items-center justify-between gap-2"><span className="text-[10px] font-medium" style={mutedStyle}>{label}</span><span className="text-[var(--color-primary,#2563eb)]"><Icon name={icon} size={15} /></span></div><p className="mt-2 truncate text-lg font-bold" style={textStyle}>{value}</p></div>;
// }

// function PaperPreview({ questions, subjectName, examName, totalMarks, onClose }: { questions: ExamQuestion[]; subjectName: string; examName: string; totalMarks: number; onClose: () => void }) {
//   const allocated = questions.reduce((sum, question) => sum + Number(question.marks), 0);
//   return <div className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-950/70 p-0 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
//     <div className="flex max-h-[96dvh] w-full max-w-4xl flex-col overflow-hidden rounded-t-3xl border shadow-2xl sm:rounded-3xl" style={surfaceStyle}>
//       <div className="flex items-center justify-between gap-3 border-b p-4 sm:p-5" style={{ borderColor: "var(--color-border, #e2e8f0)" }}><div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-primary,#2563eb)]">Paper preview</p><h2 className="mt-1 text-lg font-bold" style={textStyle}>{subjectName}</h2><p className="mt-0.5 text-xs" style={mutedStyle}>{examName}</p></div><button type="button" onClick={onClose} aria-label="Close preview" className="rounded-xl p-2 hover:bg-slate-500/10" style={mutedStyle}><Icon name="close" /></button></div>
//       <div className="overflow-y-auto p-4 sm:p-7">
//         <div className="mx-auto max-w-3xl">
//           <div className="border-b pb-4 text-center" style={{ borderColor: "var(--color-border, #e2e8f0)" }}><h3 className="text-xl font-bold" style={textStyle}>{subjectName}</h3><p className="mt-1 text-sm" style={mutedStyle}>{examName}</p><div className="mt-3 flex flex-wrap justify-center gap-4 text-xs" style={mutedStyle}><span>Questions: {questions.length}</span><span>Total marks: {totalMarks}</span><span>Marks allocated: {allocated}</span></div></div>
//           {questions.length === 0 ? <p className="py-12 text-center text-sm" style={mutedStyle}>No questions have been added to this paper yet.</p> : <div className="space-y-7 py-6">{questions.map((question) => <article key={question.id} className="break-inside-avoid"><div className="flex items-start justify-between gap-4"><p className="whitespace-pre-wrap break-words text-sm font-semibold leading-6" style={textStyle}><span className="mr-2" style={mutedStyle}>{question.order}.</span>{question.questionText}</p><span className="shrink-0 whitespace-nowrap text-xs font-semibold" style={mutedStyle}>({question.marks} marks)</span></div>{question.imageUrl && <img src={question.imageUrl} alt={question.imageAltText || `Illustration for question ${question.order}`} className="mt-3 max-h-64 max-w-full rounded-xl object-contain" />}{question.options.length > 0 && <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">{question.options.map((option) => <p key={option.id} className="flex gap-2 text-sm" style={textStyle}><span className="font-semibold" style={mutedStyle}>{option.option}.</span><span>{option.text}</span></p>)}</div>}</article>)}</div>}
//           <div className="border-t pt-4 text-center text-xs" style={{ borderColor: "var(--color-border, #e2e8f0)", ...mutedStyle }}>End of question paper</div>
//         </div>
//       </div>
//       <div className="flex justify-end border-t p-3 sm:p-4" style={{ borderColor: "var(--color-border, #e2e8f0)" }}><button type="button" onClick={onClose} className={primaryButton}>Close preview</button></div>
//     </div>
//   </div>;
// }
import { useMemo, useRef, useState } from "react";
import type { ChangeEvent, FormEvent, ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";
import { useExam } from "../hooks/exams.hooks";
import {
  useCreateExamQuestion,
  useDeleteExamQuestion,
  useExamQuestions,
  useUpdateExamQuestion,
} from "../hooks/exam-questions.hooks";
import { uploadExamQuestionImage } from "../api/exam-questions.api";
import type {
  ExamQuestion,
  ExamQuestionInput,
  ExamQuestionOptionInput,
  ExamQuestionOptionValue,
  ExamQuestionTypeValue,
} from "../types/exam-questions.types";

type IconName = "arrow" | "book" | "clock" | "layers" | "plus" | "edit" | "trash" | "image" | "eye" | "close" | "check" | "alert" | "upload" | "file" | "user" | "sparkle";

function Icon({ name, size = 18, className = "" }: { name: IconName; size?: number; className?: string }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, className, "aria-hidden": true as const };
  switch (name) {
    case "arrow": return <svg {...common}><path d="M19 12H5m7 7-7-7 7-7" /></svg>;
    case "book": return <svg {...common}><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22z" /><path d="M4 5.5V22M8 7h8M8 11h8" /></svg>;
    case "clock": return <svg {...common}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>;
    case "layers": return <svg {...common}><path d="m12 3 9 5-9 5-9-5 9-5zM3 12l9 5 9-5M3 16l9 5 9-5" /></svg>;
    case "plus": return <svg {...common}><path d="M12 5v14M5 12h14" /></svg>;
    case "edit": return <svg {...common}><path d="m16 4 4 4M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16z" /></svg>;
    case "trash": return <svg {...common}><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6" /></svg>;
    case "image": return <svg {...common}><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" /></svg>;
    case "eye": return <svg {...common}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg>;
    case "close": return <svg {...common}><path d="m18 6-12 12M6 6l12 12" /></svg>;
    case "check": return <svg {...common}><path d="m5 12 4 4L19 6" /></svg>;
    case "alert": return <svg {...common}><path d="M12 9v4m0 4h.01" /><path d="M10.3 3.9 2.8 17a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3l-7.5-13.1a2 2 0 0 0-3.4 0z" /></svg>;
    case "upload": return <svg {...common}><path d="M12 16V4m-4 4 4-4 4 4" /><path d="M4 16v4h16v-4" /></svg>;
    case "file": return <svg {...common}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h8" /></svg>;
    case "user": return <svg {...common}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>;
    case "sparkle": return <svg {...common}><path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z" /></svg>;
  }
}

const surfaceStyle = { backgroundColor: "var(--color-surface, #ffffff)", borderColor: "var(--color-border, #e2e8f0)" } as const;
const textStyle = { color: "var(--color-text, #0f172a)" } as const;
const mutedStyle = { color: "var(--color-text-muted, #64748b)" } as const;
const inputStyle = { backgroundColor: "var(--color-surface, #ffffff)", borderColor: "var(--color-border, #cbd5e1)", color: "var(--color-text, #0f172a)" } as const;
const inputClass = "mt-1.5 w-full min-w-0 rounded-xl border px-3.5 py-2.5 text-sm outline-none transition placeholder:text-[var(--color-text-muted,#64748b)] focus:border-[var(--color-primary,#2563eb)] focus:ring-4 focus:ring-[var(--color-primary-soft,#dbeafe)]";
const primaryButton = "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary,#2563eb)] px-4 py-2.5 text-sm font-semibold text-[var(--color-primary-foreground,#ffffff)] shadow-sm transition hover:brightness-95 focus:outline-none focus:ring-4 focus:ring-[var(--color-primary-soft,#dbeafe)] disabled:cursor-not-allowed disabled:opacity-50";
const secondaryButton = "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition hover:bg-slate-500/5 focus:outline-none focus:ring-4 focus:ring-[var(--color-primary-soft,#dbeafe)] disabled:cursor-not-allowed disabled:opacity-50";
const dangerButton = "inline-flex min-h-9 items-center justify-center gap-2 rounded-xl border border-rose-500/25 px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-500/5 disabled:opacity-50";

type EditorState = {
  id?: string;
  questionType: ExamQuestionTypeValue;
  questionText: string;
  marks: string;
  explanation: string;
  options: ExamQuestionOptionInput[];
  correctOption: ExamQuestionOptionValue | "";
  imageKey: string | null;
  imageFormat: "jpg" | "jpeg" | "png" | "webp" | "gif" | null;
  imageUrl: string | null;
  imageAltText: string;
};

function Field({ label, children, hint, className = "" }: { label: string; children: ReactNode; hint?: string; className?: string }) {
  return <label className={`block min-w-0 text-sm font-semibold ${className}`} style={textStyle}>{label}{children}{hint && <span className="mt-1 block text-xs font-normal" style={mutedStyle}>{hint}</span>}</label>;
}

function questionTypeLabel(type: ExamQuestionTypeValue) {
  if (type === "MULTIPLE_CHOICE") return "Multiple choice";
  if (type === "TRUE_FALSE") return "True / False";
  if (type === "SHORT_ANSWER") return "Short answer";
  return "Theory / Essay";
}

function blankEditor(): EditorState {
  return {
    questionType: "MULTIPLE_CHOICE",
    questionText: "",
    marks: "1",
    explanation: "",
    options: [
      { option: "A", text: "" },
      { option: "B", text: "" },
      { option: "C", text: "" },
      { option: "D", text: "" },
    ],
    correctOption: "A",
    imageKey: null,
    imageFormat: null,
    imageUrl: null,
    imageAltText: "",
  };
}

function editorFromQuestion(question: ExamQuestion): EditorState {
  return {
    id: question.id,
    questionType: question.questionType,
    questionText: question.questionText,
    marks: String(question.marks),
    explanation: question.explanation ?? "",
    options: question.options.map(({ option, text }) => ({ option, text })),
    correctOption: question.correctOption ?? "",
    imageKey: question.imageKey,
    imageFormat: question.imageFormat,
    imageUrl: question.imageUrl,
    imageAltText: question.imageAltText ?? "",
  };
}

export default function ExamSubjectQuestionsPage() {
  const { examId = "", examSubjectId = "" } = useParams();
  const examQuery = useExam(examId);
  const questionsQuery = useExamQuestions(examId, examSubjectId);
  const createMutation = useCreateExamQuestion(examId, examSubjectId);
  const updateMutation = useUpdateExamQuestion(examId, examSubjectId);
  const deleteMutation = useDeleteExamQuestion(examId, examSubjectId);
  const [editor, setEditor] = useState<EditorState | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ExamQuestion | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const exam = examQuery.data;
  const examSubject = exam?.examSubjects.find((item) => item.id === examSubjectId);
  const questions = questionsQuery.data?.items ?? [];
  const summary = questionsQuery.data?.summary;
  const canEditQuestions = Boolean(
    examSubject &&
    (examSubject.publicationStatus ?? (exam?.publicationStatus === "PUBLISHED" ? "PUBLISHED" : exam?.publicationStatus === "WITHDRAWN" ? "WITHDRAWN" : "UNPUBLISHED")) === "UNPUBLISHED" &&
    examSubject._count.attempts === 0 &&
    examSubject._count.resultItems === 0 &&
    exam?.status !== "CANCELLED" &&
    exam?.status !== "CLOSED"
  );
  const saving = createMutation.isPending || updateMutation.isPending;

  const typeCounts = useMemo(() => ({
    objective: questions.filter((item) => item.questionType === "MULTIPLE_CHOICE" || item.questionType === "TRUE_FALSE").length,
    theory: questions.filter((item) => item.questionType === "SHORT_ANSWER" || item.questionType === "ESSAY").length,
    withImages: questions.filter((item) => Boolean(item.imageKey)).length,
  }), [questions]);

  function openNewQuestion() {
    setEditor(blankEditor());
  }

  function openEditQuestion(question: ExamQuestion) {
    setEditor(editorFromQuestion(question));
  }

  function closeEditor() {
    if (editor?.imageUrl?.startsWith("blob:")) URL.revokeObjectURL(editor.imageUrl);
    setEditor(null);
    setUploadingImage(false);
  }

  function changeQuestionType(nextType: ExamQuestionTypeValue) {
    if (!editor) return;
    if (nextType === "TRUE_FALSE") {
      setEditor({ ...editor, questionType: nextType, options: [{ option: "A", text: "True" }, { option: "B", text: "False" }], correctOption: "A" });
    } else if (nextType === "SHORT_ANSWER" || nextType === "ESSAY") {
      setEditor({ ...editor, questionType: nextType, options: [], correctOption: "" });
    } else {
      const wasTrueFalse = editor.questionType === "TRUE_FALSE";
      setEditor({
        ...editor,
        questionType: nextType,
        options: wasTrueFalse || editor.options.length === 0 ? [
          { option: "A", text: "" }, { option: "B", text: "" }, { option: "C", text: "" }, { option: "D", text: "" },
        ] : editor.options,
        correctOption: wasTrueFalse ? "A" : (editor.correctOption || "A"),
      });
    }
  }

  async function selectImage(file?: File) {
    if (!file || !editor) return;
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowed.includes(file.type)) {
      toast.error("Choose a JPEG, PNG, WebP or GIF image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Images must be 5 MB or smaller.");
      return;
    }

    const localPreview = URL.createObjectURL(file);
    if (editor.imageUrl?.startsWith("blob:")) URL.revokeObjectURL(editor.imageUrl);
    setEditor((current) => current ? { ...current, imageUrl: localPreview, imageKey: null, imageFormat: null, imageAltText: current.imageAltText || file.name.replace(/\.[^.]+$/, "") } : current);
    setUploadingImage(true);
    try {
      const uploaded = await uploadExamQuestionImage(examId, examSubjectId, file);
      URL.revokeObjectURL(localPreview);
      setEditor((current) => current ? { ...current, imageKey: uploaded.imageKey, imageFormat: uploaded.imageFormat, imageUrl: uploaded.imageUrl } : current);
      toast.success("Question image uploaded.");
    } catch (error) {
      setEditor((current) => current ? { ...current, imageKey: null, imageFormat: null, imageUrl: localPreview } : current);
      toast.error(error instanceof Error ? error.message : "Unable to upload image.");
    } finally {
      setUploadingImage(false);
    }
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    void selectImage(event.target.files?.[0]);
    event.target.value = "";
  }

  function removeImage() {
    if (!editor) return;
    if (editor.imageUrl?.startsWith("blob:")) URL.revokeObjectURL(editor.imageUrl);
    setEditor({ ...editor, imageKey: null, imageFormat: null, imageUrl: null, imageAltText: "" });
  }

  async function saveQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editor) return;
    if (uploadingImage) {
      toast.info("Wait for the image upload to finish.");
      return;
    }

    const cleanOptions = editor.options
      .filter((option) => option.text.trim())
      .map((option) => ({ ...option, text: option.text.trim() }));
    const payload: ExamQuestionInput = {
      questionType: editor.questionType,
      questionText: editor.questionText.trim(),
      marks: Number(editor.marks),
      explanation: editor.explanation.trim() || null,
      options: editor.questionType === "MULTIPLE_CHOICE" || editor.questionType === "TRUE_FALSE" ? cleanOptions : [],
      correctOption: editor.questionType === "MULTIPLE_CHOICE" || editor.questionType === "TRUE_FALSE" ? editor.correctOption || null : null,
      imageKey: editor.imageKey,
      imageFormat: editor.imageKey ? editor.imageFormat : null,
      imageAltText: editor.imageKey ? editor.imageAltText.trim() || null : null,
    };

    if (editor.imageUrl && !editor.imageKey) {
      toast.error("The image has not finished uploading. Remove it or upload it again before saving.");
      return;
    }
    if (!payload.questionText || payload.questionText.length < 3) {
      toast.error("Enter a question with at least 3 characters.");
      return;
    }
    if (!Number.isFinite(payload.marks) || payload.marks <= 0) {
      toast.error("Enter a valid mark greater than zero.");
      return;
    }
    if (payload.questionType === "MULTIPLE_CHOICE" && (cleanOptions.length < 2 || !payload.correctOption || !cleanOptions.some((item) => item.option === payload.correctOption))) {
      toast.error("Add at least two options and select the correct answer.");
      return;
    }

    try {
      if (editor.id) await updateMutation.mutateAsync({ questionId: editor.id, input: payload });
      else await createMutation.mutateAsync(payload);
      closeEditor();
    } catch {
      // The mutation hook reports the server error. Keep the editor open for correction.
    }
  }

  function confirmDelete(question: ExamQuestion) {
    setDeleteTarget(question);
  }

  async function deleteSelectedQuestion() {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      setDeleteTarget(null);
    } catch {
      // The mutation hook reports the server error; keep the dialog open.
    }
  }

  if (examQuery.isLoading || questionsQuery.isLoading) {
    return <div className="mx-auto w-full max-w-[1440px] space-y-4 px-4 py-7"><div className="h-7 w-48 animate-pulse rounded-lg bg-slate-500/10" /><div className="h-32 animate-pulse rounded-2xl bg-slate-500/10" /><div className="h-64 animate-pulse rounded-2xl bg-slate-500/10" /></div>;
  }

  if (examQuery.isError || questionsQuery.isError || !exam || !examSubject || !summary) {
    return <div className="mx-auto max-w-4xl px-4 py-12"><div className="rounded-2xl border p-6 text-center" style={surfaceStyle}><span className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600"><Icon name="alert" /></span><h2 className="mt-3 font-semibold" style={textStyle}>Unable to load this examination paper</h2><p className="mt-1 text-sm" style={mutedStyle}>The paper may have been removed or you may not have permission to view it.</p><Link to={`/academic/examinations/${examId}`} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-primary,#2563eb)]"><Icon name="arrow" size={16} /> Back to examination</Link></div></div>;
  }

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-6 px-3 py-5 sm:px-6 sm:py-7 xl:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to={`/academic/examinations/${examId}`} className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-primary,#2563eb)] hover:underline"><Icon name="arrow" size={16} /> Back to examination</Link>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => setPreviewOpen(true)} className={secondaryButton} style={{ ...surfaceStyle, ...textStyle }}><Icon name="eye" size={16} /> Preview paper</button>
          {canEditQuestions && <button type="button" onClick={openNewQuestion} className={primaryButton}><Icon name="plus" size={16} /> Add question</button>}
        </div>
      </div>

      <header className="rounded-3xl border p-5 shadow-sm sm:p-7" style={surfaceStyle}>
        <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--color-primary,#2563eb)]">Question & paper management</p>
            <h1 className="mt-2 break-words text-2xl font-bold tracking-tight sm:text-3xl" style={textStyle}>{examSubject.classSubject.subject.name}</h1>
            <p className="mt-2 text-sm" style={mutedStyle}>{exam.name} · {exam.academicClass?.name ?? "Class"}{examSubject.section ? ` · ${examSubject.section.name}` : " · All sections"} · {exam.academicSession.name}{exam.term ? ` · ${exam.term.name}` : ""}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs" style={mutedStyle}>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-500/10 px-2.5 py-1.5"><Icon name="user" size={13} />{examSubject.classSubject.teacher ? `${examSubject.classSubject.teacher.firstName} ${examSubject.classSubject.teacher.lastName}` : "Teacher not assigned"}</span>
              <span className={`rounded-full px-2.5 py-1.5 font-semibold ${canEditQuestions ? "bg-amber-500/10 text-amber-700 dark:text-amber-300" : "bg-slate-500/10"}`}>{exam.status}</span>
              <span className="rounded-full bg-indigo-500/10 px-2.5 py-1.5 font-semibold text-indigo-700 dark:text-indigo-300">{examSubject.shuffleQuestions ? "Random order per student" : "Fixed question order"}</span>
            </div>
          </div>
          <div className="grid w-full grid-cols-2 gap-2 sm:grid-cols-4 xl:max-w-2xl">
            <Metric label="Questions" value={summary.questionCount} icon="file" />
            <Metric label="Paper marks" value={summary.totalMarks} icon="book" />
            <Metric label="Allocated" value={summary.allocatedMarks} icon="layers" />
            <Metric label="Remaining" value={summary.remainingMarks} icon="clock" />
          </div>
        </div>
        <div className="mt-5 flex flex-wrap gap-2 border-t pt-4 text-xs" style={{ borderColor: "var(--color-border, #e2e8f0)", ...mutedStyle }}>
          <span className="rounded-lg bg-emerald-500/10 px-2.5 py-1.5 text-emerald-700 dark:text-emerald-300">{typeCounts.objective} objective</span>
          <span className="rounded-lg bg-violet-500/10 px-2.5 py-1.5 text-violet-700 dark:text-violet-300">{typeCounts.theory} theory</span>
          <span className="rounded-lg bg-slate-500/10 px-2.5 py-1.5">{typeCounts.withImages} with images</span>
          {summary.remainingMarks === 0 && summary.questionCount > 0
            ? <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/10 px-2.5 py-1.5 text-emerald-700 dark:text-emerald-300"><Icon name="check" size={13} /> Marks fully allocated</span>
            : <span className="rounded-lg bg-amber-500/10 px-2.5 py-1.5 text-amber-700 dark:text-amber-300">{summary.remainingMarks} marks available</span>}
        </div>
      </header>

      {!canEditQuestions && <div className="flex items-start gap-3 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm text-amber-700 dark:text-amber-300"><Icon name="alert" className="mt-0.5 shrink-0" /><p>This individual paper is published or has student attempts/results. Its questions are locked. Other unpublished subject papers remain editable independently.</p></div>}

      <section className="overflow-hidden rounded-2xl border shadow-sm" style={surfaceStyle}>
        <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5" style={{ borderColor: "var(--color-border, #e2e8f0)" }}>
          <div><div className="flex items-center gap-2"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-primary-soft,#eff6ff)] text-[var(--color-primary,#2563eb)]"><Icon name="file" /></span><h2 className="text-base font-bold" style={textStyle}>Question paper</h2></div><p className="mt-1 text-sm" style={mutedStyle}>Build objective, theory or mixed papers. The authored order is retained here; student attempts can receive an independent randomized sequence when enabled in Paper settings.</p></div>
          <span className="text-xs" style={mutedStyle}>Images: JPEG, PNG, WebP or GIF · Max 5 MB each</span>
        </div>

        {questions.length === 0 ? (
          <div className="px-5 py-14 text-center sm:py-16"><span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--color-primary-soft,#eff6ff)] text-[var(--color-primary,#2563eb)]"><Icon name="file" size={24} /></span><h3 className="mt-4 text-base font-bold" style={textStyle}>Your question paper is empty</h3><p className="mx-auto mt-1 max-w-md text-sm leading-6" style={mutedStyle}>Start adding questions to this subject. You can include diagrams or pictures, choose correct objective answers and set marks for theory questions.</p>{canEditQuestions && <button type="button" onClick={openNewQuestion} className={`${primaryButton} mt-5`}><Icon name="plus" size={16} /> Add your first question</button>}</div>
        ) : (
          <div className="space-y-3 p-3 sm:p-5">
            {questions.map((question) => (
              <article key={question.id} className="rounded-2xl border p-4 sm:p-5" style={{ borderColor: "var(--color-border, #e2e8f0)", backgroundColor: "var(--color-surface-muted, var(--color-surface, #fff))" }}>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex min-w-0 gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft,#eff6ff)] text-sm font-bold text-[var(--color-primary,#2563eb)]">{question.order}</span>
                    <div className="min-w-0 flex-1">
                      <div className="mb-2 flex flex-wrap items-center gap-2"><span className="rounded-full bg-blue-500/10 px-2.5 py-1 text-[10px] font-bold text-blue-700 dark:text-blue-300">{questionTypeLabel(question.questionType)}</span><span className="rounded-full bg-slate-500/10 px-2.5 py-1 text-[10px] font-semibold" style={mutedStyle}>{Number(question.marks)} {Number(question.marks) === 1 ? "mark" : "marks"}</span>{question.imageKey && <span className="inline-flex items-center gap-1 rounded-full bg-violet-500/10 px-2.5 py-1 text-[10px] font-semibold text-violet-700 dark:text-violet-300"><Icon name="image" size={12} /> Image attached</span>}</div>
                      <p className="whitespace-pre-wrap break-words text-sm font-semibold leading-6" style={textStyle}>{question.questionText}</p>
                      {question.imageUrl && <img src={question.imageUrl} alt={question.imageAltText || `Illustration for question ${question.order}`} className="mt-3 max-h-64 max-w-full rounded-xl border object-contain" style={{ borderColor: "var(--color-border, #e2e8f0)" }} />}
                      {question.options.length > 0 && <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">{question.options.map((option) => <div key={option.id} className={`flex min-w-0 items-start gap-2 rounded-xl border px-3 py-2 text-sm ${option.option === question.correctOption ? "border-emerald-500/30 bg-emerald-500/5" : "border-[var(--color-border,#e2e8f0)]"}`}><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-slate-500/10 text-xs font-bold" style={mutedStyle}>{option.option}</span><span className="min-w-0 break-words" style={textStyle}>{option.text}</span>{option.option === question.correctOption && <span className="ml-auto shrink-0 text-emerald-600"><Icon name="check" size={15} /></span>}</div>)}</div>}
                      {question.explanation && <p className="mt-3 text-xs leading-5" style={mutedStyle}>Explanation: {question.explanation}</p>}
                    </div>
                  </div>
                  {canEditQuestions && <div className="flex shrink-0 items-center gap-2 pl-12 sm:pl-0"><button type="button" onClick={() => openEditQuestion(question)} className={`${secondaryButton} min-h-9 px-3 py-2 text-xs`} style={textStyle}><Icon name="edit" size={14} /> Edit</button><button type="button" onClick={() => confirmDelete(question)} disabled={deleteMutation.isPending} className={dangerButton}><Icon name="trash" size={14} /> Remove</button></div>}
                </div>
              </article>
            ))}
          </div>
        )}
        <div className="flex flex-col gap-2 border-t px-4 py-3 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-5" style={{ borderColor: "var(--color-border, #e2e8f0)", ...mutedStyle }}>
          <span>{summary.questionCount} questions · {summary.allocatedMarks} of {summary.totalMarks} marks allocated</span>
          {canEditQuestions && summary.allocatedMarks < summary.totalMarks && <button type="button" onClick={openNewQuestion} className="inline-flex items-center gap-1.5 self-start font-semibold text-[var(--color-primary,#2563eb)] hover:underline"><Icon name="plus" size={14} /> Add another question</button>}
        </div>
      </section>

      {editor && (
        <div className="fixed inset-0 z-[90] flex items-end justify-center bg-slate-950/65 p-0 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={(event) => { if (event.target === event.currentTarget && !uploadingImage && !saving) closeEditor(); }}>
          <form onSubmit={saveQuestion} className="max-h-[96dvh] w-full max-w-3xl overflow-y-auto rounded-t-3xl border p-4 shadow-2xl sm:rounded-3xl sm:p-6" style={surfaceStyle}>
            <div className="sticky top-0 z-10 -mx-4 -mt-4 flex items-start justify-between gap-3 border-b p-4 sm:-mx-6 sm:-mt-6 sm:p-6" style={{ ...surfaceStyle, borderBottomColor: "var(--color-border, #e2e8f0)" }}><div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-primary,#2563eb)]">Question editor</p><h2 className="mt-1 text-xl font-bold" style={textStyle}>{editor.id ? "Edit question" : "Add question"}</h2><p className="mt-1 text-xs" style={mutedStyle}>Paper: {examSubject.classSubject.subject.name} · {summary.remainingMarks} marks currently available</p></div><button type="button" aria-label="Close question editor" onClick={closeEditor} disabled={uploadingImage || saving} className="rounded-xl p-2 hover:bg-slate-500/10 disabled:opacity-50" style={mutedStyle}><Icon name="close" /></button></div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Question type"><select value={editor.questionType} onChange={(event) => changeQuestionType(event.target.value as ExamQuestionTypeValue)} className={inputClass} style={inputStyle}><option value="MULTIPLE_CHOICE">Multiple choice</option><option value="TRUE_FALSE">True / False</option><option value="SHORT_ANSWER">Short answer (manual marking)</option><option value="ESSAY">Theory / Essay (manual marking)</option></select></Field>
              <Field label="Marks for this question"><input required type="number" min="0.01" max={summary.remainingMarks + (editor.id ? Number(questions.find((item) => item.id === editor.id)?.marks ?? 0) : 0)} step="0.01" value={editor.marks} onChange={(event) => setEditor({ ...editor, marks: event.target.value })} className={inputClass} style={inputStyle} /><span className="mt-1 block text-xs font-normal" style={mutedStyle}>Maximum remaining allocation: {summary.remainingMarks}{editor.id ? ` + current question (${questions.find((item) => item.id === editor.id)?.marks ?? 0})` : ""}.</span></Field>
              <Field label="Question text" className="sm:col-span-2"><textarea required minLength={3} maxLength={15000} rows={5} value={editor.questionText} onChange={(event) => setEditor({ ...editor, questionText: event.target.value })} placeholder="Write the question clearly. You can include instructions and line breaks." className={`${inputClass} resize-y`} style={inputStyle} /><span className="mt-1 block text-right text-xs font-normal" style={mutedStyle}>{editor.questionText.length}/15,000</span></Field>
            </div>

            {(editor.questionType === "MULTIPLE_CHOICE" || editor.questionType === "TRUE_FALSE") && <section className="mt-5 rounded-2xl border p-4" style={{ borderColor: "var(--color-border, #e2e8f0)", backgroundColor: "var(--color-surface-muted, var(--color-surface, #fff))" }}>
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between"><div><h3 className="text-sm font-bold" style={textStyle}>Answer options</h3><p className="mt-1 text-xs" style={mutedStyle}>Select the correct answer. It will be used for automatic marking later.</p></div><span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">Auto-marked</span></div>
              <div className="mt-4 space-y-2">{editor.options.map((option, index) => <div key={option.option} className="flex min-w-0 items-center gap-2"><input type="radio" name="correct-option" checked={editor.correctOption === option.option} onChange={() => setEditor({ ...editor, correctOption: option.option })} aria-label={`Mark option ${option.option} as correct`} className="h-4 w-4 shrink-0 accent-[var(--color-primary,#2563eb)]" /><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-500/10 text-xs font-bold" style={mutedStyle}>{option.option}</span><input required={editor.questionType === "TRUE_FALSE" || index < 2} value={option.text} onChange={(event) => setEditor({ ...editor, options: editor.options.map((item) => item.option === option.option ? { ...item, text: event.target.value } : item) })} readOnly={editor.questionType === "TRUE_FALSE"} placeholder={`Option ${option.option}`} className={inputClass.replace("mt-1.5", "mt-0")} style={inputStyle} /></div>)}</div>
              {editor.questionType === "MULTIPLE_CHOICE" && editor.options.length < 5 && <button type="button" onClick={() => { const next = (["A", "B", "C", "D", "E"] as ExamQuestionOptionValue[]).find((letter) => !editor.options.some((item) => item.option === letter)); if (next) setEditor({ ...editor, options: [...editor.options, { option: next, text: "" }] }); }} className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-primary,#2563eb)] hover:underline"><Icon name="plus" size={14} /> Add option</button>}
              {editor.questionType === "MULTIPLE_CHOICE" && editor.options.length > 2 && <p className="mt-2 text-[11px]" style={mutedStyle}>Select the radio button beside the correct answer. Empty optional options will not be saved.</p>}
            </section>}

            {(editor.questionType === "SHORT_ANSWER" || editor.questionType === "ESSAY") && <div className="mt-5 flex items-start gap-3 rounded-2xl border border-violet-500/20 bg-violet-500/5 p-4"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-600"><Icon name="edit" /></span><div><p className="text-sm font-semibold" style={textStyle}>Manual marking required</p><p className="mt-1 text-xs leading-5" style={mutedStyle}>Students will type their response. An authorised teacher or marker will award the marks in the marking stage.</p></div></div>}

            <section className="mt-5 rounded-2xl border p-4" style={{ borderColor: "var(--color-border, #e2e8f0)" }}>
              <div className="flex items-start gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft,#eff6ff)] text-[var(--color-primary,#2563eb)]"><Icon name="image" /></span><div><h3 className="text-sm font-bold" style={textStyle}>Attach an image <span className="font-normal" style={mutedStyle}>(optional)</span></h3><p className="mt-1 text-xs leading-5" style={mutedStyle}>Add a diagram, map, chart, passage image or illustration to support the question.</p></div></div>
              {editor.imageUrl ? <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start"><img src={editor.imageUrl} alt={editor.imageAltText || "Question attachment preview"} className="max-h-52 w-full rounded-xl border object-contain sm:w-56" style={{ borderColor: "var(--color-border, #e2e8f0)" }} /><div className="min-w-0 flex-1"><Field label="Image description (accessibility)"><input value={editor.imageAltText} onChange={(event) => setEditor({ ...editor, imageAltText: event.target.value })} maxLength={200} placeholder="Describe the image briefly" className={inputClass} style={inputStyle} /></Field><button type="button" onClick={removeImage} disabled={uploadingImage} className={`${dangerButton} mt-3`}><Icon name="trash" size={14} /> Remove image</button><p className="mt-2 text-xs" style={mutedStyle}>{uploadingImage ? "Uploading image securely…" : editor.imageKey ? "Image uploaded and ready to save." : "Image preview only. Re-select the image to retry upload."}</p></div></div> : <button type="button" onClick={() => fileInputRef.current?.click()} onDragOver={(event) => { event.preventDefault(); setDragOver(true); }} onDragLeave={() => setDragOver(false)} onDrop={(event) => { event.preventDefault(); setDragOver(false); void selectImage(event.dataTransfer.files?.[0]); }} className={`mt-4 flex w-full flex-col items-center justify-center rounded-2xl border border-dashed px-4 py-8 text-center transition ${dragOver ? "border-[var(--color-primary,#2563eb)] bg-[var(--color-primary-soft,#eff6ff)]" : "hover:bg-slate-500/5"}`} style={{ borderColor: dragOver ? "var(--color-primary,#2563eb)" : "var(--color-border,#cbd5e1)" }}><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-primary-soft,#eff6ff)] text-[var(--color-primary,#2563eb)]"><Icon name="upload" size={20} /></span><span className="mt-3 text-sm font-semibold" style={textStyle}>Click to browse or drag an image here</span><span className="mt-1 text-xs" style={mutedStyle}>JPEG, PNG, WebP or GIF · Up to 5 MB</span></button>}
              <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={handleFileChange} className="hidden" />
            </section>

            <Field label="Explanation / marking note" hint="Optional. This is for teachers and paper review; it is not shown as part of the student question." className="mt-5"><textarea rows={3} maxLength={5000} value={editor.explanation} onChange={(event) => setEditor({ ...editor, explanation: event.target.value })} placeholder="Add an explanation or marking note (optional)" className={`${inputClass} resize-y`} style={inputStyle} /></Field>

            <div className="mt-6 flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end" style={{ borderColor: "var(--color-border, #e2e8f0)" }}><button type="button" onClick={closeEditor} disabled={uploadingImage || saving} className={secondaryButton} style={textStyle}>Cancel</button><button type="submit" disabled={saving || uploadingImage} className={primaryButton}>{uploadingImage ? "Uploading image…" : saving ? "Saving question…" : <><Icon name="check" size={16} /> {editor.id ? "Save question" : "Add question"}</>}</button></div>
          </form>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-[90] flex items-end justify-center bg-slate-950/65 p-0 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={(event) => { if (event.target === event.currentTarget && !deleteMutation.isPending) setDeleteTarget(null); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="delete-question-title" className="w-full max-w-md rounded-t-3xl border p-5 shadow-2xl sm:rounded-3xl sm:p-6" style={surfaceStyle}>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600"><Icon name="trash" size={19} /></div>
            <h2 id="delete-question-title" className="mt-4 text-lg font-bold" style={textStyle}>Remove question {deleteTarget.order}?</h2>
            <p className="mt-2 text-sm leading-6" style={mutedStyle}>This question will be removed from the subject paper. This action cannot be undone from the interface.</p>
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button type="button" onClick={() => setDeleteTarget(null)} disabled={deleteMutation.isPending} className={secondaryButton} style={textStyle}>Cancel</button>
              <button type="button" onClick={() => void deleteSelectedQuestion()} disabled={deleteMutation.isPending} className={dangerButton}>{deleteMutation.isPending ? "Removing..." : "Remove question"}</button>
            </div>
          </section>
        </div>
      )}

      {previewOpen && <PaperPreview questions={questions} subjectName={examSubject.classSubject.subject.name} examName={exam.name} totalMarks={summary.totalMarks} onClose={() => setPreviewOpen(false)} />}
    </div>
  );
}

function Metric({ label, value, icon }: { label: string; value: number | string; icon: IconName }) {
  return <div className="min-w-0 rounded-2xl border p-3" style={{ borderColor: "var(--color-border, #e2e8f0)", backgroundColor: "var(--color-surface-muted, var(--color-surface, #fff))" }}><div className="flex items-center justify-between gap-2"><span className="text-[10px] font-medium" style={mutedStyle}>{label}</span><span className="text-[var(--color-primary,#2563eb)]"><Icon name={icon} size={15} /></span></div><p className="mt-2 truncate text-lg font-bold" style={textStyle}>{value}</p></div>;
}

function PaperPreview({ questions, subjectName, examName, totalMarks, onClose }: { questions: ExamQuestion[]; subjectName: string; examName: string; totalMarks: number; onClose: () => void }) {
  const allocated = questions.reduce((sum, question) => sum + Number(question.marks), 0);
  return <div className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-950/70 p-0 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="flex max-h-[96dvh] w-full max-w-4xl flex-col overflow-hidden rounded-t-3xl border shadow-2xl sm:rounded-3xl" style={surfaceStyle}>
      <div className="flex items-center justify-between gap-3 border-b p-4 sm:p-5" style={{ borderColor: "var(--color-border, #e2e8f0)" }}><div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-primary,#2563eb)]">Paper preview</p><h2 className="mt-1 text-lg font-bold" style={textStyle}>{subjectName}</h2><p className="mt-0.5 text-xs" style={mutedStyle}>{examName}</p></div><button type="button" onClick={onClose} aria-label="Close preview" className="rounded-xl p-2 hover:bg-slate-500/10" style={mutedStyle}><Icon name="close" /></button></div>
      <div className="overflow-y-auto p-4 sm:p-7">
        <div className="mx-auto max-w-3xl">
          <div className="border-b pb-4 text-center" style={{ borderColor: "var(--color-border, #e2e8f0)" }}><h3 className="text-xl font-bold" style={textStyle}>{subjectName}</h3><p className="mt-1 text-sm" style={mutedStyle}>{examName}</p><div className="mt-3 flex flex-wrap justify-center gap-4 text-xs" style={mutedStyle}><span>Questions: {questions.length}</span><span>Total marks: {totalMarks}</span><span>Marks allocated: {allocated}</span></div></div>
          {questions.length === 0 ? <p className="py-12 text-center text-sm" style={mutedStyle}>No questions have been added to this paper yet.</p> : <div className="space-y-7 py-6">{questions.map((question) => <article key={question.id} className="break-inside-avoid"><div className="flex items-start justify-between gap-4"><p className="whitespace-pre-wrap break-words text-sm font-semibold leading-6" style={textStyle}><span className="mr-2" style={mutedStyle}>{question.order}.</span>{question.questionText}</p><span className="shrink-0 whitespace-nowrap text-xs font-semibold" style={mutedStyle}>({question.marks} marks)</span></div>{question.imageUrl && <img src={question.imageUrl} alt={question.imageAltText || `Illustration for question ${question.order}`} className="mt-3 max-h-64 max-w-full rounded-xl object-contain" />}{question.options.length > 0 && <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">{question.options.map((option) => <p key={option.id} className="flex gap-2 text-sm" style={textStyle}><span className="font-semibold" style={mutedStyle}>{option.option}.</span><span>{option.text}</span></p>)}</div>}</article>)}</div>}
          <div className="border-t pt-4 text-center text-xs" style={{ borderColor: "var(--color-border, #e2e8f0)", ...mutedStyle }}>End of question paper</div>
        </div>
      </div>
      <div className="flex justify-end border-t p-3 sm:p-4" style={{ borderColor: "var(--color-border, #e2e8f0)" }}><button type="button" onClick={onClose} className={primaryButton}>Close preview</button></div>
    </div>
  </div>;
}
