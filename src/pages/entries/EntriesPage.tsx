import { useState } from 'react'
import { EntryFilterBar, TRANSACTION_TEXTS } from '@/features/transactions'
import { PageHeader } from '@/shared/ui/PageHeader'
import { MonthPicker } from '../components/MonthPicker'
import { WithReferences } from '../components/WithReferences'
import type { References } from '../hooks/useReferences'
import { EntryResults } from './EntryResults'
import styles from './Entries.module.css'
import { useEntryFilters } from './useEntryFilters'

export default function EntriesPage() {
  return (
    <WithReferences>
      {(references) => <EntriesContent references={references} />}
    </WithReferences>
  )
}

function EntriesContent({ references }: { references: References }) {
  const { filters, changeFilters } = useEntryFilters()
  const [isAllMonths, setIsAllMonths] = useState(false)
  return (
    <>
      <PageHeader title={TRANSACTION_TEXTS.title}>{!isAllMonths && <MonthPicker />}</PageHeader>
      <div className={styles.page}>
        <EntryFilterBar
          filters={filters} references={references} isAllMonths={isAllMonths}
          onChange={changeFilters} onAllMonthsChange={setIsAllMonths}
        />
        <EntryResults filters={filters} references={references} isAllMonths={isAllMonths} />
      </div>
    </>
  )
}
