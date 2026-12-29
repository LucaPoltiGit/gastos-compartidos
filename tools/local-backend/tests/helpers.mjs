import assert from 'node:assert/strict'
import { after } from 'node:test'
import { PGlite } from '@electric-sql/pglite'
import { asUser, IDS, openDatabase } from '../database.mjs'

export { IDS }

// Armar la base tarda; clonarla es mucho más rápido y cada prueba sigue teniendo la suya.
// Sin comprimir: el gzip tarda más que crear la base de cero.
const template = openDatabase().then(async (db) => {
  const dump = await db.dumpDataDir('none')
  await db.close()
  return dump
})

// Una base abierta mantiene vivo el proceso y la suite no termina nunca.
const opened = []
after(() => Promise.all(opened.map((db) => db.close())))

/** Base nueva en memoria, con atajos para actuar como cada persona. */
export async function setup() {
  const db = await PGlite.create({ loadDataDir: await template })
  opened.push(db)
  const as = (userId) => async (sql, params) =>
    (await asUser(db, userId, (tx) => tx.query(sql, params))).rows
  const luca = as(IDS.luca)
  const one = async (sql, params) => (await luca(sql, params))[0]
  const [member] = await luca('select id from household_members where user_id = $1', [IDS.luca])
  const expense = await one("select id from categories where kind = 'expense' and name = 'Supermercado'")
  const income = await one("select id from categories where kind = 'income' and name = 'Sueldo'")
  const cash = await one("select id from payment_methods where type = 'cash'")
  const card = await one("select id from payment_methods where type = 'credit'")
  const refs = { member: member.id, expense: expense.id, income: income.id, cash: cash.id, card: card.id }
  return { db, luca, pareja: as(IDS.pareja), ajeno: as(IDS.ajeno), anon: as(null), one, refs }
}

export async function addTransaction({ one, refs }, overrides = {}) {
  const row = { kind: 'expense', amount: 1000, currency: 'ARS', on: '2026-12-10', ...overrides }
  const category = row.kind === 'income' ? refs.income : refs.expense
  return one(
    `insert into transactions (kind, amount_cents, currency, occurred_on, category_id, payment_method_id, paid_by)
     values ($1, $2, $3, $4, $5, $6, $7) returning id`,
    [row.kind, row.amount, row.currency, row.on, category, refs.cash, refs.member],
  )
}

export async function addPlan({ one, refs }, { total, count, on, first }) {
  const row = await one(
    `select create_installment_plan('Compra', $1, 'ARS', $2, $3, $4, $5, $6, $7, 'shared') as id`,
    [total, count, on, first, refs.expense, refs.card, refs.member],
  )
  return row.id
}

export const totals = (luca) =>
  luca(`select month::text, kind, category_id, currency, total_cents from monthly_totals
        order by month, kind, category_id, currency`)

export const failsWith = (promise, message) => assert.rejects(promise, (error) => error.message.includes(message))
