import { addMonths, monthOf, type DateString } from '@/domain/dates'
import type { PaymentMethod } from '@/domain/ledger'
import { upcomingDues } from '@/domain/upcoming'
import { DASHBOARD_TEXTS, DueList } from '@/features/dashboard'
import { usePlans } from '@/features/installments'
import { useLoans } from '@/features/loans'
import { useOccurrencesOf, useRules } from '@/features/recurring'
import { UPCOMING_DUE_DAYS } from '@/shared/config/limits'
import { Card } from '@/shared/ui/Card'
import { ErrorState } from '@/shared/ui/ErrorState'
import { Skeleton } from '@/shared/ui/Skeleton'

export function UpcomingSection({ methods, today }: { methods: PaymentMethod[]; today: DateString }) {
  const [rules, plans, loans] = [useRules(), usePlans(), useLoans()]
  const month = monthOf(today)
  const occurrences = useOccurrencesOf([month, addMonths(month, 1)])
  const error = rules.error ?? plans.error ?? loans.error ?? occurrences.error

  function retry() {
    void Promise.all([rules.refetch(), plans.refetch(), loans.refetch()])
    occurrences.refetch()
  }

  if (!rules.data || !plans.data || !loans.data || !occurrences.data) {
    return error ? <ErrorState error={error} onRetry={retry} /> : <Skeleton height={160} />
  }
  const sources = { rules: rules.data, plans: plans.data, loans: loans.data, occurrences: occurrences.data, methods }
  return (
    <Card title={DASHBOARD_TEXTS.upcoming}>
      <DueList dues={upcomingDues(sources, today, UPCOMING_DUE_DAYS)} today={today} />
    </Card>
  )
}
