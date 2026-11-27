import type { Request, Response, NextFunction } from "express";

import {
  attendanceCorrectionListQuerySchema,
  attendanceCorrectionParamSchema,
  attendanceRecordListQuerySchema,
  attendanceRecordParamSchema,
  attendanceSessionIdParamSchema,
  attendanceSessionListQuerySchema,
  attendanceSessionRecordParamsSchema,
  bulkMarkAttendanceSchema,
  markAttendanceSchema,
  openAttendanceSessionSchema,
  requestAttendanceCorrectionSchema,
  reviewAttendanceCorrectionSchema,
} from "./attendance.schema.js";

import * as service from "./attendance.service.js";

function authenticationRequired(res: Response) {
  return res.status(401).json({
    success: false,
    message: "Authentication required",
  });
}

export async function getAttendanceSessionsController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.auth) return authenticationRequired(res);

    const query = attendanceSessionListQuerySchema.safeParse(req.query);
    if (!query.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid attendance session query parameters",
        errors: query.error.flatten(),
      });
    }

    const result = await service.listAttendanceSessions(req.auth.schoolId, query.data);
    return res.status(200).json({
      success: true,
      message: "Attendance sessions retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAttendanceSessionByIdController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.auth) return authenticationRequired(res);

    const params = attendanceSessionIdParamSchema.safeParse(req.params);
    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid attendance session ID",
        errors: params.error.flatten(),
      });
    }

    const result = await service.getAttendanceSessionById(
      req.auth.schoolId,
      params.data.sessionId,
    );
    return res.status(200).json({
      success: true,
      message: "Attendance session retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function openAttendanceSessionController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.auth) return authenticationRequired(res);

    const body = openAttendanceSessionSchema.safeParse(req.body);
    if (!body.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid attendance session data",
        errors: body.error.flatten(),
      });
    }

    const result = await service.openAttendanceSession(
      req.auth.schoolId,
      req.auth.userId,
      body.data,
    );
    return res.status(201).json({
      success: true,
      message: "Attendance session opened successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAttendanceRecordsController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.auth) return authenticationRequired(res);

    const params = attendanceSessionIdParamSchema.safeParse(req.params);
    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid attendance session ID",
        errors: params.error.flatten(),
      });
    }

    const query = attendanceRecordListQuerySchema.safeParse(req.query);
    if (!query.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid attendance record query parameters",
        errors: query.error.flatten(),
      });
    }

    const result = await service.listAttendanceRecords(
      req.auth.schoolId,
      params.data.sessionId,
      query.data,
    );
    return res.status(200).json({
      success: true,
      message: "Attendance records retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAttendanceSummaryController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.auth) return authenticationRequired(res);

    const params = attendanceSessionIdParamSchema.safeParse(req.params);
    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid attendance session ID",
        errors: params.error.flatten(),
      });
    }

    const result = await service.getAttendanceSummary(
      req.auth.schoolId,
      params.data.sessionId,
    );
    return res.status(200).json({
      success: true,
      message: "Attendance summary retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function markAttendanceRecordController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.auth) return authenticationRequired(res);

    const params = attendanceSessionRecordParamsSchema.safeParse(req.params);
    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid attendance session or record ID",
        errors: params.error.flatten(),
      });
    }

    const body = markAttendanceSchema.safeParse(req.body);
    if (!body.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid attendance record data",
        errors: body.error.flatten(),
      });
    }

    const result = await service.markAttendanceRecord(
      req.auth.schoolId,
      params.data.sessionId,
      params.data.recordId,
      req.auth.userId,
      body.data,
    );
    return res.status(200).json({
      success: true,
      message: "Attendance marked successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function bulkMarkAttendanceController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.auth) return authenticationRequired(res);

    const params = attendanceSessionIdParamSchema.safeParse(req.params);
    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid attendance session ID",
        errors: params.error.flatten(),
      });
    }

    const body = bulkMarkAttendanceSchema.safeParse(req.body);
    if (!body.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid bulk attendance data",
        errors: body.error.flatten(),
      });
    }

    const result = await service.bulkMarkAttendance(
      req.auth.schoolId,
      params.data.sessionId,
      req.auth.userId,
      body.data,
    );
    return res.status(200).json({
      success: true,
      message: "Attendance records marked successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function closeAttendanceSessionController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.auth) return authenticationRequired(res);

    const params = attendanceSessionIdParamSchema.safeParse(req.params);
    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid attendance session ID",
        errors: params.error.flatten(),
      });
    }

    const result = await service.closeAttendanceSession(
      req.auth.schoolId,
      params.data.sessionId,
    );
    return res.status(200).json({
      success: true,
      message: "Attendance session closed successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function requestAttendanceCorrectionController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.auth) return authenticationRequired(res);

    const params = attendanceRecordParamSchema.safeParse(req.params);
    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid attendance record ID",
        errors: params.error.flatten(),
      });
    }

    const body = requestAttendanceCorrectionSchema.safeParse(req.body);
    if (!body.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid attendance correction request",
        errors: body.error.flatten(),
      });
    }

    const result = await service.requestAttendanceCorrection(
      req.auth.schoolId,
      params.data.recordId,
      req.auth.userId,
      body.data,
    );
    return res.status(201).json({
      success: true,
      message: "Attendance correction submitted for review",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAttendanceCorrectionsController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.auth) return authenticationRequired(res);

    const query = attendanceCorrectionListQuerySchema.safeParse(req.query);
    if (!query.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid attendance correction query parameters",
        errors: query.error.flatten(),
      });
    }

    const result = await service.listAttendanceCorrections(req.auth.schoolId, query.data);
    return res.status(200).json({
      success: true,
      message: "Attendance corrections retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function approveAttendanceCorrectionController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.auth) return authenticationRequired(res);

    const params = attendanceCorrectionParamSchema.safeParse(req.params);
    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid attendance correction ID",
        errors: params.error.flatten(),
      });
    }

    const body = reviewAttendanceCorrectionSchema.safeParse(req.body ?? {});
    if (!body.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid attendance correction review data",
        errors: body.error.flatten(),
      });
    }

    const result = await service.approveAttendanceCorrection(
      req.auth.schoolId,
      params.data.correctionId,
      req.auth.userId,
      body.data,
    );
    return res.status(200).json({
      success: true,
      message: "Attendance correction approved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function rejectAttendanceCorrectionController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.auth) return authenticationRequired(res);

    const params = attendanceCorrectionParamSchema.safeParse(req.params);
    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid attendance correction ID",
        errors: params.error.flatten(),
      });
    }

    const body = reviewAttendanceCorrectionSchema.safeParse(req.body ?? {});
    if (!body.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid attendance correction review data",
        errors: body.error.flatten(),
      });
    }

    const result = await service.rejectAttendanceCorrection(
      req.auth.schoolId,
      params.data.correctionId,
      req.auth.userId,
      body.data,
    );
    return res.status(200).json({
      success: true,
      message: "Attendance correction rejected successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}
