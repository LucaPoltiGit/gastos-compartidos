import { IS_LOCAL_APP } from '@/shared/config/env'
import { DESKTOP_SECTIONS, SECTIONS } from '@/shared/config/navigation'
import { ROUTES } from '@/shared/config/routes'
import { COMMON_TEXTS } from '@/shared/texts/common'
import { NAVIGATION_TEXTS as TEXTS } from '@/shared/texts/navigation'
import { ButtonLink } from '@/shared/ui/Button'
import { APP_TEXTS } from '../texts'
import { NavItem } from './NavItem'
import styles from './Sidebar.module.css'

export function Sidebar() {
  return (
    <div className={styles.sidebar}>
      <div className={styles.brand}>
        <p>{COMMON_TEXTS.appName}</p>
        {IS_LOCAL_APP && <p className={styles.local}>{APP_TEXTS.localApp}</p>}
      </div>
      <ButtonLink to={ROUTES.newEntry} icon="plus">{TEXTS.newEntry}</ButtonLink>
      <nav aria-label={TEXTS.main}>
        {SECTIONS.map(({ to, icon, text }) => <NavItem key={to} to={to} icon={icon} label={TEXTS.sections[text]} />)}
      </nav>
      <nav aria-label={TEXTS.files} className={styles.files}>
        {DESKTOP_SECTIONS.map(({ to, icon, text }) => <NavItem key={to} to={to} icon={icon} label={TEXTS.sections[text]} />)}
      </nav>
    </div>
  )
}
