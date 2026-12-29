import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { PGlite } from '@electric-sql/pglite'

const HERE = import.meta.dirname
const MIGRATIONS = path.resolve(HERE, '../../supabase/migrations')

export const IDS = {
  household: '10000000-0000-4000-8000-000000000001',
  luca: '20000000-0000-4000-8000-000000000001',
  pareja: '20000000-0000-4000-8000-000000000002',
  ajeno: '20000000-0000-4000-8000-000000000003',
  otherHousehold: '10000000-0000-4000-8000-000000000002',
}

export async function openDatabase(dataDir) {
  const db = await PGlite.create(dataDir)
  const { rows } = await db.query("select to_regclass('auth.users') is not null as ready")
  if (!rows[0].ready) await createEverything(db)
  return db
}

async function createEverything(db) {
  await db.exec(readFileSync(path.join(HERE, 'bootstrap.sql'), 'utf8'))
  for (const file of readdirSync(MIGRATIONS).sort()) {
    await db.exec(readFileSync(path.join(MIGRATIONS, file), 'utf8'))
  }
  await db.exec(readFileSync(path.join(HERE, 'users.sql'), 'utf8'))
}

/** Ejecuta como lo haría la app: rol authenticated y RLS activo. */
export function asUser(db, userId, run) {
  return db.transaction(async (tx) => {
    await tx.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: userId ?? '' })])
    await tx.exec(`set local role ${userId ? 'authenticated' : 'anon'}`)
    return run(tx)
  })
}
