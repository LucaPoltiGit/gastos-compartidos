import type { ButtonHTMLAttributes } from 'react'
import { Icon, type IconName } from '../Icon'
import styles from './Button.module.css'

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: IconName
  /** Obligatorio: sin texto visible, es lo único que lee un lector de pantalla. */
  label: string
}

export function IconButton({ icon, label, type = 'button', ...props }: IconButtonProps) {
  return (
    <button type={type} className={styles.iconButton} aria-label={label} title={label} {...props}>
      <Icon name={icon} size={20} />
    </button>
  )
}
