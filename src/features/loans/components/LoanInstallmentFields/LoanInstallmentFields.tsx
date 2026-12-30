import { useController, useFormContext, useWatch } from 'react-hook-form'
import form from '@/shared/styles/form.module.css'
import { Input } from '@/shared/ui/Input'
import { SegmentedControl } from '@/shared/ui/SegmentedControl'
import type { LoanValues } from '../../schemas/loanSchemas'
import { LOAN_TEXTS as TEXTS } from '../../texts'

const MODE_OPTIONS = (['total', 'installment'] as const).map((value) => ({ value, label: TEXTS.amountModes[value] }))

/** En cuántas veces se paga y desde cuándo. */
export function LoanInstallmentFields() {
  const { control, register, formState: { errors } } = useFormContext<LoanValues>()
  const mode = useController({ control, name: 'amountMode' })
  const hasInstallments = Number(useWatch({ control, name: 'count' })) > 1
  return (
    <>
      <div className={form.columns}>
        <Input label={TEXTS.count} inputMode="numeric" error={errors.count?.message} {...register('count')} />
        <Input
          label={hasInstallments ? TEXTS.firstDue : TEXTS.dueOn} hint={hasInstallments ? TEXTS.firstDueHint : TEXTS.dueHint}
          type="date" error={errors.dueOn?.message} {...register('dueOn')}
        />
      </div>
      {hasInstallments && (
        <SegmentedControl label={TEXTS.amountMode} options={MODE_OPTIONS} value={mode.field.value} onChange={mode.field.onChange} />
      )}
    </>
  )
}
