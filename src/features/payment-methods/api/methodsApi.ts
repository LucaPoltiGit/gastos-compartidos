import { z } from 'zod'
import { PAYMENT_TYPES, type PaymentMethod } from '@/domain/ledger'
import { supabase } from '@/infrastructure/supabase/client'
import { execute, read } from '@/infrastructure/supabase/request'
import type { PaymentMethodInput } from '../types'

const methodSchema = z.object({
  id: z.string(), name: z.string(), type: z.enum(PAYMENT_TYPES), owner_id: z.string().nullable(),
  closing_day: z.int().nullable(), due_day: z.int().nullable(), archived_at: z.string().nullable(),
}).transform((row): PaymentMethod => ({
  id: row.id, name: row.name, type: row.type, ownerId: row.owner_id, closingDay: row.closing_day,
  dueDay: row.due_day, isArchived: row.archived_at !== null,
}))

export const fetchPaymentMethods = (): Promise<PaymentMethod[]> =>
  read(supabase().from('payment_methods').select('*').order('created_at').order('name'), z.array(methodSchema))

export function savePaymentMethod({ id, name, type, ownerId, closingDay, dueDay }: PaymentMethodInput): Promise<void> {
  const row = { name, owner_id: ownerId, closing_day: closingDay, due_day: dueDay }
  const table = supabase().from('payment_methods')
  return execute(id ? table.update(row).eq('id', id) : table.insert({ ...row, type }))
}

export const setMethodArchived = ({ id, isArchived }: Pick<PaymentMethod, 'id' | 'isArchived'>): Promise<void> =>
  execute(supabase().from('payment_methods')
    .update({ archived_at: isArchived ? new Date().toISOString() : null }).eq('id', id))
