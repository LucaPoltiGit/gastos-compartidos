import { z } from 'zod'
import { supabase } from '@/infrastructure/supabase/client'
import { kindField, scopeField } from '@/infrastructure/supabase/readers/fields'
import { execute, read } from '@/infrastructure/supabase/request'

const transactionSchema = z.object({
  id: z.string(), created_at: z.string(), kind: kindField, amount_cents: z.int(), currency: z.string(),
  occurred_on: z.string(), category_id: z.string(), payment_method_id: z.string(), paid_by: z.string(),
  scope: scopeField, note: z.string(), created_by: z.string().nullable(),
})
const occurrenceSchema = z.object({ id: z.string(), rule_id: z.string(), month: z.string(), transaction_id: z.string() })

export interface DeletedTransaction {
  transaction: z.infer<typeof transactionSchema>
  occurrences: z.infer<typeof occurrenceSchema>[]
}

/** Borra y devuelve todo lo necesario para deshacerlo, incluida la marca de gasto fijo pagado. */
export async function deleteForUndo(id: string): Promise<DeletedTransaction> {
  const occurrences = await read(
    supabase().from('recurring_occurrences').select('*').eq('transaction_id', id), z.array(occurrenceSchema),
  )
  const transaction = await read(
    supabase().from('transactions').delete().eq('id', id).select('*').single(), transactionSchema,
  )
  return { transaction, occurrences }
}

export async function restoreDeleted({ transaction, occurrences }: DeletedTransaction): Promise<void> {
  await execute(supabase().from('transactions').insert(transaction))
  if (occurrences.length > 0) await execute(supabase().from('recurring_occurrences').insert(occurrences))
}
