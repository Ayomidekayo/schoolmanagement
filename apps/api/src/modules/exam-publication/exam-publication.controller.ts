import type { Request, RequestHandler } from "express";
import * as service from "./exam-publication.service.js";

interface AuthContext {
  userId: string;
  schoolId: string;
  membershipId: string;
}

type AuthenticatedRequest = Request & { auth: AuthContext };

function authenticatedContext(req: Request): AuthContext {
  const auth = (req as AuthenticatedRequest).auth;
  if (!auth?.userId || !auth.schoolId || !auth.membershipId) {
    throw new Error("An authenticated school membership is required.");
  }
  return auth;
}

function examIdFrom(req: Request): string {
  const value = req.params.examId;
  if (typeof value !== "string" || value.length === 0) {
    throw new Error("A valid examination ID is required.");
  }
  return value;
}

function optionalReasonFrom(req: Request): string | undefined {
  const value = (req.body as { reason?: unknown } | undefined)?.reason;
  if (value !== undefined && typeof value !== "string") {
    throw new Error("The reason must be text.");
  }
  return value as string | undefined;
}

function requiredReasonFrom(req: Request): string {
  const value = optionalReasonFrom(req);
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new Error("A withdrawal reason is required.");
  }
  return value;
}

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

export const listExamPublicationHistoryController: RequestHandler = async (req, res, next) => {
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

export const readExamPublicationPolicyController: RequestHandler = async (req, res, next) => {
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

export const updateExamPublicationPolicyController: RequestHandler = async (req, res, next) => {
  try {
    const auth = authenticatedContext(req);
    const policy = (req.body as { policy?: unknown } | undefined)?.policy;
    if (
      policy !== "ADMIN_ONLY" &&
      policy !== "CLASS_TEACHER_OR_ADMIN" &&
      policy !== "USERS_WITH_PUBLISH_PERMISSION"
    ) {
      throw new Error("Select a valid examination publication policy.");
    }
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
