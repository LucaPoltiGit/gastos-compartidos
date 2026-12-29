import assert from 'node:assert/strict'
import { test } from 'node:test'
import { addPlan, addTransaction, failsWith, IDS, setup } from './helpers.mjs'

const context = await setup()
const { db, luca, pareja, ajeno, anon, one, refs } = context
await addTransaction(context)
await addPlan(context, { total: 1000, count: 2, on: '2026-12-01', first: '2026-12-01' })

const { rows: tables } = await db.query("select tablename from pg_tables where schemaname = 'public'")
const { rows: views } = await db.query(
  "select relname, reloptions::text as options from pg_class where relkind = 'v' and relnamespace = 'public'::regnamespace",
)

test('todas las tablas tienen RLS y todas las vistas usan security_invoker', async () => {
  const { rows } = await db.query(
    "select relname from pg_class where relkind = 'r' and relnamespace = 'public'::regnamespace and not relrowsecurity",
  )
  assert.deepEqual(rows, [])
  for (const view of views) assert.match(view.options, /security_invoker=true/, view.relname)
})

test('los dos del hogar ven los mismos datos', async () => {
  assert.equal((await luca('select * from transactions')).length, 1)
  assert.equal((await pareja('select * from transactions')).length, 1)
})

test('una persona ajena no ve ni una fila del hogar', async () => {
  for (const { tablename } of tables) {
    const column = tablename === 'households' ? 'id' : 'household_id'
    const rows = await ajeno(`select 1 from ${tablename} where ${column} = $1`, [IDS.household])
    assert.equal(rows.length, 0, tablename)
  }
  for (const { relname } of views) {
    assert.equal((await ajeno(`select 1 from ${relname}`)).length, 0, relname)
  }
  assert.equal((await ajeno('select export_backup() as b'))[0].b.transactions.length, 0)
})

test('una persona ajena no puede escribir en el hogar', async () => {
  await failsWith(
    ajeno("insert into categories (household_id, name, icon, color_token, kind) values ($1, 'x', 'x', 'category-1', 'expense')", [IDS.household]),
    'row-level security',
  )
  assert.equal((await ajeno('update transactions set amount_cents = 1 returning id')).length, 0)
  assert.equal((await ajeno('delete from transactions returning id')).length, 0)
  assert.equal((await luca('select amount_cents from transactions'))[0].amount_cents, 1000)
})

test('nadie se agrega a un hogar ni se cambia de hogar desde la app', async () => {
  await failsWith(
    ajeno("insert into household_members (household_id, user_id, display_name) values ($1, $2, 'yo')", [IDS.household, IDS.ajeno]),
    'permission denied',
  )
  await failsWith(ajeno('update household_members set household_id = $1', [IDS.household]), 'permission denied')
  await failsWith(ajeno("insert into households (name) values ('x')"), 'permission denied')
})

test('sin sesión no se lee ni se llama a nada', async () => {
  for (const { tablename } of tables) await failsWith(anon(`select 1 from ${tablename}`), 'permission denied')
  await failsWith(anon('select export_backup()'), 'permission denied')
})

test('no se pueden usar categorías de otro hogar', async () => {
  const [foreign] = await ajeno("select id from categories where kind = 'expense' limit 1")
  await failsWith(
    luca(`insert into transactions (kind, amount_cents, currency, occurred_on, category_id, payment_method_id, paid_by)
          values ('expense', 1, 'ARS', '2026-01-01', $1, $2, $3)`, [foreign.id, refs.cash, refs.member]),
    'foreign key',
  )
})

test('se rechazan montos en cero, categorías del otro tipo y crédito sin plan', async () => {
  await failsWith(addTransaction(context, { amount: 0 }), 'check constraint')
  await failsWith(
    addTransaction({ one, refs: { ...refs, expense: refs.income } }), 'foreign key')
  await failsWith(addTransaction({ one, refs: { ...refs, cash: refs.card } }), 'CREDIT_NEEDS_PLAN')
})
