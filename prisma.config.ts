// import "dotenv/config";
// import { defineConfig, env } from "prisma/config";

// export default defineConfig({
//   schema: "prisma/schema.prisma",

//   migrations: {
//     path: "prisma/migrations",
//     seed: "npm run prisma:seed",
//   },

//   datasource: {
//     url: env("DATABASE_URL"),
//   },
// });

import 'dotenv/config'
import { defineConfig } from 'prisma/config'

const migrationDatabaseUrl =
  process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL

if (!migrationDatabaseUrl) {
  throw new Error('DATABASE_URL_UNPOOLED or DATABASE_URL must be configured.')
}

export default defineConfig({
  schema: 'prisma/schema.prisma',

  migrations: {
    path: 'prisma/migrations',
    seed: 'npm run prisma:seed',
  },

  datasource: {
    url: migrationDatabaseUrl,
  },
})
