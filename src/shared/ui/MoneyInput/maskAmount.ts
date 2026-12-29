const MAX_DECIMALS = 2
/** "1500.50" pegado desde otro lado: ahí el punto separa decimales, no miles. */
const DOT_DECIMALS = /^\d{4,}\.\d{1,2}$/

/** Da formato mientras se escribe: "12500,5" pasa a "12.500,5". */
export function maskAmount(text: string): string {
  // Algunos teclados numéricos solo tienen punto: al final vale como coma.
  const isDecimalDot = !text.includes(',') && (text.endsWith('.') || DOT_DECIMALS.test(text))
  const normalized = isDecimalDot ? text.replace(/\.(\d*)$/, ',$1') : text
  const [units = '', ...rest] = normalized.replace(/[^\d,]/g, '').split(',')
  const grouped = units.replace(/^0+(?=\d)/, '').replace(/\B(?=(\d{3})+$)/g, '.')
  if (rest.length === 0) return grouped
  return `${grouped || '0'},${rest.join('').slice(0, MAX_DECIMALS)}`
}
