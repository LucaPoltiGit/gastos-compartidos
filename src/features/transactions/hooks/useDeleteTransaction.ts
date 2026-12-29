import { useMutation } from '@tanstack/react-query'
import { deleteForUndo } from '../api/undoApi'

export const useDeleteTransaction = () => useMutation({ mutationFn: deleteForUndo })
