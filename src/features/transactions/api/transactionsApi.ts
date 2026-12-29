import { z } from 'zod'
import { supabase } from '@/infrastructure/supabase/client'
import { fetchLedger, fetchLedgerEntry, searchLedger } from '@/infrastructure/supabase/readers/ledger'
import { execute, read } from '@/infrastructure/supabase/request'
import { USAGE_SAMPLE_SIZE } from '@/shared/config/limits'
import type { TransactionInput } from '../types'

export const fetchMonthEntries = (month: string) => fetchLedger(month, month)
export { fetchLedgerEntry, searchLedger }

const toRow = (input: TransactionInput) => ({
  kind: input.kind, amount_cents: input.cents, currency: input.currency, occurred_on: input.date,
  category_id: input.categoryId, payment_method_id: input.paymentMethodId, paid_by: input.paidBy,
  scope: input.scope, note: input.description,
})

const idSchema = z.object({ id: z.string() }).transform((row) => row.id)

export const createTransaction = (input: TransactionInput): Promise<string> =>
  read(supabase().from('transactions').insert(toRow(input)).select('id').single(), idSchema)

export const updateTransaction = (id: string, input: TransactionInput): Promise<string> =>
  read(supabase().from('transactions').update(toRow(input)).eq('id', id).select('id').single(), idSchema)

const usageSchema = z.array(z.object({ category_id: z.string() }).transform((row) => row.category_id))

/** Categorías de lo último que se cargó, para mostrar primero las más usadas. */
export async function fetchCategoryUsage(): Promise<string[]> {
  const recent = (table: 'transactions' | 'installment_plans') => read(
    supabase().from(table).select('category_id').order('created_at', { ascending: false }).limit(USAGE_SAMPLE_SIZE),
    usageSchema,
  )
  return (await Promise.all([recent('transactions'), recent('installment_plans')])).flat()
}

export const deleteTransaction = (id: string): Promise<void> =>
  execute(supabase().from('transactions').delete().eq('id', id))
