import { z } from 'zod'
import { today } from '@/domain/dates'
import type { ReferenceData } from '@/domain/ledger'
import { buildReport } from '@/domain/report'
import { writeWorkbook } from '@/infrastructure/excel/writeWorkbook'
import { saveFile } from '@/infrastructure/files/saveFile'
import { supabase } from '@/infrastructure/supabase/client'
import { fetchReportData } from '@/infrastructure/supabase/readers/report'
import { read } from '@/infrastructure/supabase/request'
import { ALL_MONTHS } from '@/shared/config/limits'
import { STORAGE_KEYS } from '@/shared/config/storage'
import { backupDataSchema, createBackupFile } from '../schemas/backupFile'
import type { BackupFile } from '../types'

const JSON_TYPE = 'application/json'

/** El .json se puede restaurar; el .xlsx es para mirar. */
export async function saveBothFiles(name: string, file: BackupFile, references: ReferenceData, to: string): Promise<void> {
  const data = await fetchReportData(ALL_MONTHS.first, to)
  const workbook = await writeWorkbook(buildReport({ data, references, today: today() }))
  saveFile(`${name}.json`, new Blob([JSON.stringify(file)], { type: JSON_TYPE }))
  saveFile(`${name}.xlsx`, workbook)
}

export async function makeBackup(references: ReferenceData): Promise<string> {
  // La hora se toma antes de leer: lo que cambie después queda fuera de esta copia.
  const exportedAt = new Date().toISOString()
  const data = await read(supabase().rpc('export_backup'), backupDataSchema)
  const file = await createBackupFile({ type: 'backup', fingerprint: null, cutoff: null, exportedAt, data })
  const name = `gastos-copia-${today()}`
  await saveBothFiles(name, file, references, ALL_MONTHS.last)
  localStorage.setItem(STORAGE_KEYS.lastBackup, today())
  return `${name}.json`
}

const insertedSchema = z.record(z.string(), z.int())

/** Devuelve cuántos registros faltaban y volvieron. */
export async function restoreFile({ data, exportedAt, fingerprint }: BackupFile): Promise<number> {
  const inserted = await read(supabase().rpc('restore_backup', {
    p_data: data, p_exported_at: exportedAt, ...(fingerprint && { p_fingerprint: fingerprint }),
  }), insertedSchema)
  return Object.values(inserted).reduce((sum, count) => sum + count, 0)
}
