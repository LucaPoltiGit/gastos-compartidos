import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm, useWatch } from 'react-hook-form'
import type { Category } from '@/domain/ledger'
import { formatEditable } from '@/domain/money'
import type { RecurringRule } from '@/domain/recurring'
import { CURRENCY_SYMBOLS } from '@/shared/config/currencies'
import form from '@/shared/styles/form.module.css'
import { COMMON_TEXTS } from '@/shared/texts/common'
import { Checkbox } from '@/shared/ui/Checkbox'
import { CurrencyField } from '@/shared/ui/CurrencyField'
import { FormActions } from '@/shared/ui/FormActions'
import { Input } from '@/shared/ui/Input'
import { MoneyField } from '@/shared/ui/MoneyField'
import { Select } from '@/shared/ui/Select'
import { useSaveRule } from '../../hooks/useRecurringMutations'
import { ruleSchema } from '../../schemas/recurringSchemas'
import { RECURRING_TEXTS as TEXTS } from '../../texts'

interface RuleFormProps {
  rule?: RecurringRule | undefined
  /** Solo de gastos. */
  categories: Category[]
  onSaved: () => void
  onDelete?: (() => void) | undefined
}

const toValues = (rule: RecurringRule | undefined, categories: Category[]) => ({
  description: rule?.description ?? '', estimatedCents: rule ? formatEditable(rule.estimatedCents) : '',
  currency: rule?.currency ?? ('ARS' as const), dueDay: String(rule?.dueDay ?? ''),
  categoryId: rule?.categoryId ?? categories[0]?.id ?? '', isActive: rule?.isActive ?? true,
})

export function RuleForm({ rule, categories, onSaved, onDelete }: RuleFormProps) {
  const save = useSaveRule()
  const { register, control, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(ruleSchema), defaultValues: toValues(rule, categories),
  })
  const currency = useWatch({ control, name: 'currency' })
  const options = categories.map(({ id, name }) => ({ value: id, label: name }))

  return (
    <form
      className={form.form} noValidate
      onSubmit={handleSubmit((values) => save.mutate({ ...values, id: rule?.id }, { onSuccess: onSaved }))}
    >
      <Input label={TEXTS.description} hint={TEXTS.descriptionHint} error={errors.description?.message} {...register('description')} />
      <Controller control={control} name="currency" render={({ field }) => <CurrencyField value={field.value} onChange={field.onChange} />} />
      <MoneyField control={control} name="estimatedCents" label={TEXTS.estimated} hint={TEXTS.estimatedHint} symbol={CURRENCY_SYMBOLS[currency]} />
      <div className={form.columns}>
        <Input label={TEXTS.dueDay} inputMode="numeric" error={errors.dueDay?.message} {...register('dueDay')} />
        <Select label={COMMON_TEXTS.category} options={options} error={errors.categoryId?.message} {...register('categoryId')} />
      </div>
      {rule && <Checkbox label={TEXTS.active} {...register('isActive')} />}
      <FormActions isPending={save.isPending} error={save.error} onDelete={onDelete} />
    </form>
  )
}
