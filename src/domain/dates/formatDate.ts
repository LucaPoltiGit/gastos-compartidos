import { addDays, dayOf, type DateString, type MonthString } from './calendar'

const WEEKDAYS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb']
const MONTHS = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
]
const SHORT_LENGTH = 3

const monthName = (date: DateString) => MONTHS[Number(date.slice(5, 7)) - 1] ?? ''
const yearOf = (date: DateString) => date.slice(0, 4)

/** "lun 28 dic". Agrega el año solo si no es el actual. */
export function formatDate(date: DateString, today: DateString): string {
  const weekday = WEEKDAYS[new Date(`${date}T00:00:00Z`).getUTCDay()] ?? ''
  const text = `${weekday} ${dayOf(date)} ${monthName(date).slice(0, SHORT_LENGTH)}`
  return yearOf(date) === yearOf(today) ? text : `${text} ${yearOf(date)}`
}

/** "Hoy", "Ayer" o la fecha corta. */
export function formatRelativeDate(date: DateString, today: DateString): string {
  if (date === today) return 'Hoy'
  if (date === addDays(today, -1)) return 'Ayer'
  return formatDate(date, today)
}

/** "diciembre 2026". */
export const formatMonth = (month: MonthString) => `${monthName(month)} ${yearOf(month)}`

/** "dic 26", para ejes de gráficos. */
export const formatShortMonth = (month: MonthString) =>
  `${monthName(month).slice(0, SHORT_LENGTH)} ${yearOf(month).slice(2)}`
