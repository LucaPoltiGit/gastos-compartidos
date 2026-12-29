import { useQuery } from '@tanstack/react-query'
import { fetchPaymentMethods } from '../api/methodsApi'
import { paymentMethodKeys } from '../queryKeys'

export const usePaymentMethods = () => useQuery({ queryKey: paymentMethodKeys.all, queryFn: fetchPaymentMethods })
