import { formatRelativeDate, type DateString } from '@/domain/dates'
import { formatMoney, type Money } from '@/domain/money'
import type { RecurringItem, RecurringRule } from '@/domain/recurring'
import list from '@/shared/styles/list.module.css'
import { COMMON_TEXTS } from '@/shared/texts/common'
import { Button, IconButton } from '@/shared/ui/Button'
import { Icon } from '@/shared/ui/Icon'
import { RECURRING_TEXTS as TEXTS } from '../../texts'
import styles from './RecurringList.module.css'

interface RecurringListProps {
  items: RecurringItem[]
  today: DateString
  /** Lo que se pagó de verdad, por movimiento. Si no está a mano, se muestra el estimado. */
  paidAmounts: ReadonlyMap<string, Money>
  onPay: (rule: RecurringRule) => void
  onEdit: (rule: RecurringRule) => void
}

export function RecurringList({ items, today, paidAmounts, onPay, onEdit }: RecurringListProps) {
  return (
    <ul>
      {items.map(({ rule, dueOn, isPaid, isOverdue, transactionId }) => {
        const date = formatRelativeDate(dueOn, today).toLowerCase()
        const paid = transactionId ? paidAmounts.get(transactionId) : undefined
        const amount = paid ?? { cents: rule.estimatedCents, currency: rule.currency }
        return (
          <li key={rule.id} className={`${list.row} ${styles.row}`}>
            <div className={list.main}>
              <p className={list.title}>{rule.description}</p>
              <p className={isOverdue ? styles.overdue : list.detail}>
                {isOverdue ? TEXTS.overdue(date) : TEXTS.dueOn(date)}
              </p>
            </div>
            <span className="amount">{formatMoney(amount)}</span>
            {isPaid
              ? <span className={styles.paid}><Icon name="check" size={18} />{TEXTS.paid}</span>
              : <Button variant="secondary" onClick={() => onPay(rule)}>{TEXTS.pay}</Button>}
            <IconButton icon="edit" label={`${COMMON_TEXTS.edit} ${rule.description}`} onClick={() => onEdit(rule)} />
          </li>
        )
      })}
    </ul>
  )
}
