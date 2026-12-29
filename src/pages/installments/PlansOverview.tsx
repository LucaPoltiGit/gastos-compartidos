import { useNavigate } from 'react-router'
import { formatMonth, type MonthString } from '@/domain/dates'
import { planProgress, totalsByCard, type InstallmentPlan } from '@/domain/installments'
import { CURRENCIES } from '@/domain/money'
import { CardTotals, INSTALLMENT_TEXTS as TEXTS, PlanList } from '@/features/installments'
import { entriesPath } from '@/shared/config/routes'
import { useSelectedMonth } from '@/shared/hooks/useSelectedMonth'
import { Card } from '@/shared/ui/Card'
import { PageColumns } from '../components/PageColumns'
import type { References } from '../hooks/useReferences'
import { CommitmentCard } from './CommitmentCard'
import styles from './Installments.module.css'

interface PlansOverviewProps {
  plans: InstallmentPlan[]
  references: References
  currentMonth: MonthString
}

export function PlansOverview({ plans, references, currentMonth }: PlansOverviewProps) {
  const { setMonth } = useSelectedMonth()
  const navigate = useNavigate()
  const active = plans.filter((plan) => planProgress(plan, currentMonth).isActive)
  const finished = plans.filter((plan) => !planProgress(plan, currentMonth).isActive)
  const currencies = CURRENCIES.filter((currency) => active.some((plan) => plan.currency === currency))
  const listProps = { references, currentMonth }

  const charts = currencies.map((currency) => (
    <CommitmentCard
      key={currency} plans={active} currency={currency} currentMonth={currentMonth}
      onSelectMonth={(month) => { setMonth(month); void navigate(entriesPath({ kind: 'expense', currency })) }}
    />
  ))

  return (
    <PageColumns
      main={(
        <>
          {charts}
          <Card title={TEXTS.byCard(formatMonth(currentMonth))}>
            <CardTotals totals={totalsByCard(plans, currentMonth)} methods={references.methods} />
          </Card>
        </>
      )}
      side={(
        <Card title={TEXTS.active}>
          {active.length > 0 ? <PlanList plans={active} {...listProps} /> : <p>{TEXTS.noActive}</p>}
          {finished.length > 0 && (
            <details>
              <summary className={styles.summary}>{TEXTS.finished(finished.length)}</summary>
              <PlanList plans={finished} {...listProps} />
            </details>
          )}
        </Card>
      )}
    />
  )
}
