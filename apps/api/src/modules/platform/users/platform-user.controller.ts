import type { Request, Response } from "express";
import { listPlatformUsers } from "./platform-user.repository.js";

export async function listPlatformUsersController(
  req: Request,
  res: Response,
) {
  const users = await listPlatformUsers();

  return res.status(200).json({
    success: true,
    data: users,
  });
}
