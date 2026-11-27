import "dotenv/config";
import type { SignOptions } from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is not configured");
}

const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1d";

export const authConfig: {
  jwtSecret: string;
  jwtExpiresIn: SignOptions["expiresIn"];
} = {
  jwtSecret: JWT_SECRET,
  jwtExpiresIn: JWT_EXPIRES_IN as SignOptions["expiresIn"],
};