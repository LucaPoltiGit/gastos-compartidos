import { useMutation } from '@tanstack/react-query'
import { setMethodArchived } from '../api/methodsApi'

export const useArchiveMethod = () => useMutation({ mutationFn: setMethodArchived })
