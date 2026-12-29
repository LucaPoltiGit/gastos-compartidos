import type { Budget } from '@/domain/budgets'
import { BUDGET_TEXTS as TEXTS, BudgetList, useBudgets, useMonthTotals } from '@/features/budgets'
import { useSelectedMonth } from '@/shared/hooks/useSelectedMonth'
import { Button } from '@/shared/ui/Button'
import { Card } from '@/shared/ui/Card'
import { PageHeader } from '@/shared/ui/PageHeader'
import { QueryView } from '@/shared/ui/QueryView'
import { Skeleton } from '@/shared/ui/Skeleton'
import { MonthPicker } from '../components/MonthPicker'
import { WithReferences } from '../components/WithReferences'
import { useDialog } from '../hooks/useDialog'
import { BudgetDialogs, type BudgetDialog } from './BudgetDialogs'
import { NoBudgets } from './NoBudgets'

export default function BudgetsPage() {
  const { month } = useSelectedMonth()
  const [budgets, totals] = [useBudgets(month), useMonthTotals(month)]
  const { dialog, open, close } = useDialog<BudgetDialog>()
  const query = {
    data: budgets.data && totals.data && { budgets: budgets.data, totals: totals.data },
    error: budgets.error ?? totals.error,
    refetch: () => Promise.all([budgets.refetch(), totals.refetch()]),
  }
  const addButton = <Button icon="plus" onClick={() => open({ type: 'edit' })}>{TEXTS.add}</Button>
  const edit = (budget: Budget) => open({ type: 'edit', budget })

  return (
    <>
      <PageHeader title={TEXTS.title}><MonthPicker />{addButton}</PageHeader>
      <WithReferences>
        {({ categories }) => (
          <>
            <QueryView
              query={query} loading={<Skeleton count={4} />} isEmpty={(data) => data.budgets.length === 0}
              empty={<NoBudgets key={month} month={month} addButton={addButton} />}
            >
              {(data) => <Card><BudgetList {...data} categories={categories} onEdit={edit} /></Card>}
            </QueryView>
            {dialog && <BudgetDialogs dialog={dialog} categories={categories} month={month} onOpen={open} onClose={close} />}
          </>
        )}
      </WithReferences>
    </>
  )
}
