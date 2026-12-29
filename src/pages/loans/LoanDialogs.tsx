import type { DateString } from '@/domain/dates'
import type { Loan } from '@/domain/loans'
import { LOAN_TEXTS as TEXTS, LoanForm, PaymentForm, useDeleteLoan, useDeletePayment } from '@/features/loans'
import { COMMON_TEXTS } from '@/shared/texts/common'
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog'
import { Modal } from '@/shared/ui/Modal'

export type LoanDialog =
  | { type: 'edit'; loan?: Loan }
  | { type: 'pay'; loan: Loan }
  | { type: 'delete'; id: string }
  | { type: 'deletePayment'; id: string }

interface LoanDialogsProps {
  dialog: LoanDialog
  today: DateString
  onOpen: (dialog: LoanDialog) => void
  onClose: () => void
}

export function LoanDialogs({ dialog, today, onOpen, onClose }: LoanDialogsProps) {
  const [removeLoan, removePayment] = [useDeleteLoan(), useDeletePayment()]

  if (dialog.type === 'edit') {
    const { loan } = dialog
    return (
      <Modal title={loan ? TEXTS.edit : TEXTS.add} onClose={onClose}>
        <LoanForm loan={loan} today={today} onSaved={onClose} onDelete={loan && (() => onOpen({ type: 'delete', id: loan.id }))} />
      </Modal>
    )
  }
  if (dialog.type === 'pay') {
    return (
      <Modal title={TEXTS.paymentTitle(dialog.loan.personName)} onClose={onClose}>
        <PaymentForm loan={dialog.loan} today={today} onSaved={onClose} />
      </Modal>
    )
  }
  const isLoan = dialog.type === 'delete'
  const mutation = isLoan ? removeLoan : removePayment
  return (
    <ConfirmDialog
      title={isLoan ? TEXTS.deleteTitle : TEXTS.deletePaymentTitle}
      message={isLoan ? TEXTS.deleteMessage : TEXTS.deletePaymentMessage}
      confirmLabel={COMMON_TEXTS.delete} isPending={mutation.isPending} error={mutation.error}
      onConfirm={() => mutation.mutate(dialog.id, { onSuccess: onClose })} onCancel={onClose}
    />
  )
}
