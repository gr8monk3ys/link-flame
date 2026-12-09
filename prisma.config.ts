import { defineConfig } from 'prisma/config'

// Prisma 7 no longer reads .env by itself. CI and Vercel set the variables
// directly, so a missing .env is fine.
try {
  process.loadEnvFile()
} catch {}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'ts-node --compiler-options {"module":"CommonJS"} prisma/seed.ts',
  },
  datasource: {
    // Migrations need the direct (non-pooled) connection; Neon's pooler
    // cannot run them.
    url: process.env.DIRECT_URL ?? process.env.DATABASE_URL,
  },
})
