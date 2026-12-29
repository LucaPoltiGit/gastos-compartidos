// La base de la versión de escritorio. Usa las mismas migraciones que Supabase.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { PGlite } from '../local-backend/node_modules/@electric-sql/pglite/dist/index.js'
import { PROJECT } from './paths.mjs'

const MIGRATIONS = path.join(PROJECT, 'supabase/migrations')
const BOOTSTRAP = path.join(PROJECT, 'tools/local-backend/bootstrap.sql')

const FIRST_HOUSEHOLD = `
  insert into auth.users (id, email, password) values (gen_random_uuid(), 'local', '');
  insert into public.households (name) values ('Casa');
  insert into public.household_members (household_id, user_id, display_name, color_token)
    select h.id, u.id, 'Luca', 'category-4' from public.households h, auth.users u;
  insert into public.household_members (household_id, display_name, color_token)
    select id, 'Dai', 'category-7' from public.households;`

/** Aplica lo que falte. Así una versión nueva de la app actualiza la base sin perder datos. */
async function migrate(db) {
  await db.exec('create schema if not exists local; create table if not exists local.migrations (name text primary key)')
  const { rows } = await db.query('select name from local.migrations')
  const applied = new Set(rows.map(({ name }) => name))
  for (const name of readdirSync(MIGRATIONS).sort().filter((file) => !applied.has(file))) {
    await db.transaction(async (tx) => {
      await tx.exec(readFileSync(path.join(MIGRATIONS, name), 'utf8'))
      await tx.query('insert into local.migrations (name) values ($1)', [name])
    })
  }
}

export async function openLocalDatabase(dataDir) {
  const isNew = !dataDir || !existsSync(path.join(dataDir, 'PG_VERSION'))
  const db = await PGlite.create(dataDir)
  const { rows } = await db.query("select to_regclass('auth.users') is not null as ready")
  if (!rows[0].ready) await db.transaction((tx) => tx.exec(readFileSync(BOOTSTRAP, 'utf8')))
  await migrate(db)
  const { rows: households } = await db.query('select id from public.households')
  if (households.length === 0) await db.transaction((tx) => tx.exec(FIRST_HOUSEHOLD))
  return { db, isNew }
}

/** Hay un solo usuario y no hace falta contraseña: quien abre la PC, entra. */
export async function readOwner(db) {
  const { rows } = await db.query('select user_id from public.household_members where user_id is not null limit 1')
  return rows[0].user_id
}
