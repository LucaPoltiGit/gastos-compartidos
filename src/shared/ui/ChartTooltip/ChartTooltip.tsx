import type { ReactNode } from 'react'
import styles from './ChartTooltip.module.css'

interface ChartTooltipProps {
  title: string
  children: ReactNode
}

export function ChartTooltip({ title, children }: ChartTooltipProps) {
  return (
    <div className={styles.tooltip}>
      <strong>{title}</strong>
      {children}
    </div>
  )
}
