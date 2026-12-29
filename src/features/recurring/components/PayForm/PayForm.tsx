import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import type { DateString, MonthString } from '@/domain/dates'
import type { Member, PaymentMethod } from '@/domain/ledger'
import { formatEditable } from '@/domain/money'
import type { RecurringRule } from '@/domain/recurring'
import { CURRENCY_SYMBOLS } from '@/shared/config/currencies'
import form from '@/shared/styles/form.module.css'
import { COMMON_TEXTS } from '@/shared/texts/common'
import { FormActions } from '@/shared/ui/FormActions'
import { Input } from '@/shared/ui/Input'
import { MoneyField } from '@/shared/ui/MoneyField'
import { SegmentedControl } from '@/shared/ui/SegmentedControl'
import { Select } from '@/shared/ui/Select'
import { usePayRule } from '../../hooks/useRecurringMutations'
import { paymentSchema } from '../../schemas/recurringSchemas'
import { RECURRING_TEXTS as TEXTS } from '../../texts'

interface PayFormProps {
  rule: RecurringRule
  month: MonthString
  today: DateString
  /** Sin tarjetas de crédito. */
  methods: PaymentMethod[]
  members: Member[]
  currentMember: Member
  onPaid: () => void
}

const toOptions = (items: { id: string; name: string }[]) => items.map(({ id, name }) => ({ value: id, label: name }))

export function PayForm({ rule, month, today, methods, members, currentMember, onPaid }: PayFormProps) {
  const pay = usePayRule()
  const { register, control, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      cents: formatEditable(rule.estimatedCents), date: today,
      paymentMethodId: methods[0]?.id ?? '', paidBy: currentMember.id,
    },
  })

  return (
    <form
      className={form.form} noValidate
      onSubmit={handleSubmit((values) => pay.mutate({ ...values, ruleId: rule.id, month }, { onSuccess: onPaid }))}
    >
      <MoneyField control={control} name="cents" label={TEXTS.paidAmount} symbol={CURRENCY_SYMBOLS[rule.currency]} />
      <Controller
        control={control} name="paidBy"
        render={({ field }) => (
          <SegmentedControl label={TEXTS.paidBy} options={toOptions(members)} value={field.value} onChange={field.onChange} />
        )}
      />
      <Select
        label={TEXTS.method} hint={TEXTS.methodHint} options={toOptions(methods)}
        error={errors.paymentMethodId?.message} {...register('paymentMethodId')}
      />
      <Input label={COMMON_TEXTS.date} type="date" error={errors.date?.message} {...register('date')} />
      <FormActions isPending={pay.isPending} error={pay.error} submitLabel={TEXTS.paySubmit} />
    </form>
  )
}
