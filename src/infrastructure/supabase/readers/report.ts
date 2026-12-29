import type { MonthString } from '@/domain/dates'
import type { ReportData } from '@/domain/report'
import { fetchGoals } from './goals'
import { fetchLedger } from './ledger'
import { fetchLoans } from './loans'
import { fetchMonthlyTotals } from './monthlyTotals'
import { fetchPlans } from './plans'

/** Todo lo que va al Excel de un período. */
export async function fetchReportData(from: MonthString, to: MonthString): Promise<ReportData> {
  const [totals, entries, plans, goals, loans] = await Promise.all([
    fetchMonthlyTotals(from, to), fetchLedger(from, to), fetchPlans(), fetchGoals(), fetchLoans(),
  ])
  return { totals, entries, plans, goals, loans }
}
