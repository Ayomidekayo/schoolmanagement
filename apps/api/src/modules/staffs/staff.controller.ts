import type {
  NextFunction,
  Request,
  Response,
} from "express";

import * as service from "./staff.service.js";
import { staffLookupQuerySchema } from "./staff.schema.js";

export async function lookupStaff(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.auth) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const result =
      staffLookupQuerySchema.safeParse(
        req.query,
      );

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff lookup query",
        errors: result.error.flatten(),
      });
    }

    const staff = await service.lookupStaff(
      req.auth.schoolId,
      result.data,
    );

    return res.status(200).json({
      success: true,
      message: "Staff lookup successful",
      data: staff,
    });
  } catch (error) {
    next(error);
  }
}
import {
  createStaffSchema,
  staffIdParamSchema,
  staffListQuerySchema,
  updateStaffSchema,
} from "./staff.schema.js";

export async function createStaff(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.auth) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const result = createStaffSchema.safeParse(
      req.body,
    );

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff data",
        errors: result.error.flatten(),
      });
    }

    const staff = await service.createStaff(
      req.auth.schoolId,
      result.data,
    );

    return res.status(201).json({
      success: true,
      message: "Staff created successfully",
      data: staff,
    });
  } catch (error) {
    next(error);
  }
}

export async function listStaff(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.auth) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const result = staffListQuerySchema.safeParse(
      req.query,
    );

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff query",
        errors: result.error.flatten(),
      });
    }

    const staff = await service.listStaff(
      req.auth.schoolId,
      result.data,
    );

    return res.status(200).json({
      success: true,
      message: "Staff retrieved successfully",
      data: staff,
    });
  } catch (error) {
    next(error);
  }
}

export async function getStaff(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.auth) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const params = staffIdParamSchema.safeParse(
      req.params,
    );

    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff ID",
      });
    }

    const staff = await service.getStaffById(
      req.auth.schoolId,
      params.data.id,
    );

    return res.status(200).json({
      success: true,
      message: "Staff retrieved successfully",
      data: staff,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateStaff(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.auth) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const params = staffIdParamSchema.safeParse(
      req.params,
    );

    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff ID",
      });
    }

    const body = updateStaffSchema.safeParse(
      req.body,
    );

    if (!body.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff data",
        errors: body.error.flatten(),
      });
    }

    const staff = await service.updateStaff(
      req.auth.schoolId,
      params.data.id,
      body.data,
    );

    return res.status(200).json({
      success: true,
      message: "Staff updated successfully",
      data: staff,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteStaff(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.auth) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const params = staffIdParamSchema.safeParse(
      req.params,
    );

    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff ID",
      });
    }

    await service.deleteStaff(
      req.auth.schoolId,
      params.data.id,
    );

    return res.status(200).json({
      success: true,
      message: "Staff deleted successfully",
    });
  } catch (error) {
    next(error);
  }
}