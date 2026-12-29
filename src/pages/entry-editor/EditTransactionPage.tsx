import { useParams } from 'react-router'
import type { LedgerEntry } from '@/domain/ledger'
import {
  MovementForm, transactionValues, useDeleteTransaction, useRestoreTransaction, useSaveTransaction, useTransaction,
  type MovementInput,
} from '@/features/transactions'
import { QueryView } from '@/shared/ui/QueryView'
import { Skeleton } from '@/shared/ui/Skeleton'
import { useToast } from '@/shared/ui/Toast'
import { WithReferences } from '../components/WithReferences'
import type { References } from '../hooks/useReferences'
import { PAGE_TEXTS } from '../texts'
import { EditorLayout } from './EditorLayout'
import { selectable } from './selectable'
import { useGoBack } from './useGoBack'
import { useUndo } from './useUndo'

export default function EditTransactionPage() {
  const { id = '' } = useParams()
  const transaction = useTransaction(id)
  return (
    <EditorLayout title={PAGE_TEXTS.editEntry}>
      <WithReferences>
        {(references) => (
          <QueryView query={transaction} loading={<Skeleton count={4} />}>
            {(entry) => <EditTransactionForm entry={entry} references={references} />}
          </QueryView>
        )}
      </WithReferences>
    </EditorLayout>
  )
}

function EditTransactionForm({ entry, references }: { entry: LedgerEntry; references: References }) {
  const [save, remove, restore] = [useSaveTransaction(), useDeleteTransaction(), useRestoreTransaction()]
  const goBack = useGoBack()
  const showToast = useToast()
  const showUndo = useUndo()

  function handleSubmit(movement: MovementInput) {
    if (movement.type !== 'transaction') return
    save.mutate({ id: entry.id, input: movement.transaction }, {
      onSuccess: () => { showToast({ text: PAGE_TEXTS.updated }); goBack() },
    })
  }

  function handleDelete() {
    remove.mutate(entry.id, {
      onSuccess: (deleted) => {
        showUndo({ text: PAGE_TEXTS.deleted, undo: () => restore.mutateAsync(deleted), undoneText: PAGE_TEXTS.restored })
        goBack()
      },
    })
  }

  return (
    <MovementForm
      mode="transaction" defaults={transactionValues(entry)} members={references.members}
      categories={selectable(references.categories, entry.categoryId)}
      // Pasar a crédito sería otra cosa: una compra en cuotas.
      methods={selectable(references.methods, entry.paymentMethodId).filter((method) => method.type !== 'credit')}
      isPending={save.isPending || remove.isPending} error={save.error ?? remove.error}
      onSubmit={handleSubmit} onDelete={handleDelete}
    />
  )
}
