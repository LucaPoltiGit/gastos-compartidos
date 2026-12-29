import { useState } from 'react'
import { today } from '@/domain/dates'
import { GOAL_TEXTS as TEXTS, useGoals, useSavingsBalances } from '@/features/goals'
import { Button } from '@/shared/ui/Button'
import { PageHeader } from '@/shared/ui/PageHeader'
import { QueryView } from '@/shared/ui/QueryView'
import { Skeleton } from '@/shared/ui/Skeleton'
import { MonthPicker } from '../components/MonthPicker'
import { useDialog } from '../hooks/useDialog'
import { GoalDialogs, type GoalDialog } from './GoalDialogs'
import { GoalGrid } from './GoalGrid'
import styles from './Goals.module.css'
import { SavingsSection } from './SavingsSection'

export default function GoalsPage() {
  const goals = useGoals()
  const balances = useSavingsBalances()
  const { dialog, open, close } = useDialog<GoalDialog>()
  const [day] = useState(today)
  const query = {
    data: goals.data && balances.data && { goals: goals.data, balances: balances.data },
    error: goals.error ?? balances.error,
    refetch: () => Promise.all([goals.refetch(), balances.refetch()]),
  }
  return (
    <>
      <PageHeader title={TEXTS.title}>
        <div className={styles.actions}>
          <Button variant="secondary" onClick={() => open({ type: 'move', direction: 'deposit' })}>{TEXTS.deposit}</Button>
          <Button icon="plus" onClick={() => open({ type: 'edit' })}>{TEXTS.add}</Button>
        </div>
      </PageHeader>
      <QueryView query={query} loading={<Skeleton height={200} count={2} />}>
        {(data) => (
          <div className={styles.page}>
            <GoalGrid {...data} today={day} onOpen={open} />
            <div className={styles.month}><MonthPicker /></div>
            <SavingsSection goals={data.goals} today={day} onDelete={(movement) => open({ type: 'deleteMovement', movement })} />
            {dialog && <GoalDialogs dialog={dialog} {...data} today={day} onOpen={open} onClose={close} />}
          </div>
        )}
      </QueryView>
    </>
  )
}
