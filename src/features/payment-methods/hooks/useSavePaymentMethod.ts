import { useMutation } from '@tanstack/react-query'
import { savePaymentMethod } from '../api/methodsApi'

export const useSavePaymentMethod = () => useMutation({ mutationFn: savePaymentMethod })
