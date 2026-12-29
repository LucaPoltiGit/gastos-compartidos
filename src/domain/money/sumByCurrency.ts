import { CURRENCIES, type Currency, type Money } from './types'

/** Un total por moneda. Nunca mezcla pesos con dólares y omite las que no aparecen. */
export function sumByCurrency(items: Money[]): Money[] {
  const totals = new Map<Currency, number>()
  for (const { cents, currency } of items) {
    totals.set(currency, (totals.get(currency) ?? 0) + cents)
  }
  return CURRENCIES.flatMap((currency) => {
    const cents = totals.get(currency)
    return cents === undefined ? [] : [{ cents, currency }]
  })
}
