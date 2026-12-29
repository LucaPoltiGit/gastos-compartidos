import type { MonthString } from '@/domain/dates'
import type { InstallmentPlan } from '@/domain/installments'
import type { ReferenceData } from '@/domain/ledger'
import { PlanRow } from '../PlanRow/PlanRow'

interface PlanListProps {
  plans: InstallmentPlan[]
  references: ReferenceData
  currentMonth: MonthString
}

export function PlanList({ plans, ...props }: PlanListProps) {
  return <ul>{plans.map((plan) => <li key={plan.id}><PlanRow plan={plan} {...props} /></li>)}</ul>
}
