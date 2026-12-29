import { errorMessage } from '../../errors'
import styles from './FormError.module.css'

/** Falla al guardar. El formulario sigue abierto con lo que la persona escribió. */
export function FormError({ error }: { error: unknown }) {
  if (!error) return null
  return <p className={styles.error} role="alert">{errorMessage(error)}</p>
}
