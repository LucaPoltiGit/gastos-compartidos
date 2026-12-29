import type { LedgerEntry } from '@/domain/ledger'
import { formatMoney, sumByCurrency, type Money } from '@/domain/money'
import { TRANSACTION_TEXTS as TEXTS } from '../../texts'
import styles from './EntryTotals.module.css'

const join = (totals: Money[]) => totals.map(formatMoney).join(' y ')

/** Suma de lo que se está viendo: tiene que coincidir con el número que se tocó en el panel. */
export function EntryTotals({ entries }: { entries: LedgerEntry[] }) {
  const kinds = (['income', 'expense'] as const).map((kind) => ({
    kind, totals: sumByCurrency(entries.filter((entry) => entry.kind === kind)),
  }))
  return (
    <p className={styles.totals} aria-live="polite">
      <span>{TEXTS.resultCount(entries.length)}</span>
      {kinds.filter(({ totals }) => totals.length > 0).map(({ kind, totals }) => (
        <span key={kind}>{TEXTS[kind]} <strong className="amount">{join(totals)}</strong></span>
      ))}
    </p>
  )
}
