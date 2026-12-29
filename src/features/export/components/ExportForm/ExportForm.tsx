import type { SubmitEvent } from 'react'
import { addMonths, formatMonth, monthRange, type MonthString } from '@/domain/dates'
import type { ReferenceData } from '@/domain/ledger'
import { EXPORTABLE_MONTHS, FUTURE_EXPORT_MONTHS } from '@/shared/config/limits'
import form from '@/shared/styles/form.module.css'
import { FormActions } from '@/shared/ui/FormActions'
import { SegmentedControl } from '@/shared/ui/SegmentedControl'
import { Select } from '@/shared/ui/Select'
import { useToast } from '@/shared/ui/Toast'
import { useExport } from '../../hooks/useExport'
import { usePeriod } from '../../hooks/usePeriod'
import { EXPORT_TEXTS as TEXTS } from '../../texts'
import { PERIODS } from '../../types'

interface ExportFormProps {
  currentMonth: MonthString
  references: ReferenceData
}

const PERIOD_OPTIONS = PERIODS.map((value) => ({ value, label: TEXTS.periods[value] }))
const YEAR_LENGTH = 4

function options(currentMonth: MonthString) {
  const first = addMonths(currentMonth, FUTURE_EXPORT_MONTHS - EXPORTABLE_MONTHS + 1)
  const months = monthRange(first, EXPORTABLE_MONTHS).reverse()
  const years = [...new Set(months.map((month) => month.slice(0, YEAR_LENGTH)))]
  return {
    months: months.map((month) => ({ value: month, label: formatMonth(month) })),
    years: years.map((year) => ({ value: `${year}-01-01`, label: year })),
  }
}

export function ExportForm({ currentMonth, references }: ExportFormProps) {
  const { period, setPeriod, from, setFrom, to, setTo, range } = usePeriod(currentMonth)
  const exportFile = useExport()
  const showToast = useToast()
  const { months, years } = options(currentMonth)

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault()
    exportFile.mutate({ ...range, references }, { onSuccess: (name) => showToast({ text: TEXTS.done(name) }) })
  }

  return (
    <form className={form.form} onSubmit={handleSubmit}>
      <SegmentedControl label={TEXTS.period} options={PERIOD_OPTIONS} value={period} onChange={setPeriod} />
      {period === 'year' ? (
        <Select label={TEXTS.year} options={years} value={range.from} onChange={(event) => setFrom(event.target.value)} />
      ) : (
        <div className={form.columns}>
          <Select
            label={period === 'month' ? TEXTS.month : TEXTS.from} options={months} value={from}
            onChange={(event) => setFrom(event.target.value)}
          />
          {period === 'range' && <Select label={TEXTS.to} options={months} value={to} onChange={(event) => setTo(event.target.value)} />}
        </div>
      )}
      <FormActions
        isPending={exportFile.isPending} error={exportFile.error}
        submitLabel={TEXTS.submit} pendingLabel={TEXTS.submitting}
      />
    </form>
  )
}
