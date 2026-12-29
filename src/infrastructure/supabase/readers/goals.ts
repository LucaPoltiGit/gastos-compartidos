import { z } from 'zod'
import type { DateString } from '@/domain/dates'
import type { Goal, SavingsBalance, SavingsMovement } from '@/domain/goals'
import { supabase } from '../client'
import { read, readAll } from '../request'
import { centsField, currencyField } from './fields'

const goalSchema = z.object({
  id: z.string(), name: z.string(), icon: z.string(), target_cents: centsField, currency: currencyField,
  deadline: z.string().nullable(), completed_at: z.string().nullable(),
}).transform((row) => ({
  id: row.id, name: row.name, icon: row.icon, targetCents: row.target_cents, currency: row.currency,
  deadline: row.deadline, completedAt: row.completed_at,
}))

const balanceSchema = z.object({
  goal_id: z.string().nullable(), currency: currencyField, balance_cents: centsField,
}).transform((row) => ({ goalId: row.goal_id, currency: row.currency, cents: row.balance_cents }))

export const fetchSavingsBalances = (): Promise<SavingsBalance[]> =>
  read(supabase().from('savings_balances').select('*'), z.array(balanceSchema))

export async function fetchGoals(): Promise<Goal[]> {
  const [goals, balances] = await Promise.all([
    read(supabase().from('goals').select('*').order('created_at'), z.array(goalSchema)),
    fetchSavingsBalances(),
  ])
  return goals.map((goal) => ({
    ...goal, savedCents: balances.find((balance) => balance.goalId === goal.id)?.cents ?? 0,
  }))
}

const movementSchema = z.object({
  id: z.string(), goal_id: z.string().nullable(), direction: z.enum(['deposit', 'withdrawal']),
  amount_cents: centsField, currency: currencyField, cost_ars_cents: centsField.nullable(), occurred_on: z.string(),
}).transform((row): SavingsMovement => ({
  id: row.id, goalId: row.goal_id, direction: row.direction, cents: row.amount_cents, currency: row.currency,
  costArsCents: row.cost_ars_cents, date: row.occurred_on,
}))

export function fetchSavingsMovements(from: DateString, to: DateString): Promise<SavingsMovement[]> {
  return readAll((first, last) => supabase().from('savings_movements').select('*')
    .gte('occurred_on', from).lte('occurred_on', to)
    .order('occurred_on', { ascending: false }).order('id').range(first, last), movementSchema)
}
