import { formatMonth, type DateString } from '@/domain/dates'
import type { Goal, SavingsMovement } from '@/domain/goals'
import { GOAL_TEXTS, SavingsList, useSavingsMovements } from '@/features/goals'
import { useSelectedMonth } from '@/shared/hooks/useSelectedMonth'
import { Card } from '@/shared/ui/Card'
import { QueryView } from '@/shared/ui/QueryView'
import { Skeleton } from '@/shared/ui/Skeleton'

interface SavingsSectionProps {
  goals: Goal[]
  today: DateString
  onDelete: (movement: SavingsMovement) => void
}

export function SavingsSection({ goals, today, onDelete }: SavingsSectionProps) {
  const { month } = useSelectedMonth()
  const movements = useSavingsMovements(month)
  return (
    <Card title={GOAL_TEXTS.monthMovements(formatMonth(month))}>
      <QueryView query={movements} loading={<Skeleton />}>
        {(items) => <SavingsList movements={items} goals={goals} today={today} onDelete={onDelete} />}
      </QueryView>
    </Card>
  )
}
