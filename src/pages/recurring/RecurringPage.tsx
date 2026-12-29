import { useState } from 'react'
import { today } from '@/domain/dates'
import { RECURRING_TEXTS as TEXTS, useOccurrences, useRules } from '@/features/recurring'
import { useSelectedMonth } from '@/shared/hooks/useSelectedMonth'
import { Button } from '@/shared/ui/Button'
import { EmptyState } from '@/shared/ui/EmptyState'
import { PageHeader } from '@/shared/ui/PageHeader'
import { QueryView } from '@/shared/ui/QueryView'
import { Skeleton } from '@/shared/ui/Skeleton'
import { MonthPicker } from '../components/MonthPicker'
import { WithReferences } from '../components/WithReferences'
import { useDialog } from '../hooks/useDialog'
import { RecurringDialogs, type RecurringDialog } from './RecurringDialogs'
import { RecurringMonth } from './RecurringMonth'

export default function RecurringPage() {
  const { month } = useSelectedMonth()
  const [rules, occurrences] = [useRules(), useOccurrences(month)]
  const { dialog, open, close } = useDialog<RecurringDialog>()
  const [day] = useState(today)
  const query = {
    data: rules.data && occurrences.data && { rules: rules.data, occurrences: occurrences.data },
    error: rules.error ?? occurrences.error,
    refetch: () => Promise.all([rules.refetch(), occurrences.refetch()]),
  }
  const addButton = <Button icon="plus" onClick={() => open({ type: 'edit' })}>{TEXTS.add}</Button>

  return (
    <>
      <PageHeader title={TEXTS.title}><MonthPicker />{addButton}</PageHeader>
      <QueryView
        query={query} loading={<Skeleton count={4} />} isEmpty={(data) => data.rules.length === 0}
        empty={<EmptyState title={TEXTS.emptyTitle} description={TEXTS.emptyDescription} action={addButton} />}
      >
        {(data) => <RecurringMonth {...data} month={month} today={day} onOpen={open} />}
      </QueryView>
      {dialog && (
        <WithReferences>
          {(references) => (
            <RecurringDialogs dialog={dialog} references={references} month={month} today={day} onOpen={open} onClose={close} />
          )}
        </WithReferences>
      )}
    </>
  )
}
