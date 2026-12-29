export const CURRENCIES = ['ARS', 'USD'] as const
export type Currency = (typeof CURRENCIES)[number]

/** Un monto siempre viaja con su moneda. Los centavos son enteros. */
export interface Money {
  cents: number
  currency: Currency
}
