import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { after, test } from 'node:test'
import { addPlan, addTransaction, setup } from '../../local-backend/tests/helpers.mjs'
import { replaceWithCopy, saveSafetyCopy } from '../copies.mjs'
import { openLocalDatabase, readOwner } from '../database.mjs'

const folder = mkdtempSync(path.join(tmpdir(), 'nuestra-plata-'))
const { db } = await openLocalDatabase()
after(async () => {
  await db.close()
  rmSync(folder, { recursive: true, force: true })
})

const readAll = async (target) => (await target.query('select export_backup() as data')).rows[0].data
const NOW = '2026-12-28T12:00:00.000Z'

/** Una copia como la que baja la app web, de otro hogar y con varias tablas. */
async function webCopy() {
  const context = await setup()
  const { luca, refs } = context
  await addTransaction(context)
  await addPlan(context, { total: 1000, count: 3, on: '2026-11-28', first: '2026-12-01' })
  const [rule] = await luca(`insert into recurring_rules (description, estimated_cents, currency, due_day, category_id)
    values ('Luz', 80, 'ARS', 10, $1) returning id`, [refs.expense])
  await luca("select pay_recurring($1, '2026-12-01', 80, '2026-12-10', $2, $3)", [rule.id, refs.cash, refs.member])
  await luca("insert into goals (name, target_cents, currency) values ('Viaje', 5000, 'USD')")
  const [loan] = await luca(`insert into loans (person_name, direction, amount_cents, currency, occurred_on)
    values ('Sofi', 'we_owe', 100, 'ARS', '2026-12-01') returning id`)
  await luca("insert into loan_payments (loan_id, amount_cents, occurred_on) values ($1, 40, '2026-12-02')", [loan.id])
  return (await luca('select export_backup() as data'))[0].data
}

const copy = await webCopy()

test('empieza con Luca y Dai, y un solo dueño', async () => {
  const { household_members: members, categories } = await readAll(db)
  assert.deepEqual(members.map((member) => member.display_name).sort(), ['Dai', 'Luca'])
  assert.equal(members.filter((member) => member.user_id).length, 1)
  assert.equal(categories.length, 13)
})

test('cargar una copia deja exactamente lo que trae, y repetirla pisa lo cargado después', async () => {
  await replaceWithCopy(db, { data: copy, exportedAt: NOW })
  assert.deepEqual(await readAll(db), copy)
  assert.ok(copy.household_members.some((member) => member.user_id === copy.transactions[0].created_by))

  await db.exec("update transactions set amount_cents = 5; insert into goals (household_id, name, target_cents, currency) select id, 'Local', 1, 'ARS' from households")
  await replaceWithCopy(db, { data: copy, exportedAt: NOW })
  assert.deepEqual(await readAll(db), copy)
  assert.ok(copy.household_members.some((member) => member.user_id !== null))
  assert.ok(await readOwner(db))
})

test('una copia rota no toca lo que había', async () => {
  const before = await readAll(db)
  const broken = { ...copy, transactions: [{ ...copy.transactions[0], category_id: '99999999-0000-4000-8000-000000000000' }] }
  await assert.rejects(replaceWithCopy(db, { data: broken, exportedAt: NOW }))
  const repeated = { ...copy, goals: [copy.goals[0], copy.goals[0]] }
  await assert.rejects(replaceWithCopy(db, { data: repeated, exportedAt: NOW }), /FILE_INVALID/)
  await assert.rejects(replaceWithCopy(db, { data: { transactions: [] }, exportedAt: NOW }), /FILE_NOT_FULL/)
  assert.deepEqual(await readAll(db), before)
})

test('la copia de seguridad previa se puede volver a cargar', async () => {
  const before = await readAll(db)
  const saved = JSON.parse(readFileSync(await saveSafetyCopy(db, folder), 'utf8'))
  await db.exec('delete from transactions')
  await replaceWithCopy(db, saved)
  assert.deepEqual(await readAll(db), before)
})

test('al cerrar y volver a abrir, los datos siguen', async () => {
  const dataDir = path.join(folder, 'datos')
  const first = await openLocalDatabase(dataDir)
  assert.equal(first.isNew, true)
  await replaceWithCopy(first.db, { data: copy, exportedAt: NOW })
  await first.db.close()
  const second = await openLocalDatabase(dataDir)
  assert.equal(second.isNew, false)
  assert.deepEqual(await readAll(second.db), copy)
  await second.db.close()
})
