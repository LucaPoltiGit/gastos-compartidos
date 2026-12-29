import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm, useWatch } from 'react-hook-form'
import type { Goal } from '@/domain/goals'
import { formatEditable } from '@/domain/money'
import { CURRENCY_SYMBOLS } from '@/shared/config/currencies'
import form from '@/shared/styles/form.module.css'
import { CurrencyField } from '@/shared/ui/CurrencyField'
import { FormActions } from '@/shared/ui/FormActions'
import { Input } from '@/shared/ui/Input'
import { MoneyField } from '@/shared/ui/MoneyField'
import { useSaveGoal } from '../../hooks/useGoalMutations'
import { goalSchema } from '../../schemas/goalSchemas'
import { GOAL_TEXTS as TEXTS } from '../../texts'

interface GoalFormProps {
  goal?: Goal | undefined
  onSaved: () => void
  onDelete?: (() => void) | undefined
}

const DEFAULT_ICON = '🎯'

export function GoalForm({ goal, onSaved, onDelete }: GoalFormProps) {
  const save = useSaveGoal()
  const { register, control, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(goalSchema),
    defaultValues: {
      name: goal?.name ?? '', icon: goal?.icon ?? DEFAULT_ICON, currency: goal?.currency ?? 'ARS',
      targetCents: goal ? formatEditable(goal.targetCents) : '', deadline: goal?.deadline ?? '',
    },
  })
  const currency = useWatch({ control, name: 'currency' })

  return (
    <form
      className={form.form} noValidate
      onSubmit={handleSubmit((values) => save.mutate({ ...values, id: goal?.id }, { onSuccess: onSaved }))}
    >
      <div className={form.columns}>
        <Input label={TEXTS.name} hint={TEXTS.nameHint} error={errors.name?.message} {...register('name')} />
        <Input label={TEXTS.icon} error={errors.icon?.message} {...register('icon')} />
      </div>
      {!goal && (
        <Controller control={control} name="currency" render={({ field }) => <CurrencyField value={field.value} onChange={field.onChange} />} />
      )}
      <MoneyField control={control} name="targetCents" label={TEXTS.target} symbol={CURRENCY_SYMBOLS[currency]} />
      <Input label={TEXTS.deadline} type="date" error={errors.deadline?.message} {...register('deadline')} />
      <FormActions isPending={save.isPending} error={save.error} onDelete={onDelete} />
    </form>
  )
}
