import type { Budget } from '@/domain/budgets'
import type { MonthString } from '@/domain/dates'
import type { Category } from '@/domain/ledger'
import { BUDGET_TEXTS as TEXTS, BudgetForm, useDeleteBudget } from '@/features/budgets'
import { COMMON_TEXTS } from '@/shared/texts/common'
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog'
import { Modal } from '@/shared/ui/Modal'

export type BudgetDialog = { type: 'edit'; budget?: Budget } | { type: 'delete'; budget: Budget }

interface BudgetDialogsProps {
  dialog: BudgetDialog
  categories: Category[]
  month: MonthString
  onOpen: (dialog: BudgetDialog) => void
  onClose: () => void
}

export function BudgetDialogs({ dialog, categories, month, onOpen, onClose }: BudgetDialogsProps) {
  const remove = useDeleteBudget()
  if (dialog.type === 'edit') {
    const { budget } = dialog
    return (
      <Modal title={budget ? TEXTS.edit : TEXTS.add} onClose={onClose}>
        <BudgetForm
          budget={budget} month={month} onSaved={onClose}
          categories={categories.filter((category) => category.kind === 'expense' && !category.isArchived)}
          onDelete={budget && (() => onOpen({ type: 'delete', budget }))}
        />
      </Modal>
    )
  }
  return (
    <ConfirmDialog
      title={TEXTS.deleteTitle} message={TEXTS.deleteMessage} confirmLabel={COMMON_TEXTS.delete}
      isPending={remove.isPending} error={remove.error}
      onConfirm={() => remove.mutate(dialog.budget.id, { onSuccess: onClose })} onCancel={onClose}
    />
  )
}
