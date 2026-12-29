import { formatMonth } from '@/domain/dates'
import { formatMoney, type Currency } from '@/domain/money'
import type { EvolutionPoint } from '@/domain/summary'
import { ChartTooltip } from '@/shared/ui/ChartTooltip'
import { DASHBOARD_TEXTS as TEXTS } from '../../texts'

interface EvolutionTooltipProps {
  data: EvolutionPoint[]
  currency: Currency
  /** Lo completa Recharts con el valor del eje: el mes. */
  label?: string
}

export function EvolutionTooltip({ data, currency, label }: EvolutionTooltipProps) {
  const point = data.find((item) => item.month === label)
  if (!point) return null
  return (
    <ChartTooltip title={formatMonth(point.month)}>
      <span>{TEXTS.lines.income}: {formatMoney({ cents: point.incomeCents, currency })}</span>
      <span>{TEXTS.lines.expense}: {formatMoney({ cents: point.expenseCents, currency })}</span>
    </ChartTooltip>
  )
}
