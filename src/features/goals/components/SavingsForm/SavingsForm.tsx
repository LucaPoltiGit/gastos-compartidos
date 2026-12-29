import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import type { DateString } from '@/domain/dates'
import type { Goal } from '@/domain/goals'
import { CURRENCY_SYMBOLS } from '@/shared/config/currencies'
import form from '@/shared/styles/form.module.css'
import { COMMON_TEXTS } from '@/shared/texts/common'
import { FormActions } from '@/shared/ui/FormActions'
import { Input } from '@/shared/ui/Input'
import { MoneyField } from '@/shared/ui/MoneyField'
import { useCreateSavings } from '../../hooks/useGoalMutations'
import { savingsSchema } from '../../schemas/goalSchemas'
import { GOAL_TEXTS as TEXTS } from '../../texts'
import type { SavingsBalance, SavingsMovement } from '../../types'
import { SavingsTarget } from './SavingsTarget'

interface SavingsFormProps {
  goals: Goal[]
  balances: SavingsBalance[]
  goal?: Goal | undefined
  direction: SavingsMovement['direction']
  today: DateString
  onSaved: () => void
}

export function SavingsForm({ goals, balances, goal, direction, today, onSaved }: SavingsFormProps) {
  const create = useCreateSavings()
  const schema = savingsSchema((goalId, currency) =>
    balances.find((item) => (item.goalId ?? '') === goalId && item.currency === currency)?.cents ?? 0)
  const { register, control, setValue, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { direction, goalId: goal?.id ?? '', currency: goal?.currency ?? 'ARS', cents: '', cost: '', date: today },
  })
  const [currency, currentDirection, goalId] = useWatch({ control, name: ['currency', 'direction', 'goalId'] })

  function changeGoal(id: string) {
    setValue('goalId', id)
    // Un aporte va siempre en la moneda de su meta.
    const next = goals.find((item) => item.id === id)
    if (next) setValue('currency', next.currency)
  }

  return (
    <form className={form.form} noValidate onSubmit={handleSubmit((values) => create.mutate(values, { onSuccess: onSaved }))}>
      <SavingsTarget
        goals={goals} goalId={goalId} currency={currency} direction={currentDirection} onGoalChange={changeGoal}
        onCurrencyChange={(next) => setValue('currency', next)} onDirectionChange={(next) => setValue('direction', next)}
      />
      <MoneyField control={control} name="cents" label={COMMON_TEXTS.amount} symbol={CURRENCY_SYMBOLS[currency]} />
      {currency === 'USD' && (
        <MoneyField
          control={control} name="cost" symbol={CURRENCY_SYMBOLS.ARS}
          label={TEXTS.cost[currentDirection]} hint={TEXTS.costHint[currentDirection]}
        />
      )}
      <Input label={COMMON_TEXTS.date} type="date" error={errors.date?.message} {...register('date')} />
      <FormActions isPending={create.isPending} error={create.error} />
    </form>
  )
}
