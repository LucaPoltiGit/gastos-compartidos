import type { FormulaCell } from './types'

const CENTS_PER_UNIT = 100
const FIRST_ROW = 2

/** Excel no trabaja en centavos. Solo se usa para escribir la celda, nunca para sumar. */
export const toUnits = (cents: number) => cents / CENTS_PER_UNIT

interface Condition {
  column: string
  value: string
}

const range = (column: string, rowCount: number) =>
  `${column}$${FIRST_ROW}:${column}$${Math.max(FIRST_ROW, FIRST_ROW + rowCount - 1)}`

/** Suma una columna filtrando por otras, por ejemplo solo los gastos en pesos. */
export function sumWhere(column: string, rowCount: number, conditions: Condition[], resultCents: number): FormulaCell {
  const filters = conditions.map((item) => `${range(item.column, rowCount)},"${item.value}"`)
  return { formula: `SUMIFS(${[range(column, rowCount), ...filters].join(',')})`, result: toUnits(resultCents) }
}

export const rowNumber = (index: number) => FIRST_ROW + index
