import { useState } from 'react'
import { addMonths, type MonthString } from '@/domain/dates'
import { MONTHS_IN_YEAR } from '@/shared/config/limits'
import type { Period } from '../types'

const YEAR_LENGTH = 4

/** Traduce lo elegido a un primer y un último mes, siempre en orden. */
export function usePeriod(initialMonth: MonthString) {
  const [period, setPeriod] = useState<Period>('month')
  const [from, setFrom] = useState(initialMonth)
  const [to, setTo] = useState(initialMonth)

  const firstOfYear = `${from.slice(0, YEAR_LENGTH)}-01-01`
  const ranges = {
    month: { from, to: from },
    year: { from: firstOfYear, to: addMonths(firstOfYear, MONTHS_IN_YEAR - 1) },
    range: from <= to ? { from, to } : { from: to, to: from },
  }
  return { period, setPeriod, from, setFrom, to, setTo, range: ranges[period] }
}
