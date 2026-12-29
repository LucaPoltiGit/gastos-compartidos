import { addMonths, formatMonth, type MonthString } from '@/domain/dates'
import { ARCHIVE_CUTOFF_OPTIONS, MIN_MONTHS_KEPT } from '@/shared/config/limits'

/** Del corte más reciente permitido hacia atrás. */
export function cutoffOptions(currentMonth: MonthString) {
  const latest = addMonths(currentMonth, -MIN_MONTHS_KEPT)
  return Array.from({ length: ARCHIVE_CUTOFF_OPTIONS }, (_, index) => {
    const month = addMonths(latest, -index)
    return { value: month, label: formatMonth(month) }
  })
}
