import type { DateString } from '@/domain/dates'
import type { Goal, SavingsBalance } from '@/domain/goals'
import { GOAL_TEXTS as TEXTS, GoalCard, SavingsTotals, useCompleteGoal } from '@/features/goals'
import { Button } from '@/shared/ui/Button'
import { EmptyState } from '@/shared/ui/EmptyState'
import { FormError } from '@/shared/ui/FormError'
import type { GoalDialog } from './GoalDialogs'
import styles from './Goals.module.css'

interface GoalGridProps {
  goals: Goal[]
  balances: SavingsBalance[]
  today: DateString
  onOpen: (dialog: GoalDialog) => void
}

export function GoalGrid({ goals, balances, today, onOpen }: GoalGridProps) {
  const complete = useCompleteGoal()
  const completed = goals.filter((goal) => goal.completedAt)
  const active = goals.filter((goal) => !goal.completedAt)
  const cards = (items: Goal[]) => (
    <div className={styles.grid}>
      {items.map((goal) => (
        <GoalCard
          key={goal.id} goal={goal} today={today} onEdit={() => onOpen({ type: 'edit', goal })}
          onMove={(_, direction) => onOpen({ type: 'move', goal, direction })}
          onComplete={(_, isCompleted) => complete.mutate({ id: goal.id, isCompleted })}
        />
      ))}
    </div>
  )

  return (
    <>
      <SavingsTotals balances={balances} />
      <FormError error={complete.error} />
      {active.length > 0 ? cards(active) : (
        <EmptyState
          title={TEXTS.emptyTitle} description={TEXTS.emptyDescription}
          action={<Button icon="plus" onClick={() => onOpen({ type: 'edit' })}>{TEXTS.add}</Button>}
        />
      )}
      {completed.length > 0 && (
        <details>
          <summary className={styles.summary}>{TEXTS.completedGoals(completed.length)}</summary>
          {cards(completed)}
        </details>
      )}
    </>
  )
}
