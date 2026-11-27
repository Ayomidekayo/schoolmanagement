import type { Request, Response, NextFunction } from "express";
import {
  createExamQuestionSchema,
  examQuestionItemParamsSchema,
  examQuestionParamsSchema,
  questionImageUploadSchema,
  updateExamQuestionSchema,
} from "./exam-questions.schema.js";
import * as service from "./exam-questions.service.js";

function authenticationRequired(res: Response) {
  return res.status(401).json({ success: false, message: "Authentication required." });
}

export async function listExamQuestionsController(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.auth) return authenticationRequired(res);
    const params = examQuestionParamsSchema.safeParse(req.params);
    if (!params.success) return res.status(400).json({ success: false, message: "Invalid examination subject parameters.", errors: params.error.flatten() });
    const data = await service.listExamQuestions(req.auth.schoolId, req.auth.userId, params.data.examId, params.data.examSubjectId);
    return res.status(200).json({ success: true, message: "Examination questions retrieved successfully.", data });
  } catch (error) { next(error); }
}

export async function createExamQuestionController(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.auth) return authenticationRequired(res);
    const params = examQuestionParamsSchema.safeParse(req.params);
    if (!params.success) return res.status(400).json({ success: false, message: "Invalid examination subject parameters.", errors: params.error.flatten() });
    const body = createExamQuestionSchema.safeParse(req.body);
    if (!body.success) return res.status(400).json({ success: false, message: "Invalid question details.", errors: body.error.flatten() });
    const data = await service.createExamQuestion(req.auth.schoolId, req.auth.userId, params.data.examId, params.data.examSubjectId, body.data);
    return res.status(201).json({ success: true, message: "Question added successfully.", data });
  } catch (error) { next(error); }
}

export async function updateExamQuestionController(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.auth) return authenticationRequired(res);
    const params = examQuestionItemParamsSchema.safeParse(req.params);
    if (!params.success) return res.status(400).json({ success: false, message: "Invalid question parameters.", errors: params.error.flatten() });
    const body = updateExamQuestionSchema.safeParse(req.body);
    if (!body.success) return res.status(400).json({ success: false, message: "Invalid question update.", errors: body.error.flatten() });
    const data = await service.updateExamQuestion(req.auth.schoolId, req.auth.userId, params.data.examId, params.data.examSubjectId, params.data.questionId, body.data);
    return res.status(200).json({ success: true, message: "Question updated successfully.", data });
  } catch (error) { next(error); }
}

export async function deleteExamQuestionController(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.auth) return authenticationRequired(res);
    const params = examQuestionItemParamsSchema.safeParse(req.params);
    if (!params.success) return res.status(400).json({ success: false, message: "Invalid question parameters.", errors: params.error.flatten() });
    const data = await service.deleteExamQuestion(req.auth.schoolId, req.auth.userId, params.data.examId, params.data.examSubjectId, params.data.questionId);
    return res.status(200).json({ success: true, message: "Question removed successfully.", data });
  } catch (error) { next(error); }
}

export async function createQuestionImageUploadController(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.auth) return authenticationRequired(res);
    const params = examQuestionParamsSchema.safeParse(req.params);
    if (!params.success) return res.status(400).json({ success: false, message: "Invalid examination subject parameters.", errors: params.error.flatten() });
    const body = questionImageUploadSchema.safeParse(req.body);
    if (!body.success) return res.status(400).json({ success: false, message: "Invalid image upload details.", errors: body.error.flatten() });
    const data = await service.createImageUpload(req.auth.schoolId, req.auth.userId, params.data.examId, params.data.examSubjectId, body.data);
    return res.status(200).json({ success: true, message: "Secure image upload URL created.", data });
  } catch (error) { next(error); }
}
