const CENTS_PER_UNIT = 100
const THOUSAND = 1000
const MILLION = 1_000_000

const oneDecimal = (value: number) => String(Math.round(value * 10) / 10).replace('.', ',')

/** Para ejes de gráficos, donde no entra el número completo: "350 mil", "1,2 M". */
export function formatCompact(cents: number): string {
  const units = cents / CENTS_PER_UNIT
  if (units >= MILLION) return `${oneDecimal(units / MILLION)} M`
  return units >= THOUSAND ? `${oneDecimal(units / THOUSAND)} mil` : oneDecimal(units)
}
