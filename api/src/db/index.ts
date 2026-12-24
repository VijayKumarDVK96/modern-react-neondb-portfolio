import { attachDatabasePool } from '@neon/functions'
import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import * as schema from './schema'

/**
 * One pool per isolate, created at module scope and reused across requests.
 * Neon Functions are long-running, so a persistent `pg` pool is the right fit
 * (the serverless HTTP driver is for isolated, lambda-style runtimes).
 *
 * `attachDatabasePool` keeps an idle-client disconnect from becoming an
 * uncaughtException that kills the isolate.
 */
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
})

attachDatabasePool(pool)

export const db = drizzle(pool, { schema })
export { schema }
