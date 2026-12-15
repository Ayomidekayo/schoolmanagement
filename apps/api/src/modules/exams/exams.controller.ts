// import type { Request, Response, NextFunction } from "express";
// import {
//   assignExamSubjectSchema,
//   createExamSchema,
//   examIdParamSchema,
//   examOptionsQuerySchema,
//   examSubjectParamsSchema,
//   listExamsQuerySchema,
//   updateExamSchema,
//   updateExamSubjectSchema,
// } from "./exams.schema.js";
// import * as service from "./exams.service.js";

// function authenticationRequired(res: Response) {
//   return res.status(401).json({ success: false, message: "Authentication required." });
// }

// export async function listExamsController(req: Request, res: Response, next: NextFunction) {
//   try {
//     if (!req.auth) return authenticationRequired(res);
//     const query = listExamsQuerySchema.safeParse(req.query);
//     if (!query.success) return res.status(400).json({ success: false, message: "Invalid examination filters.", errors: query.error.flatten() });
//     const data = await service.listExams(req.auth.schoolId, query.data);
//     return res.status(200).json({ success: true, message: "Examinations retrieved successfully.", data });
//   } catch (error) { next(error); }
// }

// export async function getExamOptionsController(req: Request, res: Response, next: NextFunction) {
//   try {
//     if (!req.auth) return authenticationRequired(res);
//     const query = examOptionsQuerySchema.safeParse(req.query);
//     if (!query.success) return res.status(400).json({ success: false, message: "Invalid examination options request.", errors: query.error.flatten() });
//     const data = await service.getExamOptions(req.auth.schoolId, req.auth.userId, query.data.classId);
//     return res.status(200).json({ success: true, message: "Examination options retrieved successfully.", data });
//   } catch (error) { next(error); }
// }

// export async function getExamController(req: Request, res: Response, next: NextFunction) {
//   try {
//     if (!req.auth) return authenticationRequired(res);
//     const params = examIdParamSchema.safeParse(req.params);
//     if (!params.success) return res.status(400).json({ success: false, message: "Invalid examination ID.", errors: params.error.flatten() });
//     const data = await service.getExam(req.auth.schoolId, params.data.examId);
//     return res.status(200).json({ success: true, message: "Examination retrieved successfully.", data });
//   } catch (error) { next(error); }
// }

// export async function createExamController(req: Request, res: Response, next: NextFunction) {
//   try {
//     if (!req.auth) return authenticationRequired(res);
//     const body = createExamSchema.safeParse(req.body);
//     if (!body.success) return res.status(400).json({ success: false, message: "Invalid examination details.", errors: body.error.flatten() });
//     const data = await service.createExam(req.auth.schoolId, req.auth.userId, body.data);
//     return res.status(201).json({ success: true, message: "Examination created successfully.", data });
//   } catch (error) { next(error); }
// }

// export async function updateExamController(req: Request, res: Response, next: NextFunction) {
//   try {
//     if (!req.auth) return authenticationRequired(res);
//     const params = examIdParamSchema.safeParse(req.params);
//     if (!params.success) return res.status(400).json({ success: false, message: "Invalid examination ID.", errors: params.error.flatten() });
//     const body = updateExamSchema.safeParse(req.body);
//     if (!body.success) return res.status(400).json({ success: false, message: "Invalid examination update.", errors: body.error.flatten() });
//     const data = await service.updateExam(req.auth.schoolId, req.auth.userId, params.data.examId, body.data);
//     return res.status(200).json({ success: true, message: "Examination updated successfully.", data });
//   } catch (error) { next(error); }
// }

// export async function deleteExamController(req: Request, res: Response, next: NextFunction) {
//   try {
//     if (!req.auth) return authenticationRequired(res);
//     const params = examIdParamSchema.safeParse(req.params);
//     if (!params.success) return res.status(400).json({ success: false, message: "Invalid examination ID.", errors: params.error.flatten() });
//     const data = await service.deleteExam(req.auth.schoolId, req.auth.userId, params.data.examId);
//     return res.status(200).json({ success: true, message: "Examination deleted successfully.", data });
//   } catch (error) { next(error); }
// }

// export async function assignExamSubjectController(req: Request, res: Response, next: NextFunction) {
//   try {
//     if (!req.auth) return authenticationRequired(res);
//     const params = examIdParamSchema.safeParse(req.params);
//     if (!params.success) return res.status(400).json({ success: false, message: "Invalid examination ID.", errors: params.error.flatten() });
//     const body = assignExamSubjectSchema.safeParse(req.body);
//     if (!body.success) return res.status(400).json({ success: false, message: "Invalid examination subject.", errors: body.error.flatten() });
//     const data = await service.assignExamSubject(req.auth.schoolId, req.auth.userId, params.data.examId, body.data);
//     return res.status(201).json({ success: true, message: "Subject added to examination successfully.", data });
//   } catch (error) { next(error); }
// }

// export async function updateExamSubjectController(req: Request, res: Response, next: NextFunction) {
//   try {
//     if (!req.auth) return authenticationRequired(res);

//     const params = examSubjectParamsSchema.safeParse(req.params);
//     if (!params.success) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid examination subject parameters.",
//         errors: params.error.flatten(),
//       });
//     }

//     const body = updateExamSubjectSchema.safeParse(req.body);
//     if (!body.success) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid examination subject update.",
//         errors: body.error.flatten(),
//       });
//     }

//     const data = await service.updateExamSubject(
//       req.auth.schoolId,
//       req.auth.userId,
//       params.data.examId,
//       params.data.examSubjectId,
//       body.data,
//     );

//     return res.status(200).json({
//       success: true,
//       message: "Examination subject updated successfully.",
//       data,
//     });
//   } catch (error) {
//     // The service converts known repository and Prisma failures into safe,
//     // actionable ExamServiceError instances. Return those messages to the
//     // teacher instead of allowing them to become generic server errors.
//     if (error instanceof service.ExamServiceError) {
//       return res.status(error.statusCode).json({
//         success: false,
//         message: error.message,
//         code: error.code,
//       });
//     }

//     // Unknown errors still go through the application's central error handler.
//     return next(error);
//   }
// }

// export async function deleteExamSubjectController(req: Request, res: Response, next: NextFunction) {
//   try {
//     if (!req.auth) return authenticationRequired(res);
//     const params = examSubjectParamsSchema.safeParse(req.params);
//     if (!params.success) return res.status(400).json({ success: false, message: "Invalid examination subject parameters.", errors: params.error.flatten() });
//     const data = await service.deleteExamSubject(req.auth.schoolId, req.auth.userId, params.data.examId, params.data.examSubjectId);
//     return res.status(200).json({ success: true, message: "Examination subject removed successfully.", data });
//   } catch (error) { next(error); }
// }
import type { Request, Response, NextFunction } from "express";
import {
  assignExamSubjectSchema,
  createExamSchema,
  examIdParamSchema,
  examOptionsQuerySchema,
  examSubjectParamsSchema,
  listExamsQuerySchema,
  updateExamSchema,
  updateExamSubjectSchema,
} from "./exams.schema.js";
import * as service from "./exams.service.js";

function authenticationRequired(res: Response) {
  return res.status(401).json({ success: false, message: "Authentication required." });
}

export async function listExamsController(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.auth) return authenticationRequired(res);
    const query = listExamsQuerySchema.safeParse(req.query);
    if (!query.success) return res.status(400).json({ success: false, message: "Invalid examination filters.", errors: query.error.flatten() });
    const data = await service.listExams(req.auth.schoolId, query.data);
    return res.status(200).json({ success: true, message: "Examinations retrieved successfully.", data });
  } catch (error) { next(error); }
}

export async function getExamOptionsController(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.auth) return authenticationRequired(res);
    const query = examOptionsQuerySchema.safeParse(req.query);
    if (!query.success) return res.status(400).json({ success: false, message: "Invalid examination options request.", errors: query.error.flatten() });
    const data = await service.getExamOptions(req.auth.schoolId, req.auth.userId, query.data.classId);
    return res.status(200).json({ success: true, message: "Examination options retrieved successfully.", data });
  } catch (error) { next(error); }
}

export async function getExamController(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.auth) return authenticationRequired(res);
    const params = examIdParamSchema.safeParse(req.params);
    if (!params.success) return res.status(400).json({ success: false, message: "Invalid examination ID.", errors: params.error.flatten() });
    const data = await service.getExam(req.auth.schoolId, params.data.examId);
    return res.status(200).json({ success: true, message: "Examination retrieved successfully.", data });
  } catch (error) { next(error); }
}

export async function createExamController(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.auth) return authenticationRequired(res);
    const body = createExamSchema.safeParse(req.body);
    if (!body.success) return res.status(400).json({ success: false, message: "Invalid examination details.", errors: body.error.flatten() });
    const data = await service.createExam(req.auth.schoolId, req.auth.userId, body.data);
    return res.status(201).json({ success: true, message: "Examination created successfully.", data });
  } catch (error) { next(error); }
}

export async function updateExamController(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.auth) return authenticationRequired(res);
    const params = examIdParamSchema.safeParse(req.params);
    if (!params.success) return res.status(400).json({ success: false, message: "Invalid examination ID.", errors: params.error.flatten() });
    const body = updateExamSchema.safeParse(req.body);
    if (!body.success) return res.status(400).json({ success: false, message: "Invalid examination update.", errors: body.error.flatten() });
    const data = await service.updateExam(req.auth.schoolId, req.auth.userId, params.data.examId, body.data);
    return res.status(200).json({ success: true, message: "Examination updated successfully.", data });
  } catch (error) { next(error); }
}

export async function deleteExamController(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.auth) return authenticationRequired(res);
    const params = examIdParamSchema.safeParse(req.params);
    if (!params.success) return res.status(400).json({ success: false, message: "Invalid examination ID.", errors: params.error.flatten() });
    const data = await service.deleteExam(req.auth.schoolId, req.auth.userId, params.data.examId);
    return res.status(200).json({ success: true, message: "Examination deleted successfully.", data });
  } catch (error) { next(error); }
}

export async function assignExamSubjectController(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.auth) return authenticationRequired(res);
    const params = examIdParamSchema.safeParse(req.params);
    if (!params.success) return res.status(400).json({ success: false, message: "Invalid examination ID.", errors: params.error.flatten() });
    const body = assignExamSubjectSchema.safeParse(req.body);
    if (!body.success) return res.status(400).json({ success: false, message: "Invalid examination subject.", errors: body.error.flatten() });
    const data = await service.assignExamSubject(req.auth.schoolId, req.auth.userId, params.data.examId, body.data);
    return res.status(201).json({ success: true, message: "Subject paper(s) added to examination successfully.", data });
  } catch (error) {
    if (error instanceof service.ExamServiceError) {
      return res.status(error.statusCode).json({ success: false, message: error.message, code: error.code });
    }
    return next(error);
  }
}

export async function updateExamSubjectController(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.auth) return authenticationRequired(res);
    const params = examSubjectParamsSchema.safeParse(req.params);
    if (!params.success) return res.status(400).json({ success: false, message: "Invalid examination subject parameters.", errors: params.error.flatten() });
    const body = updateExamSubjectSchema.safeParse(req.body);
    if (!body.success) return res.status(400).json({ success: false, message: "Invalid examination subject update.", errors: body.error.flatten() });
    const data = await service.updateExamSubject(req.auth.schoolId, req.auth.userId, params.data.examId, params.data.examSubjectId, body.data);
    return res.status(200).json({ success: true, message: "Examination subject updated successfully.", data });
  } catch (error) {
    if (error instanceof service.ExamServiceError) {
      return res.status(error.statusCode).json({ success: false, message: error.message, code: error.code });
    }
    return next(error);
  }
}

export async function deleteExamSubjectController(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.auth) return authenticationRequired(res);
    const params = examSubjectParamsSchema.safeParse(req.params);
    if (!params.success) return res.status(400).json({ success: false, message: "Invalid examination subject parameters.", errors: params.error.flatten() });
    const data = await service.deleteExamSubject(req.auth.schoolId, req.auth.userId, params.data.examId, params.data.examSubjectId);
    return res.status(200).json({ success: true, message: "Examination subject removed successfully.", data });
  } catch (error) { next(error); }
}
