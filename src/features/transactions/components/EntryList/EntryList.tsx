import { formatRelativeDate, type DateString } from '@/domain/dates'
import { groupByDay, type LedgerEntry, type ReferenceData } from '@/domain/ledger'
import { EntryRow } from '../EntryRow/EntryRow'
import styles from './EntryList.module.css'

interface EntryListProps {
  entries: LedgerEntry[]
  references: ReferenceData
  today: DateString
}

export function EntryList({ entries, references, today }: EntryListProps) {
  return (
    <div className={styles.list}>
      {groupByDay(entries).map((group) => (
        <section key={group.date}>
          <h2 className={styles.day}>{formatRelativeDate(group.date, today)}</h2>
          <ul>
            {group.entries.map((entry) => <li key={entry.id}><EntryRow entry={entry} references={references} /></li>)}
          </ul>
        </section>
      ))}
    </div>
  )
}
