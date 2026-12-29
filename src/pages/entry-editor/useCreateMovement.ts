import { useDeletePlan, useSavePlan } from '@/features/installments'
import { useDeleteTransaction, useSaveTransaction, type MovementInput } from '@/features/transactions'
import { PAGE_TEXTS } from '../texts'
import { useUndo } from './useUndo'

/** Un solo formulario, dos destinos: movimiento común o compra en cuotas. */
export function useCreateMovement(onCreated: () => void) {
  const [saveTransaction, deleteTransaction] = [useSaveTransaction(), useDeleteTransaction()]
  const [savePlan, deletePlan] = [useSavePlan(), useDeletePlan()]
  const showUndo = useUndo()

  function create(movement: MovementInput) {
    if (movement.type === 'plan') {
      savePlan.mutate({ plan: movement.plan }, {
        onSuccess: (id) => {
          showUndo({ text: PAGE_TEXTS.created.plan, undo: () => deletePlan.mutateAsync(id), undoneText: PAGE_TEXTS.undone })
          onCreated()
        },
      })
      return
    }
    const input = movement.transaction
    saveTransaction.mutate({ input }, {
      onSuccess: (id) => {
        showUndo({
          text: PAGE_TEXTS.created[input.kind], undo: () => deleteTransaction.mutateAsync(id), undoneText: PAGE_TEXTS.undone,
        })
        onCreated()
      },
    })
  }

  return {
    create,
    isPending: saveTransaction.isPending || savePlan.isPending,
    error: saveTransaction.error ?? savePlan.error,
  }
}
