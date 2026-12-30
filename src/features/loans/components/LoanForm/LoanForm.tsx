import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, FormProvider, useForm, useWatch } from 'react-hook-form'
import type { DateString } from '@/domain/dates'
import type { Loan } from '@/domain/loans'
import { CURRENCY_SYMBOLS } from '@/shared/config/currencies'
import form from '@/shared/styles/form.module.css'
import { COMMON_TEXTS } from '@/shared/texts/common'
import { CurrencyField } from '@/shared/ui/CurrencyField'
import { FormActions } from '@/shared/ui/FormActions'
import { Input } from '@/shared/ui/Input'
import { MoneyField } from '@/shared/ui/MoneyField'
import { SegmentedControl } from '@/shared/ui/SegmentedControl'
import { useSaveLoan } from '../../hooks/useLoanMutations'
import { loanSchema, toLoanValues } from '../../schemas/loanSchemas'
import { LOAN_TEXTS as TEXTS } from '../../texts'
import { LoanInstallmentFields } from '../LoanInstallmentFields/LoanInstallmentFields'

interface LoanFormProps {
  loan?: Loan | undefined
  today: DateString
  onSaved: () => void
  onDelete?: (() => void) | undefined
}

const DIRECTIONS = (['we_owe', 'owed_to_us'] as const).map((value) => ({ value, label: TEXTS.groups[value] }))
const ORIGINS = (['pending', 'cash'] as const).map((value) => ({ value, label: TEXTS.origins[value] }))

export function LoanForm({ loan, today, onSaved, onDelete }: LoanFormProps) {
  const save = useSaveLoan()
  const methods = useForm({ resolver: zodResolver(loanSchema(loan)), defaultValues: toLoanValues(loan, today) })
  const { register, control, handleSubmit, formState: { errors } } = methods
  const [currency, direction, origin] = useWatch({ control, name: ['currency', 'direction', 'origin'] })

  return (
    <FormProvider {...methods}>
      <form
        className={form.form} noValidate
        onSubmit={handleSubmit((values) => save.mutate({ ...values, id: loan?.id }, { onSuccess: onSaved }))}
      >
        <Controller control={control} name="direction" render={({ field }) => (
          <SegmentedControl label={TEXTS.direction} options={DIRECTIONS} value={field.value} onChange={field.onChange} />
        )} />
        <Input label={TEXTS.person[direction]} error={errors.personName?.message} {...register('personName')} />
        <Controller control={control} name="currency" render={({ field }) => <CurrencyField value={field.value} onChange={field.onChange} />} />
        <MoneyField control={control} name="amount" label={COMMON_TEXTS.amount} symbol={CURRENCY_SYMBOLS[currency]} />
        <LoanInstallmentFields />
        <Controller control={control} name="origin" render={({ field }) => (
          <SegmentedControl label={TEXTS.origin} options={ORIGINS} value={field.value} onChange={field.onChange} />
        )} />
        <p>{TEXTS.originHints[origin]}</p>
        <Input label={TEXTS.occurredOn[origin]} type="date" error={errors.occurredOn?.message} {...register('occurredOn')} />
        <FormActions isPending={save.isPending} error={save.error} onDelete={onDelete} />
      </form>
    </FormProvider>
  )
}
