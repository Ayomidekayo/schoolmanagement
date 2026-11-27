import type { Request, Response, NextFunction } from "express";
import {
  openTimetableSchema,
  saveTimetableEntrySchema,
  timetableEntryParamsSchema,
  timetableScheduleIdParamSchema,
  timetableTargetQuerySchema,
  updateTimetableEntrySchema,
} from "./timetable-builder.schema.js";
import { TimetableConflictError } from "./timetable-builder.errors.js";
import * as service from "./timetable-builder.service.js";

function authenticationRequired(res: Response) {
  return res.status(401).json({ success: false, message: "Authentication required." });
}

function handleControllerError(
  error: unknown,
  res: Response,
  next: NextFunction,
) {
  if (error instanceof TimetableConflictError) {
    return res.status(409).json({
      success: false,
      code: error.code,
      message: error.message,
      data: error.details,
    });
  }

  return next(error);
}

export async function getBuilderOptionsController(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.auth) return authenticationRequired(res);
    const data = await service.getTimetableBuilderOptions(req.auth.schoolId);
    return res.status(200).json({
      success: true,
      message: "Timetable options retrieved successfully.",
      data,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getCurrentTimetableController(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.auth) return authenticationRequired(res);
    const query = timetableTargetQuerySchema.safeParse(req.query);
    if (!query.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid timetable target.",
        errors: query.error.flatten(),
      });
    }

    const data = await service.getCurrentTimetable(req.auth.schoolId, query.data);
    return res.status(200).json({
      success: true,
      message: "Current timetable information retrieved successfully.",
      data,
    });
  } catch (error) {
    return next(error);
  }
}

export async function openTimetableController(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.auth) return authenticationRequired(res);
    const body = openTimetableSchema.safeParse(req.body);
    if (!body.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid timetable details.",
        errors: body.error.flatten(),
      });
    }

    const data = await service.openOrCreateTimetable(req.auth.schoolId, body.data);
    return res.status(200).json({
      success: true,
      message: "Timetable draft opened successfully.",
      data,
    });
  } catch (error) {
    return handleControllerError(error, res, next);
  }
}

export async function createTimetableRevisionController(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.auth) return authenticationRequired(res);
    const params = timetableScheduleIdParamSchema.safeParse(req.params);
    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid timetable ID.",
        errors: params.error.flatten(),
      });
    }

    const data = await service.createTimetableRevision(
      req.auth.schoolId,
      params.data.scheduleId,
    );
    return res.status(201).json({
      success: true,
      message: "A new timetable draft version was created successfully.",
      data,
    });
  } catch (error) {
    return handleControllerError(error, res, next);
  }
}

export async function archiveTimetableController(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.auth) return authenticationRequired(res);
    const params = timetableScheduleIdParamSchema.safeParse(req.params);
    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid timetable ID.",
        errors: params.error.flatten(),
      });
    }

    const data = await service.archiveTimetable(req.auth.schoolId, params.data.scheduleId);
    return res.status(200).json({
      success: true,
      message: "Timetable archived successfully.",
      data,
    });
  } catch (error) {
    return handleControllerError(error, res, next);
  }
}

export async function getTimetableController(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.auth) return authenticationRequired(res);
    const params = timetableScheduleIdParamSchema.safeParse(req.params);
    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid timetable ID.",
        errors: params.error.flatten(),
      });
    }

    const data = await service.getTimetable(req.auth.schoolId, params.data.scheduleId);
    return res.status(200).json({ success: true, message: "Timetable retrieved successfully.", data });
  } catch (error) {
    return next(error);
  }
}

export async function addEntryController(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.auth) return authenticationRequired(res);
    const params = timetableScheduleIdParamSchema.safeParse(req.params);
    if (!params.success) {
      return res.status(400).json({ success: false, message: "Invalid timetable ID.", errors: params.error.flatten() });
    }
    const body = saveTimetableEntrySchema.safeParse(req.body);
    if (!body.success) {
      return res.status(400).json({ success: false, message: "Invalid timetable entry.", errors: body.error.flatten() });
    }

    const data = await service.addTimetableEntry(req.auth.schoolId, params.data.scheduleId, body.data);
    return res.status(201).json({ success: true, message: "Timetable entry added successfully.", data });
  } catch (error) {
    return next(error);
  }
}

export async function updateEntryController(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.auth) return authenticationRequired(res);
    const params = timetableEntryParamsSchema.safeParse(req.params);
    if (!params.success) {
      return res.status(400).json({ success: false, message: "Invalid timetable entry parameters.", errors: params.error.flatten() });
    }
    const body = updateTimetableEntrySchema.safeParse(req.body);
    if (!body.success) {
      return res.status(400).json({ success: false, message: "Invalid timetable entry update.", errors: body.error.flatten() });
    }

    const data = await service.editTimetableEntry(
      req.auth.schoolId,
      params.data.scheduleId,
      params.data.entryId,
      body.data,
    );
    return res.status(200).json({ success: true, message: "Timetable entry updated successfully.", data });
  } catch (error) {
    return next(error);
  }
}

export async function deleteEntryController(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.auth) return authenticationRequired(res);
    const params = timetableEntryParamsSchema.safeParse(req.params);
    if (!params.success) {
      return res.status(400).json({ success: false, message: "Invalid timetable entry parameters.", errors: params.error.flatten() });
    }

    const data = await service.removeTimetableEntry(
      req.auth.schoolId,
      params.data.scheduleId,
      params.data.entryId,
    );
    return res.status(200).json({ success: true, message: "Timetable entry removed successfully.", data });
  } catch (error) {
    return next(error);
  }
}

export async function publishTimetableController(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.auth) return authenticationRequired(res);
    const params = timetableScheduleIdParamSchema.safeParse(req.params);
    if (!params.success) {
      return res.status(400).json({ success: false, message: "Invalid timetable ID.", errors: params.error.flatten() });
    }

    const data = await service.publishTimetable(
      req.auth.schoolId,
      req.auth.userId,
      params.data.scheduleId,
    );
    return res.status(200).json({ success: true, message: "Timetable published successfully.", data });
  } catch (error) {
    return next(error);
  }
}
