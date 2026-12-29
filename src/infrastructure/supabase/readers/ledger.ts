import { z } from 'zod'
import type { MonthString } from '@/domain/dates'
import type { LedgerEntry } from '@/domain/ledger'
import { SEARCH_RESULTS_LIMIT } from '@/shared/config/limits'
import { supabase } from '../client'
import { read, readAll } from '../request'
import { centsField, currencyField, kindField, scopeField } from './fields'

const rowSchema = z.object({
  id: z.string(), source: z.enum(['transaction', 'installment']), source_id: z.string(), kind: kindField,
  amount_cents: centsField, currency: currencyField, occurred_on: z.string(), month: z.string(),
  category_id: z.string(), payment_method_id: z.string(), paid_by: z.string(), scope: scopeField,
  description: z.string(), installment_number: z.int().nullable(), installments_count: z.int().nullable(),
}).transform((row): LedgerEntry => ({
  id: row.id, source: row.source, sourceId: row.source_id, kind: row.kind, cents: row.amount_cents,
  currency: row.currency, date: row.occurred_on, month: row.month, categoryId: row.category_id,
  paymentMethodId: row.payment_method_id, paidBy: row.paid_by, scope: row.scope, description: row.description,
  installment: row.installment_number && row.installments_count
    ? { number: row.installment_number, count: row.installments_count } : null,
}))

const newestFirst = () => supabase().from('ledger_entries').select('*')

export function fetchLedger(from: MonthString, to: MonthString): Promise<LedgerEntry[]> {
  return readAll((first, last) => newestFirst().gte('month', from).lte('month', to)
    .order('occurred_on', { ascending: false }).order('created_at', { ascending: false }).order('id')
    .range(first, last), rowSchema)
}

/** Busca en todos los meses, por la nota. */
export function searchLedger(text: string): Promise<LedgerEntry[]> {
  // % y _ son comodines en SQL: acá valen como texto común.
  const pattern = `%${text.replace(/[\\%_]/g, '\\$&')}%`
  return read(newestFirst().ilike('description', pattern)
    .order('occurred_on', { ascending: false }).order('id').limit(SEARCH_RESULTS_LIMIT), z.array(rowSchema))
}

export const fetchLedgerEntry = (id: string): Promise<LedgerEntry> =>
  read(newestFirst().eq('id', id).single(), rowSchema)
