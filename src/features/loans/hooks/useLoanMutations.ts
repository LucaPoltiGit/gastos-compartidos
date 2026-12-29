import { useMutation } from '@tanstack/react-query'
import { createPayment, deleteLoan, deletePayment, saveLoan } from '../api/loansApi'

export const useSaveLoan = () => useMutation({ mutationFn: saveLoan })
export const useDeleteLoan = () => useMutation({ mutationFn: deleteLoan })
export const useCreatePayment = () => useMutation({ mutationFn: createPayment })
export const useDeletePayment = () => useMutation({ mutationFn: deletePayment })
