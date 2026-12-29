import { useState } from 'react'
import { today } from '@/domain/dates'
import { sortByUsage } from '@/domain/ledger'
import {
  clearDraft, MovementForm, newMovementValues, readDraft, rememberPayer, rememberPaymentMethod, saveDraft, TRANSACTION_TEXTS,
  useCategoryUsage, type MovementInput,
} from '@/features/transactions'
import { Button } from '@/shared/ui/Button'
import { Skeleton } from '@/shared/ui/Skeleton'
import { WithReferences } from '../components/WithReferences'
import type { References } from '../hooks/useReferences'
import { PAGE_TEXTS } from '../texts'
import { EditorLayout } from './EditorLayout'
import styles from './EditorLayout.module.css'
import { useCreateMovement } from './useCreateMovement'
import { useGoBack } from './useGoBack'

export default function NewEntryPage() {
  const usage = useCategoryUsage()
  return (
    <EditorLayout title={PAGE_TEXTS.newEntry}>
      <WithReferences>
        {(references) => (
          // Si el orden por uso falla, se carga igual con el orden de siempre.
          usage.isPending ? <Skeleton count={4} /> : <NewEntryForm references={references} usedIds={usage.data ?? []} />
        )}
      </WithReferences>
    </EditorLayout>
  )
}

function NewEntryForm({ references, usedIds }: { references: References; usedIds: string[] }) {
  const [draft, setDraft] = useState(readDraft)
  const goBack = useGoBack()
  const { create, isPending, error } = useCreateMovement(() => { clearDraft(); goBack() })
  const methods = references.methods.filter((method) => !method.isArchived)
  // Se ordena una vez: que la grilla cambie de lugar mientras se toca sería peor.
  const [categories] = useState(() =>
    sortByUsage(references.categories.filter((category) => !category.isArchived), usedIds))

  function handleSubmit(movement: MovementInput) {
    const { paymentMethodId, paidBy } = movement.type === 'plan' ? movement.plan : movement.transaction
    rememberPaymentMethod(paymentMethodId)
    rememberPayer(paidBy)
    create(movement)
  }

  return (
    <>
      {draft && (
        <div className={styles.draft}>
          <p>{TRANSACTION_TEXTS.draft}</p>
          <Button variant="ghost" onClick={() => { clearDraft(); setDraft(null) }}>{TRANSACTION_TEXTS.discardDraft}</Button>
        </div>
      )}
      <MovementForm
        key={draft ? 'draft' : 'new'} mode="new"
        defaults={draft ?? newMovementValues(methods, references.currentMember, today())}
        categories={categories} methods={methods} members={references.members}
        isPending={isPending} error={error} onSubmit={handleSubmit} onChange={saveDraft}
      />
    </>
  )
}
