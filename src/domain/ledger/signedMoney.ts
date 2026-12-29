import type { Money } from '../money'
import type { LedgerEntry } from './types'

/** Los gastos restan y los ingresos suman. */
export const signedMoney = ({ kind, cents, currency }: Pick<LedgerEntry, 'kind' | 'cents' | 'currency'>): Money => ({
  cents: kind === 'expense' ? -cents : cents,
  currency,
})
