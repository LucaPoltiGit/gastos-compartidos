import { useQueries, useQuery } from '@tanstack/react-query'
import type { MonthString } from '@/domain/dates'
import { fetchOccurrences, fetchRules } from '../api/recurringApi'
import { recurringKeys } from '../queryKeys'

export const useRules = () => useQuery({ queryKey: recurringKeys.rules, queryFn: fetchRules })

export const useOccurrences = (month: MonthString) =>
  useQuery({ queryKey: recurringKeys.occurrences(month), queryFn: () => fetchOccurrences(month) })

/** Para los vencimientos próximos, que pueden caer en este mes o en el que viene. */
export const useOccurrencesOf = (months: MonthString[]) => useQueries({
  queries: months.map((month) => ({ queryKey: recurringKeys.occurrences(month), queryFn: () => fetchOccurrences(month) })),
  combine: (results) => ({
    // Si falta un mes no se muestra nada: un fijo ya pagado parecería pendiente.
    data: results.every((result) => result.data) ? results.flatMap((result) => result.data ?? []) : undefined,
    error: results.find((result) => result.error)?.error ?? null,
    refetch: () => results.forEach((result) => void result.refetch()),
  }),
})
