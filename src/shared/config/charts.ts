/** Aspecto común de los gráficos: barras finas, ejes discretos y sin animación de entrada. */
export const CHART_STYLE = { width: '100%', height: 240 } as const

export const AXIS_PROPS = {
  axisLine: false,
  tickLine: false,
  tick: { fill: 'var(--color-text-muted)', fontSize: 12 },
} as const

export const BAR_PROPS = {
  maxBarSize: 24,
  isAnimationActive: false,
  cursor: 'pointer',
} as const
