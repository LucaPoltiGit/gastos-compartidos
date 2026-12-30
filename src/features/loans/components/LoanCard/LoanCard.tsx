import { formatRelativeDate, type DateString } from '@/domain/dates'
import { loanStatus, type Loan } from '@/domain/loans'
import { formatMoney } from '@/domain/money'
import { COMMON_TEXTS } from '@/shared/texts/common'
import { Button, IconButton } from '@/shared/ui/Button'
import { ProgressBar } from '@/shared/ui/ProgressBar'
import { LOAN_TEXTS as TEXTS } from '../../texts'
import styles from './LoanCard.module.css'

interface LoanCardProps {
  loan: Loan
  today: DateString
  onEdit: (loan: Loan) => void
  onPay: (loan: Loan) => void
}

function describeDue(dueOn: DateString | null, isOverdue: boolean, today: DateString): string {
  if (!dueOn) return TEXTS.noDue
  const date = formatRelativeDate(dueOn, today).toLowerCase()
  return isOverdue ? TEXTS.overdue(date) : TEXTS.due(date)
}

export function LoanCard({ loan, today, onEdit, onPay }: LoanCardProps) {
  const { remainingCents, percent, isSettled, isOverdue, next } = loanStatus(loan, today)
  const money = (cents: number) => formatMoney({ cents, currency: loan.currency })
  return (
    <li className={styles.card}>
      <div className={styles.header}>
        <h3 className={styles.name}>{loan.personName}</h3>
        <strong className="amount">{isSettled ? TEXTS.settledStatus : TEXTS.remaining(money(remainingCents))}</strong>
        <IconButton icon="edit" label={`${COMMON_TEXTS.edit} ${loan.personName}`} onClick={() => onEdit(loan)} />
      </div>
      <ProgressBar label={loan.personName} percent={percent} color="var(--color-primary)" />
      <div className={styles.footer}>
        <div className={styles.detail}>
          <p>{TEXTS.ofTotal(money(loan.paidCents), money(loan.amountCents))}</p>
          {next && loan.count > 1 && <p>{TEXTS.next(next.number, loan.count, money(next.remainingCents))}</p>}
          {next && <p data-overdue={isOverdue}>{describeDue(next.dueOn, isOverdue, today)}</p>}
        </div>
        {!isSettled && <Button variant="secondary" onClick={() => onPay(loan)}>{TEXTS.addPayment[loan.direction]}</Button>}
      </div>
    </li>
  )
}
