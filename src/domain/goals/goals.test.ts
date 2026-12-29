import { describe, expect, it } from 'vitest'
import { goalProgress, type Goal } from '.'

const goal = (overrides: Partial<Goal>): Goal => ({
  id: 'g', name: 'Viaje', icon: '✈️', targetCents: 1000, currency: 'ARS', deadline: '2027-02-15',
  completedAt: null, savedCents: 0, ...overrides,
})

describe('goalProgress', () => {
  it('reparte lo que falta hacia arriba, cruzando de año', () => {
    // Diciembre, enero y febrero: 1000 / 3 = 333,33.
    expect(goalProgress(goal({}), '2026-12-28').monthlyCents).toBe(334)
  })

  it('en el último mes pide todo lo que falta', () => {
    expect(goalProgress(goal({ savedCents: 400 }), '2027-02-01').monthlyCents).toBe(600)
  })

  it('sin fecha no sugiere aporte', () => {
    expect(goalProgress(goal({ deadline: null }), '2026-12-28')).toMatchObject({ monthlyCents: null, isOverdue: false })
  })

  it('avisa si venció', () => {
    expect(goalProgress(goal({}), '2027-02-16')).toMatchObject({ monthlyCents: null, isOverdue: true })
    expect(goalProgress(goal({}), '2027-02-15').isOverdue).toBe(false)
  })

  it('no muestra 100 % antes de llegar, ni más de 100 % después', () => {
    expect(goalProgress(goal({ savedCents: 999 }), '2026-12-28').percent).toBe(99)
    expect(goalProgress(goal({ savedCents: 1500 }), '2028-01-01')).toEqual({
      remainingCents: 0, percent: 100, isReached: true, isOverdue: false, monthlyCents: null,
    })
  })
})
