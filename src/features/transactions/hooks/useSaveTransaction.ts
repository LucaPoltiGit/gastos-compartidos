import { useMutation } from '@tanstack/react-query'
import { createTransaction, updateTransaction } from '../api/transactionsApi'
import type { TransactionInput } from '../types'

interface SaveTransaction {
  id?: string | undefined
  input: TransactionInput
}

export const useSaveTransaction = () => useMutation({
  mutationFn: ({ id, input }: SaveTransaction) => (id ? updateTransaction(id, input) : createTransaction(input)),
})
