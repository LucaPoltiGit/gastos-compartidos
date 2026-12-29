import { useQuery } from '@tanstack/react-query'
import { fetchPlan } from '../api/plansApi'
import { installmentKeys } from '../queryKeys'

export const usePlan = (id: string) => useQuery({ queryKey: installmentKeys.plan(id), queryFn: () => fetchPlan(id) })
