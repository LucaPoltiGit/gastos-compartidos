import type { z } from 'zod'
import type { backupFileSchema } from './schemas/backupFile'

export type BackupFile = z.infer<typeof backupFileSchema>
export type BackupData = BackupFile['data']
export type RowCounts = BackupFile['rowCounts']

export interface ArchiveRecord {
  id: string
  cutoff: string
  fileName: string
  isRestored: boolean
}
