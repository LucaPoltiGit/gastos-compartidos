import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm, useWatch } from 'react-hook-form'
import type { Budget } from '@/domain/budgets'
import type { MonthString } from '@/domain/dates'
import type { Category } from '@/domain/ledger'
import { formatEditable } from '@/domain/money'
import { CURRENCY_SYMBOLS } from '@/shared/config/currencies'
import form from '@/shared/styles/form.module.css'
import { COMMON_TEXTS } from '@/shared/texts/common'
import { CurrencyField } from '@/shared/ui/CurrencyField'
import { FormActions } from '@/shared/ui/FormActions'
import { MoneyField } from '@/shared/ui/MoneyField'
import { Select } from '@/shared/ui/Select'
import { useSaveBudgets } from '../../hooks/useBudgetMutations'
import { budgetSchema } from '../../schemas/budgetSchema'
import { BUDGET_TEXTS } from '../../texts'

interface BudgetFormProps {
  budget?: Budget | undefined
  month: MonthString
  categories: Category[]
  onSaved: () => void
  onDelete?: (() => void) | undefined
}

export function BudgetForm({ budget, month, categories, onSaved, onDelete }: BudgetFormProps) {
  const save = useSaveBudgets()
  const { register, control, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(budgetSchema),
    defaultValues: {
      categoryId: budget?.categoryId ?? categories[0]?.id ?? '',
      limitCents: budget ? formatEditable(budget.limitCents) : '',
      currency: budget?.currency ?? 'ARS',
    },
  })
  const currency = useWatch({ control, name: 'currency' })

  return (
    <form
      className={form.form} noValidate
      onSubmit={handleSubmit((values) => save.mutate([{ ...values, month }], { onSuccess: onSaved }))}
    >
      {/* Categoría y moneda identifican al presupuesto: cambiarlas sería crear otro. */}
      {!budget && (
        <>
          <Select
            label={COMMON_TEXTS.category} options={categories.map(({ id, name }) => ({ value: id, label: name }))}
            error={errors.categoryId?.message} {...register('categoryId')}
          />
          <Controller control={control} name="currency" render={({ field }) => <CurrencyField value={field.value} onChange={field.onChange} />} />
        </>
      )}
      <MoneyField control={control} name="limitCents" label={BUDGET_TEXTS.limit} symbol={CURRENCY_SYMBOLS[currency]} />
      <FormActions isPending={save.isPending} error={save.error} onDelete={onDelete} />
    </form>
  )
}
