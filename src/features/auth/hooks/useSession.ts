import { useEffect, useState } from 'react'
import { onSessionChange, type SessionUser } from '../api/authApi'

/** undefined mientras se averigua, null si no hay sesión. */
export function useSession(): SessionUser | null | undefined {
  const [user, setUser] = useState<SessionUser | null>()

  useEffect(() => onSessionChange((next) => {
    // Al renovar el token llega el mismo usuario: conservar el objeto evita redibujar todo.
    setUser((current) => (current && current.id === next?.id ? current : next))
  }), [])

  return user
}
