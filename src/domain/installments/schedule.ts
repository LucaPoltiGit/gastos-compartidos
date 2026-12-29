import { addMonths, type MonthString } from '../dates'
import { splitCents } from '../money'

export interface ScheduledInstallment {
  number: number
  month: MonthString
  cents: number
}

export function buildSchedule(totalCents: number, count: number, firstMonth: MonthString): ScheduledInstallment[] {
  return splitCents(totalCents, count).map((cents, index) => ({
    number: index + 1,
    month: addMonths(firstMonth, index),
    cents,
  }))
}
