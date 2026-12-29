import type { MonthResult } from '@/domain/summary'

export interface PotSegment {
  key: 'expense' | 'saving' | 'loan' | 'left'
  percent: number
}

const PERCENT = 100

/** Cómo se repartió la plata del mes. Si salió más de lo que entró, no sobra nada para mostrar. */
export function potSegments({ expenseCents, savingCents, loanCents, availableCents }: MonthResult): PotSegment[] {
  const parts = [
    { key: 'expense' as const, cents: expenseCents },
    { key: 'saving' as const, cents: savingCents },
    { key: 'loan' as const, cents: loanCents },
    { key: 'left' as const, cents: availableCents },
  ].filter((part) => part.cents > 0)
  const total = parts.reduce((sum, part) => sum + part.cents, 0)
  return parts.map(({ key, cents }) => ({ key, percent: (cents * PERCENT) / total }))
}
