import type { DateString } from '../dates'
import { goalProgress, type Goal } from '../goals'
import { rowNumber, toUnits } from './formulas'
import { REPORT_TEXTS as TEXTS } from './texts'
import type { ReportCell, ReportSheet } from './types'

const { headers } = TEXTS

/** Estado de hoy: no depende del período exportado. */
export function goalsSheet(goals: Goal[], today: DateString): ReportSheet {
  const rows = goals.map((goal, index): ReportCell[] => {
    const row = rowNumber(index)
    const missing = { formula: `MAX(C${row}-D${row},0)`, result: toUnits(goalProgress(goal, today).remainingCents) }
    const progress = { formula: `D${row}/C${row}`, result: goal.savedCents / goal.targetCents }
    return [goal.name, goal.currency, toUnits(goal.targetCents), toUnits(goal.savedCents), missing, progress, goal.deadline]
  })
  const money = (header: string) => ({ header, type: 'money' as const, width: 18 })
  return {
    name: TEXTS.sheets.goals,
    columns: [
      { header: headers.goal, type: 'text', width: 28 }, { header: headers.currency, type: 'text', width: 10 },
      money(headers.target), money(headers.saved), money(headers.missing),
      { header: headers.progress, type: 'percent', width: 10 }, { header: headers.deadline, type: 'date', width: 14 },
    ],
    rows, totals: [],
  }
}
