import { useMutation } from '@tanstack/react-query'
import type { PlanInput } from '@/domain/installments'
import { createPlan, updatePlan } from '../api/plansApi'

export const useSavePlan = () => useMutation({
  mutationFn: ({ id, plan }: { id?: string | undefined; plan: PlanInput }) => (id ? updatePlan(id, plan) : createPlan(plan)),
})
