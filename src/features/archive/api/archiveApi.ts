import { z } from 'zod'
import { addMonths, type MonthString } from '@/domain/dates'
import type { ReferenceData } from '@/domain/ledger'
import { supabase } from '@/infrastructure/supabase/client'
import { execute, read } from '@/infrastructure/supabase/request'
import { AppError } from '@/shared/errors'
import { backupDataSchema, createBackupFile } from '../schemas/backupFile'
import type { ArchiveRecord, BackupData, BackupFile } from '../types'
import { saveBothFiles } from './backupApi'

const exportSchema = z.object({
  data: backupDataSchema, row_counts: z.record(z.string(), z.int()), fingerprint: z.string(),
})

export interface PreparedArchive {
  file: BackupFile
  fileName: string
  cutoff: MonthString
  /** Lo que se va a borrar. El archivo además trae categorías y nombres, que no se borran. */
  deletedCounts: Record<string, number>
  deletedData: BackupData
}

const MAIN_TABLES = ['transactions', 'installment_plans', 'loans']

export async function prepareArchive({ cutoff, references }: { cutoff: MonthString; references: ReferenceData }): Promise<PreparedArchive> {
  const exportedAt = new Date().toISOString()
  const { data, row_counts: deletedCounts, fingerprint } = await read(
    supabase().rpc('export_archive', { p_cutoff: cutoff }), exportSchema,
  )
  if (MAIN_TABLES.every((table) => !deletedCounts[table])) throw new AppError('ARCHIVE_EMPTY')

  const file = await createBackupFile({ type: 'archive', fingerprint, cutoff, exportedAt, data })
  const name = `gastos-archivo-hasta-${addMonths(cutoff, -1).slice(0, 7)}`
  await saveBothFiles(name, file, references, addMonths(cutoff, -1))
  const deletedData = Object.fromEntries(Object.entries(data).filter(([table]) => table in deletedCounts))
  return { file, fileName: `${name}.json`, cutoff, deletedCounts, deletedData }
}

/** La base vuelve a contar y comparar: si algo cambió desde el archivo, no borra nada. */
export const archivePeriod = ({ cutoff, deletedCounts, file, fileName }: PreparedArchive): Promise<void> =>
  execute(supabase().rpc('archive_period', {
    p_cutoff: cutoff, p_row_counts: deletedCounts, p_fingerprint: file.fingerprint ?? '', p_file_name: fileName,
  }))

const recordSchema = z.object({
  id: z.string(), cutoff_date: z.string(), file_name: z.string(), restored_at: z.string().nullable(),
}).transform((row): ArchiveRecord => ({
  id: row.id, cutoff: row.cutoff_date, fileName: row.file_name, isRestored: row.restored_at !== null,
}))

export const fetchArchives = (): Promise<ArchiveRecord[]> =>
  read(supabase().from('archives').select('*').order('created_at', { ascending: false }), z.array(recordSchema))
