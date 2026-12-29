import { useQuery } from '@tanstack/react-query'
import type { MonthString } from '@/domain/dates'
import { fetchGoals, fetchMonthMovements, fetchSavingsBalances } from '../api/goalsApi'
import { goalKeys } from '../queryKeys'

export const useGoals = () => useQuery({ queryKey: goalKeys.goals, queryFn: fetchGoals })

export const useSavingsBalances = () => useQuery({ queryKey: goalKeys.balances, queryFn: fetchSavingsBalances })

export const useSavingsMovements = (month: MonthString) =>
  useQuery({ queryKey: goalKeys.movements(month), queryFn: () => fetchMonthMovements(month) })
