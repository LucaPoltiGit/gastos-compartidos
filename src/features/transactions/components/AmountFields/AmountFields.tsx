import { useController, useFormContext } from 'react-hook-form'
import { CURRENCIES } from '@/domain/money'
import { ENTRY_KINDS, type EntryKind } from '@/domain/ledger'
import { CURRENCY_SYMBOLS } from '@/shared/config/currencies'
import { COMMON_TEXTS } from '@/shared/texts/common'
import { MoneyInput } from '@/shared/ui/MoneyInput'
import { SegmentedControl } from '@/shared/ui/SegmentedControl'
import type { MovementValues } from '../../schemas/movementSchema'
import { TRANSACTION_TEXTS as TEXTS } from '../../texts'
import styles from './AmountFields.module.css'

interface AmountFieldsProps {
  /** Una compra en cuotas siempre es gasto: ahí no se elige. */
  canChangeKind: boolean
  autoFocus: boolean
  onKindChange: (kind: EntryKind) => void
}

const KIND_OPTIONS = ENTRY_KINDS.map((value) => ({ value, label: TEXTS.kinds[value] }))
const CURRENCY_OPTIONS = CURRENCIES.map((value) => ({ value, label: CURRENCY_SYMBOLS[value] }))

export function AmountFields({ canChangeKind, autoFocus, onKindChange }: AmountFieldsProps) {
  const { control } = useFormContext<MovementValues>()
  const kind = useController({ control, name: 'kind' })
  const currency = useController({ control, name: 'currency' })
  const amount = useController({ control, name: 'amount' })

  return (
    <>
      <div className={styles.row}>
        {canChangeKind && (
          <SegmentedControl label={TEXTS.kind} hideLabel options={KIND_OPTIONS} value={kind.field.value} onChange={onKindChange} />
        )}
        <SegmentedControl
          label={COMMON_TEXTS.currency} hideLabel options={CURRENCY_OPTIONS}
          value={currency.field.value} onChange={currency.field.onChange}
        />
      </div>
      <MoneyInput
        label={TEXTS.amount[kind.field.value]} symbol={CURRENCY_SYMBOLS[currency.field.value]} size="large"
        autoFocus={autoFocus} error={amount.fieldState.error?.message} {...amount.field}
      />
    </>
  )
}
