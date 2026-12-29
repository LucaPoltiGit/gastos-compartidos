import { useController, useFormContext } from 'react-hook-form'
import { formatMonth, monthOf, monthRange } from '@/domain/dates'
import { FIRST_DUE_MONTH_OPTIONS } from '@/shared/config/limits'
import form from '@/shared/styles/form.module.css'
import { Input } from '@/shared/ui/Input'
import { SegmentedControl } from '@/shared/ui/SegmentedControl'
import { Select } from '@/shared/ui/Select'
import type { MovementValues } from '../../schemas/movementSchema'
import { TRANSACTION_TEXTS as TEXTS } from '../../texts'
import styles from './CreditFields.module.css'
import { describeSchedule } from './describeSchedule'

const MODE_OPTIONS = (['total', 'installment'] as const).map((value) => ({ value, label: TEXTS.amountModes[value] }))

function monthOptions(purchasedOn: string, selected: string) {
  const months = purchasedOn ? monthRange(monthOf(purchasedOn), FIRST_DUE_MONTH_OPTIONS) : []
  const all = months.includes(selected) ? months : [...months, selected].filter(Boolean).sort()
  return all.map((month) => ({ value: month, label: formatMonth(month) }))
}

/** Aparece solo si el medio de pago es una tarjeta de crédito. */
export function CreditFields({ values }: { values: MovementValues }) {
  const { register, control, formState: { errors } } = useFormContext<MovementValues>()
  const mode = useController({ control, name: 'amountMode' })
  const summary = describeSchedule(values)
  return (
    <div className={styles.box}>
      <div className={form.columns}>
        <Input label={TEXTS.count} inputMode="numeric" error={errors.count?.message} {...register('count')} />
        <Select
          label={TEXTS.firstMonth} hint={TEXTS.firstMonthHint}
          options={monthOptions(values.date, values.firstDueMonth)} {...register('firstDueMonth')}
        />
      </div>
      <SegmentedControl label={TEXTS.amountMode} options={MODE_OPTIONS} value={mode.field.value} onChange={mode.field.onChange} />
      {summary && <p>{summary}</p>}
      <p className={styles.note}>{TEXTS.noteHint}</p>
    </div>
  )
}
