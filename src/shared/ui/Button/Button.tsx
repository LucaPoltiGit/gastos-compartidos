import type { ButtonHTMLAttributes } from 'react'
import { Icon, type IconName } from '../Icon'
import { buttonClass, type ButtonVariant } from './buttonClass'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  icon?: IconName
}

export function Button({ variant = 'primary', icon, type = 'button', className, children, ...props }: ButtonProps) {
  return (
    <button type={type} className={buttonClass(variant, className)} {...props}>
      {icon && <Icon name={icon} size={20} />}
      {children}
    </button>
  )
}
