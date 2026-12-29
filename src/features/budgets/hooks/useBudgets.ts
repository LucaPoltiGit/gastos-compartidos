import { useQuery } from '@tanstack/react-query'
import type { MonthString } from '@/domain/dates'
import { fetchBudgets, fetchMonthTotals } from '../api/budgetsApi'
import { budgetKeys } from '../queryKeys'

export const useBudgets = (month: MonthString) =>
  useQuery({ queryKey: budgetKeys.month(month), queryFn: () => fetchBudgets(month) })

export const useMonthTotals = (month: MonthString) =>
  useQuery({ queryKey: budgetKeys.totals(month), queryFn: () => fetchMonthTotals(month) })
