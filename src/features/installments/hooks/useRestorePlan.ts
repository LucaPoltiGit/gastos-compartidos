import { useMutation } from '@tanstack/react-query'
import { restorePlan } from '../api/plansApi'

export const useRestorePlan = () => useMutation({ mutationFn: restorePlan })
