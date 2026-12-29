import { DASHBOARD_TEXTS as TEXTS } from '../../texts'
import styles from './ChartLegend.module.css'

export function ChartLegend() {
  return (
    <ul className={styles.legend} aria-hidden="true">
      <li data-kind="income">{TEXTS.lines.income}</li>
      <li data-kind="expense">{TEXTS.lines.expense}</li>
    </ul>
  )
}
