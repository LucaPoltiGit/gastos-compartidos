import { useQuery } from '@tanstack/react-query'
import { fetchLedgerEntry } from '../api/transactionsApi'
import { transactionKeys } from '../queryKeys'

export const useTransaction = (id: string) =>
  useQuery({ queryKey: transactionKeys.detail(id), queryFn: () => fetchLedgerEntry(id) })
