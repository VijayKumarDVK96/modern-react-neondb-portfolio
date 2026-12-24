import { defineConfig } from 'drizzle-kit'

/**
 * Migrations run against the DIRECT (unpooled) connection string — the pooled
 * one routes through PgBouncer in transaction mode, which breaks the session
 * state migration tools rely on.
 */
export default defineConfig({
  schema: './api/src/db/schema.ts',
  out: './api/drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL ?? '',
  },
})
