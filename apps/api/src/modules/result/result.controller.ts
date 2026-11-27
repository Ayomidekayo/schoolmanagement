import type { Request, Response } from "express";

import {
    calculateTermPositions,
  generateClassTermResults,
  generateSubjectResult,
  generateTermResult,
  getClassTermResults,
  getStudentResultHistory,
  getStudentSubjectResults,
  getStudentTermResult,
  publishClassTermResults,
  publishTermResult,
} from "./result.service.js";
import {
  generateClassSubjectResults,
} from "./result.service.js";
import {
  generateClassSubjectResultsSchema,
  generateClassTermResultsSchema,
} from "./result.schema.js";
import { canAccessStudentResults } from "./result.authorization.js";

function getSchoolId(req: Request): string {
  if (!req.auth?.schoolId) {
    throw new Error("School context not found");
  }

  return req.auth.schoolId;
}

function getParamId(req: Request): string {
  const { id } = req.params;

  if (!id || Array.isArray(id)) {
    throw new Error("Invalid id");
  }

  return id;
}

export async function generateSubjectResultController(
  req: Request,
  res: Response,
) {
  try {
    const result = await generateSubjectResult(
      getSchoolId(req),
      req.body.studentId,
      req.body.classSubjectId,
      req.body.academicSessionId,
      req.body.termId,
    );

    return res.status(201).json({
      success: true,
      message: "Subject result generated successfully",
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to generate subject result",
    });
  }
}

export async function generateTermResultController(
  req: Request,
  res: Response,
) {
  try {
    const result = await generateTermResult(
      getSchoolId(req),
      req.body.studentId,
      req.body.academicSessionId,
      req.body.termId,
    );

    return res.status(201).json({
      success: true,
      message: "Term result generated successfully",
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to generate term result",
    });
  }
}

export async function getStudentSubjectResultsController(
  req: Request,
  res: Response,
) {
  try {
    const result = await getStudentSubjectResults(
      getSchoolId(req),
      getParamId(req),
      req.query.academicSessionId as string,
      req.query.termId as string,
    );

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to retrieve results",
    });
  }
}

export async function calculateTermPositionsController(
  req: Request,
  res: Response,
) {
  try {
    if (!req.auth) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    const parsed =
      generateClassTermResultsSchema.safeParse(
        req.body,
      );

    if (!parsed.success) {
      return res.status(400).json({
        message: "Validation failed",
        errors: parsed.error.flatten(),
      });
    }

    const {
      academicSessionId,
      termId,
      classId,
    } = parsed.data;

    const results =
      await calculateTermPositions(
        req.auth.schoolId,
        academicSessionId,
        termId,
        classId,
      );

    return res.status(200).json({
      message:
        "Term result positions calculated successfully",

      data: results,
    });
  } catch (error) {
    console.error(
      "Calculate term positions error:",
      error,
    );

    return res.status(400).json({
      message:
        error instanceof Error
          ? error.message
          : "Failed to calculate term positions",
    });
  }
}

export async function publishTermResultController(
  req: Request,
  res: Response,
) {
  try {
    const result = await publishTermResult(
      getSchoolId(req),
      req.body.studentId,
      req.body.academicSessionId,
      req.body.termId,
    );

    return res.status(200).json({
      success: true,
      message: "Term result published successfully",
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to publish term result",
    });
  }
}

export async function generateClassSubjectResultsController(
  req: Request,
  res: Response,
) {
  try {
    // ---------------------------------------------
    // 1. Verify authentication
    // ---------------------------------------------

    if (!req.auth) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    // ---------------------------------------------
    // 2. Validate request body
    // ---------------------------------------------

    const parsed =
      generateClassSubjectResultsSchema.safeParse(
        req.body,
      );

    if (!parsed.success) {
      return res.status(400).json({
        message: "Validation failed",
        errors: parsed.error.flatten(),
      });
    }

    const {
      academicSessionId,
      termId,
      classId,
      classSubjectId,
    } = parsed.data;

    // ---------------------------------------------
    // 3. Generate results
    // ---------------------------------------------

    const result =
      await generateClassSubjectResults(
        req.auth.schoolId,
        req.auth.userId,
        req.auth.roles,
        academicSessionId,
        termId,
        classId,
        classSubjectId,
      );

    // ---------------------------------------------
    // 4. Return response
    // ---------------------------------------------

    return res.status(200).json({
      message:
        "Class subject results generated successfully",

      data: result,
    });
  } catch (error) {
    console.error(
      "Generate class subject results error:",
      error,
    );

    return res.status(400).json({
      message:
        error instanceof Error
          ? error.message
          : "Failed to generate class subject results",
    });
  }
}

export async function generateClassTermResultsController(
  req: Request,
  res: Response,
) {
  try {
    if (!req.auth) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    const parsed =
      generateClassTermResultsSchema.safeParse(
        req.body,
      );

    if (!parsed.success) {
      return res.status(400).json({
        message: "Validation failed",
        errors: parsed.error.flatten(),
      });
    }

    const {
      academicSessionId,
      termId,
      classId,
    } = parsed.data;

    const result =
      await generateClassTermResults(
        req.auth.schoolId,
        academicSessionId,
        termId,
        classId,
      );

    return res.status(200).json({
      message:
        "Class term results generated successfully",

      data: result,
    });
  } catch (error) {
    console.error(
      "Generate class term results error:",
      error,
    );

    return res.status(400).json({
      message:
        error instanceof Error
          ? error.message
          : "Failed to generate class term results",
    });
  }
}


export async function publishClassTermResultsController(
  req: Request,
  res: Response,
) {
  try {
    if (!req.auth) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    const parsed =
      generateClassTermResultsSchema.safeParse(
        req.body,
      );

    if (!parsed.success) {
      return res.status(400).json({
        message: "Validation failed",
        errors: parsed.error.flatten(),
      });
    }

    const {
      academicSessionId,
      termId,
      classId,
    } = parsed.data;

    const result =
      await publishClassTermResults(
        req.auth.schoolId,
        academicSessionId,
        termId,
        classId,
      );

    return res.status(200).json({
      message:
        "Class term results published successfully",
      data: result,
    });
  } catch (error) {
    console.error(
      "Publish class term results error:",
      error,
    );

    return res.status(400).json({
      message:
        error instanceof Error
          ? error.message
          : "Failed to publish class term results",
    });
  }
}


export async function getStudentResultHistoryController(
  req: Request,
  res: Response,
) {
  try {
    // ---------------------------------------------
    // 1. Authentication
    // ---------------------------------------------

    if (!req.auth) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    // ---------------------------------------------
    // 2. Route parameter
    // ---------------------------------------------

    const { studentId } = req.params;

    // ---------------------------------------------
    // 3. Validate parameter
    // ---------------------------------------------

    if (
      typeof studentId !== "string"
    ) {
      return res.status(400).json({
        message:
          "studentId is required",
      });
    }

    // ---------------------------------------------
    // 4. Authorization
    // ---------------------------------------------

    const authorized =
      await canAccessStudentResults(
        req.auth.schoolId,
        req.auth.userId,
        req.auth.roles,
        studentId,
      );

    if (!authorized) {
      return res.status(403).json({
        message:
          "You are not authorized to view this student's results",
      });
    }

    // ---------------------------------------------
    // 5. Retrieve history
    // ---------------------------------------------

    const result =
      await getStudentResultHistory(
        req.auth.schoolId,
        studentId,
      );

    // ---------------------------------------------
    // 6. Response
    // ---------------------------------------------

    return res.status(200).json({
      message:
        "Student result history retrieved successfully",

      data: result,
    });
  } catch (error) {
    console.error(
      "Get student result history error:",
      error,
    );

    return res.status(400).json({
      message:
        error instanceof Error
          ? error.message
          : "Failed to retrieve result history",
    });
  }
}

export async function getClassTermResultsController(
  req: Request,
  res: Response,
) {
  try {
    // ---------------------------------------------
    // 1. Authentication
    // ---------------------------------------------

    if (!req.auth) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    // ---------------------------------------------
    // 2. Extract route parameters
    // ---------------------------------------------

    const {
      classId,
      academicSessionId,
      termId,
    } = req.params;

    // ---------------------------------------------
    // 3. Validate route parameters
    // ---------------------------------------------

    if (
      typeof classId !== "string" ||
      typeof academicSessionId !== "string" ||
      typeof termId !== "string"
    ) {
      return res.status(400).json({
        message:
          "classId, academicSessionId and termId are required",
      });
    }

    // ---------------------------------------------
    // 4. Get class term results
    // ---------------------------------------------

    const result =
      await getClassTermResults(
        req.auth.schoolId,
        classId,
        academicSessionId,
        termId,
      );

    // ---------------------------------------------
    // 5. Return response
    // ---------------------------------------------

    return res.status(200).json({
      message:
        "Class term results retrieved successfully",
      data: result,
    });
  } catch (error) {
    console.error(
      "Get class term results error:",
      error,
    );

    return res.status(400).json({
      message:
        error instanceof Error
          ? error.message
          : "Failed to retrieve class term results",
    });
  }
}



export async function getStudentTermResultController(
  req: Request,
  res: Response,
) {
  try {
    // ---------------------------------------------
    // 1. Authentication
    // ---------------------------------------------

    if (!req.auth) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    // ---------------------------------------------
    // 2. Route parameters
    // ---------------------------------------------

    const {
      studentId,
      academicSessionId,
      termId,
    } = req.params;

    // ---------------------------------------------
    // 3. Validate parameters
    // ---------------------------------------------

    if (
      typeof studentId !== "string" ||
      typeof academicSessionId !== "string" ||
      typeof termId !== "string"
    ) {
      return res.status(400).json({
        message:
          "studentId, academicSessionId and termId are required",
      });
    }

    // ---------------------------------------------
    // 4. Authorization
    // ---------------------------------------------

    const authorized =
      await canAccessStudentResults(
        req.auth.schoolId,
        req.auth.userId,
        req.auth.roles,
        studentId,
      );

    if (!authorized) {
      return res.status(403).json({
        message:
          "You are not authorized to view this student's results",
      });
    }

    // ---------------------------------------------
    // 5. Retrieve result
    // ---------------------------------------------

    const result =
      await getStudentTermResult(
        req.auth.schoolId,
        studentId,
        academicSessionId,
        termId,
      );

    // ---------------------------------------------
    // 6. Response
    // ---------------------------------------------

    return res.status(200).json({
      message:
        "Student term result retrieved successfully",
      data: result,
    });
  } catch (error) {
    console.error(
      "Get student term result error:",
      error,
    );

    return res.status(400).json({
      message:
        error instanceof Error
          ? error.message
          : "Failed to retrieve student term result",
    });
  }
}