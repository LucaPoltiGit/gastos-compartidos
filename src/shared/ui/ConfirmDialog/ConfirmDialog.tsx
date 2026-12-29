import { COMMON_TEXTS } from '../../texts/common'
import { Button } from '../Button'
import { FormError } from '../FormError'
import { Modal } from '../Modal'
import styles from './ConfirmDialog.module.css'

interface ConfirmDialogProps {
  title: string
  message: string
  confirmLabel: string
  isPending: boolean
  error: unknown
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({ title, message, confirmLabel, isPending, error, onConfirm, onCancel }: ConfirmDialogProps) {
  return (
    <Modal title={title} onClose={onCancel}>
      <p>{message}</p>
      <FormError error={error} />
      <div className={styles.actions}>
        <Button variant="secondary" onClick={onCancel}>{COMMON_TEXTS.cancel}</Button>
        <Button variant="danger" onClick={onConfirm} disabled={isPending}>{confirmLabel}</Button>
      </div>
    </Modal>
  )
}
