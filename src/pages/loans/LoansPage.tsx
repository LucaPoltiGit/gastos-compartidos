import { useState } from 'react'
import { today } from '@/domain/dates'
import { LOAN_TEXTS as TEXTS, useLoans } from '@/features/loans'
import { Button } from '@/shared/ui/Button'
import { EmptyState } from '@/shared/ui/EmptyState'
import { PageHeader } from '@/shared/ui/PageHeader'
import { QueryView } from '@/shared/ui/QueryView'
import { Skeleton } from '@/shared/ui/Skeleton'
import { MonthPicker } from '../components/MonthPicker'
import { useDialog } from '../hooks/useDialog'
import { FlowsSection } from './FlowsSection'
import { LoanDialogs, type LoanDialog } from './LoanDialogs'
import { LoanGroups } from './LoanGroups'
import styles from './Loans.module.css'

export default function LoansPage() {
  const loans = useLoans()
  const { dialog, open, close } = useDialog<LoanDialog>()
  const [day] = useState(today)
  const addButton = <Button icon="plus" onClick={() => open({ type: 'edit' })}>{TEXTS.add}</Button>
  return (
    <>
      <PageHeader title={TEXTS.title}>{addButton}</PageHeader>
      <QueryView
        query={loans} loading={<Skeleton height={120} count={3} />} isEmpty={(items) => items.length === 0}
        empty={<EmptyState title={TEXTS.emptyTitle} description={TEXTS.emptyDescription} action={addButton} />}
      >
        {(items) => (
          <div className={styles.page}>
            <LoanGroups
              loans={items} today={day}
              onEdit={(loan) => open({ type: 'edit', loan })} onPay={(loan) => open({ type: 'pay', loan })}
            />
            <div className={styles.month}><MonthPicker /></div>
            <FlowsSection today={day} onDeletePayment={(id) => open({ type: 'deletePayment', id })} />
          </div>
        )}
      </QueryView>
      {dialog && <LoanDialogs dialog={dialog} today={day} onOpen={open} onClose={close} />}
    </>
  )
}
