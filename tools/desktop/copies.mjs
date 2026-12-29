// Cargar una copia reemplaza todo lo local. Si algo falla, queda como estaba.
import { createHash } from 'node:crypto'
import { mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const FORMAT = { app: 'gastos-compartidos', formatVersion: 1 }
const USER_COLUMNS = ['user_id', 'created_by']

const countRows = (data) => Object.fromEntries(Object.entries(data).map(([table, rows]) => [table, rows.length]))

async function exportAll(tx) {
  const { rows } = await tx.query('select public.export_backup() as data')
  return rows[0].data
}

/** Con el mismo formato que las copias de la app: se puede volver a cargar. */
export async function saveSafetyCopy(db, folder) {
  const data = await exportAll(db)
  const exportedAt = new Date().toISOString()
  const checksum = createHash('sha256').update(JSON.stringify(data)).digest('hex')
  const file = { ...FORMAT, type: 'backup', fingerprint: null, cutoff: null, exportedAt, rowCounts: countRows(data), checksum, data }
  mkdirSync(folder, { recursive: true })
  const target = path.join(folder, `antes-de-importar-${exportedAt.replace(/[:.]/g, '-')}.json`)
  writeFileSync(target, JSON.stringify(file))
  return target
}

function findUsers(data) {
  const rows = Object.values(data).flat()
  return [...new Set(rows.flatMap((row) => USER_COLUMNS.map((column) => row[column])).filter(Boolean))]
}

const insertRows = (tx, table, rows) =>
  tx.query(`insert into public.${table} select * from jsonb_populate_recordset(null::public.${table}, $1)`, [rows])

/** Conserva los identificadores originales: una copia hecha acá también sirve en la app web. */
async function loadHousehold(tx, data) {
  await tx.exec('truncate public.households cascade; delete from auth.users')
  for (const id of findUsers(data)) {
    await tx.query("insert into auth.users (id, email, password) values ($1, $2, '')", [id, id])
  }
  await insertRows(tx, 'households', data.households)
  // Crear un hogar agrega categorías y medios iniciales: acá valen solo los de la copia.
  await tx.exec('delete from public.categories; delete from public.payment_methods')
  await insertRows(tx, 'household_members', data.household_members)
}

export async function replaceWithCopy(db, { data, exportedAt }) {
  const owner = data.household_members?.find((member) => member.user_id)?.user_id
  if (data.households?.length !== 1 || !owner) throw new Error('FILE_NOT_FULL')
  await db.transaction(async (tx) => {
    await loadHousehold(tx, data)
    await tx.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: owner })])
    await tx.query('select public.restore_backup($1, $2)', [data, exportedAt])
    const loaded = countRows(await exportAll(tx))
    const isComplete = Object.entries(countRows(data)).every(([table, count]) => loaded[table] === count)
    if (!isComplete) throw new Error('FILE_INVALID')
  })
}
