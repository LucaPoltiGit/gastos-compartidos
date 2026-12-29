import { Link, type LinkProps } from 'react-router'
import { Icon, type IconName } from '../Icon'
import { buttonClass, type ButtonVariant } from './buttonClass'

interface ButtonLinkProps extends LinkProps {
  variant?: ButtonVariant
  icon?: IconName
}

export function ButtonLink({ variant = 'primary', icon, className, children, ...props }: ButtonLinkProps) {
  return (
    <Link className={buttonClass(variant, className)} {...props}>
      {icon && <Icon name={icon} size={20} />}
      {children}
    </Link>
  )
}
