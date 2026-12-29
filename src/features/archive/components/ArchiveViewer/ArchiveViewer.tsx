import { formatRelativeDate, today as currentDay } from '@/domain/dates'
import { nameOf } from '@/domain/ledger'
import { formatSignedMoney } from '@/domain/money'
import { readArchivedEntries, readCategoryNames } from '../../schemas/archivedEntries'
import { ARCHIVE_TEXTS as TEXTS } from '../../texts'
import type { BackupFile } from '../../types'
import styles from './ArchiveViewer.module.css'
import { RowCountList } from './RowCountList'

const HEADERS = Object.values(TEXTS.columns)

/** Muestra lo que hay en un archivo sin tocar la base. */
export function ArchiveViewer({ file }: { file: BackupFile }) {
  const today = currentDay()
  const entries = readArchivedEntries(file.data)
  const categories = readCategoryNames(file.data)
  const date = formatRelativeDate(currentDay(new Date(file.exportedAt)), today).toLowerCase()
  return (
    <div className={styles.viewer}>
      <p><strong>{TEXTS.types[file.type]}.</strong> {TEXTS.fileFrom(date)}</p>
      <RowCountList counts={file.rowCounts} />
      {entries.length > 0 && (
        <details>
          <summary className={styles.summary}>{TEXTS.viewEntries(entries.length)}</summary>
          <div className={styles.scroll}>
            <table className={styles.table}>
              <thead><tr>{HEADERS.map((header) => <th key={header} scope="col">{header}</th>)}</tr></thead>
              <tbody>
                {entries.map((entry) => (
                  <tr key={entry.id}>
                    <td>{formatRelativeDate(entry.date, today)}</td>
                    <td>{entry.detail}</td>
                    <td>{nameOf(categories, entry.categoryId)}</td>
                    <td className="amount">{formatSignedMoney(entry)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </div>
  )
}
