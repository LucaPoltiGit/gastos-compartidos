import type { Goal } from '@/domain/goals'
import type { Currency } from '@/domain/money'
import { CurrencyField } from '@/shared/ui/CurrencyField'
import { SegmentedControl } from '@/shared/ui/SegmentedControl'
import { Select } from '@/shared/ui/Select'
import { GOAL_TEXTS as TEXTS } from '../../texts'
import type { SavingsMovement } from '../../types'

type Direction = SavingsMovement['direction']

interface SavingsTargetProps {
  goals: Goal[]
  goalId: string
  currency: Currency
  direction: Direction
  onGoalChange: (id: string) => void
  onCurrencyChange: (currency: Currency) => void
  onDirectionChange: (direction: Direction) => void
}

const DIRECTIONS = (['deposit', 'withdrawal'] as const).map((value) => ({ value, label: TEXTS.directions[value] }))

/** Qué se hace y con qué ahorro. La moneda se elige solo si no hay una meta que la defina. */
export function SavingsTarget(props: SavingsTargetProps) {
  const { goals, goalId, currency, direction, onGoalChange, onCurrencyChange, onDirectionChange } = props
  const options = [{ value: '', label: TEXTS.noGoal }, ...goals.map(({ id, name }) => ({ value: id, label: name }))]
  return (
    <>
      <SegmentedControl label={TEXTS.direction} options={DIRECTIONS} value={direction} onChange={onDirectionChange} />
      <Select label={TEXTS.goal} options={options} value={goalId} onChange={(event) => onGoalChange(event.target.value)} />
      {!goalId && <CurrencyField value={currency} onChange={onCurrencyChange} />}
    </>
  )
}
