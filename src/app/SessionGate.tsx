import { RouterProvider } from 'react-router'
import { LocalSignIn, LoginForm, useSession } from '@/features/auth'
import { IS_LOCAL_APP } from '@/shared/config/env'
import { CurrentUserContext } from '@/shared/hooks/useCurrentUserId'
import styles from './SessionGate.module.css'
import { RealtimeSync } from './providers/RealtimeSync'
import { SelectedMonthProvider } from './providers/SelectedMonthProvider'
import { router } from './router'

/** Sin sesión no se monta nada de la app: ni pantallas ni consultas. */
export function SessionGate() {
  const user = useSession()
  if (user === undefined) return null
  if (!user) return <main className={styles.login}>{IS_LOCAL_APP ? <LocalSignIn /> : <LoginForm />}</main>
  return (
    <CurrentUserContext value={user.id}>
      <SelectedMonthProvider>
        <RealtimeSync />
        <RouterProvider router={router} />
      </SelectedMonthProvider>
    </CurrentUserContext>
  )
}
