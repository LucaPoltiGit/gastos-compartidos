import { NavLink } from 'react-router'
import { ROUTES } from '@/shared/config/routes'
import { Icon, type IconName } from '@/shared/ui/Icon'
import styles from './Sidebar.module.css'

interface NavItemProps {
  to: string
  icon: IconName
  label: string
}

export function NavItem({ to, icon, label }: NavItemProps) {
  return (
    <NavLink to={to} end={to === ROUTES.home} className={styles.item}>
      <Icon name={icon} size={20} />
      {label}
    </NavLink>
  )
}
