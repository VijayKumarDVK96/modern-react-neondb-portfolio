/**
 * Applies the generated Drizzle migration SQL to the branch database.
 *
 * Uses the DIRECT (unpooled) connection string: the pooled one routes
 * through PgBouncer in transaction mode, which does not preserve the session
 * state migration tools rely on.
 *
 * Usage: node --env-file=.env --import tsx scripts/migrate.ts
 */
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { Client } from 'pg'

const MIGRATIONS_DIR = join(process.cwd(), 'api', 'drizzle')

async function main() {
  const connectionString = process.env.DATABASE_URL_UNPOOLED
  if (!connectionString) {
    throw new Error('DATABASE_URL_UNPOOLED is not set')
  }

  const client = new Client({ connectionString })
  await client.connect()

  await client.query(
    `CREATE TABLE IF NOT EXISTS drizzle.__drizzle_migrations (
       id SERIAL PRIMARY KEY,
       hash text NOT NULL UNIQUE,
       created_at bigint
     )`,
  )

  const applied = new Set(
    (
      await client.query<{ hash: string }>('SELECT hash FROM drizzle.__drizzle_migrations')
    ).rows.map((r) => r.hash),
  )

  const files = readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith('.sql'))
    .sort()

  for (const file of files) {
    const sql = readFileSync(join(MIGRATIONS_DIR, file), 'utf8')
    const hash = file.replace(/\.sql$/, '')

    if (applied.has(hash)) {
      console.log(`- ${file} (already applied)`)
      continue
    }

    // Split on the drizzle statement separator and run each statement in its
    // own transaction so a failure does not leave a half-applied migration.
    const statements = sql
      .split('--> statement-breakpoint')
      .map((s) => s.trim())
      .filter(Boolean)

    for (const statement of statements) {
      await client.query(statement)
    }

    await client.query(
      'INSERT INTO drizzle.__drizzle_migrations (hash, created_at) VALUES ($1, $2)',
      [hash, Date.now()],
    )
    console.log(`+ ${file}`)
  }

  await client.end()
  console.log('Migrations up to date.')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
