import { useMemo, useState, type ReactNode } from 'react'
import { monthOf, today } from '@/domain/dates'
import { SelectedMonthContext } from '@/shared/hooks/useSelectedMonth'

export function SelectedMonthProvider({ children }: { children: ReactNode }) {
  const [month, setMonth] = useState(() => monthOf(today()))
  const value = useMemo(() => ({ month, setMonth }), [month])
  return <SelectedMonthContext value={value}>{children}</SelectedMonthContext>
}
