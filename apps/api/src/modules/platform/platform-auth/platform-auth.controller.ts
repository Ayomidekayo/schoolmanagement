import type { Request, Response } from "express";
import { platformLoginSchema } from "./platform-auth.schema.js";
import { loginPlatformUser } from "./platform-auth.service.js";

export async function platformLoginController(
  req: Request,
  res: Response,
) {
  const parsed = platformLoginSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid request",
      errors: parsed.error.flatten(),
    });
  }

  try {
    const result = await loginPlatformUser(parsed.data);

    return res.status(200).json({
      success: true,
      message: "Platform login successful",
      data: result,
    });
  } catch {
    return res.status(401).json({
      success: false,
      message: "Invalid platform credentials",
    });
  }
}
