import type { ReactNode } from 'react'
import { addMonths, formatMonth, type MonthString } from '@/domain/dates'
import { BUDGET_TEXTS as TEXTS, useBudgets, useSaveBudgets } from '@/features/budgets'
import { Button } from '@/shared/ui/Button'
import { EmptyState } from '@/shared/ui/EmptyState'
import { FormError } from '@/shared/ui/FormError'
import styles from './Budgets.module.css'

/** Los presupuestos son por mes: con un toque se repiten los del anterior. */
export function NoBudgets({ month, addButton }: { month: MonthString; addButton: ReactNode }) {
  const previousMonth = addMonths(month, -1)
  const { data: previous = [] } = useBudgets(previousMonth)
  const save = useSaveBudgets()
  return (
    <EmptyState
      title={TEXTS.emptyTitle} description={TEXTS.emptyDescription}
      action={(
        <>
          <div className={styles.actions}>
            {addButton}
            {previous.length > 0 && (
              <Button variant="secondary" disabled={save.isPending} onClick={() => save.mutate(previous.map((item) => ({ ...item, month })))}>
                {TEXTS.copyPrevious(formatMonth(previousMonth))}
              </Button>
            )}
          </div>
          <FormError error={save.error} />
        </>
      )}
    />
  )
}
