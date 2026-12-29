import { monthOf, monthsBetween, type DateString } from '../dates'
import type { Currency } from '../money'

export interface Goal {
  id: string
  name: string
  icon: string
  targetCents: number
  currency: Currency
  deadline: DateString | null
  completedAt: string | null
  savedCents: number
}

export interface GoalProgress {
  remainingCents: number
  /** Entero de 0 a 100. Llega a 100 solo cuando está completa. */
  percent: number
  isReached: boolean
  isOverdue: boolean
  /** Null si no hay fecha, si venció o si ya se llegó. */
  monthlyCents: number | null
}

const PERCENT = 100

function monthlyNeeded(remainingCents: number, deadline: DateString, today: DateString): number {
  // El mes actual cuenta: todavía se puede ahorrar en él.
  const months = monthsBetween(monthOf(today), monthOf(deadline)) + 1
  return Math.ceil(remainingCents / months)
}

export function goalProgress(goal: Goal, today: DateString): GoalProgress {
  const remainingCents = Math.max(goal.targetCents - goal.savedCents, 0)
  const isReached = remainingCents === 0
  const isOverdue = !isReached && goal.deadline !== null && goal.deadline < today
  const canPlan = !isReached && !isOverdue && goal.deadline !== null
  return {
    remainingCents,
    percent: Math.min(Math.max(Math.floor((goal.savedCents * PERCENT) / goal.targetCents), 0), PERCENT),
    isReached,
    isOverdue,
    monthlyCents: canPlan && goal.deadline ? monthlyNeeded(remainingCents, goal.deadline, today) : null,
  }
}
