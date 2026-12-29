import { useQuery } from '@tanstack/react-query'
import { fetchCategories } from '../api/categoriesApi'
import { categoryKeys } from '../queryKeys'

export const useCategories = () => useQuery({ queryKey: categoryKeys.all, queryFn: fetchCategories })
