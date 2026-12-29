import type { Workbook, Worksheet } from 'exceljs'
import type { ColumnType, ReportCell, ReportSheet } from '@/domain/report'

const FORMATS: Record<ColumnType, string> = {
  text: '@', integer: '0', date: 'dd/mm/yyyy', month: 'mmmm yyyy', money: '#,##0.00', percent: '0%',
}
const XLSX_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
const HEADER_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F6B54' } } as const
const HEADER_TEXT = { bold: true, color: { argb: 'FFFFFFFF' } }

const isDate = (type: ColumnType | undefined) => type === 'date' || type === 'month'

function toCell(value: ReportCell, type: ColumnType | undefined) {
  // En UTC, que es como ExcelJS escribe las fechas: si no, podría correrse un día.
  return typeof value === 'string' && isDate(type) && /^\d{4}-/.test(value) ? new Date(`${value}T00:00:00Z`) : value
}

function addSheet(workbook: Workbook, { name, columns, rows, totals }: ReportSheet) {
  const sheet: Worksheet = workbook.addWorksheet(name, { views: [{ state: 'frozen', ySplit: 1 }] })
  sheet.columns = columns.map(({ header, width, type }) => ({ header, width, style: { numFmt: FORMATS[type] } }))
  const header = sheet.getRow(1)
  header.eachCell((cell) => {
    cell.fill = HEADER_FILL
    cell.font = HEADER_TEXT
  })

  const addRow = (row: ReportCell[]) => sheet.addRow(row.map((value, index) => toCell(value, columns[index]?.type)))
  rows.forEach(addRow)
  if (rows.length > 0) sheet.autoFilter = { from: { row: 1, column: 1 }, to: { row: rows.length + 1, column: columns.length } }
  if (totals.length === 0) return
  // La fila en blanco deja los totales fuera del filtro.
  sheet.addRow([])
  for (const row of totals) addRow(row).font = { bold: true }
}

/** ExcelJS pesa cerca de 1 MB: se descarga recién al exportar. */
export async function writeWorkbook(sheets: ReportSheet[]): Promise<Blob> {
  const { default: ExcelJS } = await import('exceljs')
  const workbook = new ExcelJS.Workbook()
  for (const sheet of sheets) addSheet(workbook, sheet)
  return new Blob([await workbook.xlsx.writeBuffer()], { type: XLSX_TYPE })
}
