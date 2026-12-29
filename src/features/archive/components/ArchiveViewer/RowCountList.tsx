import { ARCHIVE_TEXTS } from '../../texts'
import type { RowCounts } from '../../types'
import styles from './ArchiveViewer.module.css'

const NAMES: Record<string, string> = ARCHIVE_TEXTS.tables

export function RowCountList({ counts }: { counts: RowCounts }) {
  return (
    <ul className={styles.counts}>
      {Object.entries(counts).filter(([, count]) => count > 0).map(([table, count]) => (
        <li key={table}>{NAMES[table] ?? table}: <strong>{count}</strong></li>
      ))}
    </ul>
  )
}
