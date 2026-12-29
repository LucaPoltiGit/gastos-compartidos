import { useState } from 'react'
import { STORAGE_KEYS } from '../config/storage'

export const THEMES = ['system', 'light', 'dark'] as const
export type Theme = (typeof THEMES)[number]

function readTheme(): Theme {
  const saved = localStorage.getItem(STORAGE_KEYS.theme)
  return THEMES.find((theme) => theme === saved) ?? 'system'
}

/** Se llama también al arrancar, antes de dibujar, para que no parpadee. */
export function applyTheme(theme: Theme = readTheme()) {
  if (theme === 'system') delete document.documentElement.dataset.theme
  else document.documentElement.dataset.theme = theme
}

export function useTheme() {
  const [theme, setTheme] = useState(readTheme)

  function changeTheme(next: Theme) {
    localStorage.setItem(STORAGE_KEYS.theme, next)
    applyTheme(next)
    setTheme(next)
  }

  return { theme, changeTheme }
}
