import { z } from 'zod'
import type { InstallmentPlan, PlanInput } from '@/domain/installments'
import { supabase } from '@/infrastructure/supabase/client'
import { fetchPlan, fetchPlans } from '@/infrastructure/supabase/readers/plans'
import { execute, read } from '@/infrastructure/supabase/request'

export { fetchPlan, fetchPlans }

const toParams = (plan: PlanInput) => ({
  p_description: plan.description, p_total_cents: plan.totalCents, p_currency: plan.currency,
  p_installments_count: plan.count, p_purchased_on: plan.purchasedOn, p_first_due_month: plan.firstDueMonth,
  p_category_id: plan.categoryId, p_payment_method_id: plan.paymentMethodId, p_paid_by: plan.paidBy,
  p_scope: plan.scope,
})

export const createPlan = (plan: PlanInput): Promise<string> =>
  read(supabase().rpc('create_installment_plan', toParams(plan)), z.string())

export const updatePlan = (id: string, plan: PlanInput): Promise<string> =>
  read(supabase().rpc('update_installment_plan', { p_id: id, ...toParams(plan) }), z.string())

/** Las cuotas se borran con la compra. */
export const deletePlan = (id: string): Promise<void> =>
  execute(supabase().from('installment_plans').delete().eq('id', id))

/** Deshacer un borrado: vuelve con el mismo id y las mismas cuotas. */
export const restorePlan = (plan: InstallmentPlan): Promise<string> =>
  read(supabase().rpc('create_installment_plan', { ...toParams(plan), p_id: plan.id }), z.string())
