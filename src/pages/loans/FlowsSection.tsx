import { formatMonth, type DateString } from '@/domain/dates'
import { LOAN_TEXTS, LoanFlowList, useLoanFlows } from '@/features/loans'
import { useSelectedMonth } from '@/shared/hooks/useSelectedMonth'
import { Card } from '@/shared/ui/Card'
import { QueryView } from '@/shared/ui/QueryView'
import { Skeleton } from '@/shared/ui/Skeleton'

interface FlowsSectionProps {
  today: DateString
  onDeletePayment: (id: string) => void
}

export function FlowsSection({ today, onDeletePayment }: FlowsSectionProps) {
  const { month } = useSelectedMonth()
  const flows = useLoanFlows(month)
  return (
    <Card title={LOAN_TEXTS.flows(formatMonth(month))}>
      <QueryView query={flows} loading={<Skeleton />}>
        {(items) => <LoanFlowList flows={items} today={today} onDeletePayment={onDeletePayment} />}
      </QueryView>
    </Card>
  )
}
