import { useState } from 'react'
import type { DateString } from '@/domain/dates'
import type { LedgerEntry, ReferenceData } from '@/domain/ledger'
import { TRANSACTION_TEXTS } from '../../texts'
import { EntryTableRow } from './EntryTableRow'
import styles from './EntryTable.module.css'
import { SORT_COLUMNS, sortEntries, type Sort, type SortColumn } from './sortEntries'

interface EntryTableProps {
  entries: LedgerEntry[]
  references: ReferenceData
  today: DateString
}

const ariaSort = (isActive: boolean, isDescending: boolean) => {
  if (!isActive) return 'none'
  return isDescending ? 'descending' : 'ascending'
}

export function EntryTable({ entries, references, today }: EntryTableProps) {
  const [sort, setSort] = useState<Sort>({ column: 'date', isDescending: true })

  const changeSort = (column: SortColumn) =>
    setSort((current) => ({ column, isDescending: current.column === column && !current.isDescending }))

  return (
    <table className={styles.table}>
      <thead>
        <tr>
          {SORT_COLUMNS.map((column) => (
            <th key={column} scope="col" data-column={column} aria-sort={ariaSort(sort.column === column, sort.isDescending)}>
              <button type="button" onClick={() => changeSort(column)}>{TRANSACTION_TEXTS.columns[column]}</button>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {sortEntries(entries, sort, references).map((entry) => (
          <EntryTableRow key={entry.id} entry={entry} references={references} today={today} />
        ))}
      </tbody>
    </table>
  )
}
