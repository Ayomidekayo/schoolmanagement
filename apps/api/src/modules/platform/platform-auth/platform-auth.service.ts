import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { prisma } from "../../../database/prisma.js";
import { authConfig } from "../../../config/auth.js";



export async function loginPlatformUser(input: {
  email: string;
  password: string;
}) {
  const user = await prisma.user.findUnique({
    where: { email: input.email.trim().toLowerCase() },
    include: {
      platformRoles: true,
    },
  });

  if (!user || user.status !== "ACTIVE") {
    throw new Error("Invalid credentials");
  }

  if (user.platformRoles.length === 0) {
    throw new Error("Platform access denied");
  }

  const passwordMatches = await bcrypt.compare(
    input.password,
    user.passwordHash,
  );

  if (!passwordMatches) {
    throw new Error("Invalid credentials");
  }

  const roles = user.platformRoles.map((item) => item.role);

  const token = jwt.sign(
    {
      sub: user.id,
      platformRoles: roles,
      tokenType: "PLATFORM",
    },
    authConfig.jwtSecret,
    {
      expiresIn: authConfig.jwtExpiresIn,
    },
  );

  return {
    token,
    user: {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
    },
    roles,
  };
}
