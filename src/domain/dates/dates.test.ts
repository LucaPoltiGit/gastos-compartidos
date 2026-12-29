import { describe, expect, it } from 'vitest'
import {
  addDays, addMonths, dayInMonth, daysBetween, formatDate, formatMonth, formatRelativeDate, formatShortMonth,
  monthOf, monthRange, monthsBetween, today,
} from '.'

describe('today', () => {
  it('usa la hora argentina aunque en UTC ya sea otro día', () => {
    expect(today(new Date('2027-01-01T02:59:00Z'))).toBe('2026-12-31')
    expect(today(new Date('2027-01-01T03:00:00Z'))).toBe('2027-01-01')
  })
})

describe('cuentas con meses', () => {
  it('cruza de año en los dos sentidos', () => {
    expect(addMonths('2026-12-01', 1)).toBe('2027-01-01')
    expect(addMonths('2026-01-01', -1)).toBe('2025-12-01')
    expect(addMonths('2026-05-01', 24)).toBe('2028-05-01')
    expect(monthsBetween('2026-11-01', '2027-02-01')).toBe(3)
    expect(monthsBetween('2027-02-01', '2026-11-01')).toBe(-3)
    expect(monthRange('2026-11-01', 3)).toEqual(['2026-11-01', '2026-12-01', '2027-01-01'])
  })

  it('ajusta el día a meses cortos y bisiestos', () => {
    expect(dayInMonth('2026-02-01', 31)).toBe('2026-02-28')
    expect(dayInMonth('2028-02-01', 31)).toBe('2028-02-29')
    expect(dayInMonth('2026-12-01', 5)).toBe('2026-12-05')
  })

  it('saca el mes de una fecha', () => expect(monthOf('2026-12-28')).toBe('2026-12-01'))
})

describe('cuentas con días', () => {
  it('cruza de mes y de año', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
    expect(daysBetween('2026-12-30', '2027-01-02')).toBe(3)
  })
})

describe('formatos', () => {
  it('muestra las fechas como se dicen', () => {
    expect(formatRelativeDate('2026-12-28', '2026-12-28')).toBe('Hoy')
    expect(formatRelativeDate('2026-12-31', '2027-01-01')).toBe('Ayer')
    expect(formatRelativeDate('2026-12-28', '2026-12-30')).toBe('lun 28 dic')
    expect(formatDate('2025-12-28', '2026-12-30')).toBe('dom 28 dic 2025')
    expect(formatMonth('2026-09-01')).toBe('septiembre 2026')
    expect(formatShortMonth('2027-01-01')).toBe('ene 27')
  })
})
