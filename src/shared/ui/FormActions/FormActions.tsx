import { COMMON_TEXTS } from '../../texts/common'
import { Button } from '../Button'
import { FormError } from '../FormError'
import styles from './FormActions.module.css'

interface FormActionsProps {
  isPending: boolean
  error: unknown
  submitLabel?: string
  pendingLabel?: string
  onDelete?: (() => void) | undefined
}

/** Pie de todo formulario: el error de guardado y los botones. */
export function FormActions({ isPending, error, submitLabel = COMMON_TEXTS.save, pendingLabel = COMMON_TEXTS.saving, onDelete }: FormActionsProps) {
  return (
    <div className={styles.footer}>
      <FormError error={error} />
      <div className={styles.buttons}>
        {onDelete && (
          <Button variant="danger" icon="trash" onClick={onDelete} disabled={isPending}>{COMMON_TEXTS.delete}</Button>
        )}
        <Button type="submit" className={styles.submit} disabled={isPending}>
          {isPending ? pendingLabel : submitLabel}
        </Button>
      </div>
    </div>
  )
}
