import type { NextFunction, Request, Response } from "express";

import {
  createStudent,
  getStudents,
  getStudentById,
  updateStudent,
  deactivateStudent,
  activateStudent,
    lookupStudents as lookupStudentsService,
} from "./student.service.js";
import { StudentListQuery, studentLookupQuerySchema } from "./student.schema.js";

export async function createStudentController(
  req: Request,
  res: Response,
) {
  console.log("\n========== CREATE STUDENT ==========");

  console.log("REQUEST METHOD:", req.method);
  console.log("REQUEST URL:", req.originalUrl);
  console.log("REQUEST BODY:", req.body);
  console.log("REQUEST AUTH:", req.auth);

  try {
    if (!req.auth) {
      console.error(
        "CREATE STUDENT ERROR: Authentication missing",
      );

      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    console.log(
      "CREATE STUDENT SCHOOL ID:",
      req.auth.schoolId,
    );

    console.log(
      "CREATE STUDENT INPUT:",
      req.body,
    );

    const result = await createStudent(
      req.auth.schoolId,
      req.body,
    );

    console.log(
      "CREATE STUDENT SERVICE RESULT:",
      result,
    );

    const response = {
      success: true,
      message: "Student created successfully",
      data: result,
    };

    console.log(
      "CREATE STUDENT RESPONSE:",
      response,
    );

    console.log("====================================\n");

    return res.status(201).json(response);
  } catch (error) {
    console.error(
      "========== CREATE STUDENT FAILED ==========",
    );

    console.error(
      "CREATE STUDENT ERROR:",
      error,
    );

    if (error instanceof Error) {
      console.error(
        "ERROR MESSAGE:",
        error.message,
      );

      console.error(
        "ERROR STACK:",
        error.stack,
      );
    }

    console.error(
      "REQUEST BODY:",
      req.body,
    );

    console.error(
      "REQUEST AUTH:",
      req.auth,
    );

    console.error(
      "============================================\n",
    );

    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to create student",
    });
  }
}

export async function getStudentsController(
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

    const query = req.validatedQuery as StudentListQuery;

    console.log("STUDENT QUERY:", query);
    console.log("STUDENT AUTH:", req.auth);

    const students = await getStudents(
      req.auth.schoolId,
      query,
    );

    return res.status(200).json({
      success: true,
      message: "Students retrieved successfully",
      data: students,
    });
  } catch (error) {
    console.error("GET STUDENTS ERROR:", error);

    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to fetch students",
    });
  }
}
export async function getStudentByIdController(
  req: Request,
  res: Response
) {
  try {
    if (!req.auth) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const studentId = req.params.id;

    if (typeof studentId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID",
      });
    }

    const student = await getStudentById(
      req.auth.schoolId,
      studentId
    );

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: student,
    });
  } catch (error) {
    console.error("Get student error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve student",
    });
  }
}

export async function updateStudentController(
  req: Request,
  res: Response
) {
  try {
    if (!req.auth) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const studentId = req.params.id;

    if (typeof studentId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID",
      });
    }

    const student = await updateStudent(
      req.auth.schoolId,
      studentId,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: "Student updated successfully",
      data: student,
    });
  } catch (error) {
    console.error("Update student error:", error);

    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to update student",
    });
  }
}

export async function deactivateStudentController(
  req: Request,
  res: Response
) {
  try {
    if (!req.auth) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const studentId = req.params.id;

    if (typeof studentId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID",
      });
    }

    const student = await deactivateStudent(
      req.auth.schoolId,
      studentId
    );

    return res.status(200).json({
      success: true,
      message: "Student deactivated successfully",
      data: student,
    });
  } catch (error) {
    console.error("Deactivate student error:", error);

    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to deactivate student",
    });
  }
}


export async function activateStudentController(
  req: Request,
  res: Response
) {
  try {
    if (!req.auth) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const studentId = req.params.id;

    if (typeof studentId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID",
      });
    }

    const student = await activateStudent(
      req.auth.schoolId,
      studentId
    );

    return res.status(200).json({
      success: true,
      message: "Student deactivated successfully",
      data: student,
    });
  } catch (error) {
    console.error("Deactivate student error:", error);

    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to deactivate student",
    });
  }
}


export async function lookupStudents(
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
      studentLookupQuerySchema.safeParse(
        req.query,
      );

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid student lookup query",
        errors: result.error.flatten(),
      });
    }

  const students =
  await lookupStudentsService(
    req.auth.schoolId,
    result.data,
  );
    return res.status(200).json({
      success: true,
      message: "Student lookup successful",
      data: students,
    });
  } catch (error) {
    next(error);
  }
}

