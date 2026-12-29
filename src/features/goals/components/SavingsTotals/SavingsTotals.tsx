import { formatMoney, sumByCurrency } from '@/domain/money'
import { GOAL_TEXTS } from '../../texts'
import type { SavingsBalance } from '../../types'
import styles from './SavingsTotals.module.css'

export function SavingsTotals({ balances }: { balances: SavingsBalance[] }) {
  const totals = sumByCurrency(balances).filter(({ cents }) => cents !== 0)
  if (totals.length === 0) return null
  return (
    <section className={styles.totals}>
      <h2 className={styles.title}>{GOAL_TEXTS.totals}</h2>
      {totals.map((total) => <p key={total.currency} className={`${styles.amount} amount`}>{formatMoney(total)}</p>)}
    </section>
  )
}
