import { z } from 'zod'
import type { MonthString } from '@/domain/dates'
import { TOTAL_KINDS, type MonthlyTotal } from '@/domain/summary'
import { supabase } from '../client'
import { readAll } from '../request'
import { centsField, currencyField } from './fields'

const rowSchema = z.object({
  month: z.string(), kind: z.enum(TOTAL_KINDS), category_id: z.string().nullable(),
  currency: currencyField, total_cents: centsField,
}).transform((row): MonthlyTotal => ({
  month: row.month, kind: row.kind, categoryId: row.category_id, currency: row.currency, cents: row.total_cents,
}))

export function fetchMonthlyTotals(from: MonthString, to: MonthString): Promise<MonthlyTotal[]> {
  return readAll((first, last) => supabase().from('monthly_totals').select('*')
    .gte('month', from).lte('month', to)
    .order('month').order('kind').order('currency').order('category_id').range(first, last), rowSchema)
}
