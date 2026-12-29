import { COMMON_TEXTS } from '../../texts/common'
import styles from './Skeleton.module.css'

interface SkeletonProps {
  /** Alto de cada bloque, parecido al contenido final para que no salte. */
  height?: number
  count?: number
}

const DEFAULT_HEIGHT = 64

export function Skeleton({ height = DEFAULT_HEIGHT, count = 1 }: SkeletonProps) {
  return (
    <div className={styles.group} role="status" aria-label={COMMON_TEXTS.loading}>
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className={styles.block} style={{ height }} />
      ))}
    </div>
  )
}
