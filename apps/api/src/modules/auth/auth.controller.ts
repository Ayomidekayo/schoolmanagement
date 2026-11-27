import type { Request, Response } from "express";

import {
  loginSchema,
  registerSchoolSchema,
  verifyEmailSchema,
} from "./auth.schema.js";

import {
  getCurrentUser,
  login,
  registerSchool,
  verifyEmail,
} from "./auth.service.js";

const isDevelopment = process.env.NODE_ENV !== "production";

function devLog(message: string, data?: unknown) {
  if (isDevelopment) {
    console.log(`[AUTH DEV] ${message}`, data ?? "");
  }
}
function getAuthDebugInfo(data: unknown) {
  const record =
    typeof data === "object" && data !== null
      ? (data as Record<string, unknown>)
      : {};

  const user =
    typeof record.user === "object" && record.user !== null
      ? (record.user as Record<string, unknown>)
      : {};

  const school =
    typeof record.school === "object" && record.school !== null
      ? (record.school as Record<string, unknown>)
      : {};

  const roles = Array.isArray(record.roles) ? record.roles : [];
  const permissions = Array.isArray(record.permissions)
    ? record.permissions
    : [];

  return {
    userId: user.id ?? null,
    schoolId: school.id ?? null,
    schoolName: school.name ?? null,
    roles,
    permissionsCount: permissions.length,
    permissions: permissions.slice(0, 20),
    hasAccessToken: Boolean(record.accessToken),
  };
}

function logAuthError(label: string, error: unknown) {
  if (error instanceof Error) {
    console.error(label, {
      name: error.name,
      message: error.message,
      stack: error.stack,
    });
    return;
  }

  console.error(label, error);
}

export async function registerSchoolController(
  req: Request,
  res: Response,
) {
  devLog("School registration request received");

  try {
    const result = registerSchoolSchema.safeParse(req.body);

    if (!result.success) {
      devLog(
        "Registration validation failed",
        result.error.flatten().fieldErrors,
      );

      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: result.error.flatten().fieldErrors,
      });
    }

    devLog("Registering school account", {
      email: result.data.email,
      schoolName: result.data.schoolName,
    });

    const registration = await registerSchool(result.data);

    devLog("School registration completed", {
      userId: registration.user.id,
      email: registration.user.email,
      schoolId: registration.school.id,
      schoolName: registration.school.name,
      requiresEmailVerification:
        registration.requiresEmailVerification,
    });

    if (registration.requiresEmailVerification) {
      devLog(
        "Email verification is required. Check the email delivery service for the verification link.",
      );
    } else {
      devLog(
        "Email verification is disabled. The account can sign in immediately.",
      );
    }

    return res.status(201).json({
      success: true,
      message: registration.requiresEmailVerification
        ? "School registered successfully. Please check your email to verify your account."
        : "School registered successfully. You can now sign in.",
      data: registration,
    });
  } catch (error) {
    logAuthError("[AUTH DEV] Register school error:", error);

    const message =
      error instanceof Error
        ? error.message
        : "Something went wrong";

    const status = message.includes("already exists")
      ? 409
      : 400;

    return res.status(status).json({
      success: false,
      message,
    });
  }
}

export async function verifyEmailController(
  req: Request,
  res: Response,
) {
  devLog("Email verification request received");

  try {
    const result = verifyEmailSchema.safeParse(req.body);

    if (!result.success) {
      devLog(
        "Email verification validation failed",
        result.error.flatten().fieldErrors,
      );

      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: result.error.flatten().fieldErrors,
      });
    }

    devLog("Verification token received. Processing verification...");

    const data = await verifyEmail(result.data);

    devLog("Email verification completed successfully");

    return res.status(200).json({
      success: true,
      message:
        "Email verified successfully. You can now sign in.",
      data,
    });
  } catch (error) {
    logAuthError("[AUTH DEV] Verify email error:", error);

    const message =
      error instanceof Error
        ? error.message
        : "Something went wrong";

    return res.status(400).json({
      success: false,
      message,
    });
  }
}

export async function loginController(
  req: Request,
  res: Response,
) {
  console.log("[AUTH DEBUG] Login request received");

  try {
    const result = loginSchema.safeParse(req.body);

    if (!result.success) {
      console.error(
        "[AUTH DEBUG] Login validation failed:",
        result.error.flatten().fieldErrors,
      );

      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: result.error.flatten().fieldErrors,
      });
    }

    const data = await login(result.data);

    console.log(
      "[AUTH DEBUG] Login successful:",
      getAuthDebugInfo(data),
    );

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data,
    });
  } catch (error) {
    logAuthError("[AUTH DEBUG] Login failed:", error);

    const message =
      error instanceof Error ? error.message : "Something went wrong";

    return res.status(401).json({
      success: false,
      message,
    });
  }
}

export async function meController(
  req: Request,
  res: Response,
) {
  console.log("[AUTH DEBUG] Current user request");

  try {
    if (!req.auth) {
      console.error("[AUTH DEBUG] req.auth is missing");

      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    console.log("[AUTH DEBUG] Auth middleware data:", {
      userId: req.auth.userId,
      membershipId: req.auth.membershipId,
      schoolId: req.auth.schoolId,
      roles: req.auth.roles,
    });

    const data = await getCurrentUser({
      userId: req.auth.userId,
      membershipId: req.auth.membershipId,
      schoolId: req.auth.schoolId,
    });

    console.log(
      "[AUTH DEBUG] Current user response:",
      getAuthDebugInfo(data),
    );

    return res.status(200).json({
      success: true,
      message: "Authenticated user retrieved successfully",
      data,
    });
  } catch (error) {
    logAuthError("[AUTH DEBUG] Get current user failed:", error);

    return res.status(401).json({
      success: false,
      message: "Unable to retrieve authenticated user",
    });
  }
}
