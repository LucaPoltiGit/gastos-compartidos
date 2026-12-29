import { z } from 'zod'
import type { Budget } from '@/domain/budgets'
import type { MonthString } from '@/domain/dates'
import { supabase } from '@/infrastructure/supabase/client'
import { centsField, currencyField } from '@/infrastructure/supabase/readers/fields'
import { fetchMonthlyTotals } from '@/infrastructure/supabase/readers/monthlyTotals'
import { execute, read } from '@/infrastructure/supabase/request'
import type { BudgetInput } from '../types'

const budgetSchema = z.object({
  id: z.string(), category_id: z.string(), month: z.string(), limit_cents: centsField, currency: currencyField,
}).transform((row): Budget => ({
  id: row.id, categoryId: row.category_id, month: row.month, limitCents: row.limit_cents, currency: row.currency,
}))

export const fetchBudgets = (month: MonthString): Promise<Budget[]> =>
  read(supabase().from('budgets').select('*').eq('month', month).order('created_at').order('id'), z.array(budgetSchema))

export const fetchMonthTotals = (month: MonthString) => fetchMonthlyTotals(month, month)

/** Hay uno solo por categoría, mes y moneda: guardar de nuevo cambia el límite. */
export function saveBudgets(budgets: BudgetInput[]): Promise<void> {
  const rows = budgets.map(({ categoryId, month, limitCents, currency }) => ({
    category_id: categoryId, month, limit_cents: limitCents, currency,
  }))
  return execute(supabase().from('budgets').upsert(rows, { onConflict: 'category_id,month,currency' }))
}

export const deleteBudget = (id: string): Promise<void> => execute(supabase().from('budgets').delete().eq('id', id))
