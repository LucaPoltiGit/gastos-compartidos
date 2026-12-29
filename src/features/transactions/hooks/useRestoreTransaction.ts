import { useMutation } from '@tanstack/react-query'
import { restoreDeleted } from '../api/undoApi'

export const useRestoreTransaction = () => useMutation({ mutationFn: restoreDeleted })
