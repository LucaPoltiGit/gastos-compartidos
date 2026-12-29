import { useMutation } from '@tanstack/react-query'
import { exportToExcel } from '../api/exportApi'

export const useExport = () => useMutation({ mutationFn: exportToExcel })
