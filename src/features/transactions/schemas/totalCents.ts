import { parseMoney } from '@/domain/money'

interface CreditAmount {
  amount: string
  amountMode: 'total' | 'installment'
  count: string
}

/** Total de la compra, se haya cargado el total o el valor de cada cuota. */
export function totalCents({ amount, amountMode, count }: CreditAmount): number | null {
  const cents = parseMoney(amount)
  if (cents === null) return null
  return amountMode === 'installment' ? cents * Number(count) : cents
}
