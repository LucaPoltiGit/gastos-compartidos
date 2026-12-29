import type { ReactNode } from 'react'
import { useController, useFormContext, useWatch } from 'react-hook-form'
import { SCOPES, type Member, type PaymentMethod } from '@/domain/ledger'
import { MAX_NOTE_LENGTH } from '@/shared/config/limits'
import form from '@/shared/styles/form.module.css'
import { COMMON_TEXTS } from '@/shared/texts/common'
import { Input } from '@/shared/ui/Input'
import { SegmentedControl } from '@/shared/ui/SegmentedControl'
import { Select } from '@/shared/ui/Select'
import type { MovementValues } from '../../schemas/movementSchema'
import { TRANSACTION_TEXTS as TEXTS } from '../../texts'

interface DetailFieldsProps {
  methods: PaymentMethod[]
  members: Member[]
  /** Las cuotas van pegadas al medio de pago, que es lo que las hace aparecer. */
  children?: ReactNode
}

const SCOPE_OPTIONS = SCOPES.map((value) => ({ value, label: TEXTS.scopes[value] }))
const toOptions = (items: { id: string; name: string }[]) => items.map(({ id, name }) => ({ value: id, label: name }))

/** Ya viene completo: se toca solo para cambiar algo. */
export function DetailFields({ methods, members, children }: DetailFieldsProps) {
  const { register, control, formState: { errors } } = useFormContext<MovementValues>()
  const kind = useWatch({ control, name: 'kind' })
  const { field: payer } = useController({ control, name: 'paidBy' })
  return (
    <>
      <SegmentedControl label={TEXTS.paidBy[kind]} options={toOptions(members)} value={payer.value} onChange={payer.onChange} />
      <div className={form.columns}>
        <Select
          label={TEXTS.paymentMethod} options={toOptions(methods)}
          error={errors.paymentMethodId?.message} {...register('paymentMethodId')}
        />
        <Input label={COMMON_TEXTS.date} type="date" error={errors.date?.message} {...register('date')} />
      </div>
      {children}
      <div className={form.columns}>
        <Select label={TEXTS.scope} options={SCOPE_OPTIONS} {...register('scope')} />
        <Input
          label={TEXTS.note} maxLength={MAX_NOTE_LENGTH} autoComplete="off" enterKeyHint="done"
          error={errors.note?.message} {...register('note')}
        />
      </div>
    </>
  )
}
