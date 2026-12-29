import { formatMonth, type MonthString } from '@/domain/dates'
import { formatMoney, type Currency } from '@/domain/money'
import type { MonthResult } from '@/domain/summary'
import { DASHBOARD_TEXTS as TEXTS } from '../../texts'
import styles from './AvailableCard.module.css'
import { BreakdownList } from './BreakdownList'
import { MoneyPot } from './MoneyPot'

interface AvailableCardProps {
  result: MonthResult
  month: MonthString
  currency: Currency
  comparison: string
}

export function AvailableCard({ result, month, currency, comparison }: AvailableCardProps) {
  return (
    <section className={styles.card}>
      <header>
        <h2 className={styles.title}>{TEXTS.available(formatMonth(month))}</h2>
        <p className={`${styles.amount} amount`} data-negative={result.availableCents < 0}>
          {formatMoney({ cents: result.availableCents, currency })}
        </p>
        <p className={styles.note}>{TEXTS.disclaimer}</p>
      </header>
      <MoneyPot result={result} />
      <BreakdownList result={result} currency={currency} />
      <p className={styles.note}>{comparison}</p>
    </section>
  )
}
