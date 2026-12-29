import type { DateString } from '@/domain/dates'
import type { Goal, SavingsBalance, SavingsMovement } from '@/domain/goals'
import { GOAL_TEXTS as TEXTS, GoalForm, SavingsForm, useDeleteGoal, useDeleteSavings } from '@/features/goals'
import { COMMON_TEXTS } from '@/shared/texts/common'
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog'
import { Modal } from '@/shared/ui/Modal'

export type GoalDialog =
  | { type: 'edit'; goal?: Goal }
  | { type: 'delete'; goal: Goal }
  | { type: 'move'; goal?: Goal; direction: SavingsMovement['direction'] }
  | { type: 'deleteMovement'; movement: SavingsMovement }

interface GoalDialogsProps {
  dialog: GoalDialog
  goals: Goal[]
  balances: SavingsBalance[]
  today: DateString
  onOpen: (dialog: GoalDialog) => void
  onClose: () => void
}

export function GoalDialogs({ dialog, goals, balances, today, onOpen, onClose }: GoalDialogsProps) {
  const [removeGoal, removeMovement] = [useDeleteGoal(), useDeleteSavings()]

  if (dialog.type === 'edit') {
    const { goal } = dialog
    return (
      <Modal title={goal ? TEXTS.edit : TEXTS.add} onClose={onClose}>
        <GoalForm goal={goal} onSaved={onClose} onDelete={goal && (() => onOpen({ type: 'delete', goal }))} />
      </Modal>
    )
  }
  if (dialog.type === 'move') {
    const active = goals.filter((goal) => !goal.completedAt)
    return (
      <Modal title={TEXTS.directions[dialog.direction]} onClose={onClose}>
        <SavingsForm goals={active} balances={balances} goal={dialog.goal} direction={dialog.direction} today={today} onSaved={onClose} />
      </Modal>
    )
  }
  const isGoal = dialog.type === 'delete'
  const mutation = isGoal ? removeGoal : removeMovement
  const id = isGoal ? dialog.goal.id : dialog.movement.id
  return (
    <ConfirmDialog
      title={isGoal ? TEXTS.deleteTitle : TEXTS.deleteMovementTitle}
      message={isGoal ? TEXTS.deleteMessage : TEXTS.deleteMovementMessage}
      confirmLabel={COMMON_TEXTS.delete} isPending={mutation.isPending} error={mutation.error}
      onConfirm={() => mutation.mutate(id, { onSuccess: onClose })} onCancel={onClose}
    />
  )
}
