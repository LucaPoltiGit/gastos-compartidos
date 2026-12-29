import { useQuery } from '@tanstack/react-query'
import { MIN_SEARCH_LENGTH } from '@/shared/config/limits'
import { searchLedger } from '../api/transactionsApi'
import { transactionKeys } from '../queryKeys'

/** Búsqueda en todos los meses. Con menos de dos letras no consulta. */
export const useEntrySearch = (text: string) => useQuery({
  queryKey: transactionKeys.search(text),
  queryFn: () => searchLedger(text),
  enabled: text.length >= MIN_SEARCH_LENGTH,
})
