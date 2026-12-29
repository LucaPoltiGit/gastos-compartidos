import type { MonthString } from '@/domain/dates'
import { commitmentsByMonth, type InstallmentPlan } from '@/domain/installments'
import { formatMoney, type Currency } from '@/domain/money'
import { CommitmentChart, INSTALLMENT_TEXTS as TEXTS } from '@/features/installments'
import { UPCOMING_MONTHS } from '@/shared/config/limits'
import { Card } from '@/shared/ui/Card'
import styles from './Installments.module.css'

interface CommitmentCardProps {
  plans: InstallmentPlan[]
  currency: Currency
  currentMonth: MonthString
  onSelectMonth: (month: MonthString) => void
}

export function CommitmentCard({ plans, currency, currentMonth, onSelectMonth }: CommitmentCardProps) {
  const months = commitmentsByMonth(plans, currency, currentMonth, UPCOMING_MONTHS)
  const cents = months.reduce((sum, item) => sum + item.cents, 0)
  return (
    <Card title={TEXTS.chartTitle}>
      <p className={`${styles.total} amount`}>{formatMoney({ cents, currency })}</p>
      <p className={styles.note}>{TEXTS.totalAhead}</p>
      <CommitmentChart data={months} currency={currency} onSelectMonth={onSelectMonth} />
    </Card>
  )
}
