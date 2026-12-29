import { formatRelativeDate, type DateString } from '@/domain/dates'
import type { Goal } from '@/domain/goals'
import { formatMoney, formatSignedMoney } from '@/domain/money'
import list from '@/shared/styles/list.module.css'
import { COMMON_TEXTS } from '@/shared/texts/common'
import { IconButton } from '@/shared/ui/Button'
import { GOAL_TEXTS as TEXTS } from '../../texts'
import type { SavingsMovement } from '../../types'

interface SavingsListProps {
  movements: SavingsMovement[]
  goals: Goal[]
  today: DateString
  onDelete: (movement: SavingsMovement) => void
}

export function SavingsList({ movements, goals, today, onDelete }: SavingsListProps) {
  if (movements.length === 0) return <p className={list.detail}>{TEXTS.noMovements}</p>
  return (
    <ul>
      {movements.map((movement) => {
        const { currency, costArsCents, direction } = movement
        const cents = direction === 'deposit' ? movement.cents : -movement.cents
        const cost = costArsCents && TEXTS.paidInPesos(formatMoney({ cents: costArsCents, currency: 'ARS' }))
        return (
          <li key={movement.id} className={list.row}>
            <div className={list.main}>
              <p className={list.title}>{goals.find((goal) => goal.id === movement.goalId)?.name ?? TEXTS.noGoal}</p>
              <p className={list.detail}>{[formatRelativeDate(movement.date, today), cost].filter(Boolean).join(', ')}</p>
            </div>
            <span className="amount">{formatSignedMoney({ cents, currency })}</span>
            <IconButton icon="trash" label={COMMON_TEXTS.delete} onClick={() => onDelete(movement)} />
          </li>
        )
      })}
    </ul>
  )
}
