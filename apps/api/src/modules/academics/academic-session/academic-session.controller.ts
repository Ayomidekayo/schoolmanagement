import type {
  NextFunction,
  Request,
  Response,
} from "express";

import * as service from "./academic-session.service.js";

import {
  academicSessionIdParamSchema,
  academicSessionListQuerySchema,
  academicSessionTermParamSchema,
  createAcademicSessionSchema,
  createTermSchema,
  updateAcademicSessionSchema,
  updateTermSchema,
} from "./academic-session.schema.js";

/**
 * ============================================================
 * SESSIONS
 * ============================================================
 */

export async function listAcademicSessions(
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
      academicSessionListQuerySchema.safeParse(
        req.query,
      );

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid query parameters",
        errors: result.error.flatten(),
      });
    }

    const data =
      await service.listAcademicSessions(
        req.auth.schoolId,
        result.data,
      );

    return res.status(200).json({
      success: true,
      message:
        "Academic sessions retrieved successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function createAcademicSession(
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
      createAcademicSessionSchema.safeParse(
        req.body,
      );

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid academic session data",
        errors: result.error.flatten(),
      });
    }

    const data =
      await service.createAcademicSession(
        req.auth.schoolId,
        result.data,
      );

    return res.status(201).json({
      success: true,
      message:
        "Academic session created successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAcademicSession(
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

    const params =
      academicSessionIdParamSchema.safeParse(
        req.params,
      );

    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid academic session ID",
        errors: params.error.flatten(),
      });
    }

    const data =
      await service.getAcademicSessionById(
        req.auth.schoolId,
        params.data.id,
      );

    return res.status(200).json({
      success: true,
      message:
        "Academic session retrieved successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateAcademicSession(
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

    const params =
      academicSessionIdParamSchema.safeParse(
        req.params,
      );

    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid academic session ID",
        errors: params.error.flatten(),
      });
    }

    const body =
      updateAcademicSessionSchema.safeParse(
        req.body,
      );

    if (!body.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid academic session data",
        errors: body.error.flatten(),
      });
    }

    const data =
      await service.updateAcademicSession(
        req.auth.schoolId,
        params.data.id,
        body.data,
      );

    return res.status(200).json({
      success: true,
      message:
        "Academic session updated successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteAcademicSession(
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

    const params =
      academicSessionIdParamSchema.safeParse(
        req.params,
      );

    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid academic session ID",
        errors: params.error.flatten(),
      });
    }

    await service.deleteAcademicSession(
      req.auth.schoolId,
      params.data.id,
    );

    return res.status(200).json({
      success: true,
      message:
        "Academic session deleted successfully",
    });
  } catch (error) {
    next(error);
  }
}

/**
 * ============================================================
 * TERMS
 * ============================================================
 */

export async function listTerms(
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

    const params =
      academicSessionIdParamSchema.safeParse(
        req.params,
      );

    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid academic session ID",
      });
    }

    const data = await service.listTerms(
      req.auth.schoolId,
      params.data.id,
    );

    return res.status(200).json({
      success: true,
      message: "Terms retrieved successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function createTerm(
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

    const params =
      academicSessionIdParamSchema.safeParse(
        req.params,
      );

    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid academic session ID",
      });
    }

    const body =
      createTermSchema.safeParse(req.body);

    if (!body.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid term data",
        errors: body.error.flatten(),
      });
    }

    const data = await service.createTerm(
      req.auth.schoolId,
      params.data.id,
      body.data,
    );

    return res.status(201).json({
      success: true,
      message: "Term created successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateTerm(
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

    const params =
      academicSessionTermParamSchema.safeParse(
        req.params,
      );

    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid session or term ID",
        errors: params.error.flatten(),
      });
    }

    const body =
      updateTermSchema.safeParse(req.body);

    if (!body.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid term data",
        errors: body.error.flatten(),
      });
    }

    const data = await service.updateTerm(
      req.auth.schoolId,
      params.data.id,
      params.data.termId,
      body.data,
    );

    return res.status(200).json({
      success: true,
      message: "Term updated successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteTerm(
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

    const params =
      academicSessionTermParamSchema.safeParse(
        req.params,
      );

    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid session or term ID",
        errors: params.error.flatten(),
      });
    }

    await service.deleteTerm(
      req.auth.schoolId,
      params.data.id,
      params.data.termId,
    );

    return res.status(200).json({
      success: true,
      message: "Term deleted successfully",
    });
  } catch (error) {
    next(error);
  }
}