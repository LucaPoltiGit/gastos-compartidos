import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from 'recharts'
import { formatMonth, formatShortMonth } from '@/domain/dates'
import type { MonthCommitment } from '@/domain/installments'
import { formatCompact, formatMoney, type Currency } from '@/domain/money'
import { AXIS_PROPS, BAR_PROPS, CHART_STYLE } from '@/shared/config/charts'
import { ChartTable } from '@/shared/ui/ChartTable'
import { ChartTooltip } from '@/shared/ui/ChartTooltip'
import { INSTALLMENT_TEXTS as TEXTS } from '../../texts'

interface CommitmentChartProps {
  data: MonthCommitment[]
  currency: Currency
  onSelectMonth: (month: string) => void
}

export function CommitmentChart({ data, currency, onSelectMonth }: CommitmentChartProps) {
  const money = (cents: number) => formatMoney({ cents, currency })
  const select = (index: number) => {
    const month = data[index]?.month
    if (month) onSelectMonth(month)
  }
  return (
    <figure aria-label={TEXTS.chartTitle}>
      <BarChart responsive data={data} style={CHART_STYLE} margin={{ left: 0, right: 0 }}>
        <CartesianGrid vertical={false} stroke="var(--color-border)" />
        <XAxis dataKey="month" tickFormatter={formatShortMonth} interval="equidistantPreserveStart" {...AXIS_PROPS} />
        <YAxis tickFormatter={formatCompact} width="auto" {...AXIS_PROPS} />
        <Tooltip
          cursor={{ fill: 'var(--color-hover)' }}
          content={({ payload }) => payload.map(({ payload: point }: { payload?: MonthCommitment }) => point && (
            <ChartTooltip key={point.month} title={formatMonth(point.month)}>{money(point.cents)}</ChartTooltip>
          ))}
        />
        <Bar dataKey="cents" fill="var(--color-expense)" onClick={(_, index) => select(index)} {...BAR_PROPS} />
      </BarChart>
      <ChartTable
        caption={TEXTS.chartTitle} headers={[TEXTS.month, TEXTS.committed]}
        rows={data.map(({ month, cents }) => [formatMonth(month), money(cents)])}
      />
    </figure>
  )
}
