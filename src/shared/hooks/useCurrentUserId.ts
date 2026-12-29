import { createContext, useContext } from 'react'

export const CurrentUserContext = createContext<string | null>(null)

/** Quién está usando la app. Solo existe con sesión iniciada. */
export function useCurrentUserId(): string {
  const id = useContext(CurrentUserContext)
  if (!id) throw new Error('useCurrentUserId necesita una sesión')
  return id
}
