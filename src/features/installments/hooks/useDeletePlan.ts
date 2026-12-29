import { useMutation } from '@tanstack/react-query'
import { deletePlan } from '../api/plansApi'

export const useDeletePlan = () => useMutation({ mutationFn: deletePlan })
