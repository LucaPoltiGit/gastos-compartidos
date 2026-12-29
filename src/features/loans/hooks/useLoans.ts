import { useQuery } from '@tanstack/react-query'
import type { MonthString } from '@/domain/dates'
import { fetchLoanFlows, fetchLoans } from '../api/loansApi'
import { loanKeys } from '../queryKeys'

export const useLoans = () => useQuery({ queryKey: loanKeys.all, queryFn: fetchLoans })

export const useLoanFlows = (month: MonthString) =>
  useQuery({ queryKey: loanKeys.flows(month), queryFn: () => fetchLoanFlows(month) })
