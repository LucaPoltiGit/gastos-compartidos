import { addDays, addMonths, type MonthString } from '@/domain/dates'
import { supabase } from '@/infrastructure/supabase/client'
import { fetchGoals, fetchSavingsBalances, fetchSavingsMovements } from '@/infrastructure/supabase/readers/goals'
import { execute } from '@/infrastructure/supabase/request'
import type { GoalInput, SavingsInput } from '../types'

export { fetchGoals, fetchSavingsBalances }

export const fetchMonthMovements = (month: MonthString) =>
  fetchSavingsMovements(month, addDays(addMonths(month, 1), -1))

export function saveGoal({ id, name, icon, targetCents, currency, deadline }: GoalInput): Promise<void> {
  const row = { name, icon, target_cents: targetCents, deadline }
  const table = supabase().from('goals')
  // La moneda no se edita: los aportes ya cargados están en esa moneda.
  return execute(id ? table.update(row).eq('id', id) : table.insert({ ...row, currency }))
}

export const setGoalCompleted = ({ id, isCompleted }: { id: string; isCompleted: boolean }): Promise<void> =>
  execute(supabase().from('goals').update({ completed_at: isCompleted ? new Date().toISOString() : null }).eq('id', id))

export const deleteGoal = (id: string): Promise<void> => execute(supabase().from('goals').delete().eq('id', id))

export const createSavingsMovement = (input: SavingsInput): Promise<void> =>
  execute(supabase().from('savings_movements').insert({
    goal_id: input.goalId, direction: input.direction, amount_cents: input.cents, currency: input.currency,
    cost_ars_cents: input.costArsCents, occurred_on: input.date,
  }))

export const deleteSavingsMovement = (id: string): Promise<void> =>
  execute(supabase().from('savings_movements').delete().eq('id', id))
