const PATTERN = /^(\d+)(?:,(\d{1,2}))?$/

/** "12.500,5" pasa a 1250050 centavos, sin usar decimales flotantes. Null si no es un monto. */
export function parseMoney(text: string): number | null {
  const match = PATTERN.exec(text.replace(/[.\s$]/g, ''))
  if (!match) return null
  const [, units = '', decimals = ''] = match
  const cents = Number(units + decimals.padEnd(2, '0'))
  return Number.isSafeInteger(cents) ? cents : null
}
