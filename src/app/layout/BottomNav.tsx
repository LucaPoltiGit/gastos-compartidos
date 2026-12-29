import { Link, NavLink, useLocation } from 'react-router'
import { BOTTOM_ROUTES, SECTIONS } from '@/shared/config/navigation'
import { ROUTES } from '@/shared/config/routes'
import { NAVIGATION_TEXTS as TEXTS } from '@/shared/texts/navigation'
import { Icon } from '@/shared/ui/Icon'
import styles from './BottomNav.module.css'

const ITEMS = SECTIONS.filter((section) => BOTTOM_ROUTES.includes(section.to))
const BEFORE_ADD = 2

export function BottomNav() {
  const { pathname } = useLocation()
  const links = ITEMS.map(({ to, icon, text }) => (
    <NavLink key={to} to={to} end className={styles.item}>
      <Icon name={icon} />{TEXTS.sections[text]}
    </NavLink>
  ))
  return (
    <nav className={styles.nav} aria-label={TEXTS.main}>
      {links.slice(0, BEFORE_ADD)}
      <Link to={ROUTES.newEntry} className={styles.add} aria-label={TEXTS.newEntry}><Icon name="plus" size={28} /></Link>
      {links.slice(BEFORE_ADD)}
      {/* Metas, Fijos y demás se abren desde "Más": sigue marcado al estar en ellas. */}
      <Link to={ROUTES.more} className={styles.item} aria-current={BOTTOM_ROUTES.includes(pathname) ? undefined : 'page'}>
        <Icon name="more" />{TEXTS.more}
      </Link>
    </nav>
  )
}
