import { createContext, useContext } from 'react'

export interface SelectedMonth {
  month: string
  setMonth: (month: string) => void
}

export const SelectedMonthContext = createContext<SelectedMonth | null>(null)

/** El mes elegido, compartido por todas las pantallas. */
export function useSelectedMonth(): SelectedMonth {
  const value = useContext(SelectedMonthContext)
  if (!value) throw new Error('useSelectedMonth necesita SelectedMonthContext')
  return value
}
