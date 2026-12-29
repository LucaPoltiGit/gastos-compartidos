import { MONTHS_IN_YEAR } from '@/shared/config/limits'
import { TIME_ZONE } from '@/shared/config/time'

/** Fecha sin hora: "2026-12-28". */
export type DateString = string
/** Mes como su primer día: "2026-12-01". Así se guarda en la base. */
export type MonthString = string

const MS_PER_DAY = 86_400_000
const pad = (value: number) => String(value).padStart(2, '0')

function parts(date: DateString) {
  const [year = 0, month = 1, day = 1] = date.split('-').map(Number)
  return { year, month, day }
}

/** El día de hoy en Argentina, sin importar dónde esté el dispositivo. */
export function today(now: Date = new Date()): DateString {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE }).format(now)
}

export const monthOf = (date: DateString): MonthString => `${date.slice(0, 7)}-01`

export const dayOf = (date: DateString): number => parts(date).day

export function addMonths(month: MonthString, amount: number): MonthString {
  const { year, month: number } = parts(month)
  const index = year * MONTHS_IN_YEAR + number - 1 + amount
  return `${Math.floor(index / MONTHS_IN_YEAR)}-${pad((index % MONTHS_IN_YEAR) + 1)}-01`
}

export function monthsBetween(from: MonthString, to: MonthString): number {
  const start = parts(from)
  const end = parts(to)
  return (end.year - start.year) * MONTHS_IN_YEAR + end.month - start.month
}

export const monthRange = (first: MonthString, count: number): MonthString[] =>
  Array.from({ length: count }, (_, index) => addMonths(first, index))

export function daysInMonth(month: MonthString): number {
  const { year, month: number } = parts(month)
  return new Date(Date.UTC(year, number, 0)).getUTCDate()
}

/** El día pedido, o el último del mes si no existe: 31 en febrero es 28. */
export function dayInMonth(month: MonthString, day: number): DateString {
  return `${month.slice(0, 7)}-${pad(Math.min(day, daysInMonth(month)))}`
}

const toUtc = (date: DateString) => Date.parse(`${date}T00:00:00Z`)

export const daysBetween = (from: DateString, to: DateString): number =>
  Math.round((toUtc(to) - toUtc(from)) / MS_PER_DAY)

export const addDays = (date: DateString, amount: number): DateString =>
  new Date(toUtc(date) + amount * MS_PER_DAY).toISOString().slice(0, 10)
