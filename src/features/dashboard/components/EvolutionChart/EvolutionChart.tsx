import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from 'recharts'
import { formatMonth, formatShortMonth } from '@/domain/dates'
import type { EntryKind } from '@/domain/ledger'
import { formatCompact, formatMoney, type Currency } from '@/domain/money'
import type { EvolutionPoint } from '@/domain/summary'
import { AXIS_PROPS, BAR_PROPS, CHART_STYLE } from '@/shared/config/charts'
import list from '@/shared/styles/list.module.css'
import { ChartTable } from '@/shared/ui/ChartTable'
import { DASHBOARD_TEXTS as TEXTS } from '../../texts'
import { ChartLegend } from './ChartLegend'
import { EvolutionTooltip } from './EvolutionTooltip'
import { EXPENSE_PATTERN, ExpensePattern } from './ExpensePattern'

interface EvolutionChartProps {
  data: EvolutionPoint[]
  currency: Currency
  onSelect: (month: string, kind: EntryKind) => void
}

export function EvolutionChart({ data, currency, onSelect }: EvolutionChartProps) {
  if (data.every((point) => point.incomeCents === 0 && point.expenseCents === 0)) return <p>{TEXTS.noEvolution}</p>

  const money = (cents: number) => formatMoney({ cents, currency })
  const select = (index: number, kind: EntryKind) => {
    const point = data[index]
    if (point) onSelect(point.month, kind)
  }
  return (
    <figure aria-label={TEXTS.evolution}>
      <ChartLegend />
      <p className={list.detail}>{TEXTS.evolutionHint}</p>
      <BarChart responsive data={data} style={CHART_STYLE} margin={{ left: 0, right: 0 }} barGap={2}>
        <ExpensePattern />
        <CartesianGrid vertical={false} stroke="var(--color-border)" />
        <XAxis dataKey="month" tickFormatter={formatShortMonth} interval="equidistantPreserveStart" {...AXIS_PROPS} />
        <YAxis tickFormatter={formatCompact} width="auto" {...AXIS_PROPS} />
        <Tooltip cursor={{ fill: 'var(--color-hover)' }} content={<EvolutionTooltip data={data} currency={currency} />} />
        <Bar dataKey="incomeCents" fill="var(--color-income)" onClick={(_, index) => select(index, 'income')} {...BAR_PROPS} />
        <Bar dataKey="expenseCents" fill={EXPENSE_PATTERN} onClick={(_, index) => select(index, 'expense')} {...BAR_PROPS} />
      </BarChart>
      <ChartTable
        caption={TEXTS.evolution} headers={[TEXTS.month, TEXTS.lines.income, TEXTS.lines.expense]}
        rows={data.map((point) => [formatMonth(point.month), money(point.incomeCents), money(point.expenseCents)])}
      />
    </figure>
  )
}
