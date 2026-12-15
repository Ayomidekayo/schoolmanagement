 import type { Request, RequestHandler } from "express";
import { z } from "zod";

import * as service from "./exam-publication.service.js";
import * as publicationRepository from "./exam-publication.repository.js";

interface AuthContext {
  userId: string;
  schoolId: string;
  membershipId: string;
}

type AuthenticatedRequest = Request & { auth: AuthContext };

const idSchema = z.string().uuid();
const examParamsSchema = z.object({ examId: idSchema }).strict();

const subjectIdsSchema = z
  .array(idSchema)
  .min(1, "Select at least one subject paper.")
  .max(100, "You cannot select more than 100 subject papers at once.")
  .refine((ids) => new Set(ids).size === ids.length, {
    message: "A subject paper can only be selected once.",
  })
  .optional();

const publishSubjectsSchema = z
  .object({
    // Omit subjectIds to publish every currently unpublished paper.
    subjectIds: subjectIdsSchema,
  })
  .strict();

const withdrawSubjectsSchema = z
  .object({
    // Omit subjectIds to withdraw every currently published paper.
    subjectIds: subjectIdsSchema,
    reason: z
      .string()
      .trim()
      .min(8, "Provide a withdrawal reason of at least 8 characters.")
      .max(500, "The withdrawal reason cannot exceed 500 characters."),
  })
  .strict();

const republishSubjectsSchema = z
  .object({
    // Omit subjectIds to republish every currently withdrawn paper.
    subjectIds: subjectIdsSchema,
    reason: z
      .string()
      .trim()
      .min(8, "A supplied reason must contain at least 8 characters.")
      .max(500, "The reason cannot exceed 500 characters.")
      .optional(),
  })
  .strict();

const publicationPolicySchema = z.enum([
  "ADMIN_ONLY",
  "CLASS_TEACHER_OR_ADMIN",
  "USERS_WITH_PUBLISH_PERMISSION",
]);

function authenticatedContext(req: Request): AuthContext {
  const auth = (req as AuthenticatedRequest).auth;

  if (
    !auth ||
    typeof auth.userId !== "string" ||
    !auth.userId.trim() ||
    typeof auth.schoolId !== "string" ||
    !auth.schoolId.trim() ||
    typeof auth.membershipId !== "string" ||
    !auth.membershipId.trim()
  ) {
    throw new Error("An authenticated school membership is required.");
  }

  return auth;
}

function examIdFrom(req: Request): string {
  return examParamsSchema.parse(req.params).examId;
}

function optionalReasonFrom(req: Request): string | undefined {
  const body = req.body as { reason?: unknown } | undefined;
  const value = body?.reason;

  if (value !== undefined && typeof value !== "string") {
    throw new Error("The reason must be text.");
  }

  return value;
}

function requiredReasonFrom(req: Request): string {
  const value = optionalReasonFrom(req);

  if (typeof value !== "string" || value.trim().length < 8) {
    throw new Error("Provide a withdrawal reason of at least 8 characters.");
  }

  if (value.trim().length > 500) {
    throw new Error("The withdrawal reason cannot exceed 500 characters.");
  }

  return value.trim();
}

/* ============================================================
   WHOLE-EXAMINATION PUBLICATION
   These endpoints remain available as all-paper operations.
============================================================ */

export const publishExamController: RequestHandler = async (req, res, next) => {
  try {
    const auth = authenticatedContext(req);
    const data = await service.publishExam(
      auth.schoolId,
      auth.userId,
      auth.membershipId,
      examIdFrom(req),
    );

    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const withdrawExamController: RequestHandler = async (req, res, next) => {
  try {
    const auth = authenticatedContext(req);
    const reason = requiredReasonFrom(req);
    const data = await service.withdrawExam(
      auth.schoolId,
      auth.userId,
      auth.membershipId,
      examIdFrom(req),
      reason,
    );

    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const republishExamController: RequestHandler = async (req, res, next) => {
  try {
    const auth = authenticatedContext(req);
    const reason = optionalReasonFrom(req);
    const data = await service.republishExam(
      auth.schoolId,
      auth.userId,
      auth.membershipId,
      examIdFrom(req),
      reason,
    );

    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const returnExamToDraftController: RequestHandler = async (req, res, next) => {
  try {
    const auth = authenticatedContext(req);
    const reason = optionalReasonFrom(req);
    const data = await service.returnExamToDraft(
      auth.schoolId,
      auth.userId,
      auth.membershipId,
      examIdFrom(req),
      reason,
    );

    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const createDraftRevisionController: RequestHandler = async (req, res, next) => {
  try {
    const auth = authenticatedContext(req);
    const data = await service.createDraftRevision(
      auth.schoolId,
      auth.userId,
      auth.membershipId,
      examIdFrom(req),
    );

    res.status(201).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

/* ============================================================
   INDIVIDUAL SUBJECT-PAPER PUBLICATION

   Provide one subject ID, several subject IDs, or omit subjectIds
   to apply the operation to every paper in the matching state.
============================================================ */

export const publishExamSubjectsController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const auth = authenticatedContext(req);
    const input = publishSubjectsSchema.parse(req.body ?? {});

    const data = await publicationRepository.publishExamSubjects(
      auth.schoolId,
      auth.userId,
      auth.membershipId,
      examIdFrom(req),
      input.subjectIds,
    );

    res.status(200).json({
      success: true,
      message: "Subject paper publication updated successfully.",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const withdrawExamSubjectsController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const auth = authenticatedContext(req);
    const input = withdrawSubjectsSchema.parse(req.body ?? {});

    const data = await publicationRepository.withdrawExamSubjects(
      auth.schoolId,
      auth.userId,
      auth.membershipId,
      examIdFrom(req),
      input.subjectIds,
      input.reason,
    );

    res.status(200).json({
      success: true,
      message: "Selected subject paper(s) withdrawn successfully.",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const republishExamSubjectsController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const auth = authenticatedContext(req);
    const input = republishSubjectsSchema.parse(req.body ?? {});

    const data = await publicationRepository.republishExamSubjects(
      auth.schoolId,
      auth.userId,
      auth.membershipId,
      examIdFrom(req),
      input.subjectIds,
      input.reason,
    );

    res.status(200).json({
      success: true,
      message: "Selected subject paper(s) republished successfully.",
      data,
    });
  } catch (error) {
    next(error);
  }
};

/* ============================================================
   PUBLICATION HISTORY AND POLICY
============================================================ */

export const listExamPublicationHistoryController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const auth = authenticatedContext(req);
    const data = await service.listExamPublicationHistory(
      auth.schoolId,
      auth.userId,
      auth.membershipId,
      examIdFrom(req),
    );

    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const readExamPublicationPolicyController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const auth = authenticatedContext(req);
    const data = await service.readExamPublicationPolicy(
      auth.schoolId,
      auth.userId,
      auth.membershipId,
    );

    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const updateExamPublicationPolicyController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const auth = authenticatedContext(req);
    const body = req.body as { policy?: unknown } | undefined;
    const policy = publicationPolicySchema.parse(body?.policy);

    const data = await service.updateExamPublicationPolicy(
      auth.schoolId,
      auth.userId,
      auth.membershipId,
      policy,
    );

    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};