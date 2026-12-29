import { useQuery } from '@tanstack/react-query'
import type { MonthString } from '@/domain/dates'
import { fetchYearTotals } from '../api/dashboardApi'
import { dashboardKeys } from '../queryKeys'

export const useYearTotals = (month: MonthString) =>
  useQuery({ queryKey: dashboardKeys.totals(month), queryFn: () => fetchYearTotals(month) })
