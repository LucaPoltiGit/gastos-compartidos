import { CURRENCY_SYMBOLS } from '../../config/currencies'
import { COMMON_TEXTS } from '../../texts/common'
import { SegmentedControl } from '../SegmentedControl'

interface CurrencyFieldProps {
  value: 'ARS' | 'USD'
  onChange: (currency: 'ARS' | 'USD') => void
}

const OPTIONS = [
  { value: 'ARS' as const, label: `${COMMON_TEXTS.currencies.ARS} (${CURRENCY_SYMBOLS.ARS})` },
  { value: 'USD' as const, label: `${COMMON_TEXTS.currencies.USD} (${CURRENCY_SYMBOLS.USD})` },
]

export function CurrencyField(props: CurrencyFieldProps) {
  return <SegmentedControl label={COMMON_TEXTS.currency} options={OPTIONS} {...props} />
}
