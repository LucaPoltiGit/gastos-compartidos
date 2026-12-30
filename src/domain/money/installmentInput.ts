import { MAX_INSTALLMENTS } from '@/shared/config/limits'
import { parseMoney } from './parseMoney'

interface InstallmentInput {
  amount: string
  amountMode: 'total' | 'installment'
  count: string
}

/** Total de una compra o deuda, se haya cargado el total o el valor de cada cuota. */
export function totalCents({ amount, amountMode, count }: InstallmentInput): number | null {
  const cents = parseMoney(amount)
  if (cents === null) return null
  return amountMode === 'installment' ? cents * Number(count) : cents
}

/** Cantidad de cuotas tal como se escribe en el campo. */
export const isValidCount = (count: string): boolean =>
  /^\d{1,2}$/.test(count) && Number(count) >= 1 && Number(count) <= MAX_INSTALLMENTS
