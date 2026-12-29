import { daysBetween, type DateString } from '@/domain/dates'
import { BACKUP_REMINDER_DAYS } from '@/shared/config/limits'
import { STORAGE_KEYS } from '@/shared/config/storage'

/** Última copia hecha en esta PC, y si ya conviene hacer otra. */
export function readLastBackup(today: DateString) {
  const date = localStorage.getItem(STORAGE_KEYS.lastBackup)
  return { date, isDue: date === null || daysBetween(date, today) > BACKUP_REMINDER_DAYS }
}
