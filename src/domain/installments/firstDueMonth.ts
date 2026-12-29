import { addMonths, dayInMonth, monthOf, type DateString, type MonthString } from '../dates'

export interface CardCycle {
  closingDay: number
  dueDay: number
}

/**
 * Mes en que vence la primera cuota. Lo comprado hasta el cierre entra en ese resumen;
 * después, en el siguiente. El resumen vence el mismo mes solo si el vencimiento cae después del cierre.
 */
export function proposeFirstDueMonth(purchasedOn: DateString, { closingDay, dueDay }: CardCycle): MonthString {
  const month = monthOf(purchasedOn)
  const isBeforeClosing = purchasedOn <= dayInMonth(month, closingDay)
  const closingMonth = isBeforeClosing ? month : addMonths(month, 1)
  return dueDay > closingDay ? closingMonth : addMonths(closingMonth, 1)
}
