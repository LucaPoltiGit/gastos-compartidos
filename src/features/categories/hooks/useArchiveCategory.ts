import { useMutation } from '@tanstack/react-query'
import { setCategoryArchived } from '../api/categoriesApi'

export const useArchiveCategory = () => useMutation({ mutationFn: setCategoryArchived })
