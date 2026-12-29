import { useMutation } from '@tanstack/react-query'
import { saveCategory } from '../api/categoriesApi'

export const useSaveCategory = () => useMutation({ mutationFn: saveCategory })
