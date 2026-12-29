import { useMutation } from '@tanstack/react-query'
import { deleteBudget, saveBudgets } from '../api/budgetsApi'

export const useSaveBudgets = () => useMutation({ mutationFn: saveBudgets })
export const useDeleteBudget = () => useMutation({ mutationFn: deleteBudget })
