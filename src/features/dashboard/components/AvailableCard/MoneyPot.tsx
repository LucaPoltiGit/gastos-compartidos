import type { MonthResult } from '@/domain/summary'
import { DASHBOARD_TEXTS as TEXTS } from '../../texts'
import styles from './AvailableCard.module.css'
import { potSegments } from './potSegments'

/** El pozo de los dos: una barra con lo que se gastó, se ahorró y queda. Los números están abajo. */
export function MoneyPot({ result }: { result: MonthResult }) {
  const names = { ...TEXTS.lines, left: TEXTS.left }
  const segments = potSegments(result)
  const description = segments.map(({ key, percent }) => `${names[key]} ${Math.round(percent)} %`).join(', ')
  return (
    <div className={styles.pot} role="img" aria-label={`${TEXTS.barLabel}: ${description}`}>
      {segments.map(({ key, percent }) => (
        <span key={key} data-part={key} title={`${names[key]} ${Math.round(percent)} %`} style={{ flexGrow: percent }} />
      ))}
    </div>
  )
}
