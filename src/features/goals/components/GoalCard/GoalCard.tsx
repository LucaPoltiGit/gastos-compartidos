import type { DateString } from '@/domain/dates'
import { goalProgress, type Goal, type GoalProgress } from '@/domain/goals'
import { formatMoney } from '@/domain/money'
import { COMMON_TEXTS } from '@/shared/texts/common'
import { IconButton } from '@/shared/ui/Button'
import { ProgressBar } from '@/shared/ui/ProgressBar'
import { GOAL_TEXTS as TEXTS } from '../../texts'
import { GoalActions, type GoalActionHandlers } from './GoalActions'
import styles from './GoalCard.module.css'

interface GoalCardProps extends GoalActionHandlers {
  goal: Goal
  today: DateString
}

function describe({ isReached, isOverdue, monthlyCents, remainingCents }: GoalProgress, money: (cents: number) => string) {
  if (isReached) return TEXTS.reached
  if (isOverdue) return TEXTS.overdue(money(remainingCents))
  return monthlyCents === null ? TEXTS.noDeadline(money(remainingCents)) : TEXTS.monthly(money(monthlyCents))
}

export function GoalCard({ goal, today, ...handlers }: GoalCardProps) {
  const progress = goalProgress(goal, today)
  const money = (cents: number) => formatMoney({ cents, currency: goal.currency })
  return (
    <article className={styles.card}>
      <header className={styles.header}>
        <span className={styles.icon} aria-hidden="true">{goal.icon}</span>
        <h2 className={styles.name}>{goal.name}</h2>
        <IconButton icon="edit" label={`${COMMON_TEXTS.edit} ${goal.name}`} onClick={() => handlers.onEdit(goal)} />
      </header>
      <p className={styles.amounts}>
        <strong className={styles.percent}>{progress.percent} %</strong>
        <span className="amount">{TEXTS.saved(money(goal.savedCents), money(goal.targetCents))}</span>
      </p>
      <ProgressBar label={goal.name} percent={progress.percent} color="var(--color-saving)" />
      <p>{describe(progress, money)}</p>
      <GoalActions goal={goal} progress={progress} {...handlers} />
    </article>
  )
}
