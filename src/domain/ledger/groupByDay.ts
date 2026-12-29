import type { DateString } from '../dates'
import type { LedgerEntry } from './types'

export interface DayGroup {
  date: DateString
  entries: LedgerEntry[]
}

/** Agrupa por día, del más nuevo al más viejo, respetando el orden dentro de cada día. */
export function groupByDay(entries: LedgerEntry[]): DayGroup[] {
  const groups = new Map<DateString, LedgerEntry[]>()
  for (const entry of entries) {
    const group = groups.get(entry.date)
    if (group) group.push(entry)
    else groups.set(entry.date, [entry])
  }
  return [...groups]
    .map(([date, items]) => ({ date, entries: items }))
    .sort((a, b) => b.date.localeCompare(a.date))
}
