import { useMutation } from '@tanstack/react-query'
import { deleteRule, payRule, saveRule } from '../api/recurringApi'

export const useSaveRule = () => useMutation({ mutationFn: saveRule })
export const useDeleteRule = () => useMutation({ mutationFn: deleteRule })
export const usePayRule = () => useMutation({ mutationFn: payRule })
