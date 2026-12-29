import { addMonths, formatMonth, monthOf, today } from '@/domain/dates'
import { useSelectedMonth } from '@/shared/hooks/useSelectedMonth'
import { Button, IconButton } from '@/shared/ui/Button'
import { PAGE_TEXTS } from '../../texts'
import styles from './MonthPicker.module.css'

export function MonthPicker() {
  const { month, setMonth } = useSelectedMonth()
  const currentMonth = monthOf(today())
  return (
    <div className={styles.picker}>
      {month !== currentMonth && (
        <Button variant="ghost" onClick={() => setMonth(currentMonth)}>{PAGE_TEXTS.currentMonth}</Button>
      )}
      <div className={styles.controls}>
        <IconButton icon="left" label={PAGE_TEXTS.previousMonth} onClick={() => setMonth(addMonths(month, -1))} />
        <span className={styles.month} aria-live="polite">{formatMonth(month)}</span>
        <IconButton icon="right" label={PAGE_TEXTS.nextMonth} onClick={() => setMonth(addMonths(month, 1))} />
      </div>
    </div>
  )
}
