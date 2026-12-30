import assert from 'node:assert/strict'
import { test } from 'node:test'
import { addPlan, failsWith, IDS, setup, totals } from './helpers.mjs'

const installmentsOf = (luca, id) =>
  luca('select number, due_month::text, amount_cents from installments where plan_id = $1 order by number', [id])

test('$100.000 en 3 cuotas suma exacto y cruza de año', async () => {
  const context = await setup()
  const id = await addPlan(context, { total: 10_000_000, count: 3, on: '2026-11-28', first: '2026-12-01' })
  assert.deepEqual(await installmentsOf(context.luca, id), [
    { number: 1, due_month: '2026-12-01', amount_cents: 3_333_334 },
    { number: 2, due_month: '2027-01-01', amount_cents: 3_333_333 },
    { number: 3, due_month: '2027-02-01', amount_cents: 3_333_333 },
  ])
})

test('editar una compra rehace las cuotas, y una edición inválida no cambia nada', async () => {
  const context = await setup()
  const { luca, refs } = context
  const id = await addPlan(context, { total: 900, count: 3, on: '2026-12-01', first: '2026-12-01' })
  const update = (total, count) => luca(
    `select update_installment_plan($1, 'Otra', $2, 'ARS', $3, '2026-12-01', '2027-01-01', $4, $5, $6, 'shared')`,
    [id, total, count, refs.expense, refs.card, refs.member])
  await update(1001, 2)
  const edited = await installmentsOf(luca, id)
  assert.deepEqual(edited.map((i) => i.amount_cents), [501, 500])
  await failsWith(update(1001, 0), 'check constraint')
  assert.deepEqual(await installmentsOf(luca, id), edited)
})

test('la cuota aparece el día que vence la tarjeta', async () => {
  const context = await setup()
  await addPlan(context, { total: 100, count: 1, on: '2026-12-01', first: '2027-02-01' })
  await context.luca('update payment_methods set due_day = 31 where id = $1', [context.refs.card])
  const [entry] = await context.luca('select occurred_on::text, month::text from ledger_entries')
  assert.deepEqual(entry, { occurred_on: '2027-02-28', month: '2027-02-01' })
})

test('pagar dos veces un fijo crea un solo movimiento; borrarlo lo vuelve a dejar pendiente', async () => {
  const { luca, refs } = await setup()
  const [rule] = await luca(
    `insert into recurring_rules (description, estimated_cents, currency, due_day, category_id)
     values ('Alquiler', 500, 'ARS', 10, $1) returning id`, [refs.expense])
  const pay = () => luca("select pay_recurring($1, '2026-12-01', 510, '2026-12-09', $2, $3) as id", [rule.id, refs.cash, refs.member])
  const [[first], [second]] = await Promise.all([pay(), pay()])
  assert.equal(first.id, second.id)
  assert.equal((await luca('select 1 from transactions')).length, 1)
  await luca('delete from transactions')
  assert.equal((await luca('select 1 from recurring_occurrences')).length, 0)
})

test('comprar dólares cuenta como ahorro en pesos y suma dólares', async () => {
  const { luca } = await setup()
  await luca(`insert into savings_movements (direction, amount_cents, currency, cost_ars_cents, occurred_on)
              values ('deposit', 10000, 'USD', 15000000, '2026-12-05')`)
  assert.deepEqual(await totals(luca), [
    { month: '2026-12-01', kind: 'saving_out', category_id: null, currency: 'ARS', total_cents: 15_000_000 },
  ])
  assert.equal((await luca('select balance_cents from savings_balances'))[0].balance_cents, 10_000)
})

test('un aporte no puede tener otra moneda que su meta', async () => {
  const { luca } = await setup()
  const [goal] = await luca("insert into goals (name, target_cents, currency) values ('Viaje', 100, 'USD') returning id")
  await failsWith(
    luca(`insert into savings_movements (goal_id, direction, amount_cents, currency, occurred_on)
          values ($1, 'deposit', 1, 'ARS', '2026-12-01')`, [goal.id]), 'foreign key')
})

test('un pago parcial baja la deuda, prestar no es gasto y no se puede pagar de más', async () => {
  const { luca } = await setup()
  const [loan] = await luca(
    `insert into loans (person_name, direction, amount_cents, currency, occurred_on)
     values ('Ana', 'owed_to_us', 1000, 'ARS', '2026-12-01') returning id`)
  const pay = (cents) => luca(
    "insert into loan_payments (loan_id, amount_cents, occurred_on) values ($1, $2, '2026-12-20')", [loan.id, cents])
  await pay(400)
  assert.equal((await luca('select paid_cents from loan_balances'))[0].paid_cents, 400)
  assert.deepEqual((await totals(luca)).map((t) => [t.kind, t.total_cents]), [['loan_in', 400], ['loan_out', 1000]])
  await failsWith(pay(601), 'LOAN_OVERPAID')
  await failsWith(luca('update loans set amount_cents = 399'), 'LOAN_OVERPAID')
})

test('una persona sin correo propio puede figurar como quien pagó, y no da acceso a nadie', async () => {
  const context = await setup()
  const { db, luca, ajeno, refs, one } = context
  await db.query("insert into household_members (household_id, display_name) values ($1, 'Dai')", [IDS.household])
  const dai = await one("select id from household_members where display_name = 'Dai'")
  await luca(`insert into transactions (kind, amount_cents, currency, occurred_on, category_id, payment_method_id, paid_by)
    values ('expense', 100, 'ARS', '2026-12-01', $1, $2, $3)`, [refs.expense, refs.cash, dai.id])
  assert.equal((await luca('select 1 from transactions where paid_by = $1', [dai.id])).length, 1)
  assert.equal((await ajeno('select 1 from transactions')).length, 0)
})

test('en un pago pendiente cuentan solo los pagos, y las cuotas necesitan fecha', async () => {
  const { luca, ajeno } = await setup()
  const add = (count, due) => luca(
    `insert into loans (person_name, direction, amount_cents, currency, occurred_on, due_on, installments_count, moves_cash)
     values ('Mati', 'we_owe', 9000000, 'ARS', '2026-12-01', $2, $1, false) returning id`, [count, due])
  const [loan] = await add(6, '2027-01-10')
  assert.deepEqual(await totals(luca), [])
  await luca("insert into loan_payments (loan_id, amount_cents, occurred_on) values ($1, 1500000, '2027-01-10')", [loan.id])
  assert.deepEqual((await totals(luca)).map((t) => [t.month, t.kind, t.total_cents]), [['2027-01-01', 'loan_out', 1_500_000]])
  const [balance] = await luca('select paid_cents, installments_count, moves_cash from loan_balances')
  assert.deepEqual(balance, { paid_cents: 1_500_000, installments_count: 6, moves_cash: false })
  assert.equal((await ajeno('select 1 from loan_balances')).length, 0)
  assert.equal((await ajeno('select 1 from loan_flows')).length, 0)
  await failsWith(add(2, null), 'loans_installments_need_date')
  await failsWith(add(61, '2027-01-10'), 'check constraint')
})

test('una copia anterior a las cuotas se restaura como préstamo en un pago', async () => {
  const { luca } = await setup()
  await luca(`insert into loans (person_name, direction, amount_cents, currency, occurred_on)
              values ('Ana', 'we_owe', 100, 'ARS', '2026-12-01')`)
  const [{ data }] = await luca('select export_backup() as data')
  for (const loan of data.loans) { delete loan.installments_count; delete loan.moves_cash }
  await luca('delete from loans')
  await luca("select restore_backup($1, '2999-01-01')", [data])
  assert.deepEqual(await luca('select installments_count, moves_cash from loans'), [{ installments_count: 1, moves_cash: true }])
})
