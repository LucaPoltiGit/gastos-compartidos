import { today } from '@/domain/dates'
import { filterEntries, nameOf, type EntryFilters, type LedgerEntry, type ReferenceData } from '@/domain/ledger'
import {
  EntryList, EntryTable, EntryTotals, TRANSACTION_TEXTS, useEntrySearch, useMonthEntries,
} from '@/features/transactions'
import { MIN_SEARCH_LENGTH } from '@/shared/config/limits'
import { ROUTES } from '@/shared/config/routes'
import { useDebounced } from '@/shared/hooks/useDebounced'
import { useIsDesktop } from '@/shared/hooks/useIsDesktop'
import { useSelectedMonth } from '@/shared/hooks/useSelectedMonth'
import { ButtonLink } from '@/shared/ui/Button'
import { EmptyState } from '@/shared/ui/EmptyState'
import { QueryView } from '@/shared/ui/QueryView'
import { Skeleton } from '@/shared/ui/Skeleton'
import { PAGE_TEXTS } from '../texts'

interface EntryResultsProps {
  filters: EntryFilters
  references: ReferenceData
  isAllMonths: boolean
}

const EMPTY_MONTH = (
  <EmptyState
    title={PAGE_TEXTS.emptyMonthTitle} description={PAGE_TEXTS.emptyMonthDescription}
    action={<ButtonLink to={ROUTES.newEntry} icon="plus">{PAGE_TEXTS.newEntry}</ButtonLink>}
  />
)

export function EntryResults({ filters, references, isAllMonths }: EntryResultsProps) {
  const { month } = useSelectedMonth()
  const text = useDebounced(filters.text?.trim() ?? '')
  const monthEntries = useMonthEntries(month)
  const search = useEntrySearch(isAllMonths ? text : '')

  if (isAllMonths && text.length < MIN_SEARCH_LENGTH) return <p>{TRANSACTION_TEXTS.searchHint}</p>
  return (
    <QueryView
      query={isAllMonths ? search : monthEntries} loading={<Skeleton count={6} />}
      isEmpty={(entries) => !isAllMonths && entries.length === 0} empty={EMPTY_MONTH}
    >
      {(entries) => {
        const matching = filterEntries(entries, filters, (id) => nameOf(references.categories, id))
        return <EntryResultList entries={matching} references={references} />
      }}
    </QueryView>
  )
}

function EntryResultList({ entries, references }: { entries: LedgerEntry[]; references: ReferenceData }) {
  const isDesktop = useIsDesktop()
  const List = isDesktop ? EntryTable : EntryList
  if (entries.length === 0) {
    return <EmptyState title={TRANSACTION_TEXTS.noResults} description={TRANSACTION_TEXTS.noResultsHint} />
  }
  return (
    <>
      <EntryTotals entries={entries} />
      <List entries={entries} references={references} today={today()} />
    </>
  )
}
