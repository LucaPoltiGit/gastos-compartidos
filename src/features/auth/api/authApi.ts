import { supabase } from '@/infrastructure/supabase/client'
import { execute } from '@/infrastructure/supabase/request'

export interface SessionUser {
  id: string
  email: string
}

export const signIn = (email: string, password: string): Promise<void> =>
  execute(supabase().auth.signInWithPassword({ email, password }))

/** Cierra solo en este dispositivo: el otro sigue con su sesión. */
export async function signOut(): Promise<void> {
  await execute(supabase().auth.signOut({ scope: 'local' }).then(({ error }) => ({ data: null, error })))
}

/** Avisa la sesión actual apenas se conoce y cada vez que cambia. */
export function onSessionChange(listener: (user: SessionUser | null) => void): () => void {
  const { data } = supabase().auth.onAuthStateChange((_event, session) => {
    listener(session ? { id: session.user.id, email: session.user.email ?? '' } : null)
  })
  return () => data.subscription.unsubscribe()
}
