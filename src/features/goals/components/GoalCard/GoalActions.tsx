import type { Goal, GoalProgress } from '@/domain/goals'
import { Button } from '@/shared/ui/Button'
import { GOAL_TEXTS as TEXTS } from '../../texts'
import type { SavingsMovement } from '../../types'
import styles from './GoalCard.module.css'

export interface GoalActionHandlers {
  onEdit: (goal: Goal) => void
  onMove: (goal: Goal, direction: SavingsMovement['direction']) => void
  onComplete: (goal: Goal, isCompleted: boolean) => void
}

interface GoalActionsProps extends GoalActionHandlers {
  goal: Goal
  progress: GoalProgress
}

/** La primera acción es siempre la que más sentido tiene en ese momento. */
export function GoalActions({ goal, progress, onEdit, onMove, onComplete }: GoalActionsProps) {
  if (goal.completedAt) {
    return (
      <div className={styles.actions}>
        <Button variant="secondary" onClick={() => onComplete(goal, false)}>{TEXTS.reopen}</Button>
      </div>
    )
  }
  return (
    <div className={styles.actions}>
      {progress.isReached && <Button onClick={() => onComplete(goal, true)}>{TEXTS.complete}</Button>}
      {progress.isOverdue && <Button onClick={() => onEdit(goal)}>{TEXTS.changeDate}</Button>}
      <Button variant="secondary" onClick={() => onMove(goal, 'deposit')}>{TEXTS.deposit}</Button>
      {goal.savedCents > 0 && <Button variant="ghost" onClick={() => onMove(goal, 'withdrawal')}>{TEXTS.withdraw}</Button>}
    </div>
  )
}
