import { errorMessage } from '../../errors'
import { COMMON_TEXTS } from '../../texts/common'
import { Button } from '../Button'
import styles from './ErrorState.module.css'

interface ErrorStateProps {
  error: unknown
  onRetry?: () => void
}

export function ErrorState({ error, onRetry }: ErrorStateProps) {
  return (
    <div className={styles.error} role="alert">
      <h2>{COMMON_TEXTS.errorTitle}</h2>
      <p>{errorMessage(error)}</p>
      {onRetry && <Button variant="secondary" onClick={onRetry}>{COMMON_TEXTS.retry}</Button>}
    </div>
  )
}
