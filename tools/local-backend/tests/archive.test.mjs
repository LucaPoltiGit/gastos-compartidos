import assert from 'node:assert/strict'
import { test } from 'node:test'
import { addPlan, addTransaction, failsWith, setup, totals } from './helpers.mjs'

const CUTOFF = '2025-01-01'
const NOW = '2999-01-01'
const DATA_TABLES = [
  'transactions', 'installment_plans', 'installments', 'recurring_rules', 'recurring_occurrences', 'budgets',
  'goals', 'savings_movements', 'loans', 'loan_payments', 'categories', 'payment_methods',
]

async function filled() {
  const context = await setup()
  const { luca, refs } = context
  await addTransaction(context, { on: '2024-03-05', amount: 700 })
  await addTransaction(context, { on: '2024-03-08', amount: 90_000, kind: 'income' })
  await addTransaction(context, { on: '2026-12-08', amount: 50 })
  await addPlan(context, { total: 1000, count: 3, on: '2024-01-01', first: '2024-02-01' })
  await addPlan(context, { total: 600, count: 3, on: '2024-11-01', first: '2024-11-01' })
  const loan = async (name, paid) => {
    const [row] = await luca(
      `insert into loans (person_name, direction, amount_cents, currency, occurred_on)
       values ($1, 'we_owe', 100, 'ARS', '2024-05-01') returning id`, [name])
    await luca("insert into loan_payments (loan_id, amount_cents, occurred_on) values ($1, $2, '2024-06-01')", [row.id, paid])
  }
  await loan('Cerrada', 100)
  await loan('Abierta', 40)
  const [rule] = await luca(
    `insert into recurring_rules (description, estimated_cents, currency, due_day, category_id)
     values ('Luz', 80, 'ARS', 10, $1) returning id`, [refs.expense])
  await luca("select pay_recurring($1, '2024-04-01', 80, '2024-04-10', $2, $3)", [rule.id, refs.cash, refs.member])
  await luca("insert into goals (name, target_cents, currency) values ('Viaje', 5000, 'ARS')")
  await luca("insert into savings_movements (direction, amount_cents, currency, occurred_on) values ('deposit', 9, 'ARS', '2024-01-02')")
  await luca("insert into budgets (category_id, month, limit_cents, currency) values ($1, '2026-12-01', 5, 'ARS')", [refs.expense])
  return context
}

const backup = async (luca) => (await luca('select export_backup() as b'))[0].b
const exportArchive = async (luca) => (await luca('select export_archive($1) as a', [CUTOFF]))[0].a
const archive = (luca, file, cutoff = CUTOFF) =>
  luca("select archive_period($1, $2, $3, 'a.json')", [cutoff, file.row_counts, file.fingerprint])
const restore = async (luca, data, fingerprint = null, at = NOW) =>
  (await luca('select restore_backup($1, $2, $3) as r', [data, at, fingerprint]))[0].r
const sum = (counts) => Object.values(counts).reduce((a, b) => a + b, 0)

test('copiar, vaciar y restaurar deja todo igual, y repetir no duplica', async () => {
  const { db, luca } = await filled()
  const before = await backup(luca)
  await db.exec(`truncate ${DATA_TABLES.join(', ')} cascade`)
  assert.equal((await backup(luca)).transactions.length, 0)
  await restore(luca, before)
  assert.deepEqual(await backup(luca), before)
  assert.equal(sum(await restore(luca, before)), 0)
  assert.deepEqual(await backup(luca), before)
})

test('archivar conserva los totales y respeta lo que sigue abierto', async () => {
  const { luca } = await filled()
  const before = await totals(luca)
  const file = await exportArchive(luca)
  assert.deepEqual(file.row_counts, {
    transactions: 3, installment_plans: 1, installments: 3, loans: 1, loan_payments: 1, recurring_occurrences: 1,
  })
  await archive(luca, file)
  assert.deepEqual(await totals(luca), before)
  assert.equal((await luca('select 1 from installment_plans')).length, 1)
  assert.deepEqual(await luca('select person_name from loans'), [{ person_name: 'Abierta' }])
  assert.equal((await luca('select 1 from savings_movements')).length, 1)
  assert.deepEqual(await luca('select transaction_id from recurring_occurrences'), [{ transaction_id: null }])
})

test('si algo cambió desde la copia, no se borra nada', async () => {
  const { luca } = await filled()
  const file = await exportArchive(luca)
  await luca("update transactions set amount_cents = 701 where amount_cents = 700")
  await failsWith(archive(luca, file), 'ARCHIVE_CHANGED')
  assert.equal((await luca('select 1 from transactions')).length, 4)
  assert.equal((await luca('select 1 from archives')).length, 0)
})

test('no se archivan los últimos 12 meses', async () => {
  const { luca } = await filled()
  await failsWith(archive(luca, await exportArchive(luca), '2026-12-01'), 'ARCHIVE_TOO_RECENT')
})

test('restaurar un archivo devuelve los movimientos sin contar dos veces', async () => {
  const { luca } = await filled()
  const original = await backup(luca)
  const file = await exportArchive(luca)
  await archive(luca, file)
  const archived = await backup(luca)
  await failsWith(restore(luca, original, null, '2020-01-01'), 'RESTORE_ARCHIVE_FIRST')

  assert.ok(sum(await restore(luca, file.data, file.fingerprint)) > 0)
  for (const table of DATA_TABLES) assert.deepEqual((await backup(luca))[table], original[table], table)
  assert.equal(sum(await restore(luca, file.data, file.fingerprint)), 0)

  // Una copia hecha mientras estaba archivado no puede traer de vuelta los totales viejos.
  await restore(luca, archived)
  assert.equal((await luca('select 1 from monthly_summaries')).length, 0)
})

test('restaurar sobre una compra editada no mezcla cuotas', async () => {
  const context = await setup()
  const { luca, refs } = context
  const id = await addPlan(context, { total: 600, count: 6, on: '2026-12-01', first: '2026-12-01' })
  const before = await backup(luca)
  await luca(`select update_installment_plan($1, '', 600, 'ARS', 2, '2026-12-01', '2026-12-01', $2, $3, $4, 'shared')`,
    [id, refs.expense, refs.card, refs.member])
  await restore(luca, before)
  assert.equal(Number((await luca('select sum(amount_cents) as s from installments'))[0].s), 600)
})

test('una copia de otro hogar se rechaza', async () => {
  const { luca, ajeno } = await filled()
  await failsWith(restore(ajeno, await backup(luca)), 'RESTORE_OTHER_HOUSEHOLD')
})
