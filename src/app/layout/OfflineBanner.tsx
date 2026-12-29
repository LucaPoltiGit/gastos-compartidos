import { useOnline } from '@/shared/hooks/useOnline'
import { APP_TEXTS } from '../texts'
import styles from './OfflineBanner.module.css'

export function OfflineBanner() {
  const isOnline = useOnline()
  if (isOnline) return null
  return <p className={styles.banner} role="status">{APP_TEXTS.offline}</p>
}
