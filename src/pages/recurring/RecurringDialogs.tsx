import type { DateString, MonthString } from '@/domain/dates'
import type { RecurringRule } from '@/domain/recurring'
import { PayForm, RECURRING_TEXTS as TEXTS, RuleForm, useDeleteRule } from '@/features/recurring'
import { COMMON_TEXTS } from '@/shared/texts/common'
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog'
import { Modal } from '@/shared/ui/Modal'
import { useToast } from '@/shared/ui/Toast'
import type { References } from '../hooks/useReferences'

export type RecurringDialog =
  | { type: 'edit'; rule?: RecurringRule }
  | { type: 'delete'; rule: RecurringRule }
  | { type: 'pay'; rule: RecurringRule }

interface RecurringDialogsProps {
  dialog: RecurringDialog
  references: References
  month: MonthString
  today: DateString
  onOpen: (dialog: RecurringDialog) => void
  onClose: () => void
}

export function RecurringDialogs({ dialog, references, month, today, onOpen, onClose }: RecurringDialogsProps) {
  const remove = useDeleteRule()
  const showToast = useToast()
  const { rule } = dialog

  if (dialog.type === 'edit') {
    const categories = references.categories.filter((item) =>
      item.kind === 'expense' && (!item.isArchived || item.id === rule?.categoryId))
    return (
      <Modal title={rule ? TEXTS.edit : TEXTS.add} onClose={onClose}>
        <RuleForm rule={rule} categories={categories} onSaved={onClose} onDelete={rule && (() => onOpen({ type: 'delete', rule }))} />
      </Modal>
    )
  }
  if (dialog.type === 'pay') {
    const methods = references.methods.filter((method) => method.type !== 'credit' && !method.isArchived)
    return (
      <Modal title={TEXTS.payTitle(dialog.rule.description)} onClose={onClose}>
        <PayForm
          rule={dialog.rule} month={month} today={today} methods={methods}
          members={references.members} currentMember={references.currentMember}
          onPaid={() => { showToast({ text: TEXTS.paidToast(dialog.rule.description) }); onClose() }}
        />
      </Modal>
    )
  }
  return (
    <ConfirmDialog
      title={TEXTS.deleteTitle} message={TEXTS.deleteMessage} confirmLabel={COMMON_TEXTS.delete}
      isPending={remove.isPending} error={remove.error}
      onConfirm={() => remove.mutate(dialog.rule.id, { onSuccess: onClose })} onCancel={onClose}
    />
  )
}
