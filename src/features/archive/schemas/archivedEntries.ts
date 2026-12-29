import { z } from 'zod'
import { CURRENCIES, type Money } from '@/domain/money'
import type { BackupData } from '../types'

export interface ArchivedEntry extends Money {
  id: string
  date: string
  detail: string
  categoryId: string
}

const transactionSchema = z.object({
  id: z.string(), occurred_on: z.string(), note: z.string(), category_id: z.string(), amount_cents: z.int(),
  currency: z.enum(CURRENCIES), kind: z.enum(['income', 'expense']),
}).transform((row): ArchivedEntry => ({
  id: row.id, date: row.occurred_on, detail: row.note, categoryId: row.category_id, currency: row.currency,
  cents: row.kind === 'expense' ? -row.amount_cents : row.amount_cents,
}))

const planSchema = z.object({
  id: z.string(), purchased_on: z.string(), description: z.string(), category_id: z.string(),
  total_cents: z.int(), currency: z.enum(CURRENCIES),
}).transform((row): ArchivedEntry => ({
  id: row.id, date: row.purchased_on, detail: row.description, categoryId: row.category_id,
  currency: row.currency, cents: -row.total_cents,
}))

/** Movimientos y compras de un archivo, para mirarlos sin restaurar nada. */
export function readArchivedEntries(data: BackupData): ArchivedEntry[] {
  const transactions = z.array(transactionSchema).parse(data.transactions ?? [])
  const plans = z.array(planSchema).parse(data.installment_plans ?? [])
  return [...transactions, ...plans].sort((a, b) => b.date.localeCompare(a.date))
}

const nameSchema = z.array(z.object({ id: z.string(), name: z.string() }))

export const readCategoryNames = (data: BackupData) => nameSchema.parse(data.categories ?? [])

const DATE_FIELDS = ['occurred_on', 'purchased_on', 'due_month'] as const

/** Primera y última fecha de lo que se va a borrar. */
export function dateRange(data: BackupData): { from: string; to: string } | null {
  const dates = Object.values(data).flat()
    .flatMap((row) => DATE_FIELDS.map((field) => row[field]))
    .filter((value) => typeof value === 'string').sort()
  const [from, to] = [dates[0], dates.at(-1)]
  return from && to ? { from, to } : null
}
