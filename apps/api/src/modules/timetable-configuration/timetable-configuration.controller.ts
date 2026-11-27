import type { Request, Response, NextFunction } from "express";

import {
  createTimetableBreakSchema,
  createTimetableConfigurationSchema,
  createTimetablePeriodSchema,
  timetableBreakParamsSchema,
  timetableConfigurationIdParamSchema,
  timetableConfigurationListQuerySchema,
  timetablePeriodParamsSchema,
  updateTimetableBreakSchema,
  updateTimetableConfigurationSchema,
  updateTimetablePeriodSchema,
} from "./timetable-configuration.schema.js";
import * as service from "./timetable-configuration.service.js";

function authenticationRequired(res: Response) {
  return res.status(401).json({ success: false, message: "Authentication required" });
}

export async function getTimetableConfigurationsController(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.auth) return authenticationRequired(res);
    const query = timetableConfigurationListQuerySchema.safeParse(req.query);
    if (!query.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid timetable configuration query parameters",
        errors: query.error.flatten(),
      });
    }
    const result = await service.listTimetableConfigurations(req.auth.schoolId, query.data);
    return res.status(200).json({ success: true, message: "Timetable configurations retrieved successfully", data: result });
  } catch (error) { next(error); }
}

export async function getTimetableConfigurationByIdController(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.auth) return authenticationRequired(res);
    const params = timetableConfigurationIdParamSchema.safeParse(req.params);
    if (!params.success) {
      return res.status(400).json({ success: false, message: "Invalid timetable configuration ID", errors: params.error.flatten() });
    }
    const result = await service.getTimetableConfigurationById(req.auth.schoolId, params.data.configurationId);
    return res.status(200).json({ success: true, message: "Timetable configuration retrieved successfully", data: result });
  } catch (error) { next(error); }
}

export async function createTimetableConfigurationController(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.auth) return authenticationRequired(res);
    const body = createTimetableConfigurationSchema.safeParse(req.body);
    if (!body.success) {
      return res.status(400).json({ success: false, message: "Invalid timetable configuration data", errors: body.error.flatten() });
    }
    const result = await service.createTimetableConfiguration(req.auth.schoolId, body.data);
    return res.status(201).json({ success: true, message: "Timetable configuration created successfully", data: result });
  } catch (error) { next(error); }
}

export async function updateTimetableConfigurationController(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.auth) return authenticationRequired(res);
    const params = timetableConfigurationIdParamSchema.safeParse(req.params);
    if (!params.success) {
      return res.status(400).json({ success: false, message: "Invalid timetable configuration ID", errors: params.error.flatten() });
    }
    const body = updateTimetableConfigurationSchema.safeParse(req.body);
    if (!body.success) {
      return res.status(400).json({ success: false, message: "Invalid timetable configuration data", errors: body.error.flatten() });
    }
    const result = await service.updateTimetableConfiguration(req.auth.schoolId, params.data.configurationId, body.data);
    return res.status(200).json({ success: true, message: "Timetable configuration updated successfully", data: result });
  } catch (error) { next(error); }
}

export async function activateTimetableConfigurationController(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.auth) return authenticationRequired(res);
    const params = timetableConfigurationIdParamSchema.safeParse(req.params);
    if (!params.success) return res.status(400).json({ success: false, message: "Invalid timetable configuration ID", errors: params.error.flatten() });
    const result = await service.activateTimetableConfiguration(req.auth.schoolId, params.data.configurationId);
    return res.status(200).json({ success: true, message: "Timetable configuration activated successfully", data: result });
  } catch (error) { next(error); }
}

export async function deactivateTimetableConfigurationController(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.auth) return authenticationRequired(res);
    const params = timetableConfigurationIdParamSchema.safeParse(req.params);
    if (!params.success) return res.status(400).json({ success: false, message: "Invalid timetable configuration ID", errors: params.error.flatten() });
    const result = await service.deactivateTimetableConfiguration(req.auth.schoolId, params.data.configurationId);
    return res.status(200).json({ success: true, message: "Timetable configuration deactivated successfully", data: result });
  } catch (error) { next(error); }
}

export async function createTimetablePeriodController(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.auth) return authenticationRequired(res);
    const params = timetableConfigurationIdParamSchema.safeParse(req.params);
    if (!params.success) return res.status(400).json({ success: false, message: "Invalid timetable configuration ID", errors: params.error.flatten() });
    const body = createTimetablePeriodSchema.safeParse(req.body);
    if (!body.success) return res.status(400).json({ success: false, message: "Invalid timetable period data", errors: body.error.flatten() });
    const result = await service.createTimetablePeriod(req.auth.schoolId, params.data.configurationId, body.data);
    return res.status(201).json({ success: true, message: "Timetable period created successfully", data: result });
  } catch (error) { next(error); }
}

export async function updateTimetablePeriodController(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.auth) return authenticationRequired(res);
    const params = timetablePeriodParamsSchema.safeParse(req.params);
    if (!params.success) return res.status(400).json({ success: false, message: "Invalid timetable period parameters", errors: params.error.flatten() });
    const body = updateTimetablePeriodSchema.safeParse(req.body);
    if (!body.success) return res.status(400).json({ success: false, message: "Invalid timetable period data", errors: body.error.flatten() });
    const result = await service.updateTimetablePeriod(req.auth.schoolId, params.data.configurationId, params.data.periodId, body.data);
    return res.status(200).json({ success: true, message: "Timetable period updated successfully", data: result });
  } catch (error) { next(error); }
}

export async function deactivateTimetablePeriodController(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.auth) return authenticationRequired(res);
    const params = timetablePeriodParamsSchema.safeParse(req.params);
    if (!params.success) return res.status(400).json({ success: false, message: "Invalid timetable period parameters", errors: params.error.flatten() });
    const result = await service.deactivateTimetablePeriod(req.auth.schoolId, params.data.configurationId, params.data.periodId);
    return res.status(200).json({ success: true, message: "Timetable period deactivated successfully", data: result });
  } catch (error) { next(error); }
}

export async function reactivateTimetablePeriodController(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.auth) return authenticationRequired(res);
    const params = timetablePeriodParamsSchema.safeParse(req.params);
    if (!params.success) return res.status(400).json({ success: false, message: "Invalid timetable period parameters", errors: params.error.flatten() });
    const result = await service.reactivateTimetablePeriod(req.auth.schoolId, params.data.configurationId, params.data.periodId);
    return res.status(200).json({ success: true, message: "Timetable period reactivated successfully", data: result });
  } catch (error) { next(error); }
}

export async function generateTimetablePeriodsController(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.auth) return authenticationRequired(res);
    const params = timetableConfigurationIdParamSchema.safeParse(req.params);
    if (!params.success) return res.status(400).json({ success: false, message: "Invalid timetable configuration ID", errors: params.error.flatten() });
    const result = await service.generateTimetablePeriods(req.auth.schoolId, params.data.configurationId);
    return res.status(200).json({ success: true, message: "Timetable periods generated successfully", data: result });
  } catch (error) { next(error); }
}

export async function createTimetableBreakController(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.auth) return authenticationRequired(res);
    const params = timetableConfigurationIdParamSchema.safeParse(req.params);
    if (!params.success) return res.status(400).json({ success: false, message: "Invalid timetable configuration ID", errors: params.error.flatten() });
    const body = createTimetableBreakSchema.safeParse(req.body);
    if (!body.success) return res.status(400).json({ success: false, message: "Invalid timetable break data", errors: body.error.flatten() });
    const result = await service.createTimetableBreak(req.auth.schoolId, params.data.configurationId, body.data);
    return res.status(201).json({ success: true, message: "Timetable break created successfully", data: result });
  } catch (error) { next(error); }
}

export async function updateTimetableBreakController(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.auth) return authenticationRequired(res);
    const params = timetableBreakParamsSchema.safeParse(req.params);
    if (!params.success) return res.status(400).json({ success: false, message: "Invalid timetable break parameters", errors: params.error.flatten() });
    const body = updateTimetableBreakSchema.safeParse(req.body);
    if (!body.success) return res.status(400).json({ success: false, message: "Invalid timetable break data", errors: body.error.flatten() });
    const result = await service.updateTimetableBreak(req.auth.schoolId, params.data.configurationId, params.data.breakId, body.data);
    return res.status(200).json({ success: true, message: "Timetable break updated successfully", data: result });
  } catch (error) { next(error); }
}

export async function deleteTimetableBreakController(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.auth) return authenticationRequired(res);
    const params = timetableBreakParamsSchema.safeParse(req.params);
    if (!params.success) return res.status(400).json({ success: false, message: "Invalid timetable break parameters", errors: params.error.flatten() });
    const result = await service.deleteTimetableBreak(req.auth.schoolId, params.data.configurationId, params.data.breakId);
    return res.status(200).json({ success: true, message: "Timetable break removed successfully", data: result });
  } catch (error) { next(error); }
}
