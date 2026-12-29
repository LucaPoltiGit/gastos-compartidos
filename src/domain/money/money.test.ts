import { describe, expect, it } from 'vitest'
import { amountSchema, formatCompact, formatEditable, formatMoney, formatSignedMoney, parseMoney, splitCents, sumByCurrency } from '.'

describe('formatMoney', () => {
  it.each([
    [1_250_000, 'ARS', '$ 12.500'],
    [1_250_050, 'ARS', '$ 12.500,50'],
    [1_250_005, 'ARS', '$ 12.500,05'],
    [10_000, 'USD', 'US$ 100'],
    [-123_456_789, 'ARS', '−$ 1.234.567,89'],
    [0, 'ARS', '$ 0'],
    [5, 'USD', 'US$ 0,05'],
  ] as const)('%i %s se muestra como %s', (cents, currency, text) => {
    expect(formatMoney({ cents, currency })).toBe(text)
  })

  it('marca el signo de lo que entra', () => {
    expect(formatSignedMoney({ cents: 100, currency: 'ARS' })).toBe('+$ 1')
    expect(formatSignedMoney({ cents: -100, currency: 'USD' })).toBe('−US$ 1')
  })
})

describe('parseMoney', () => {
  it.each([
    ['12500', 1_250_000],
    ['12.500', 1_250_000],
    ['12.500,5', 1_250_050],
    ['0,07', 7],
    ['$ 1.234.567,89', 123_456_789],
    // 1,15 * 100 da 114,99999 en punto flotante.
    ['1,15', 115],
  ])('%s son %i centavos', (text, cents) => expect(parseMoney(text)).toBe(cents))

  it.each(['', 'abc', '12,345', '-5', ',50', '99999999999999999999'])('rechaza "%s"', (text) => {
    expect(parseMoney(text)).toBeNull()
  })

  it('lo que se muestra para editar vuelve al mismo valor', () => {
    for (const cents of [1, 99, 100, 123_456, 9_999_999]) {
      expect(parseMoney(formatEditable(cents))).toBe(cents)
    }
  })
})

describe('splitCents', () => {
  it('$100.000 en 3 suma exactamente $100.000', () => {
    expect(splitCents(10_000_000, 3)).toEqual([3_333_334, 3_333_333, 3_333_333])
  })

  it('nunca pierde ni inventa centavos', () => {
    for (let parts = 1; parts <= 60; parts++) {
      const result = splitCents(1_234_567, parts)
      expect(result).toHaveLength(parts)
      expect(result.reduce((a, b) => a + b)).toBe(1_234_567)
      expect(Math.max(...result) - Math.min(...result)).toBeLessThanOrEqual(1)
    }
  })
})

describe('sumByCurrency', () => {
  it('no mezcla monedas', () => {
    const items = [
      { cents: 5, currency: 'USD' }, { cents: 10, currency: 'ARS' }, { cents: 20, currency: 'ARS' },
    ] as const
    expect(sumByCurrency([...items])).toEqual([{ cents: 30, currency: 'ARS' }, { cents: 5, currency: 'USD' }])
    expect(sumByCurrency([])).toEqual([])
  })
})

describe('formatCompact', () => {
  it.each([[0, '0'], [50_000, '500'], [35_000_000, '350 mil'], [125_000_000, '1,3 M'], [1_250_000, '12,5 mil']])(
    '%i es %s', (cents, text) => expect(formatCompact(cents)).toBe(text))
})

describe('amountSchema', () => {
  it('acepta montos válidos y rechaza cero, vacío y excesivos', () => {
    const schema = amountSchema('Revisá el monto')
    expect(schema.parse('1.000,50')).toBe(100_050)
    for (const text of ['', '0', '90.000.000.000,01']) {
      expect(schema.safeParse(text).error?.issues[0]?.message).toBe('Revisá el monto')
    }
  })
})
