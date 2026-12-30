import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import type { DateString } from '@/domain/dates'
import { loanStatus, type Loan } from '@/domain/loans'
import { formatEditable, formatMoney } from '@/domain/money'
import { CURRENCY_SYMBOLS } from '@/shared/config/currencies'
import form from '@/shared/styles/form.module.css'
import { COMMON_TEXTS } from '@/shared/texts/common'
import { FormActions } from '@/shared/ui/FormActions'
import { Input } from '@/shared/ui/Input'
import { MoneyField } from '@/shared/ui/MoneyField'
import { useCreatePayment } from '../../hooks/useLoanMutations'
import { paymentSchema } from '../../schemas/loanSchemas'
import { LOAN_TEXTS } from '../../texts'

interface PaymentFormProps {
  loan: Loan
  today: DateString
  onSaved: () => void
}

export function PaymentForm({ loan, today, onSaved }: PaymentFormProps) {
  const create = useCreatePayment()
  const { remainingCents, next } = loanStatus(loan, today)
  const { register, control, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(paymentSchema(loan)), defaultValues: { cents: next ? formatEditable(next.remainingCents) : '', date: today },
  })
  const remaining = formatMoney({ cents: remainingCents, currency: loan.currency })

  return (
    <form
      className={form.form} noValidate
      onSubmit={handleSubmit((values) => create.mutate({ ...values, loanId: loan.id }, { onSuccess: onSaved }))}
    >
      <MoneyField
        control={control} name="cents" label={COMMON_TEXTS.amount} hint={LOAN_TEXTS.paymentHint(remaining)}
        symbol={CURRENCY_SYMBOLS[loan.currency]}
      />
      <Input label={COMMON_TEXTS.date} type="date" error={errors.date?.message} {...register('date')} />
      <FormActions isPending={create.isPending} error={create.error} />
    </form>
  )
}
