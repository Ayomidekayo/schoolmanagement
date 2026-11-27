import type { NextFunction, Request, Response } from "express";

import {
  createParentSchema,
  updateParentSchema,
  linkParentToStudentSchema,
  parentLookupQuerySchema,
  studentParentLinkSchema,
  createAndLinkParentSchema,
  studentParentSearchSchema,
} from "./parent.schema.js";

import {
  createParent,
  getParents,
  getParentById,
  updateParent,
  linkParentToStudent,
  unlinkParentFromStudent,
  deactivateParent,
  activateParent,
  lookupParentsService,
  getParentsForStudent,
  linkExistingParentToStudent,
} from "./parent.service.js";
import { createAndLinkParentToStudent, searchParentsForStudent } from "./parent.repository.js";

/** POST /parents */
export async function createParentController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  if (!req.auth) {
    return res.status(401).json({ success: false, message: "Unauthorized" });
  }

  try {
    const input = createParentSchema.parse(req.body);
    const parent = await createParent(req.auth.schoolId, input);

    return res.status(201).json({
      success: true,
      message: "Parent created successfully",
      data: parent,
    });
  } catch (error) {
    return next(error);
  }
}

/** GET /parents */
export async function getParentsController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  if (!req.auth) {
    return res.status(401).json({ success: false, message: "Unauthorized" });
  }

  try {
    const includeInactive = req.query.includeInactive === "true";
    const parents = await getParents(req.auth.schoolId, includeInactive);

    return res.status(200).json({
      success: true,
      message: "Parents retrieved successfully",
      data: parents,
    });
  } catch (error) {
    return next(error);
  }
}

/** GET /parents/:id */
export async function getParentByIdController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  if (!req.auth) {
    return res.status(401).json({ success: false, message: "Unauthorized" });
  }

  const parentId = req.params.id;
  if (typeof parentId !== "string" || !parentId) {
    return res.status(400).json({ success: false, message: "Parent ID is required" });
  }

  try {
    const parent = await getParentById(req.auth.schoolId, parentId);
    if (!parent) {
      return res.status(404).json({ success: false, message: "Parent not found" });
    }

    return res.status(200).json({
      success: true,
      message: "Parent retrieved successfully",
      data: parent,
    });
  } catch (error) {
    return next(error);
  }
}

/** PATCH /parents/:id */
export async function updateParentController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  if (!req.auth) {
    return res.status(401).json({ success: false, message: "Unauthorized" });
  }

  const parentId = req.params.id;
  if (typeof parentId !== "string" || !parentId) {
    return res.status(400).json({ success: false, message: "Parent ID is required" });
  }

  try {
    const input = updateParentSchema.parse(req.body);
    const parent = await updateParent(req.auth.schoolId, parentId, input);

    return res.status(200).json({
      success: true,
      message: "Parent updated successfully",
      data: parent,
    });
  } catch (error) {
    return next(error);
  }
}

/** POST /parents/:id/students */
export async function linkParentToStudentController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  if (!req.auth) {
    return res.status(401).json({ success: false, message: "Unauthorized" });
  }

  const parentId = req.params.id;
  if (typeof parentId !== "string" || !parentId) {
    return res.status(400).json({ success: false, message: "Parent ID is required" });
  }

  try {
    const input = linkParentToStudentSchema.parse(req.body);
    const relationship = await linkParentToStudent(
      req.auth.schoolId,
      parentId,
      input,
    );

    return res.status(201).json({
      success: true,
      message: "Parent linked to student successfully",
      data: relationship,
    });
  } catch (error) {
    return next(error);
  }
}

/** DELETE /parents/:id/students/:studentId */
export async function unlinkParentFromStudentController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  if (!req.auth) {
    return res.status(401).json({ success: false, message: "Unauthorized" });
  }

  const parentId = req.params.id;
  const studentId = req.params.studentId;
  if (
    typeof parentId !== "string" || !parentId ||
    typeof studentId !== "string" || !studentId
  ) {
    return res.status(400).json({
      success: false,
      message: "Parent ID and student ID are required",
    });
  }

  try {
    await unlinkParentFromStudent(req.auth.schoolId, parentId, studentId);
    return res.status(200).json({
      success: true,
      message: "Parent unlinked from student successfully",
    });
  } catch (error) {
    return next(error);
  }
}

/** PATCH /parents/:id/deactivate */
export async function deactivateParentController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  if (!req.auth) {
    return res.status(401).json({ success: false, message: "Unauthorized" });
  }

  const parentId = req.params.id;
  if (typeof parentId !== "string" || !parentId) {
    return res.status(400).json({ success: false, message: "Parent ID is required" });
  }

  try {
    const parent = await deactivateParent(req.auth.schoolId, parentId);
    return res.status(200).json({
      success: true,
      message: "Parent deactivated successfully",
      data: parent,
    });
  } catch (error) {
    return next(error);
  }
}

/** PATCH /parents/:id/activate */
export async function activateParentController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  if (!req.auth) {
    return res.status(401).json({ success: false, message: "Unauthorized" });
  }

  const parentId = req.params.id;
  if (typeof parentId !== "string" || !parentId) {
    return res.status(400).json({ success: false, message: "Parent ID is required" });
  }

  try {
    const parent = await activateParent(req.auth.schoolId, parentId);
    return res.status(200).json({
      success: true,
      message: "Parent activated successfully",
      data: parent,
    });
  } catch (error) {
    return next(error);
  }
}

/** GET /parents/lookup */
export async function lookupParents(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  if (!req.auth) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  const parsed = parentLookupQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid parent lookup query",
      errors: parsed.error.flatten(),
    });
  }

  try {
    const parents = await lookupParentsService(req.auth.schoolId, parsed.data);
    return res.status(200).json({
      success: true,
      message: "Parent lookup successful",
      data: parents,
    });
  } catch (error) {
    return next(error);
  }
}



export async function getParentsForStudentController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  if (!req.auth) {
    return res.status(401).json({ success: false, message: "Authentication required" });
  }

  const studentId = req.params.studentId;
  if (typeof studentId !== "string" || !studentId) {
    return res.status(400).json({ success: false, message: "Student ID is required" });
  }

  try {
    const data = await getParentsForStudent(req.auth.schoolId, studentId);
    return res.status(200).json({
      success: true,
      message: "Student parents retrieved successfully",
      data,
    });
  } catch (error) {
    return next(error);
  }
}

export async function searchParentsForStudentController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  if (!req.auth) {
    return res.status(401).json({ success: false, message: "Authentication required" });
  }

  const studentId = req.params.studentId;
  if (typeof studentId !== "string" || !studentId) {
    return res.status(400).json({ success: false, message: "Student ID is required" });
  }

  const parsed = studentParentSearchSchema.safeParse(req.query);
  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid parent search query",
      errors: parsed.error.flatten(),
    });
  }

  try {
    const data = await searchParentsForStudent(
      req.auth.schoolId,
      studentId,
      parsed.data,
    );
    return res.status(200).json({
      success: true,
      message: "Parent search completed successfully",
      data,
    });
  } catch (error) {
    return next(error);
  }
}

export async function linkExistingParentToStudentController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  if (!req.auth) {
    return res.status(401).json({ success: false, message: "Authentication required" });
  }

  const studentId = req.params.studentId;
  if (typeof studentId !== "string" || !studentId) {
    return res.status(400).json({ success: false, message: "Student ID is required" });
  }

  const parsed = studentParentLinkSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid parent relationship",
      errors: parsed.error.flatten(),
    });
  }

  try {
    const { parentId, ...relationship } = parsed.data;
    const data = await linkExistingParentToStudent(
      req.auth.schoolId,
      studentId,
      { parentId, ...relationship },
    );
    return res.status(201).json({
      success: true,
      message: "Parent linked to student successfully",
      data,
    });
  } catch (error) {
    return next(error);
  }
}

export async function createAndLinkParentToStudentController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  if (!req.auth) {
    return res.status(401).json({ success: false, message: "Authentication required" });
  }

  const studentId = req.params.studentId;
  if (typeof studentId !== "string" || !studentId) {
    return res.status(400).json({ success: false, message: "Student ID is required" });
  }

  const parsed = createAndLinkParentSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid parent details or relationship",
      errors: parsed.error.flatten(),
    });
  }

  try {
    const data = await createAndLinkParentToStudent(
      req.auth.schoolId,
      studentId,
      parsed.data,
    );
    return res.status(201).json({
      success: true,
      message: "Parent created and linked successfully",
      data,
    });
  } catch (error) {
    return next(error);
  }
}
