import type { MonthString } from '@/domain/dates'
import type { ReferenceData } from '@/domain/ledger'
import { EntryRow, useMonthEntries } from '@/features/transactions'
import { RECENT_ENTRIES } from '@/shared/config/limits'
import { ROUTES } from '@/shared/config/routes'
import { ButtonLink } from '@/shared/ui/Button'
import { Card } from '@/shared/ui/Card'
import { EmptyState } from '@/shared/ui/EmptyState'
import { QueryView } from '@/shared/ui/QueryView'
import { Skeleton } from '@/shared/ui/Skeleton'
import { PAGE_TEXTS } from '../texts'

export function RecentSection({ references, month }: { references: ReferenceData; month: MonthString }) {
  const entries = useMonthEntries(month)
  return (
    <Card title={PAGE_TEXTS.recent} action={<ButtonLink to={ROUTES.entries} variant="ghost">{PAGE_TEXTS.seeAll}</ButtonLink>}>
      <QueryView
        query={entries} loading={<Skeleton count={3} />} isEmpty={(items) => items.length === 0}
        empty={(
          <EmptyState
            title={PAGE_TEXTS.emptyMonthTitle} description={PAGE_TEXTS.emptyMonthDescription}
            action={<ButtonLink to={ROUTES.newEntry} icon="plus">{PAGE_TEXTS.newEntry}</ButtonLink>}
          />
        )}
      >
        {(items) => (
          <ul>
            {items.slice(0, RECENT_ENTRIES).map((entry) => <li key={entry.id}><EntryRow entry={entry} references={references} /></li>)}
          </ul>
        )}
      </QueryView>
    </Card>
  )
}
