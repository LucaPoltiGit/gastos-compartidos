import type { DateString, MonthString } from '@/domain/dates'
import { formatMoney, sumByCurrency } from '@/domain/money'
import { recurringForMonth, type RecurringOccurrence, type RecurringRule } from '@/domain/recurring'
import { RECURRING_TEXTS as TEXTS, RecurringList } from '@/features/recurring'
import { useMonthEntries } from '@/features/transactions'
import { Card } from '@/shared/ui/Card'
import type { RecurringDialog } from './RecurringDialogs'
import styles from './Recurring.module.css'

interface RecurringMonthProps {
  rules: RecurringRule[]
  occurrences: RecurringOccurrence[]
  month: MonthString
  today: DateString
  onOpen: (dialog: RecurringDialog) => void
}

export function RecurringMonth({ rules, occurrences, month, today, onOpen }: RecurringMonthProps) {
  const { data: entries = [] } = useMonthEntries(month)
  const paidAmounts = new Map(entries.map((entry) => [entry.sourceId, entry]))
  const items = recurringForMonth(rules, occurrences, month, today)
  const pending = sumByCurrency(items.filter((item) => !item.isPaid)
    .map(({ rule }) => ({ cents: rule.estimatedCents, currency: rule.currency })))
  const paused = rules.filter((rule) => !rule.isActive)
  if (items.length === 0 && paused.length === 0) return <p>{TEXTS.noneThisMonth}</p>

  return (
    <div className={styles.page}>
      <section>
        <h2 className={styles.label}>{pending.length > 0 ? TEXTS.pendingTotal : TEXTS.allPaid}</h2>
        {pending.map((total) => <p key={total.currency} className={`${styles.total} amount`}>{formatMoney(total)}</p>)}
      </section>
      <Card>
        <RecurringList
          items={items} today={today} paidAmounts={paidAmounts}
          onPay={(rule) => onOpen({ type: 'pay', rule })} onEdit={(rule) => onOpen({ type: 'edit', rule })}
        />
      </Card>
      {paused.length > 0 && (
        <details>
          <summary className={styles.summary}>{TEXTS.paused(paused.length)}</summary>
          <ul>
            {paused.map((rule) => (
              <li key={rule.id}>
                <button type="button" className={styles.paused} onClick={() => onOpen({ type: 'edit', rule })}>{rule.description}</button>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  )
}
