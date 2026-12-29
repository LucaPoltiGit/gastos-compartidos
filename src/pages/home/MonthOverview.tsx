import { useState } from 'react'
import { useNavigate } from 'react-router'
import type { MonthString } from '@/domain/dates'
import type { Category, EntryKind } from '@/domain/ledger'
import { CURRENCIES, type Currency } from '@/domain/money'
import { evolution, expensesByCategory, monthResult, type MonthlyTotal } from '@/domain/summary'
import { AvailableCard, CategoryBars, DASHBOARD_TEXTS, describeComparison, EvolutionChart } from '@/features/dashboard'
import { EVOLUTION_MONTHS } from '@/shared/config/limits'
import { entriesPath } from '@/shared/config/routes'
import { useSelectedMonth } from '@/shared/hooks/useSelectedMonth'
import { COMMON_TEXTS } from '@/shared/texts/common'
import { Card } from '@/shared/ui/Card'
import { SegmentedControl } from '@/shared/ui/SegmentedControl'

interface MonthOverviewProps {
  totals: MonthlyTotal[]
  month: MonthString
  currentMonth: MonthString
  categories: Category[]
}

const CURRENCY_OPTIONS = CURRENCIES.map((value) => ({ value, label: COMMON_TEXTS.currencies[value] }))

export function MonthOverview({ totals, month, currentMonth, categories }: MonthOverviewProps) {
  const [currency, setCurrency] = useState<Currency>('ARS')
  const { setMonth } = useSelectedMonth()
  const navigate = useNavigate()
  // Quien no usa dólares no tiene por qué ver el selector.
  const hasDollars = totals.some((item) => item.currency === 'USD')

  function openMonth(selected: MonthString, kind: EntryKind) {
    setMonth(selected)
    void navigate(entriesPath({ kind, currency }))
  }

  return (
    <>
      {hasDollars && (
        <SegmentedControl label={COMMON_TEXTS.currency} hideLabel options={CURRENCY_OPTIONS} value={currency} onChange={setCurrency} />
      )}
      <AvailableCard
        result={monthResult(totals, month, currency)} month={month} currency={currency}
        comparison={describeComparison({ totals, month, currentMonth, currency })}
      />
      <Card title={DASHBOARD_TEXTS.byCategory}>
        <CategoryBars items={expensesByCategory(totals, month, currency)} categories={categories} currency={currency} />
      </Card>
      <Card title={DASHBOARD_TEXTS.evolution}>
        <EvolutionChart data={evolution(totals, month, EVOLUTION_MONTHS, currency)} currency={currency} onSelect={openMonth} />
      </Card>
    </>
  )
}
