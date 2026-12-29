import { useParams } from 'react-router'
import type { InstallmentPlan } from '@/domain/installments'
import { useDeletePlan, usePlan, useRestorePlan, useSavePlan } from '@/features/installments'
import { MovementForm, planValues, type MovementInput } from '@/features/transactions'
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

export default function EditPlanPage() {
  const { id = '' } = useParams()
  const query = usePlan(id)
  return (
    <EditorLayout title={PAGE_TEXTS.editPlan}>
      <WithReferences>
        {(references) => (
          <QueryView query={query} loading={<Skeleton count={4} />}>
            {(plan) => <EditPlanForm plan={plan} references={references} />}
          </QueryView>
        )}
      </WithReferences>
    </EditorLayout>
  )
}

function EditPlanForm({ plan, references }: { plan: InstallmentPlan; references: References }) {
  const [save, remove, restore] = [useSavePlan(), useDeletePlan(), useRestorePlan()]
  const goBack = useGoBack()
  const showToast = useToast()
  const showUndo = useUndo()

  function handleSubmit(movement: MovementInput) {
    if (movement.type !== 'plan') return
    save.mutate({ id: plan.id, plan: movement.plan }, {
      onSuccess: () => { showToast({ text: PAGE_TEXTS.updated }); goBack() },
    })
  }

  function handleDelete() {
    remove.mutate(plan.id, {
      onSuccess: () => {
        showUndo({ text: PAGE_TEXTS.planDeleted, undo: () => restore.mutateAsync(plan), undoneText: PAGE_TEXTS.restored })
        goBack()
      },
    })
  }

  return (
    <MovementForm
      mode="plan" defaults={planValues(plan)} members={references.members}
      categories={selectable(references.categories, plan.categoryId)}
      methods={selectable(references.methods, plan.paymentMethodId).filter((method) => method.type === 'credit')}
      isPending={save.isPending || remove.isPending} error={save.error ?? remove.error}
      onSubmit={handleSubmit} onDelete={handleDelete}
    />
  )
}
