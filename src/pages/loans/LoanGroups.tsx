import type { DateString } from '@/domain/dates'
import { loanStatus, type Loan, type LoanDirection } from '@/domain/loans'
import { formatMoney, sumByCurrency } from '@/domain/money'
import { LOAN_TEXTS as TEXTS, LoanCard } from '@/features/loans'
import { Card } from '@/shared/ui/Card'
import styles from './Loans.module.css'

interface LoanGroupsProps {
  loans: Loan[]
  today: DateString
  onEdit: (loan: Loan) => void
  onPay: (loan: Loan) => void
}

const DIRECTIONS: LoanDirection[] = ['owed_to_us', 'we_owe']

export function LoanGroups({ loans, today, onEdit, onPay }: LoanGroupsProps) {
  const isSettled = (loan: Loan) => loanStatus(loan, today).isSettled
  const settled = loans.filter(isSettled)
  const list = (items: Loan[]) => (
    <ul>{items.map((loan) => <LoanCard key={loan.id} loan={loan} today={today} onEdit={onEdit} onPay={onPay} />)}</ul>
  )
  return (
    <>
      <div className={styles.groups}>
        {DIRECTIONS.map((direction) => {
          const open = loans.filter((loan) => loan.direction === direction && !isSettled(loan))
          const totals = sumByCurrency(open.map((loan) => ({ cents: loanStatus(loan, today).remainingCents, currency: loan.currency })))
          return (
            <Card key={direction} title={TEXTS.groups[direction]}>
              {totals.map((total) => <p key={total.currency} className={`${styles.total} amount`}>{formatMoney(total)}</p>)}
              {open.length > 0 ? list(open) : <p>{TEXTS.noneInGroup}</p>}
            </Card>
          )
        })}
      </div>
      {settled.length > 0 && (
        <details>
          <summary className={styles.summary}>{TEXTS.settled(settled.length)}</summary>
          {list(settled)}
        </details>
      )}
    </>
  )
}
