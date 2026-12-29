import type { ReactNode } from 'react'
import styles from './PageColumns.module.css'

interface PageColumnsProps {
  main: ReactNode
  side: ReactNode
}

/** Una columna en el celu y dos en la PC. */
export function PageColumns({ main, side }: PageColumnsProps) {
  return (
    <div className={styles.columns}>
      <div className={styles.column}>{main}</div>
      <div className={styles.column}>{side}</div>
    </div>
  )
}
