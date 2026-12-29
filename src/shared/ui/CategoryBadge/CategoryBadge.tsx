import { colorVar } from '../../config/colors'
import styles from './CategoryBadge.module.css'

interface CategoryBadgeProps {
  icon: string
  colorToken: string
}

export function CategoryBadge({ icon, colorToken }: CategoryBadgeProps) {
  return (
    <span className={styles.badge} style={{ borderColor: colorVar(colorToken) }} aria-hidden="true">
      {icon}
    </span>
  )
}
