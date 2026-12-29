import { Outlet, ScrollRestoration, useLocation } from 'react-router'
import { ROUTES } from '@/shared/config/routes'
import { useIsDesktop } from '@/shared/hooks/useIsDesktop'
import { APP_TEXTS } from '../texts'
import styles from './AppLayout.module.css'
import { BottomNav } from './BottomNav'
import { OfflineBanner } from './OfflineBanner'
import { Sidebar } from './Sidebar'

const CONTENT_ID = 'content'

export function AppLayout() {
  const isDesktop = useIsDesktop()
  const { pathname } = useLocation()
  // Al cargar un gasto, la barra taparía el botón Guardar.
  const isEditing = pathname.startsWith(`${ROUTES.entries}/`) || pathname.startsWith(`${ROUTES.installments}/`)
  return (
    <div className={styles.layout} data-editing={isEditing}>
      <a href={`#${CONTENT_ID}`} className={styles.skip}>{APP_TEXTS.skip}</a>
      {isDesktop && <Sidebar />}
      <main id={CONTENT_ID} className={styles.content} tabIndex={-1}>
        <OfflineBanner />
        <Outlet />
      </main>
      {!isDesktop && !isEditing && <BottomNav />}
      <ScrollRestoration />
    </div>
  )
}
