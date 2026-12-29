import { CURRENCY_SYMBOLS } from '@/shared/config/currencies'
import type { Money } from './types'

const CENTS_PER_UNIT = 100

const groupThousands = (units: number) => String(units).replace(/\B(?=(\d{3})+$)/g, '.')

/** "$ 12.500", "US$ 100", "$ 12.500,50". Los centavos aparecen solo si existen. */
export function formatMoney({ cents, currency }: Money): string {
  const absolute = Math.abs(cents)
  const rest = absolute % CENTS_PER_UNIT
  const decimals = rest === 0 ? '' : `,${String(rest).padStart(2, '0')}`
  const sign = cents < 0 ? '−' : ''
  return `${sign}${CURRENCY_SYMBOLS[currency]} ${groupThousands(Math.floor(absolute / CENTS_PER_UNIT))}${decimals}`
}

/** Igual que formatMoney, pero también marca lo positivo con "+". */
export function formatSignedMoney(money: Money): string {
  return money.cents > 0 ? `+${formatMoney(money)}` : formatMoney(money)
}

/** Texto para un campo editable: sin símbolo ni signo. */
export function formatEditable(cents: number): string {
  return formatMoney({ cents, currency: 'ARS' }).replace('$ ', '')
}
