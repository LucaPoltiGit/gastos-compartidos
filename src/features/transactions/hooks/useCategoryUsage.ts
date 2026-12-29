import { useQuery } from '@tanstack/react-query'
import { fetchCategoryUsage } from '../api/transactionsApi'
import { transactionKeys } from '../queryKeys'

export const useCategoryUsage = () => useQuery({ queryKey: transactionKeys.usage, queryFn: fetchCategoryUsage })
