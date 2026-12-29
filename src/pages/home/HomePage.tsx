import { monthOf, today } from '@/domain/dates'
import { DASHBOARD_TEXTS, useYearTotals } from '@/features/dashboard'
import { useSelectedMonth } from '@/shared/hooks/useSelectedMonth'
import { PageHeader } from '@/shared/ui/PageHeader'
import { QueryView } from '@/shared/ui/QueryView'
import { Skeleton } from '@/shared/ui/Skeleton'
import { MonthPicker } from '../components/MonthPicker'
import { PageColumns } from '../components/PageColumns'
import { WithReferences } from '../components/WithReferences'
import { BackupReminder } from './BackupReminder'
import { GoalsSection } from './GoalsSection'
import { MonthOverview } from './MonthOverview'
import { RecentSection } from './RecentSection'
import { UpcomingSection } from './UpcomingSection'

const OVERVIEW_HEIGHT = 320

export default function HomePage() {
  const { month } = useSelectedMonth()
  const totals = useYearTotals(month)
  const day = today()
  return (
    <>
      <PageHeader title={DASHBOARD_TEXTS.title}><MonthPicker /></PageHeader>
      <BackupReminder today={day} />
      <WithReferences>
        {(references) => (
          <PageColumns
            main={(
              <QueryView query={totals} loading={<Skeleton height={OVERVIEW_HEIGHT} count={2} />}>
                {(data) => <MonthOverview key={month} totals={data} month={month} currentMonth={monthOf(day)} categories={references.categories} />}
              </QueryView>
            )}
            side={(
              <>
                <UpcomingSection methods={references.methods} today={day} />
                <GoalsSection today={day} />
                <RecentSection references={references} month={month} />
              </>
            )}
          />
        )}
      </WithReferences>
    </>
  )
}
