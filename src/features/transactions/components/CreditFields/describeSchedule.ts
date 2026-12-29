import { formatShortMonth } from '@/domain/dates'
import { buildSchedule } from '@/domain/installments'
import { formatMoney } from '@/domain/money'
import { MAX_INSTALLMENTS } from '@/shared/config/limits'
import type { MovementValues } from '../../schemas/movementSchema'
import { totalCents } from '../../schemas/totalCents'
import { TRANSACTION_TEXTS as TEXTS } from '../../texts'

/** "3 cuotas de $ 1.000, de dic 26 a feb 27". Null mientras falten datos. */
export function describeSchedule(values: MovementValues): string | null {
  const count = Number(values.count)
  const total = totalCents(values)
  const isReady = Number.isInteger(count) && count >= 1 && count <= MAX_INSTALLMENTS && values.firstDueMonth
  if (!total || !isReady) return null

  const schedule = buildSchedule(total, count, values.firstDueMonth)
  const [first, last] = [schedule[0], schedule.at(-1)]
  if (!first || !last) return null
  const money = (cents: number) => formatMoney({ cents, currency: values.currency })
  const [from, to] = [formatShortMonth(first.month), formatShortMonth(last.month)]
  if (count === 1) return TEXTS.single(from, money(first.cents))
  if (first.cents === last.cents) return TEXTS.equal(count, money(first.cents), from, to)
  return TEXTS.uneven(count, money(first.cents), money(last.cents), from, to)
}
