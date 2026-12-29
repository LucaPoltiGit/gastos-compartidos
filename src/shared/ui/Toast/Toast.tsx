import { COMMON_TEXTS } from '../../texts/common'
import { IconButton } from '../Button'
import type { ToastMessage } from './ToastContext'
import styles from './Toast.module.css'

interface ToastProps {
  message: ToastMessage | null
  onClose: () => void
}

/** El contenedor existe siempre: si no, el lector de pantalla no anuncia el cambio. */
export function Toast({ message, onClose }: ToastProps) {
  const action = message?.action
  return (
    <div className={styles.region} role="status">
      {message && (
        <div className={styles.toast}>
          <span>{message.text}</span>
          {action && (
            <button type="button" className={styles.action} onClick={() => { action.onClick(); onClose() }}>
              {action.label}
            </button>
          )}
          <IconButton icon="close" label={COMMON_TEXTS.close} onClick={onClose} />
        </div>
      )}
    </div>
  )
}
