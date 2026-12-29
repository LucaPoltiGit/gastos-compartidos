import { z } from 'zod'
import { monthOf, today, type MonthString } from '@/domain/dates'
import type { RecurringOccurrence, RecurringRule } from '@/domain/recurring'
import { supabase } from '@/infrastructure/supabase/client'
import { centsField, currencyField } from '@/infrastructure/supabase/readers/fields'
import { execute, read } from '@/infrastructure/supabase/request'
import type { PaymentInput, RuleInput } from '../types'

const ruleSchema = z.object({
  id: z.string(), created_at: z.string(), description: z.string(), estimated_cents: centsField,
  currency: currencyField, due_day: z.int(), category_id: z.string(), active: z.boolean(),
}).transform((row): RecurringRule => ({
  id: row.id, description: row.description, estimatedCents: row.estimated_cents, currency: row.currency,
  dueDay: row.due_day, categoryId: row.category_id, isActive: row.active,
  startMonth: monthOf(today(new Date(row.created_at))),
}))

const occurrenceSchema = z.object({
  rule_id: z.string(), month: z.string(), transaction_id: z.string().nullable(),
}).transform((row): RecurringOccurrence => ({ ruleId: row.rule_id, month: row.month, transactionId: row.transaction_id }))

export const fetchRules = (): Promise<RecurringRule[]> =>
  read(supabase().from('recurring_rules').select('*').order('created_at'), z.array(ruleSchema))

export const fetchOccurrences = (month: MonthString): Promise<RecurringOccurrence[]> =>
  read(supabase().from('recurring_occurrences').select('*').eq('month', month), z.array(occurrenceSchema))

export function saveRule({ id, ...rule }: RuleInput): Promise<void> {
  const row = {
    description: rule.description, estimated_cents: rule.estimatedCents, currency: rule.currency,
    due_day: rule.dueDay, category_id: rule.categoryId, active: rule.isActive,
  }
  const table = supabase().from('recurring_rules')
  return execute(id ? table.update(row).eq('id', id) : table.insert(row))
}

export const deleteRule = (id: string): Promise<void> =>
  execute(supabase().from('recurring_rules').delete().eq('id', id))

/** Tocar dos veces no duplica: la base devuelve el movimiento que ya existía. */
export const payRule = (payment: PaymentInput): Promise<void> =>
  execute(supabase().rpc('pay_recurring', {
    p_rule_id: payment.ruleId, p_month: payment.month, p_amount_cents: payment.cents,
    p_occurred_on: payment.date, p_payment_method_id: payment.paymentMethodId, p_paid_by: payment.paidBy,
  }))
