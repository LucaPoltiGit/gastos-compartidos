import { useQuery } from '@tanstack/react-query'
import { fetchPlans } from '../api/plansApi'
import { installmentKeys } from '../queryKeys'

export const usePlans = () => useQuery({ queryKey: installmentKeys.plans, queryFn: fetchPlans })
