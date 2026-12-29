import type { DateString } from '@/domain/dates'
import { ARCHIVE_TEXTS, readLastBackup } from '@/features/archive'
import { ROUTES } from '@/shared/config/routes'
import { useIsDesktop } from '@/shared/hooks/useIsDesktop'
import { ButtonLink } from '@/shared/ui/Button'
import styles from './Home.module.css'

/** Solo en la PC, que es donde se hacen las copias. */
export function BackupReminder({ today }: { today: DateString }) {
  const isDesktop = useIsDesktop()
  const { date, isDue } = readLastBackup(today)
  if (!isDesktop || !isDue) return null
  return (
    <div className={styles.reminder}>
      <p>{date ? ARCHIVE_TEXTS.reminder : ARCHIVE_TEXTS.neverBackup}</p>
      <ButtonLink to={ROUTES.backup} variant="ghost">{ARCHIVE_TEXTS.reminderAction}</ButtonLink>
    </div>
  )
}
