import { z } from 'zod'
import { sha256 } from '@/infrastructure/files/checksum'
import { BACKUP_FORMAT_VERSION } from '@/shared/config/limits'
import { AppError } from '@/shared/errors'
import type { BackupData, BackupFile, RowCounts } from '../types'

const APP_ID = 'gastos-compartidos'

export const backupDataSchema = z.record(z.string(), z.array(z.record(z.string(), z.json())))

export const backupFileSchema = z.object({
  app: z.literal(APP_ID),
  formatVersion: z.literal(BACKUP_FORMAT_VERSION),
  type: z.enum(['backup', 'archive']),
  exportedAt: z.iso.datetime(),
  /** Solo en archivos de período: la firma con que la base reconoce ese archivo. */
  fingerprint: z.string().nullable(),
  cutoff: z.string().nullable(),
  rowCounts: z.record(z.string(), z.int()),
  checksum: z.string(),
  data: backupDataSchema,
})

export const countRows = (data: BackupData): RowCounts =>
  Object.fromEntries(Object.entries(data).map(([table, rows]) => [table, rows.length]))

type FileDetails = Pick<BackupFile, 'type' | 'fingerprint' | 'cutoff' | 'data' | 'exportedAt'>

export async function createBackupFile(details: FileDetails): Promise<BackupFile> {
  return {
    app: APP_ID, formatVersion: BACKUP_FORMAT_VERSION, ...details,
    rowCounts: countRows(details.data), checksum: await sha256(JSON.stringify(details.data)),
  }
}

/** Lee un .json y comprueba que sea nuestro y que esté completo. */
export async function parseBackupFile(text: string): Promise<BackupFile> {
  let content: unknown
  try {
    content = JSON.parse(text)
  } catch (cause) {
    throw new AppError('FILE_INVALID', cause)
  }
  const result = backupFileSchema.safeParse(content)
  if (!result.success) throw new AppError('FILE_INVALID', result.error)

  const file = result.data
  const isIntact = file.checksum === await sha256(JSON.stringify(file.data))
    && JSON.stringify(file.rowCounts) === JSON.stringify(countRows(file.data))
  if (!isIntact) throw new AppError('FILE_CHANGED')
  return file
}
