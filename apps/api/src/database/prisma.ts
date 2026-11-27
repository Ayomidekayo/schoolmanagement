// import "dotenv/config";

// import { PrismaPg } from "@prisma/adapter-pg";
// import { PrismaClient } from "../generated/prisma/client.js";

// const connectionString = process.env.DATABASE_URL;

// if (!connectionString) {
//   throw new Error("DATABASE_URL is not configured");
// }

// const adapter = new PrismaPg({
//   connectionString,
// });

// export const prisma = new PrismaClient({
//   adapter,
// });


import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.js";

// ============================================================
// DATABASE CONFIGURATION
// ============================================================

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error(
    "DATABASE_URL is not configured",
  );
}

// ============================================================
// CONNECTION POOL CONFIGURATION
// ============================================================

function getPositiveInteger(
  name: string,
  fallback: number,
): number {
  const value = process.env[name];

  if (value === undefined) {
    return fallback;
  }

  const parsed = Number(value);

  if (
    !Number.isSafeInteger(parsed) ||
    parsed < 1
  ) {
    throw new Error(
      `${name} must be a positive integer`,
    );
  }

  return parsed;
}

const poolConfig = {
  max: getPositiveInteger(
    "DB_POOL_MAX",
    10,
  ),

  connectionTimeoutMillis:
    getPositiveInteger(
      "DB_CONNECTION_TIMEOUT_MS",
      15_000,
    ),

  idleTimeoutMillis:
    getPositiveInteger(
      "DB_IDLE_TIMEOUT_MS",
      30_000,
    ),
};

// ============================================================
// PRISMA ADAPTER
// ============================================================

const adapter = new PrismaPg({
  connectionString,
  ...poolConfig,
});

// ============================================================
// SHARED PRISMA CLIENT
// ============================================================

export const prisma = new PrismaClient({
  adapter,
});