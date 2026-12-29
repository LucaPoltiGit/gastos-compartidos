import { useMutation } from '@tanstack/react-query'
import {
  createSavingsMovement, deleteGoal, deleteSavingsMovement, saveGoal, setGoalCompleted,
} from '../api/goalsApi'

export const useSaveGoal = () => useMutation({ mutationFn: saveGoal })
export const useDeleteGoal = () => useMutation({ mutationFn: deleteGoal })
export const useCompleteGoal = () => useMutation({ mutationFn: setGoalCompleted })
export const useCreateSavings = () => useMutation({ mutationFn: createSavingsMovement })
export const useDeleteSavings = () => useMutation({ mutationFn: deleteSavingsMovement })
