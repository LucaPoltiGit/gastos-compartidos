const PATTERN_ID = 'expense-pattern'

export const EXPENSE_PATTERN = `url(#${PATTERN_ID})`

/** Rayado: con daltonismo, el verde y el rojo se ven casi iguales. */
export function ExpensePattern() {
  return (
    <defs>
      <pattern id={PATTERN_ID} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="6" height="6" fill="var(--color-expense)" />
        <rect width="2" height="6" fill="var(--color-surface)" />
      </pattern>
    </defs>
  )
}
