import { useQuery } from '@tanstack/react-query'
import { fetchMonthEntries } from '../api/transactionsApi'
import { transactionKeys } from '../queryKeys'

export const useMonthEntries = (month: string) =>
  useQuery({ queryKey: transactionKeys.month(month), queryFn: () => fetchMonthEntries(month) })
