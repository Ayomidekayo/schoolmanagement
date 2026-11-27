import type { Request, Response } from "express";

import {
  createProgram,
  getPrograms,
  getProgramById,
  updateProgram,
  deactivateProgram,
  getProgramsForClass,
  updateProgramClasses,
} from "./program.service.js";

import {
  replaceProgramClassesSchema,
  type CreateProgramInput,
  type ProgramListQuery,
  type UpdateProgramInput,
} from "./program.schema.js";
import z from "zod";

export async function createProgramController(
  req: Request,
  res: Response,
) {
  try {
    if (!req.auth) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const input =
      req.body as CreateProgramInput;

    const program =
      await createProgram(
        req.auth.schoolId,
        input,
      );

    return res.status(201).json({
      success: true,
      message: "Program created successfully",
      data: program,
    });
  } catch (error) {
    console.error(
      "Create program error:",
      error,
    );

    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to create program",
    });
  }
}

export async function getProgramsController(
  req: Request,
  res: Response,
) {
  try {
    if (!req.auth) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const query =
      req.validatedQuery as ProgramListQuery;

    const programs =
      await getPrograms(
        req.auth.schoolId,
        query,
      );

    return res.status(200).json({
      success: true,
      data: programs,
    });
  } catch (error) {
    console.error(
      "Get programs error:",
      error,
    );

    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to fetch programs",
    });
  }
}

export async function getProgramByIdController(
  req: Request,
  res: Response,
) {
  try {
    if (!req.auth) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const programId = req.params.id;

    if (typeof programId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid program ID",
      });
    }

    const program =
      await getProgramById(
        req.auth.schoolId,
        programId,
      );

    if (!program) {
      return res.status(404).json({
        success: false,
        message: "Program not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: program,
    });
  } catch (error) {
    console.error(
      "Get program error:",
      error,
    );

    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to retrieve program",
    });
  }
}

export async function updateProgramController(
  req: Request,
  res: Response,
) {
  try {
    if (!req.auth) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const programId = req.params.id;

    if (typeof programId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid program ID",
      });
    }

    const input =
      req.body as UpdateProgramInput;

    const program =
      await updateProgram(
        req.auth.schoolId,
        programId,
        input,
      );

    if (!program) {
      return res.status(404).json({
        success: false,
        message: "Program not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Program updated successfully",
      data: program,
    });
  } catch (error) {
    console.error(
      "Update program error:",
      error,
    );

    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to update program",
    });
  }
}

export async function deactivateProgramController(
  req: Request,
  res: Response,
) {
  try {
    if (!req.auth) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const programId = req.params.id;

    if (typeof programId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid program ID",
      });
    }

    const program =
      await deactivateProgram(
        req.auth.schoolId,
        programId,
      );

    return res.status(200).json({
      success: true,
      message: "Program deactivated successfully",
      data: program,
    });
  } catch (error) {
    console.error(
      "Deactivate program error:",
      error,
    );

    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to deactivate program",
    });
  }
}

export async function getProgramsForClassController(
  req: Request,
  res: Response,
) {
  try {
    if (!req.auth) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const parsedClassId = z.string().uuid().safeParse(req.params.classId);

    if (!parsedClassId.success) {
      return res.status(400).json({
        success: false,
        message: "Class ID must be a valid UUID",
      });
    }

    const programs = await getProgramsForClass(
      req.auth.schoolId,
      parsedClassId.data,
    );

    return res.status(200).json({
      success: true,
      data: { programs },
    });
  } catch (error) {
    console.error("Get programs for class error:", error);

    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to retrieve departments for this class",
    });
  }
}



export async function updateProgramClassesController(
  req: Request,
  res: Response,
) {
  try {
    if (!req.auth) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const parsedProgramId = z.string().uuid().safeParse(req.params.id);
    if (!parsedProgramId.success) {
      return res.status(400).json({
        success: false,
        message: "Program ID must be a valid UUID",
      });
    }

    const parsedBody = replaceProgramClassesSchema.safeParse(req.body);
    if (!parsedBody.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid department class mappings",
        errors: parsedBody.error.flatten(),
      });
    }

    const mappings = await updateProgramClasses(
      req.auth.schoolId,
      parsedProgramId.data,
      parsedBody.data,
    );

    return res.status(200).json({
      success: true,
      message: "Department class mappings updated successfully",
      data: mappings,
    });
  } catch (error) {
    console.error("Update program class mappings error:", error);
    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to update department class mappings",
    });
  }
}