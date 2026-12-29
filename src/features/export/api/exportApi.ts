import { today } from '@/domain/dates'
import { buildReport } from '@/domain/report'
import { writeWorkbook } from '@/infrastructure/excel/writeWorkbook'
import { saveFile } from '@/infrastructure/files/saveFile'
import { fetchReportData } from '@/infrastructure/supabase/readers/report'
import { EXPORT_TEXTS } from '../texts'
import type { ExportRequest } from '../types'

const YEAR_MONTH_LENGTH = 7

/** Devuelve el nombre del archivo descargado. */
export async function exportToExcel({ from, to, references }: ExportRequest): Promise<string> {
  const data = await fetchReportData(from, to)
  const name = EXPORT_TEXTS.fileName(from.slice(0, YEAR_MONTH_LENGTH), to.slice(0, YEAR_MONTH_LENGTH))
  saveFile(name, await writeWorkbook(buildReport({ data, references, today: today() })))
  return name
}
