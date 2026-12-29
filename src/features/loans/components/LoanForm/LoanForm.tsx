import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm, useWatch } from 'react-hook-form'
import type { DateString } from '@/domain/dates'
import type { Loan } from '@/domain/loans'
import { formatEditable } from '@/domain/money'
import { CURRENCY_SYMBOLS } from '@/shared/config/currencies'
import form from '@/shared/styles/form.module.css'
import { COMMON_TEXTS } from '@/shared/texts/common'
import { CurrencyField } from '@/shared/ui/CurrencyField'
import { FormActions } from '@/shared/ui/FormActions'
import { Input } from '@/shared/ui/Input'
import { MoneyField } from '@/shared/ui/MoneyField'
import { SegmentedControl } from '@/shared/ui/SegmentedControl'
import { useSaveLoan } from '../../hooks/useLoanMutations'
import { loanSchema } from '../../schemas/loanSchemas'
import { LOAN_TEXTS as TEXTS } from '../../texts'

interface LoanFormProps {
  loan?: Loan | undefined
  today: DateString
  onSaved: () => void
  onDelete?: (() => void) | undefined
}

const DIRECTIONS = (['owed_to_us', 'we_owe'] as const).map((value) => ({ value, label: TEXTS.directions[value] }))

const toValues = (loan: Loan | undefined, today: DateString) => ({
  personName: loan?.personName ?? '', direction: loan?.direction ?? ('owed_to_us' as const),
  amountCents: loan ? formatEditable(loan.amountCents) : '', currency: loan?.currency ?? ('ARS' as const),
  occurredOn: loan?.occurredOn ?? today, dueOn: loan?.dueOn ?? '',
})

export function LoanForm({ loan, today, onSaved, onDelete }: LoanFormProps) {
  const save = useSaveLoan()
  const { register, control, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(loanSchema(loan)), defaultValues: toValues(loan, today),
  })
  const [currency, direction] = useWatch({ control, name: ['currency', 'direction'] })

  return (
    <form
      className={form.form} noValidate
      onSubmit={handleSubmit((values) => save.mutate({ ...values, id: loan?.id }, { onSuccess: onSaved }))}
    >
      <Controller control={control} name="direction" render={({ field }) => (
        <SegmentedControl label={TEXTS.direction} options={DIRECTIONS} value={field.value} onChange={field.onChange} />
      )} />
      <Input label={TEXTS.person[direction]} error={errors.personName?.message} {...register('personName')} />
      <Controller control={control} name="currency" render={({ field }) => <CurrencyField value={field.value} onChange={field.onChange} />} />
      <MoneyField control={control} name="amountCents" label={COMMON_TEXTS.amount} symbol={CURRENCY_SYMBOLS[currency]} />
      <div className={form.columns}>
        <Input label={COMMON_TEXTS.date} type="date" error={errors.occurredOn?.message} {...register('occurredOn')} />
        <Input label={TEXTS.dueOn} type="date" error={errors.dueOn?.message} {...register('dueOn')} />
      </div>
      <FormActions isPending={save.isPending} error={save.error} onDelete={onDelete} />
    </form>
  )
}
