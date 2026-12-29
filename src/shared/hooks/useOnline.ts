import { useSyncExternalStore } from 'react'
import { IS_LOCAL_APP } from '../config/env'

function subscribe(onChange: () => void) {
  window.addEventListener('online', onChange)
  window.addEventListener('offline', onChange)
  return () => {
    window.removeEventListener('online', onChange)
    window.removeEventListener('offline', onChange)
  }
}

/** La versión de escritorio no necesita internet: nunca está "sin conexión". */
export const useOnline = () => useSyncExternalStore(subscribe, () => IS_LOCAL_APP || navigator.onLine)
