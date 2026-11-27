import type { Request, Response, NextFunction } from "express";
import {
  createRoomAvailabilitySchema,
  createTimetableRoomSchema,
  timetableRoomAvailabilityParamsSchema,
  timetableRoomIdParamSchema,
  timetableRoomListQuerySchema,
  updateRoomAvailabilitySchema,
  updateTimetableRoomSchema,
} from "./timetable-rooms.schema.js";
import * as service from "./timetable-rooms.service.js";

function authenticationRequired(res: Response) {
  return res.status(401).json({ success: false, message: "Authentication required" });
}

export async function listTimetableRoomsController(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.auth) return authenticationRequired(res);
    const query = timetableRoomListQuerySchema.safeParse(req.query);
    if (!query.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid timetable room query parameters",
        errors: query.error.flatten(),
      });
    }
    const result = await service.listTimetableRooms(req.auth.schoolId, query.data);
    return res.status(200).json({ success: true, message: "Timetable rooms retrieved successfully", data: result });
  } catch (error) { return next(error); }
}

export async function getTimetableRoomController(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.auth) return authenticationRequired(res);
    const params = timetableRoomIdParamSchema.safeParse(req.params);
    if (!params.success) {
      return res.status(400).json({ success: false, message: "Invalid timetable room ID", errors: params.error.flatten() });
    }
    const result = await service.getTimetableRoom(req.auth.schoolId, params.data.roomId);
    return res.status(200).json({ success: true, message: "Timetable room retrieved successfully", data: result });
  } catch (error) { return next(error); }
}

export async function createTimetableRoomController(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.auth) return authenticationRequired(res);
    const body = createTimetableRoomSchema.safeParse(req.body);
    if (!body.success) {
      return res.status(400).json({ success: false, message: "Invalid timetable room data", errors: body.error.flatten() });
    }
    const result = await service.createTimetableRoom(req.auth.schoolId, body.data);
    return res.status(201).json({ success: true, message: "Timetable room created successfully", data: result });
  } catch (error) { return next(error); }
}

export async function updateTimetableRoomController(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.auth) return authenticationRequired(res);
    const params = timetableRoomIdParamSchema.safeParse(req.params);
    if (!params.success) {
      return res.status(400).json({ success: false, message: "Invalid timetable room ID", errors: params.error.flatten() });
    }
    const body = updateTimetableRoomSchema.safeParse(req.body);
    if (!body.success) {
      return res.status(400).json({ success: false, message: "Invalid timetable room data", errors: body.error.flatten() });
    }
    const result = await service.updateTimetableRoom(req.auth.schoolId, params.data.roomId, body.data);
    return res.status(200).json({ success: true, message: "Timetable room updated successfully", data: result });
  } catch (error) { return next(error); }
}

export async function createRoomAvailabilityController(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.auth) return authenticationRequired(res);
    const params = timetableRoomIdParamSchema.safeParse(req.params);
    if (!params.success) {
      return res.status(400).json({ success: false, message: "Invalid timetable room ID", errors: params.error.flatten() });
    }
    const body = createRoomAvailabilitySchema.safeParse(req.body);
    if (!body.success) {
      return res.status(400).json({ success: false, message: "Invalid room availability data", errors: body.error.flatten() });
    }
    const result = await service.createRoomAvailability(req.auth.schoolId, params.data.roomId, body.data);
    return res.status(201).json({ success: true, message: "Room unavailable window created successfully", data: result });
  } catch (error) { return next(error); }
}

export async function updateRoomAvailabilityController(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.auth) return authenticationRequired(res);
    const params = timetableRoomAvailabilityParamsSchema.safeParse(req.params);
    if (!params.success) {
      return res.status(400).json({ success: false, message: "Invalid room availability parameters", errors: params.error.flatten() });
    }
    const body = updateRoomAvailabilitySchema.safeParse(req.body);
    if (!body.success) {
      return res.status(400).json({ success: false, message: "Invalid room availability data", errors: body.error.flatten() });
    }
    const result = await service.updateRoomAvailability(
      req.auth.schoolId,
      params.data.roomId,
      params.data.availabilityId,
      body.data,
    );
    return res.status(200).json({ success: true, message: "Room availability updated successfully", data: result });
  } catch (error) { return next(error); }
}

export async function deleteRoomAvailabilityController(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.auth) return authenticationRequired(res);
    const params = timetableRoomAvailabilityParamsSchema.safeParse(req.params);
    if (!params.success) {
      return res.status(400).json({ success: false, message: "Invalid room availability parameters", errors: params.error.flatten() });
    }
    const result = await service.deleteRoomAvailability(
      req.auth.schoolId,
      params.data.roomId,
      params.data.availabilityId,
    );
    return res.status(200).json({ success: true, message: "Room unavailable window removed successfully", data: result });
  } catch (error) { return next(error); }
}
