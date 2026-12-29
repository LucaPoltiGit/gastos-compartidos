import { z } from 'zod'
import type { InstallmentPlan } from '@/domain/installments'
import { supabase } from '../client'
import { read, readAll } from '../request'
import { centsField, currencyField, scopeField } from './fields'

const installmentSchema = z.object({
  plan_id: z.string(), number: z.int(), due_month: z.string(), amount_cents: centsField,
}).transform((row) => ({ planId: row.plan_id, number: row.number, month: row.due_month, cents: row.amount_cents }))

const planSchema = z.object({
  id: z.string(), description: z.string(), total_cents: centsField, currency: currencyField,
  installments_count: z.int(), purchased_on: z.string(), first_due_month: z.string(), category_id: z.string(),
  payment_method_id: z.string(), paid_by: z.string(), scope: scopeField,
}).transform((row): InstallmentPlan => ({
  id: row.id, description: row.description, totalCents: row.total_cents, currency: row.currency,
  count: row.installments_count, purchasedOn: row.purchased_on, firstDueMonth: row.first_due_month,
  categoryId: row.category_id, paymentMethodId: row.payment_method_id, paidBy: row.paid_by, scope: row.scope,
  installments: [],
}))

export async function fetchPlans(): Promise<InstallmentPlan[]> {
  const [plans, installments] = await Promise.all([
    readAll((from, to) => supabase().from('installment_plans').select('*')
      .order('purchased_on', { ascending: false }).order('id').range(from, to), planSchema),
    readAll((from, to) => supabase().from('installments').select('*')
      .order('due_month').order('id').range(from, to), installmentSchema),
  ])
  return plans.map((plan) => ({ ...plan, installments: installments.filter((item) => item.planId === plan.id) }))
}

export const fetchPlan = (id: string): Promise<InstallmentPlan> =>
  read(supabase().from('installment_plans').select('*').eq('id', id).single(), planSchema)
